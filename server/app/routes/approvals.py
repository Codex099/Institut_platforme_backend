from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import json
import uuid
import re
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.db.session import get_db
from app.core.branch_scope import BranchScope, get_branch_scope
from app.core.exceptions import PermissionDeniedError
from app.core.security import get_current_user_payload, hash_password, verify_password
from app.models.user import User
from app.models.branch import Branch
from app.models.teacher import Teacher
from app.services.user_service import user_service


def require_approvals_access(current_user: dict = Depends(get_current_user_payload)) -> dict:
    """Require authenticated staff/management role for approvals endpoints."""
    if current_user.get("role") not in ("super_admin", "branch_director", "director", "agent"):
        raise PermissionDeniedError(message_key="permission_denied")
    return current_user


def require_admin_or_director(current_user: dict = Depends(get_current_user_payload)) -> dict:
    """Require super_admin or director role for central overview and platform settings."""
    if current_user.get("role") not in ("super_admin", "branch_director", "director"):
        raise PermissionDeniedError(message_key="permission_denied")
    return current_user


def require_super_admin(current_user: dict = Depends(get_current_user_payload)) -> dict:
    """Require super_admin role for central governance, approvals, and platform settings."""
    if current_user.get("role") != "super_admin":
        raise PermissionDeniedError(message_key="permission_denied")
    return current_user


router = APIRouter(
    prefix="/approvals",
    tags=["Sensitive Approvals & Director Privileges"],
    dependencies=[Depends(require_approvals_access)],
)

from app.models.setting import Setting

# Initialize tables if not already present
def init_approvals_schema(db: Session):
    try:
        db.execute(text("ALTER TABLE branches ADD COLUMN google_maps_url TEXT;"))
        db.commit()
    except Exception:
        pass

    try:
        db.execute(text("ALTER TABLE approval_requests ADD COLUMN target_entity_type TEXT;"))
        db.commit()
    except Exception:
        pass

    try:
        db.execute(text("ALTER TABLE approval_requests ADD COLUMN target_entity_id TEXT;"))
        db.commit()
    except Exception:
        pass

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS approval_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            action_type TEXT NOT NULL,
            branch_name TEXT NOT NULL,
            requested_by TEXT NOT NULL,
            target_item TEXT NOT NULL,
            details TEXT,
            reason TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            review_note TEXT,
            reviewed_by TEXT,
            reviewed_at TEXT,
            target_entity_type TEXT,
            target_entity_id TEXT,
            created_at TEXT NOT NULL
        );
    """))
    db.execute(text("""
        CREATE TABLE IF NOT EXISTS director_privileges (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            branch_id INTEGER NOT NULL UNIQUE,
            branch_name TEXT NOT NULL,
            director_name TEXT NOT NULL,
            director_email TEXT NOT NULL,
            can_manage_teacher_passwords BOOLEAN NOT NULL DEFAULT 1,
            can_edit_create_groups BOOLEAN NOT NULL DEFAULT 1,
            can_delete_groups BOOLEAN NOT NULL DEFAULT 0,
            can_manage_vault BOOLEAN NOT NULL DEFAULT 1,
            can_close_daily_ledger BOOLEAN NOT NULL DEFAULT 1,
            can_grant_discounts BOOLEAN NOT NULL DEFAULT 0,
            can_delete_students BOOLEAN NOT NULL DEFAULT 0,
            can_refund_fees BOOLEAN NOT NULL DEFAULT 0,
            can_edit_room_capacity BOOLEAN NOT NULL DEFAULT 1,
            updated_at TEXT NOT NULL
        );
    """))
    db.execute(text("""
        CREATE TABLE IF NOT EXISTS public_filters (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT NOT NULL UNIQUE,
            label_ar TEXT NOT NULL,
            label_en TEXT NOT NULL,
            color_tag TEXT DEFAULT 'purple',
            is_active BOOLEAN NOT NULL DEFAULT 1,
            sort_order INTEGER DEFAULT 0
        );
    """))
    db.execute(text("""
        CREATE TABLE IF NOT EXISTS testimonials (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_name TEXT NOT NULL,
            role_title TEXT NOT NULL,
            branch_city TEXT NOT NULL,
            comment TEXT NOT NULL,
            rating INTEGER NOT NULL DEFAULT 5,
            avatar_initials TEXT NOT NULL,
            is_active BOOLEAN NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL
        );
    """))
    db.commit()

    # Seed public_filters if empty
    filter_count = db.execute(text("SELECT count(*) FROM public_filters")).fetchone()[0]
    if filter_count == 0:
        default_filters = [
            ("DE", "الألمانية (DE)", "German (DE)", "amber", 1, 1),
            ("EN", "الإنجليزية (EN/GB)", "English (EN/GB)", "purple", 1, 2),
            ("FR", "الفرنسية (FR)", "French (FR)", "blue", 1, 3),
            ("ES", "الإسبانية (ES)", "Spanish (ES)", "emerald", 1, 4),
            ("IT", "الإيطالية (IT)", "Italian (IT)", "green", 1, 5),
            ("TR", "التركية (TR)", "Turkish (TR)", "red", 1, 6),
            ("ZH", "Chineese (CH)", "Chinese (ZH)", "yellow", 1, 7),
        ]
        for f in default_filters:
            db.execute(text("""
                INSERT OR IGNORE INTO public_filters (code, label_ar, label_en, color_tag, is_active, sort_order)
                VALUES (:c, :ar, :en, :col, :act, :sort)
            """), {"c": f[0], "ar": f[1], "en": f[2], "col": f[3], "act": f[4], "sort": f[5]})
        db.commit()

    # Seed testimonials if empty
    testim_count = db.execute(text("SELECT count(*) FROM testimonials")).fetchone()[0]
    if testim_count == 0:
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        default_testimonials = [
            ("أمين خلوفي", "مهندس برمجيات", "الجزائر العاصمة", "بفضل دورة IELTS المكثفة في فرع سيدي يحيى، حققت درجة 8.0 في الامتحان من المحاولة الأولى وحصلت على منحة الماستر في بريطانيا. المتابعة الشخصية تصنع الفارق!", 5, "أخ", 1),
            ("د. ياسمين بوعلام", "طبيبة مقيمة", "وهران", "اجتزت اختبار DELF B2 بنجاح باهر بعد 3 أشهر من التدريب المكثف في فرع وهران. بيئة المعهد راقية جداً والأساتذة في قمة الاحترافية والتفاني.", 5, "يب", 1),
            ("رياض بن سالم", "مهندس ميكانيك", "قسنطينة", "أفضل معهد لتعليم الألمانية في الجزائر بدون منازع. اجتزت مستوى B2 Goethe وسافرت للتخصص الهندسي في فرانكفورت. منهاج متكامل وتدريب حقيقي على المحادثة.", 5, "رب", 1),
        ]
        for t in default_testimonials:
            db.execute(text("""
                INSERT INTO testimonials (student_name, role_title, branch_city, comment, rating, avatar_initials, is_active, created_at)
                VALUES (:name, :role, :city, :comment, :rating, :inits, :act, :created)
            """), {"name": t[0], "role": t[1], "city": t[2], "comment": t[3], "rating": t[4], "inits": t[5], "act": t[6], "created": now_str})
        db.commit()

class CreateApprovalRequest(BaseModel):
    action_type: str
    branch_name: str
    requested_by: str
    target_item: str
    details: Optional[str] = ""
    reason: str
    target_entity_type: Optional[str] = None
    target_entity_id: Optional[str] = None

class ReviewApprovalRequest(BaseModel):
    status: str # "approved" or "rejected"
    review_note: Optional[str] = ""
    reviewed_by: Optional[str] = "المدير العام (Big Boss)"

class DirectorPrivilegeUpdate(BaseModel):
    branch_id: int
    branch_name: Optional[str] = None
    director_name: Optional[str] = None
    director_email: Optional[str] = None
    can_manage_teacher_passwords: bool
    can_edit_create_groups: bool
    can_delete_groups: bool
    can_manage_vault: bool
    can_close_daily_ledger: bool
    can_grant_discounts: bool
    can_delete_students: bool
    can_refund_fees: bool
    can_edit_room_capacity: bool

@router.get("")
def list_approvals(
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_approvals_access),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    sql = "SELECT id, action_type, branch_name, requested_by, target_item, details, reason, status, review_note, reviewed_by, reviewed_at, created_at FROM approval_requests"
    params: Dict[str, Any] = {}
    if not scope.is_global:
        if not scope.allowed_branch_ids:
            return []
        branch_names = [
            b.name
            for b in db.query(Branch).filter(Branch.id.in_(scope.allowed_branch_ids)).all()
            if b.name
        ]
        if not branch_names:
            return []
        placeholders = ", ".join(f":bn_{i}" for i in range(len(branch_names)))
        sql += f" WHERE branch_name IN ({placeholders})"
        for i, bn in enumerate(branch_names):
            params[f"bn_{i}"] = bn
    sql += " ORDER BY id DESC"
    rows = db.execute(text(sql), params).fetchall()
    results = []
    for r in rows:
        results.append({
            "id": r[0],
            "action_type": r[1],
            "branch_name": r[2],
            "requested_by": r[3],
            "target_item": r[4],
            "details": r[5],
            "reason": r[6],
            "status": r[7],
            "review_note": r[8],
            "reviewed_by": r[9],
            "reviewed_at": r[10],
            "created_at": r[11],
        })
    return results

@router.post("")
def create_approval(data: CreateApprovalRequest, db: Session = Depends(get_db)):
    init_approvals_schema(db)
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    db.execute(
        text("""
            INSERT INTO approval_requests (action_type, branch_name, requested_by, target_item, details, reason, status, target_entity_type, target_entity_id, created_at)
            VALUES (:action_type, :branch_name, :requested_by, :target_item, :details, :reason, 'pending', :target_entity_type, :target_entity_id, :created_at)
        """),
        {
            "action_type": data.action_type,
            "branch_name": data.branch_name,
            "requested_by": data.requested_by,
            "target_item": data.target_item,
            "details": data.details or "",
            "reason": data.reason,
            "target_entity_type": data.target_entity_type,
            "target_entity_id": str(data.target_entity_id) if data.target_entity_id else None,
            "created_at": now_str,
        }
    )
    db.commit()
    return {"status": "SUCCESS", "message": "تم إرسال الطلب بنجاح إلى المدير العام (Big Boss) للموافقة."}

@router.put("/{req_id}/action")
def review_approval(
    req_id: int,
    data: ReviewApprovalRequest,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    import re
    init_approvals_schema(db)
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    
    # 1. Update approval request row
    db.execute(
        text("""
            UPDATE approval_requests 
            SET status = :status, review_note = :review_note, reviewed_by = :reviewed_by, reviewed_at = :reviewed_at
            WHERE id = :id
        """),
        {
            "id": req_id,
            "status": data.status,
            "review_note": data.review_note or "",
            "reviewed_by": data.reviewed_by or "المدير العام (Big Boss)",
            "reviewed_at": now_str,
        }
    )

    # 2. If approved, execute real database deletion
    if data.status == "approved":
        appr = db.execute(
            text("SELECT action_type, target_item, details, target_entity_type, target_entity_id FROM approval_requests WHERE id = :id"),
            {"id": req_id}
        ).mappings().first()

        if appr:
            action_type = appr.get("action_type") or ""
            target_item = appr.get("target_item") or ""
            details = appr.get("details") or ""
            target_entity_type = appr.get("target_entity_type") or ""
            target_entity_id = appr.get("target_entity_id") or ""
            combined_text = f"{action_type} {target_item} {details}"

            # Direct entity matching if provided
            if target_entity_type == "cash_transaction" and target_entity_id:
                try:
                    db.execute(text("DELETE FROM branch_cash_transactions WHERE id = :id OR receipt_number = :rec"), {"id": int(target_entity_id) if target_entity_id.isdigit() else -1, "rec": target_entity_id})
                except Exception:
                    pass
            elif target_entity_type == "admission" and target_entity_id:
                try:
                    db.execute(text("DELETE FROM branch_admissions WHERE id = :id"), {"id": int(target_entity_id)})
                except Exception:
                    pass
            elif target_entity_type == "enrollment" and target_entity_id:
                try:
                    db.execute(text("DELETE FROM branch_enrollments WHERE id = :id OR matricule = :m"), {"id": int(target_entity_id) if target_entity_id.isdigit() else -1, "m": target_entity_id})
                except Exception:
                    pass

            # Smart regex matching for cash transactions
            if any(k in action_type for k in ["حركة مالية", "وصل", "قبض", "صندوق"]):
                rec_match = re.search(r"(REC-[A-Za-z0-9-]+)", combined_text)
                tx_id_match = re.search(r"\[TX_ID:(\d+)\]", combined_text)
                if tx_id_match:
                    db.execute(text("DELETE FROM branch_cash_transactions WHERE id = :id"), {"id": int(tx_id_match.group(1))})
                elif rec_match:
                    db.execute(text("DELETE FROM branch_cash_transactions WHERE receipt_number = :rec"), {"rec": rec_match.group(1)})
                else:
                    st_match = re.search(r"للطالب\s+([^\s]+(?:\s+[^\s]+)*?)\s+بمبلغ", target_item)
                    if st_match:
                        db.execute(text("DELETE FROM branch_cash_transactions WHERE student_name LIKE :sname"), {"sname": f"%{st_match.group(1).strip()}%"})

            # Smart regex matching for student admissions/enrollments
            if any(k in action_type for k in ["تسجيل طالب", "حذف تسجيل", "استرجاع الرسوم", "إلغاء اشتراك"]):
                adm_id_match = re.search(r"\[ADMISSION_ID:(\d+)\]", combined_text)
                enr_id_match = re.search(r"\[ENROLLMENT_ID:(\d+)\]", combined_text)
                mat_match = re.search(r"(EDU-[A-Za-z0-9-]+)", combined_text)
                
                if adm_id_match:
                    db.execute(text("DELETE FROM branch_admissions WHERE id = :id"), {"id": int(adm_id_match.group(1))})
                if enr_id_match:
                    db.execute(text("DELETE FROM branch_enrollments WHERE id = :id"), {"id": int(enr_id_match.group(1))})
                if mat_match:
                    mat_val = mat_match.group(1)
                    db.execute(text("DELETE FROM branch_enrollments WHERE matricule = :m"), {"m": mat_val})
                    db.execute(text("DELETE FROM branch_admissions WHERE student_name IN (SELECT full_name FROM branch_enrollments WHERE matricule = :m)"), {"m": mat_val})
                
                st_match = re.search(r"الطالب\s+([^\(\-]+)", target_item)
                if st_match:
                    s_clean = st_match.group(1).strip()
                    db.execute(text("DELETE FROM branch_admissions WHERE student_name = :s"), {"s": s_clean})
                    db.execute(text("DELETE FROM branch_enrollments WHERE full_name = :s"), {"s": s_clean})

    db.commit()
    return {"status": "SUCCESS", "message": f"تم اعتماد وتنفيذ العملية الحساسة بنجاح وحذف القيد من قاعدة البيانات." if data.status == "approved" else "تم رفض العملية الحساسة."}

# Director Privileges
@router.get("/directors/privileges")
def get_director_privileges(
    current_user: dict = Depends(require_admin_or_director),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    
    # Check if empty, seed defaults for 4 branches
    count = db.execute(text("SELECT count(*) FROM director_privileges")).fetchone()[0]
    if count == 0:
        defaults = [
            (1, "فرع الجزائر العاصمة - حيدرة", "الأستاذ عمر فاروق", "director@fasaha.dz", 1, 1, 0, 1, 1, 0, 0, 0, 1),
            (2, "فرع وهران - العقيد لطفي", "الأستاذ جمال بوزيان", "oran@fasaha.dz", 1, 1, 0, 1, 1, 0, 0, 0, 1),
            (3, "فرع قسنطينة - سيدي مبروك", "الأستاذة حنان بلحاج", "constantine@fasaha.dz", 1, 1, 0, 1, 1, 0, 0, 0, 1),
            (4, "فرع الشلف - المقر الإداري", "الأستاذ رشيد قدور", "chlef@fasaha.dz", 1, 1, 0, 1, 1, 0, 0, 0, 1),
        ]
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        for d in defaults:
            db.execute(
                text("""
                    INSERT INTO director_privileges 
                    (branch_id, branch_name, director_name, director_email, can_manage_teacher_passwords, can_edit_create_groups, can_delete_groups, can_manage_vault, can_close_daily_ledger, can_grant_discounts, can_delete_students, can_refund_fees, can_edit_room_capacity, updated_at)
                    VALUES (:b_id, :b_name, :d_name, :d_email, :p1, :p2, :p3, :p4, :p5, :p6, :p7, :p8, :p9, :up_at)
                """),
                {
                    "b_id": d[0], "b_name": d[1], "d_name": d[2], "d_email": d[3],
                    "p1": d[4], "p2": d[5], "p3": d[6], "p4": d[7], "p5": d[8], "p6": d[9], "p7": d[10], "p8": d[11], "p9": d[12],
                    "up_at": now_str
                }
            )
        db.commit()

    rows = db.execute(text("SELECT branch_id, branch_name, director_name, director_email, can_manage_teacher_passwords, can_edit_create_groups, can_delete_groups, can_manage_vault, can_close_daily_ledger, can_grant_discounts, can_delete_students, can_refund_fees, can_edit_room_capacity, updated_at FROM director_privileges ORDER BY branch_id ASC")).fetchall()
    results = []
    for r in rows:
        results.append({
            "branch_id": r[0],
            "branch_name": r[1],
            "director_name": r[2],
            "director_email": r[3],
            "can_manage_teacher_passwords": bool(r[4]),
            "can_edit_create_groups": bool(r[5]),
            "can_delete_groups": bool(r[6]),
            "can_manage_vault": bool(r[7]),
            "can_close_daily_ledger": bool(r[8]),
            "can_grant_discounts": bool(r[9]),
            "can_delete_students": bool(r[10]),
            "can_refund_fees": bool(r[11]),
            "can_edit_room_capacity": bool(r[12]),
            "updated_at": r[13],
        })
    return results

@router.put("/directors/privileges")
def update_director_privilege(
    data: DirectorPrivilegeUpdate,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    db.execute(
        text("""
            UPDATE director_privileges
            SET can_manage_teacher_passwords = :p1,
                can_edit_create_groups = :p2,
                can_delete_groups = :p3,
                can_manage_vault = :p4,
                can_close_daily_ledger = :p5,
                can_grant_discounts = :p6,
                can_delete_students = :p7,
                can_refund_fees = :p8,
                can_edit_room_capacity = :p9,
                updated_at = :up_at
            WHERE branch_id = :b_id
        """),
        {
            "b_id": data.branch_id,
            "p1": int(data.can_manage_teacher_passwords),
            "p2": int(data.can_edit_create_groups),
            "p3": int(data.can_delete_groups),
            "p4": int(data.can_manage_vault),
            "p5": int(data.can_close_daily_ledger),
            "p6": int(data.can_grant_discounts),
            "p7": int(data.can_delete_students),
            "p8": int(data.can_refund_fees),
            "p9": int(data.can_edit_room_capacity),
            "up_at": now_str,
        }
    )
    db.commit()
    return {"status": "SUCCESS", "message": "تم تحديث وحفظ صلاحيات مدير الفرع بنجاح!"}


# === Branch Directors Complete Accounts Management ===

class DirectorAccountCreate(BaseModel):
    full_name: str
    phone: Optional[str] = ""
    username: str
    password: str
    branch_id: Optional[int] = None
    branch_name: Optional[str] = None
    privileges: Optional[dict] = None

class DirectorAccountUpdate(BaseModel):
    full_name: str
    phone: Optional[str] = ""
    username: Optional[str] = None
    password: Optional[str] = None
    branch_id: Optional[int] = None
    branch_name: Optional[str] = None
    is_active: Optional[bool] = True
    privileges: Optional[dict] = None

class BranchFullPayload(BaseModel):
    name: str
    city: Optional[str] = "الجزائر العاصمة"
    address: Optional[str] = ""
    phone: Optional[str] = ""
    email: Optional[str] = ""
    capacity: Optional[str] = "500 مقعد"
    director_id: Optional[int] = None
    director_name: Optional[str] = None
    image_url: Optional[str] = None
    google_maps_url: Optional[str] = None


@router.get("/directors/accounts")
def list_director_accounts(
    current_user: dict = Depends(require_admin_or_director),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    users = db.query(User).filter(User.role == "branch_director", User.is_archived.is_(False)).all()
    results = []
    for u in users:
        # Find branch either by User.branch_id OR Branch.director_id == u.id
        branch = db.query(Branch).filter(
            (Branch.director_id == u.id) | (Branch.id == u.branch_id)
        ).first()

        if branch and u.branch_id != branch.id:
            u.branch_id = branch.id
            db.commit()

        b_id = branch.id if branch else None
        b_name = branch.name if branch else "بدون فرع مخصص"

        priv = db.execute(
            text("SELECT can_manage_teacher_passwords, can_edit_create_groups, can_delete_groups, can_manage_vault, can_close_daily_ledger, can_grant_discounts, can_delete_students, can_refund_fees, can_edit_room_capacity FROM director_privileges WHERE director_email = :email OR branch_id = :b_id"),
            {"email": u.email, "b_id": b_id or 0}
        ).fetchone()

        priv_dict = {
            "can_manage_teacher_passwords": bool(priv[0]) if priv else True,
            "can_edit_create_groups": bool(priv[1]) if priv else True,
            "can_delete_groups": bool(priv[2]) if priv else False,
            "can_manage_vault": bool(priv[3]) if priv else True,
            "can_close_daily_ledger": bool(priv[4]) if priv else True,
            "can_grant_discounts": bool(priv[5]) if priv else False,
            "can_delete_students": bool(priv[6]) if priv else False,
            "can_refund_fees": bool(priv[7]) if priv else False,
            "can_edit_room_capacity": bool(priv[8]) if priv else True,
        }

        results.append({
            "id": u.id,
            "full_name": u.full_name,
            "username": u.email.split("@")[0] if u.email else "",
            "email": u.email,
            "phone": u.phone or "",
            "branch_id": b_id,
            "branch_name": b_name,
            "is_active": u.is_active,
            "last_login_at": u.last_login_at.isoformat() if u.last_login_at else None,
            "privileges": priv_dict
        })
    return results


@router.post("/directors/accounts")
def create_director_account(
    payload: DirectorAccountCreate,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    clean_user = payload.username.strip().lower()
    email = f"{clean_user}@fasaha.dz" if "@" not in clean_user else clean_user

    # Rule: Check if the assigned branch already has a director!
    if payload.branch_id:
        target_branch = db.query(Branch).filter(Branch.id == payload.branch_id).first()
        if target_branch:
            existing_dir = db.query(User).filter(
                User.role == "branch_director",
                User.is_archived.is_(False),
                User.is_active.is_(True),
                (User.branch_id == payload.branch_id) | (User.id == target_branch.director_id)
            ).first()
            if existing_dir and existing_dir.email != email:
                raise HTTPException(
                    status_code=400,
                    detail=f"الفرع '{target_branch.name}' لديه مدير مشرف بالفعل ({existing_dir.full_name}). لا يمكن تعيين أكثر من مدير لنفس الفرع. يرجى اختيار فرع آخر أو تعديل المدير من صفحة إدارة الفروع."
                )
    
    clean_phone = payload.phone.strip() if payload.phone and payload.phone.strip() else None
    user_service.ensure_unique_contact(db, email=email, phone=clean_phone)

    user = User(
        email=email,
        phone=clean_phone,
        password_hash=hash_password(payload.password),
        full_name=payload.full_name,
        role="branch_director",
        branch_id=payload.branch_id,
        is_active=True,
        preferred_lang="ar",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Link branch to this director user if branch_id provided
    if payload.branch_id:
        branch = db.query(Branch).filter(Branch.id == payload.branch_id).first()
        if branch:
            branch.director_id = user.id
            db.commit()

    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    privs = payload.privileges or {}
    b_id = payload.branch_id or user.id
    b_name = payload.branch_name or f"فرع {payload.full_name}"

    db.execute(text("""
        INSERT INTO director_privileges (branch_id, branch_name, director_name, director_email, can_manage_teacher_passwords, can_edit_create_groups, can_delete_groups, can_manage_vault, can_close_daily_ledger, can_grant_discounts, can_delete_students, can_refund_fees, can_edit_room_capacity, updated_at)
        VALUES (:b_id, :b_name, :d_name, :d_email, :p1, :p2, :p3, :p4, :p5, :p6, :p7, :p8, :p9, :up_at)
        ON CONFLICT(branch_id) DO UPDATE SET
            director_name = :d_name,
            director_email = :d_email,
            can_manage_teacher_passwords = :p1,
            can_edit_create_groups = :p2,
            can_delete_groups = :p3,
            can_manage_vault = :p4,
            can_close_daily_ledger = :p5,
            can_grant_discounts = :p6,
            can_delete_students = :p7,
            can_refund_fees = :p8,
            can_edit_room_capacity = :p9,
            updated_at = :up_at
    """), {
        "b_id": b_id, "b_name": b_name, "d_name": user.full_name, "d_email": user.email,
        "p1": int(privs.get("can_manage_teacher_passwords", True)),
        "p2": int(privs.get("can_edit_create_groups", True)),
        "p3": int(privs.get("can_delete_groups", False)),
        "p4": int(privs.get("can_manage_vault", True)),
        "p5": int(privs.get("can_close_daily_ledger", True)),
        "p6": int(privs.get("can_grant_discounts", False)),
        "p7": int(privs.get("can_delete_students", False)),
        "p8": int(privs.get("can_refund_fees", False)),
        "p9": int(privs.get("can_edit_room_capacity", True)),
        "up_at": now_str
    })
    db.commit()
    return {
        "status": "SUCCESS",
        "message": f"تم إنشاء وتأمين حساب المدير {user.full_name} بنجاح",
        "director": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone,
            "branch_id": user.branch_id
        }
    }


@router.put("/directors/accounts/{director_id}")
def update_director_account(
    director_id: int,
    payload: DirectorAccountUpdate,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == director_id, User.role == "branch_director").first()
    if not user:
        raise HTTPException(status_code=404, detail="Director not found")

    new_email = None
    if payload.username:
        clean_user = payload.username.strip().lower()
        new_email = f"{clean_user}@fasaha.dz" if "@" not in clean_user else clean_user
    clean_phone = payload.phone.strip() if payload.phone and payload.phone.strip() else None
    user_service.ensure_unique_contact(db, email=new_email, phone=clean_phone, exclude_user_id=user.id)

    user.full_name = payload.full_name
    user.phone = clean_phone
    if new_email:
        user.email = new_email
    if payload.password and payload.password.strip():
        user.password_hash = hash_password(payload.password.strip())
    if payload.branch_id is not None:
        user.branch_id = payload.branch_id
    if payload.is_active is not None:
        user.is_active = payload.is_active

    if payload.privileges:
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        privs = payload.privileges
        b_id = user.branch_id or user.id
        b_name = payload.branch_name or (user.branch.name if user.branch else f"فرع {user.full_name}")
        db.execute(text("""
            INSERT INTO director_privileges (branch_id, branch_name, director_name, director_email, can_manage_teacher_passwords, can_edit_create_groups, can_delete_groups, can_manage_vault, can_close_daily_ledger, can_grant_discounts, can_delete_students, can_refund_fees, can_edit_room_capacity, updated_at)
            VALUES (:b_id, :b_name, :d_name, :d_email, :p1, :p2, :p3, :p4, :p5, :p6, :p7, :p8, :p9, :up_at)
            ON CONFLICT(branch_id) DO UPDATE SET
                director_name = :d_name,
                director_email = :d_email,
                can_manage_teacher_passwords = :p1,
                can_edit_create_groups = :p2,
                can_delete_groups = :p3,
                can_manage_vault = :p4,
                can_close_daily_ledger = :p5,
                can_grant_discounts = :p6,
                can_delete_students = :p7,
                can_refund_fees = :p8,
                can_edit_room_capacity = :p9,
                updated_at = :up_at
        """), {
            "b_id": b_id, "b_name": b_name, "d_name": user.full_name, "d_email": user.email,
            "p1": int(privs.get("can_manage_teacher_passwords", True)),
            "p2": int(privs.get("can_edit_create_groups", True)),
            "p3": int(privs.get("can_delete_groups", False)),
            "p4": int(privs.get("can_manage_vault", True)),
            "p5": int(privs.get("can_close_daily_ledger", True)),
            "p6": int(privs.get("can_grant_discounts", False)),
            "p7": int(privs.get("can_delete_students", False)),
            "p8": int(privs.get("can_refund_fees", False)),
            "p9": int(privs.get("can_edit_room_capacity", True)),
            "up_at": now_str
        })

    db.commit()
    db.refresh(user)
    return {"status": "SUCCESS", "message": "تم تحديث بيانات وحساب مدير الفرع بنجاح"}


@router.delete("/directors/accounts/{director_id}")
def delete_director_account(
    director_id: int,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == director_id, User.role == "branch_director").first()
    if not user:
        raise HTTPException(status_code=404, detail="Director not found")
    if user.branch_id:
        db.execute(text("DELETE FROM director_privileges WHERE branch_id = :b_id"), {"b_id": user.branch_id})
    db.delete(user)
    db.commit()
    return {"status": "SUCCESS", "message": "تم حذف حساب مدير الفرع بنجاح"}


# === Branches Management ===

@router.get("/branches/all")
def list_branches_all(
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_admin_or_director),
    db: Session = Depends(get_db),
):
    query = db.query(Branch).filter(Branch.is_archived.is_(False))
    if not scope.is_global:
        if not scope.allowed_branch_ids:
            return []
        query = query.filter(Branch.id.in_(scope.allowed_branch_ids))
    branches = query.all()
    results = []
    default_images = [
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80"
    ]
    for idx, b in enumerate(branches):
        dir_name = b.director.full_name if b.director else "لم يُحدد بعد"
        img = b.image_url if b.image_url else default_images[idx % len(default_images)]

        # Live counts for this branch
        student_count = db.execute(
            text("SELECT COUNT(*) FROM branch_enrollments WHERE branch_id = :bid"),
            {"bid": b.id}
        ).scalar() or 0

        groups_count = db.execute(
            text("SELECT COUNT(DISTINCT group_code) FROM branch_timetable_slots WHERE branch_id = :bid"),
            {"bid": b.id}
        ).scalar() or 0

        revenue = db.execute(
            text("SELECT COALESCE(SUM(amount), 0) FROM branch_cash_transactions WHERE branch_id = :bid"),
            {"bid": b.id}
        ).scalar() or 0.0

        teachers_count = db.execute(
            text("SELECT COUNT(*) FROM teachers WHERE branch_id = :bid AND is_archived = 0"),
            {"bid": b.id}
        ).scalar() or 0

        agents_count = db.execute(
            text("SELECT COUNT(*) FROM users WHERE branch_id = :bid AND role = 'agent'"),
            {"bid": b.id}
        ).scalar() or 0

        pre_count = db.execute(
            text("SELECT COUNT(*) FROM branch_pre_registrations WHERE branch_id = :bid AND status = 'pending'"),
            {"bid": b.id}
        ).scalar() or 0

        results.append({
            "id": b.id,
            "name": b.name,
            "city": b.city or "الجزائر العاصمة",
            "address": b.address or "",
            "phone": b.phone or "",
            "email": b.email or "",
            "director_id": b.director_id,
            "director": dir_name,
            "capacity": "500 مقعد",
            "vault": f"{float(revenue):,.2f} دج",
            "revenue": float(revenue),
            "students_count": int(student_count),
            "groups_count": int(groups_count),
            "teachers_count": int(teachers_count),
            "agents_count": int(agents_count),
            "pending_pre_count": int(pre_count),
            "image_url": img,
            "google_maps_url": getattr(b, "google_maps_url", "") or "",
            "is_active": b.is_active,
        })
    return results


def generate_unique_branch_code(name: str, db: Session) -> str:
    cleaned = re.sub(r'[^A-Za-z0-9]', '', name).upper()
    prefix = cleaned[:4] if len(cleaned) >= 2 else "BR"
    for _ in range(50):
        candidate = f"{prefix}-{uuid.uuid4().hex[:6].upper()}"
        if not db.query(Branch).filter(Branch.code == candidate).first():
            return candidate
    return f"BR-{int(datetime.now(timezone.utc).timestamp())}"


@router.post("/branches/create")
def create_branch_custom(
    payload: BranchFullPayload,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    clean_name = payload.name.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="يرجى إدخال اسم الفرع الرسمي")

    existing = db.query(Branch).filter(Branch.name == clean_name).first()
    if existing:
        existing.city = payload.city or existing.city
        existing.address = payload.address or existing.address
        existing.phone = payload.phone or existing.phone
        existing.email = payload.email or existing.email
        existing.director_id = payload.director_id
        if payload.image_url:
            existing.image_url = payload.image_url
        if payload.google_maps_url is not None:
            existing.google_maps_url = payload.google_maps_url
        existing.is_archived = False
        existing.is_active = True
        if not existing.code:
            existing.code = generate_unique_branch_code(clean_name, db)
        branch = existing
    else:
        unique_code = generate_unique_branch_code(clean_name, db)
        branch = Branch(
            name=clean_name,
            code=unique_code,
            city=payload.city,
            address=payload.address,
            phone=payload.phone,
            email=payload.email,
            director_id=payload.director_id,
            image_url=payload.image_url,
            google_maps_url=payload.google_maps_url,
            is_active=True
        )
        db.add(branch)
    db.commit()
    db.refresh(branch)

    # Sync director assignment
    if payload.director_id:
        # Link this director to this branch
        db.query(User).filter(User.id == payload.director_id).update({"branch_id": branch.id})
        # Unlink any other branch that had this director
        db.query(Branch).filter(Branch.id != branch.id, Branch.director_id == payload.director_id).update({"director_id": None})
        db.commit()
        db.refresh(branch)

    return {
        "status": "SUCCESS",
        "message": f"تم تدشين فرع {branch.name} بنجاح",
        "branch": {
            "id": branch.id,
            "name": branch.name,
            "city": branch.city,
            "address": branch.address,
            "phone": branch.phone,
            "email": branch.email,
            "director_id": branch.director_id,
            "director": branch.director.full_name if branch.director else (payload.director_name or "لم يحدد بعد"),
            "image_url": branch.image_url,
            "google_maps_url": getattr(branch, "google_maps_url", "") or "",
            "capacity": payload.capacity or "500 مقعد",
            "vault": "0.00 دج"
        }
    }


@router.put("/branches/{branch_id}")
def update_branch_custom(
    branch_id: int,
    payload: BranchFullPayload,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    branch = db.query(Branch).filter(Branch.id == branch_id).first()
    if not branch:
        raise HTTPException(status_code=404, detail="الفرع غير موجود")

    old_director_id = branch.director_id
    clean_name = payload.name.strip()
    if clean_name:
        branch.name = clean_name
    branch.city = payload.city
    branch.address = payload.address
    branch.phone = payload.phone
    branch.email = payload.email
    branch.director_id = payload.director_id
    if payload.image_url is not None:
        branch.image_url = payload.image_url
    if payload.google_maps_url is not None:
        branch.google_maps_url = payload.google_maps_url
    if not branch.code:
        branch.code = generate_unique_branch_code(branch.name, db)
    db.commit()

    # If director changed, unlink previous director's branch_id
    if old_director_id and old_director_id != payload.director_id:
        db.query(User).filter(User.id == old_director_id, User.branch_id == branch.id).update({"branch_id": None})
    
    # If new director assigned, set their branch_id and unlink from any other branch
    if payload.director_id:
        db.query(User).filter(User.id == payload.director_id).update({"branch_id": branch.id})
        db.query(Branch).filter(Branch.id != branch.id, Branch.director_id == payload.director_id).update({"director_id": None})
    
    db.commit()
    db.refresh(branch)

    return {
        "status": "SUCCESS",
        "message": f"تم تحديث بيانات فرع {branch.name} بنجاح",
        "branch": {
            "id": branch.id,
            "name": branch.name,
            "city": branch.city,
            "address": branch.address,
            "phone": branch.phone,
            "email": branch.email,
            "director_id": branch.director_id,
            "director": branch.director.full_name if branch.director else (payload.director_name or "لم يحدد بعد"),
            "image_url": branch.image_url,
            "google_maps_url": getattr(branch, "google_maps_url", "") or "",
            "capacity": payload.capacity or "500 مقعد",
            "vault": "0.00 دج"
        }
    }


@router.delete("/branches/{branch_id}")
def delete_branch_custom(
    branch_id: int,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    branch = db.query(Branch).filter(Branch.id == branch_id).first()
    if not branch:
        raise HTTPException(status_code=404, detail="الفرع غير موجود")
    
    # 1. Unlink users referencing this branch
    db.query(User).filter(User.branch_id == branch.id).update({"branch_id": None})
    
    # 2. Delete privileges associated with this branch
    db.execute(text("DELETE FROM director_privileges WHERE branch_id = :b_id"), {"b_id": branch.id})
    
    # 3. Soft-delete / Archive branch
    branch.is_archived = True
    branch.is_active = False
    branch.director_id = None
    db.commit()
    return {"status": "SUCCESS", "message": f"تم حذف وإلغاء فرع {branch.name} بنجاح"}


# ==========================================
# === Platform Settings (Big Boss) API =====
# ==========================================

class PlatformSettingsPayload(BaseModel):
    admin_name: Optional[str] = None
    admin_email: Optional[str] = None
    admin_current_password: Optional[str] = None
    admin_new_password: Optional[str] = None
    institution_name: Optional[str] = None
    academic_year: Optional[str] = None
    dashboard_lang: Optional[str] = None
    gate_delete_students: Optional[bool] = None
    gate_discount_limit: Optional[bool] = None
    gate_delete_groups: Optional[bool] = None
    gate_refund_fees: Optional[bool] = None
    teacher_payout_methods: Optional[List[dict]] = None
    student_discount_types: Optional[List[dict]] = None

DEFAULT_PAYOUT_METHODS = [
    {"id": "percentage", "name": "1. النسبة المئوية من المقبوضات (%)", "description": "نسبة مئوية من إجمالي تحصيل التلاميذ", "is_active": True},
    {"id": "hourly", "name": "2. التعريفة بالساعة (دج / ساعة)", "description": "احتساب الأجر حسب الساعات المنجزة", "is_active": True},
    {"id": "per_session", "name": "3. التعريفة بالحصة (دج / حصة)", "description": "مبلغ محدد عن كل حصة تدريسية", "is_active": True},
    {"id": "fixed", "name": "4. الراتب الشهري الثابت (دج)", "description": "أجر شهري قار متفق عليه", "is_active": True},
    {"id": "hourly_x_students", "name": "5. بالساعة × عدد التلاميذ", "description": "تعريفة الساعة مضروبة في عدد الطلبة الحاضرين", "is_active": True},
    {"id": "session_x_students", "name": "6. بالحصة × عدد التلاميذ", "description": "تعريفة الحصة مضروبة في عدد الطلبة", "is_active": True},
    {"id": "percentage_per_student", "name": "7. النسبة المئوية لكل تلميذ (%)", "description": "نسبة مئوية محتسبة على اشتراك كل تلميذ", "is_active": True},
    {"id": "fixed_per_student", "name": "8. مبلغ ثابت لكل تلميذ مسجل (دج)", "description": "مبلغ مقطوع عن كل تلميذ مسجل في الفوج", "is_active": True},
]

DEFAULT_DISCOUNT_TYPES = [
    {"id": "sibling", "name": "تخفيض الإخوة", "discount_type": "percent", "value": 15, "is_active": True},
    {"id": "early_bird", "name": "التسجيل المبكر", "discount_type": "percent", "value": 10, "is_active": True},
    {"id": "excellence", "name": "تخفيض المتفوقين", "discount_type": "percent", "value": 20, "is_active": True},
    {"id": "social", "name": "منحة اجتماعية / يتيم", "discount_type": "percent", "value": 50, "is_active": True},
]

@router.get("/settings")
def get_platform_settings(
    current_user: dict = Depends(require_admin_or_director),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    super_admin = db.query(User).filter(User.role == "super_admin").first()
    
    inst_setting = db.query(Setting).filter(Setting.key == "institution_name").first()
    acad_setting = db.query(Setting).filter(Setting.key == "academic_year").first()
    gates_setting = db.query(Setting).filter(Setting.key == "approval_gates").first()
    payout_setting = db.query(Setting).filter(Setting.key == "teacher_payout_methods").first()
    discount_setting = db.query(Setting).filter(Setting.key == "student_discount_types").first()
    
    gates = {}
    if gates_setting and gates_setting.value:
        try:
            gates = json.loads(gates_setting.value)
        except Exception:
            pass

    payout_methods = DEFAULT_PAYOUT_METHODS
    if payout_setting and payout_setting.value:
        try:
            payout_methods = json.loads(payout_setting.value)
        except Exception:
            pass

    discount_types = DEFAULT_DISCOUNT_TYPES
    if discount_setting and discount_setting.value:
        try:
            discount_types = json.loads(discount_setting.value)
        except Exception:
            pass

    return {
        "admin_name": super_admin.full_name if super_admin else "المدير العام والمشرف الأكبر (Big Boss)",
        "admin_email": super_admin.email if super_admin else "admin@fasaha.dz",
        "dashboard_lang": (super_admin.preferred_lang if super_admin and super_admin.preferred_lang else "ar"),
        "institution_name": inst_setting.value if inst_setting else "معهد الفصاحة الدولي للغات الحية والترجمة",
        "academic_year": acad_setting.value if acad_setting else "2026 / 2027",
        "gate_delete_students": gates.get("gate_delete_students", True),
        "gate_discount_limit": gates.get("gate_discount_limit", True),
        "gate_delete_groups": gates.get("gate_delete_groups", False),
        "gate_refund_fees": gates.get("gate_refund_fees", False),
        "teacher_payout_methods": payout_methods,
        "student_discount_types": discount_types,
    }

@router.put("/settings")
def update_platform_settings(
    payload: PlatformSettingsPayload,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    super_admin = db.query(User).filter(User.role == "super_admin").first()
    if not super_admin:
        super_admin = db.query(User).first()

    if super_admin:
        if payload.admin_name and payload.admin_name.strip():
            super_admin.full_name = payload.admin_name.strip()
        if payload.admin_email and payload.admin_email.strip():
            super_admin.email = payload.admin_email.strip()
        if payload.dashboard_lang:
            super_admin.preferred_lang = payload.dashboard_lang
        if payload.admin_new_password and payload.admin_new_password.strip():
            new_pwd = payload.admin_new_password.strip()
            if len(new_pwd) < 6:
                raise HTTPException(status_code=400, detail="كلمة المرور الجديدة يجب أن تتكون من 6 أحرف على الأقل.")
            if not payload.admin_current_password or not verify_password(payload.admin_current_password, super_admin.password_hash):
                raise HTTPException(status_code=403, detail="كلمة المرور الحالية للمدير العام غير صحيحة أو مفقودة.")
            super_admin.password_hash = hash_password(new_pwd)
        db.commit()
        db.refresh(super_admin)

    if payload.institution_name:
        inst_s = db.query(Setting).filter(Setting.key == "institution_name").first()
        if inst_s:
            inst_s.value = payload.institution_name.strip()
        else:
            db.add(Setting(key="institution_name", value=payload.institution_name.strip()))
        db.commit()

    gates = {
        "gate_delete_students": payload.gate_delete_students if payload.gate_delete_students is not None else True,
        "gate_discount_limit": payload.gate_discount_limit if payload.gate_discount_limit is not None else True,
        "gate_delete_groups": payload.gate_delete_groups if payload.gate_delete_groups is not None else False,
        "gate_refund_fees": payload.gate_refund_fees if payload.gate_refund_fees is not None else False,
    }
    gates_s = db.query(Setting).filter(Setting.key == "approval_gates").first()
    if gates_s:
        gates_s.value = json.dumps(gates)
    else:
        db.add(Setting(key="approval_gates", value=json.dumps(gates)))

    if payload.teacher_payout_methods is not None:
        pm_s = db.query(Setting).filter(Setting.key == "teacher_payout_methods").first()
        if pm_s:
            pm_s.value = json.dumps(payload.teacher_payout_methods, ensure_ascii=False)
        else:
            db.add(Setting(key="teacher_payout_methods", value=json.dumps(payload.teacher_payout_methods, ensure_ascii=False)))

    if payload.student_discount_types is not None:
        dt_s = db.query(Setting).filter(Setting.key == "student_discount_types").first()
        if dt_s:
            dt_s.value = json.dumps(payload.student_discount_types, ensure_ascii=False)
        else:
            db.add(Setting(key="student_discount_types", value=json.dumps(payload.student_discount_types, ensure_ascii=False)))

    db.commit()

    return {
        "status": "SUCCESS",
        "message": "تم حفظ جميع الإعدادات العامة والخاصة بالمنصة في قاعدة البيانات بنجاح",
        "admin_name": super_admin.full_name if super_admin else payload.admin_name,
        "admin_email": super_admin.email if super_admin else payload.admin_email,
        "dashboard_lang": super_admin.preferred_lang if super_admin else payload.dashboard_lang,
    }


# ==========================================
# === Public Filters Management API =======
# ==========================================

class FilterItemPayload(BaseModel):
    code: str
    label_ar: str
    label_en: Optional[str] = None
    color_tag: Optional[str] = "purple"
    is_active: Optional[bool] = True
    sort_order: Optional[int] = 0

@router.get("/filters")
def list_filters(db: Session = Depends(get_db)):
    init_approvals_schema(db)
    rows = db.execute(text("SELECT id, code, label_ar, label_en, color_tag, is_active, sort_order FROM public_filters ORDER BY sort_order ASC, id ASC")).fetchall()
    return [
        {
            "id": r[0],
            "code": r[1],
            "label": r[2],
            "label_ar": r[2],
            "label_en": r[3] or r[2],
            "color_tag": r[4],
            "is_active": bool(r[5]),
            "sort_order": r[6],
        }
        for r in rows
    ]

@router.post("/filters")
def create_filter(
    payload: FilterItemPayload,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    code = payload.code.strip().upper()
    existing = db.execute(text("SELECT id FROM public_filters WHERE code = :code"), {"code": code}).fetchone()
    if existing:
        raise HTTPException(status_code=400, detail=f"كود الفلتر '{code}' مسجل مسبقاً")
    
    db.execute(text("""
        INSERT INTO public_filters (code, label_ar, label_en, color_tag, is_active, sort_order)
        VALUES (:code, :l_ar, :l_en, :color, :active, :sort)
    """), {
        "code": code,
        "l_ar": payload.label_ar.strip(),
        "l_en": payload.label_en.strip() if payload.label_en else payload.label_ar.strip(),
        "color": payload.color_tag or "purple",
        "active": int(payload.is_active if payload.is_active is not None else True),
        "sort": payload.sort_order or 0,
    })
    db.commit()
    return {"status": "SUCCESS", "message": f"تمت إضافة الفلتر '{payload.label_ar}' بنجاح"}

@router.put("/filters/{filter_id}")
def update_filter(
    filter_id: int,
    payload: FilterItemPayload,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    db.execute(text("""
        UPDATE public_filters
        SET code = :code, label_ar = :l_ar, label_en = :l_en, color_tag = :color, is_active = :active, sort_order = :sort
        WHERE id = :id
    """), {
        "id": filter_id,
        "code": payload.code.strip().upper(),
        "l_ar": payload.label_ar.strip(),
        "l_en": payload.label_en.strip() if payload.label_en else payload.label_ar.strip(),
        "color": payload.color_tag or "purple",
        "active": int(payload.is_active if payload.is_active is not None else True),
        "sort": payload.sort_order or 0,
    })
    db.commit()
    return {"status": "SUCCESS", "message": "تم تحديث الفلتر بنجاح"}

@router.delete("/filters/{filter_id}")
def delete_filter(
    filter_id: int,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    db.execute(text("DELETE FROM public_filters WHERE id = :id"), {"id": filter_id})
    db.commit()
    return {"status": "SUCCESS", "message": "تم حذف الفلتر بنجاح"}


# ==========================================
# === Testimonials (Reviews) Management ====
# ==========================================

class TestimonialPayload(BaseModel):
    student_name: str
    role_title: str
    branch_city: str
    comment: str
    rating: Optional[int] = 5
    avatar_initials: Optional[str] = None
    is_active: Optional[bool] = True

@router.get("/testimonials")
def list_testimonials_admin(db: Session = Depends(get_db)):
    init_approvals_schema(db)
    rows = db.execute(text("SELECT id, student_name, role_title, branch_city, comment, rating, avatar_initials, is_active, created_at FROM testimonials ORDER BY id DESC")).fetchall()
    return [
        {
            "id": r[0],
            "name": r[1],
            "student_name": r[1],
            "role": r[2],
            "role_title": r[2],
            "branch": r[3],
            "branch_city": r[3],
            "comment": r[4],
            "rating": r[5],
            "avatar_initials": r[6],
            "is_active": bool(r[7]),
            "created_at": r[8],
        }
        for r in rows
    ]

@router.post("/testimonials")
def create_testimonial(
    payload: TestimonialPayload,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    initials = payload.avatar_initials or "".join([w[0] for w in payload.student_name.strip().split()][:2])
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    db.execute(text("""
        INSERT INTO testimonials (student_name, role_title, branch_city, comment, rating, avatar_initials, is_active, created_at)
        VALUES (:s_name, :r_title, :b_city, :comment, :rating, :initials, :active, :created_at)
    """), {
        "s_name": payload.student_name.strip(),
        "r_title": payload.role_title.strip(),
        "b_city": payload.branch_city.strip(),
        "comment": payload.comment.strip(),
        "rating": payload.rating or 5,
        "initials": initials,
        "active": int(payload.is_active if payload.is_active is not None else True),
        "created_at": now_str,
    })
    db.commit()
    return {"status": "SUCCESS", "message": f"تمت إضافة رأي الطالب {payload.student_name} بنجاح"}

@router.put("/testimonials/{t_id}")
def update_testimonial(
    t_id: int,
    payload: TestimonialPayload,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    initials = payload.avatar_initials or "".join([w[0] for w in payload.student_name.strip().split()][:2])
    db.execute(text("""
        UPDATE testimonials
        SET student_name = :s_name, role_title = :r_title, branch_city = :b_city, comment = :comment, rating = :rating, avatar_initials = :initials, is_active = :active
        WHERE id = :id
    """), {
        "id": t_id,
        "s_name": payload.student_name.strip(),
        "r_title": payload.role_title.strip(),
        "b_city": payload.branch_city.strip(),
        "comment": payload.comment.strip(),
        "rating": payload.rating or 5,
        "initials": initials,
        "active": int(payload.is_active if payload.is_active is not None else True),
    })
    db.commit()
    return {"status": "SUCCESS", "message": "تم تحديث رأي الطالب بنجاح"}

@router.delete("/testimonials/{t_id}")
def delete_testimonial(
    t_id: int,
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    db.execute(text("DELETE FROM testimonials WHERE id = :id"), {"id": t_id})
    db.commit()
    return {"status": "SUCCESS", "message": "تم حذف رأي الطالب بنجاح"}


# === Central Big Boss Stats & Comprehensive Network Oversight ===
@router.get("/central-overview")
def get_central_overview(
    current_user: dict = Depends(require_admin_or_director),
    db: Session = Depends(get_db),
):
    from app.routes.branch_portal import init_branch_portal_schema

    init_approvals_schema(db)
    init_branch_portal_schema(db)

    # 1. Branches count
    total_branches = db.query(Branch).filter(Branch.is_archived.is_(False)).count()

    # 2. Total students enrolled across network
    total_students = db.execute(text("SELECT COUNT(*) FROM branch_enrollments")).scalar() or 0
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    new_inscriptions_today = db.execute(
        text("SELECT COUNT(*) FROM branch_enrollments WHERE created_at LIKE :today"),
        {"today": f"{today_str}%"}
    ).scalar() or 0

    # 3. Pending pre-registrations
    pending_pre = db.execute(
        text("SELECT COUNT(*) FROM branch_pre_registrations WHERE status = 'pending'")
    ).scalar() or 0

    # 4. Total teachers & agents
    total_teachers = db.query(Teacher).filter(Teacher.is_archived.is_(False)).count()
    total_agents = db.query(User).filter(User.role == "agent").count()
    total_directors = db.query(User).filter(User.role.in_(["branch_director", "director"])).count()

    # 5. Active groups
    active_groups = db.execute(
        text("SELECT COUNT(DISTINCT group_code) FROM branch_timetable_slots")
    ).scalar() or 0

    # 6. Global receipts, cash & debts
    total_revenue = db.execute(
        text("SELECT COALESCE(SUM(amount), 0) FROM branch_cash_transactions")
    ).scalar() or 0.0

    today_revenue = db.execute(
        text("SELECT COALESCE(SUM(amount), 0) FROM branch_cash_transactions WHERE created_at LIKE :today"),
        {"today": f"{today_str}%"}
    ).scalar() or 0.0

    total_debts = db.execute(
        text("SELECT COALESCE(SUM(fee_amount - paid_amount), 0) FROM branch_enrollments WHERE paid_amount < fee_amount")
    ).scalar() or 0.0

    total_unpaid_count = db.execute(
        text("SELECT COUNT(*) FROM branch_enrollments WHERE paid_amount < fee_amount")
    ).scalar() or 0

    # 7. Total Fund Transfers
    total_transfers_count = db.execute(text("SELECT COUNT(*) FROM branch_fund_transfers")).scalar() or 0
    total_transfers_amount = db.execute(
        text("SELECT COALESCE(SUM(handover_amount), 0) FROM branch_fund_transfers WHERE status = 'confirmed'")
    ).scalar() or 0.0

    # 8. Pending Approvals
    pending_approvals = db.execute(
        text("SELECT COUNT(*) FROM approval_requests WHERE status = 'pending'")
    ).scalar() or 0

    return {
        "total_branches": total_branches,
        "total_students": total_students,
        "new_inscriptions_today": new_inscriptions_today,
        "pending_preinscriptions": pending_pre,
        "total_teachers": total_teachers,
        "total_agents": total_agents,
        "total_directors": total_directors,
        "active_groups": active_groups,
        "total_revenue": float(total_revenue),
        "today_revenue": float(today_revenue),
        "total_debts": float(total_debts),
        "total_unpaid_count": total_unpaid_count,
        "total_transfers_count": total_transfers_count,
        "total_transfers_amount": float(total_transfers_amount),
        "pending_approvals": pending_approvals,
    }


@router.get("/central-transfers")
def list_central_fund_transfers(
    current_user: dict = Depends(require_admin_or_director),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    rows = db.execute(
        text("SELECT * FROM branch_fund_transfers ORDER BY id DESC")
    ).mappings().all()

    return [
        {
            "id": r["id"],
            "branchId": r["branch_id"],
            "branchName": r["branch_name"],
            "referenceNum": r["reference_num"],
            "senderName": r["sender_name"],
            "senderRole": r["sender_role"],
            "receiverName": r["receiver_name"],
            "receiverRole": r["receiver_role"],
            "transferType": r["transfer_type"],
            "handoverAmount": r["handover_amount"],
            "centralDepositAmount": r["central_deposit_amount"],
            "motif": r["motif"],
            "status": r["status"],
            "createdAt": r["created_at"],
        }
        for r in rows
    ]


@router.put("/central-transfers/{transfer_id}/status")
def update_central_transfer_status(
    transfer_id: int,
    status: str = Query(..., description="confirmed | pending | contested | cancelled"),
    notes: Optional[str] = Query(None),
    current_user: dict = Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    init_approvals_schema(db)
    row = db.execute(text("SELECT * FROM branch_fund_transfers WHERE id = :id"), {"id": transfer_id}).mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="حركة التحويل المالي غير موجودة.")

    note_msg = f" - [قرار الإدارة المركزية: {status} - {notes}]" if notes else f" - [قرار الإدارة المركزية: {status}]"
    new_motif = (row["motif"] or "") + note_msg

    db.execute(
        text("UPDATE branch_fund_transfers SET status = :st, motif = :m WHERE id = :id"),
        {"id": transfer_id, "st": status, "m": new_motif}
    )
    db.commit()

    return {"status": "SUCCESS", "message": f"تم تحديث حالة محضر التحويل إلى '{status}' بنجاح!"}


