from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import html
import json
import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.db.session import get_db
from app.core.branch_scope import BranchScope, get_branch_scope
from app.core.exceptions import PermissionDeniedError
from app.core.permissions import Action, check_role_permission
from app.core.security import get_current_user_payload, hash_password
from app.models.branch import Branch
from app.models.user import User
from app.models.room import Room
from app.models.teacher import Teacher
from app.models.setting import Setting
from app.services.user_service import user_service


def require_branch_portal_access(
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(get_current_user_payload),
) -> dict:
    """Require authenticated branch staff or admin role for branch portal endpoints."""
    if current_user.get("role") not in ("super_admin", "branch_director", "director", "agent"):
        raise PermissionDeniedError(message_key="permission_denied")
    return current_user


def require_branch_director(
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(get_current_user_payload),
) -> dict:
    """Require super_admin or branch_director for sensitive branch operations."""
    if current_user.get("role") not in ("super_admin", "branch_director", "director"):
        raise PermissionDeniedError(message_key="permission_denied")
    return current_user


def require_group_manage_permission(
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(get_current_user_payload),
) -> dict:
    """Allow super_admin, branch_director, or an agent explicitly granted groups:create / set_capacity."""
    role = current_user.get("role")
    if role in ("super_admin", "branch_director", "director"):
        return current_user
    custom_perms = current_user.get("custom_permissions", [])
    if (
        check_role_permission(role, "groups", Action.CREATE, custom_perms)
        or check_role_permission(role, "groups", Action.SET_CAPACITY, custom_perms)
    ):
        return current_user
    raise PermissionDeniedError(
        message_key="permission_denied",
        details="Vous n'avez pas la permission de créer ou modifier l'effectif d'un groupe.",
    )


def ensure_branch_group_capacity(db: Session, branch_id: int, group_code: str) -> None:
    """Raise 409 Conflict if the target group has reached its max_capacity."""
    clean_code = (group_code or "").strip()
    if not clean_code:
        return
    slot_cap = db.execute(
        text(
            "SELECT MIN(max_capacity) FROM branch_timetable_slots "
            "WHERE branch_id = :bid AND group_code = :gcode AND is_active = 1"
        ),
        {"bid": branch_id, "gcode": clean_code},
    ).scalar()
    if slot_cap is None:
        return
    max_cap = int(slot_cap)
    active_enrolled = db.execute(
        text(
            "SELECT COUNT(*) FROM branch_enrollments "
            "WHERE branch_id = :bid AND group_code = :gcode AND COALESCE(status, 'active') != 'cancelled'"
        ),
        {"bid": branch_id, "gcode": clean_code},
    ).scalar() or 0
    if int(active_enrolled) >= max_cap:
        raise HTTPException(
            status_code=409,
            detail=f"تم بلوغ الطاقة الاستيعابية القصوى للفوج {clean_code} ({active_enrolled}/{max_cap}). لا يمكن إضافة طالب جديد.",
        )


router = APIRouter(
    prefix="/branch-portal",
    tags=["Branch Portal Operations & Management"],
    dependencies=[Depends(require_branch_portal_access)],
)


# Initialize branch portal schema
def init_branch_portal_schema(db: Session):
    try:
        db.execute(text("ALTER TABLE rooms ADD COLUMN room_code TEXT;"))
        db.commit()
    except Exception:
        pass
    try:
        db.execute(text("ALTER TABLE rooms ADD COLUMN floor TEXT;"))
        db.commit()
    except Exception:
        pass
    try:
        db.execute(text("ALTER TABLE rooms ADD COLUMN equipment TEXT;"))
        db.commit()
    except Exception:
        pass

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS branch_timetable_slots (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            branch_id INTEGER NOT NULL,
            day TEXT NOT NULL,
            weekday INTEGER DEFAULT 0,
            group_code TEXT NOT NULL,
            subject_name TEXT NOT NULL,
            subject_category TEXT NOT NULL,
            teacher_name TEXT NOT NULL,
            teacher_id INTEGER,
            room_name TEXT NOT NULL,
            room_id INTEGER,
            start_time TEXT NOT NULL,
            end_time TEXT NOT NULL,
            time_range TEXT NOT NULL,
            enrolled_students INTEGER DEFAULT 0,
            max_capacity INTEGER DEFAULT 16,
            level_badge TEXT DEFAULT 'B1',
            duration_hours REAL DEFAULT 2.0,
            is_active BOOLEAN DEFAULT 1,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
    """))

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS branch_cash_transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            branch_id INTEGER NOT NULL,
            receipt_number TEXT NOT NULL,
            student_name TEXT NOT NULL,
            course_title TEXT NOT NULL,
            cashier_name TEXT NOT NULL,
            amount REAL NOT NULL,
            payment_method TEXT NOT NULL,
            type TEXT DEFAULT 'new_enrollment',
            status TEXT DEFAULT 'verified',
            notes TEXT,
            created_at TEXT NOT NULL
        );
    """))

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS branch_fund_transfers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            branch_id INTEGER NOT NULL,
            branch_name TEXT NOT NULL,
            reference_num TEXT NOT NULL UNIQUE,
            sender_name TEXT NOT NULL,
            sender_role TEXT NOT NULL,
            receiver_name TEXT NOT NULL,
            receiver_role TEXT NOT NULL,
            transfer_type TEXT NOT NULL DEFAULT 'handover',
            handover_amount REAL NOT NULL DEFAULT 0,
            central_deposit_amount REAL NOT NULL DEFAULT 0,
            motif TEXT,
            status TEXT NOT NULL DEFAULT 'confirmed',
            created_at TEXT NOT NULL
        );
    """))

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS branch_admissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            branch_id INTEGER NOT NULL,
            reg_number TEXT NOT NULL,
            student_name TEXT NOT NULL,
            track_name TEXT NOT NULL,
            group_code TEXT,
            phone TEXT,
            fee_amount REAL NOT NULL,
            payment_status TEXT DEFAULT 'paid',
            doc_status TEXT DEFAULT 'complete',
            created_at TEXT NOT NULL
        );
    """))

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS branch_enrollments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            branch_id INTEGER NOT NULL,
            matricule TEXT NOT NULL,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            full_name TEXT NOT NULL,
            gender TEXT DEFAULT 'ذكر',
            school_level TEXT,
            student_phone TEXT,
            parent_name TEXT,
            parent_phone TEXT,
            address TEXT,
            track_name TEXT NOT NULL,
            group_code TEXT NOT NULL,
            group_name TEXT,
            teacher_name TEXT,
            fee_amount REAL NOT NULL DEFAULT 3500.0,
            paid_amount REAL DEFAULT 3500.0,
            payment_status TEXT DEFAULT 'paid',
            payment_method TEXT DEFAULT 'cash',
            status TEXT DEFAULT 'active',
            attendance_rate INTEGER DEFAULT 100,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
    """))

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS branch_attendance_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            branch_id INTEGER NOT NULL,
            group_code TEXT NOT NULL,
            session_date TEXT NOT NULL,
            session_number INTEGER DEFAULT 1,
            theme_notes TEXT,
            enrollment_id INTEGER,
            student_name TEXT NOT NULL,
            student_matricule TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'present',
            remarks TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
    """))

    try:
        db.execute(text("ALTER TABLE branch_enrollments ADD COLUMN docs_checklist TEXT;"))
        db.commit()
    except Exception:
        pass
    try:
        db.execute(text("ALTER TABLE branch_enrollments ADD COLUMN doc_status TEXT DEFAULT 'pending';"))
        db.commit()
    except Exception:
        pass

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS branch_pre_registrations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            branch_id INTEGER NOT NULL,
            pre_code TEXT NOT NULL UNIQUE,
            student_name TEXT NOT NULL,
            phone TEXT,
            parent_phone TEXT,
            track_name TEXT NOT NULL,
            group_code TEXT NOT NULL,
            fee_amount REAL DEFAULT 3500.0,
            status TEXT NOT NULL DEFAULT 'pending',
            notes TEXT,
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL
        );
    """))

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS branch_exams (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            branch_id INTEGER NOT NULL,
            exam_title TEXT NOT NULL,
            track_name TEXT NOT NULL,
            group_code TEXT NOT NULL,
            exam_type TEXT NOT NULL DEFAULT 'تقييم مرحلي',
            exam_date TEXT NOT NULL,
            total_marks REAL DEFAULT 20.0,
            teacher_name TEXT,
            status TEXT DEFAULT 'scheduled',
            created_at TEXT NOT NULL
        );
    """))

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS branch_exam_results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            exam_id INTEGER NOT NULL,
            enrollment_id INTEGER,
            student_name TEXT NOT NULL,
            student_matricule TEXT NOT NULL,
            score REAL NOT NULL DEFAULT 0.0,
            max_score REAL DEFAULT 20.0,
            appreciation TEXT DEFAULT 'مستحسن',
            status TEXT DEFAULT 'graded',
            teacher_notes TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
    """))
    db.commit()

    # Seed initial pre-registrations if table is empty
    pre_count = db.execute(text("SELECT COUNT(*) FROM branch_pre_registrations WHERE branch_id = 1")).scalar()
    if not pre_count or pre_count == 0:
        db.execute(text("""
            INSERT INTO branch_pre_registrations (
                branch_id, pre_code, student_name, phone, parent_phone, track_name, group_code, fee_amount, status, notes, created_at, expires_at
            ) VALUES 
            (1, 'PRE-2026-1042', 'ياسين بوقرة', '0551234567', '0661234567', 'اللغة الإنجليزية للكبار B1', 'ENG-B1-G1', 3500.0, 'pending', 'حجز أولي عبر الموقع الإلكتروني - مهلة 48 ساعة للتأكيد', datetime('now'), datetime('now', '+48 hours')),
            (1, 'PRE-2026-1043', 'إيناس بن سالم', '0772345678', '0552345678', 'اللغة الفرنسية DELF B2', 'FR-B2-G1', 4000.0, 'pending', 'حجز عبر الهاتف بشباك الاستقبال - بانتظار تسديد الرسوم', datetime('now', '-5 hours'), datetime('now', '+43 hours')),
            (1, 'PRE-2026-1044', 'عبد الرؤوف عماري', '0663456789', '0773456789', 'دروس دعم رياضيات 3 ع ت', 'MATH-3AS-G2', 3000.0, 'pending', 'تسجيل أولي لحضور الحصة التجريبية ودفع الاشتراك', datetime('now', '-12 hours'), datetime('now', '+36 hours'));
        """))
        db.commit()



# Pydantic Schemas
class RoomCreatePayload(BaseModel):
    branch_id: int
    name: str
    capacity: int = 16
    room_code: Optional[str] = None
    floor: Optional[str] = "الطابق الأرضي"
    equipment: Optional[str] = "مجهزة بمكيف وشاشة تفاعلية"


class RoomUpdatePayload(BaseModel):
    name: Optional[str] = None
    capacity: Optional[int] = None
    room_code: Optional[str] = None
    floor: Optional[str] = None
    equipment: Optional[str] = None


class TimetableSlotPayload(BaseModel):
    branch_id: int
    day: str
    group_code: str
    subject_name: str
    subject_category: str = "english"
    teacher_name: str
    teacher_id: Optional[int] = None
    room_name: str
    room_id: Optional[int] = None
    start_time: str
    end_time: str
    time_range: Optional[str] = None
    enrolled_students: int = 0
    max_capacity: int = 16
    level_badge: str = "B1"
    duration_hours: float = 2.0


class BatchTimetableSlotsPayload(BaseModel):
    slots: List[TimetableSlotPayload]


class CashTransactionCreatePayload(BaseModel):
    branch_id: int
    receipt_number: Optional[str] = None
    student_name: str
    course_title: str
    cashier_name: str = "أمين الصندوق"
    amount: float = Field(..., gt=0)
    payment_method: str = "cash"
    type: str = "new_enrollment"
    status: str = "verified"
    notes: Optional[str] = None


class CashTransactionUpdatePayload(BaseModel):
    student_name: Optional[str] = None
    course_title: Optional[str] = None
    amount: Optional[float] = Field(default=None, gt=0)
    payment_method: Optional[str] = None
    notes: Optional[str] = None


class FundTransferCreatePayload(BaseModel):
    branch_id: int
    branch_name: Optional[str] = "الشلف - فرع الشطية"
    sender_name: str
    sender_role: str = "أمين الصباح"
    receiver_name: str
    receiver_role: str = "أمين المساء"
    transfer_type: str = "handover"
    handover_amount: float = Field(default=0.0, ge=0)
    central_deposit_amount: float = Field(default=0.0, ge=0)
    motif: Optional[str] = "تسليم واستلام العهدة اليومية وإيداع الخزينة"
    status: Optional[str] = "confirmed"
    notes: Optional[str] = None


class AgentCreatePayload(BaseModel):
    branch_id: int
    full_name: str
    email: str
    password: str
    phone: Optional[str] = None
    permissions: Optional[Dict[str, Any]] = None


class AgentUpdatePayload(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    phone: Optional[str] = None
    is_active: Optional[bool] = None
    branch_id: Optional[int] = None
    permissions: Optional[Dict[str, Any]] = None


class TransferStatusUpdatePayload(BaseModel):
    status: str  # confirmed, pending, contested, cancelled
    notes: Optional[str] = None



class AdmissionCreatePayload(BaseModel):
    branch_id: int
    student_name: str
    track_name: str
    group_code: Optional[str] = None
    phone: Optional[str] = None
    fee_amount: float = 25000.0
    payment_status: str = "paid"
    doc_status: str = "complete"


class SubjectColorItem(BaseModel):
    code: str
    nameAr: str
    color: str
    bgClass: Optional[str] = None
    badgeClass: Optional[str] = None


class BranchSettingsUpdatePayload(BaseModel):
    branch_id: int
    branch_name: Optional[str] = None
    city: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    capacity: Optional[str] = None
    google_maps_url: Optional[str] = None
    director_name: Optional[str] = None
    director_username: Optional[str] = None
    director_phone: Optional[str] = None
    director_password: Optional[str] = None
    working_hours: Optional[str] = None
    emergency_phone: Optional[str] = None
    default_room_cap: Optional[str] = None
    auto_sms_template: Optional[str] = None
    receipt_footer: Optional[str] = None
    user_email: Optional[str] = None


class EnrollmentCreatePayload(BaseModel):
    branch_id: int
    matricule: Optional[str] = None
    first_name: str
    last_name: str
    gender: Optional[str] = "ذكر"
    school_level: Optional[str] = "ثانوي"
    student_phone: Optional[str] = None
    parent_name: Optional[str] = None
    parent_phone: Optional[str] = None
    address: Optional[str] = None
    track_name: str
    group_code: str
    group_name: Optional[str] = None
    teacher_name: Optional[str] = None
    fee_amount: float = Field(default=3500.0, ge=0)
    paid_amount: float = Field(default=3500.0, ge=0)
    payment_status: str = "paid"
    payment_method: str = "cash"
    status: str = "active"
    docs_checklist: Optional[str] = '{"id_card":false,"photos":false,"form":false,"school_cert":false}'
    doc_status: Optional[str] = "pending"


class EnrollmentUpdatePayload(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    gender: Optional[str] = None
    school_level: Optional[str] = None
    student_phone: Optional[str] = None
    parent_name: Optional[str] = None
    parent_phone: Optional[str] = None
    address: Optional[str] = None
    track_name: Optional[str] = None
    group_code: Optional[str] = None
    group_name: Optional[str] = None
    teacher_name: Optional[str] = None
    fee_amount: Optional[float] = Field(default=None, ge=0)
    paid_amount: Optional[float] = Field(default=None, ge=0)
    payment_status: Optional[str] = None
    payment_method: Optional[str] = None
    status: Optional[str] = None
    docs_checklist: Optional[str] = None
    doc_status: Optional[str] = None


class PreRegistrationCreatePayload(BaseModel):
    branch_id: int
    student_name: str
    phone: Optional[str] = None
    parent_phone: Optional[str] = None
    track_name: str
    group_code: str
    fee_amount: float = Field(default=3500.0, ge=0)
    notes: Optional[str] = None


class PreRegistrationConfirmPayload(BaseModel):
    paid_amount: float = Field(default=3500.0, ge=0)
    payment_method: str = "cash"
    cashier_name: str = "سفيان بن عمار (عون إداري)"
    gender: Optional[str] = "ذكر"
    school_level: Optional[str] = "ثانوي"
    notes: Optional[str] = None


class InstallmentPaymentPayload(BaseModel):
    amount: float = Field(..., gt=0)
    payment_method: str = "cash"
    cashier_name: str = "سفيان بن عمار (عون إداري)"
    notes: Optional[str] = None


class StudentDocumentsUpdatePayload(BaseModel):
    docs_checklist: Optional[str] = None
    doc_status: Optional[str] = None
    doc_notes: Optional[str] = None
    send_notification: Optional[bool] = False



class AttendanceRecordItem(BaseModel):
    enrollment_id: Optional[int] = None
    student_name: str
    student_matricule: str
    status: str = "present"  # present / absent / late / justified
    remarks: Optional[str] = None


class AttendanceSavePayload(BaseModel):
    branch_id: int
    group_code: str
    session_date: str
    session_number: int = 1
    theme_notes: Optional[str] = None
    records: List[AttendanceRecordItem]


class ExamCreatePayload(BaseModel):
    branch_id: int
    exam_title: str
    track_name: str
    group_code: str
    exam_type: str = "تقييم مرحلي"
    exam_date: str
    total_marks: float = 20.0
    teacher_name: Optional[str] = None


class ExamGradeItem(BaseModel):
    enrollment_id: Optional[int] = None
    student_name: str
    student_matricule: str
    score: float = 0.0
    max_score: float = 20.0
    appreciation: Optional[str] = "مستحسن"
    teacher_notes: Optional[str] = None


class ExamResultsSavePayload(BaseModel):
    exam_id: int
    grades: List[ExamGradeItem]


# Helper to calculate duration in hours from start_time and end_time (e.g. "13:30", "15:30")
def compute_duration(start: str, end: str) -> float:
    try:
        sh, sm = map(int, start.split(":"))
        eh, em = map(int, end.split(":"))
        mins = (eh * 60 + em) - (sh * 60 + sm)
        return round(max(0.5, mins / 60.0), 2)
    except Exception:
        return 2.0


DEFAULT_SUBJECT_COLORS = [
    {"code": "english", "nameAr": "اللغة الإنجليزية", "color": "sky", "bgClass": "border-sky-500/40 bg-sky-950/40 text-sky-100", "badgeClass": "bg-sky-500 text-white"},
    {"code": "french", "nameAr": "اللغة الفرنسية", "color": "purple", "bgClass": "border-purple-500/40 bg-purple-950/40 text-purple-100", "badgeClass": "bg-purple-600 text-white"},
    {"code": "german", "nameAr": "اللغة الألمانية", "color": "amber", "bgClass": "border-amber-500/40 bg-amber-950/40 text-amber-100", "badgeClass": "bg-amber-600 text-white"},
    {"code": "spanish", "nameAr": "اللغة الإسبانية", "color": "emerald", "bgClass": "border-emerald-500/40 bg-emerald-950/40 text-emerald-100", "badgeClass": "bg-emerald-600 text-white"},
    {"code": "turkish", "nameAr": "اللغة التركية", "color": "red", "bgClass": "border-red-500/40 bg-red-950/40 text-red-100", "badgeClass": "bg-red-600 text-white"},
    {"code": "italian", "nameAr": "اللغة الإيطالية", "color": "teal", "bgClass": "border-teal-500/40 bg-teal-950/40 text-teal-100", "badgeClass": "bg-teal-600 text-white"},
    {"code": "tutoring", "nameAr": "دروس الدعم والتقوية", "color": "indigo", "bgClass": "border-indigo-500/40 bg-indigo-950/40 text-indigo-100", "badgeClass": "bg-indigo-600 text-white"}
]


# ==========================================
# 1. Branch Context Endpoint (Dynamic Info)
# ==========================================
@router.get("/context")
def get_branch_context(
    branch_id: Optional[int] = Query(None),
    user_email: Optional[str] = Query(None),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db)
):
    init_branch_portal_schema(db)

    # 1. Resolve branch
    branch: Optional[Branch] = None
    user: Optional[User] = None

    if user_email and scope.is_global:
        user = db.query(User).filter(User.email == user_email.strip()).first()
        if user and user.branch_id:
            branch = db.query(Branch).filter(Branch.id == user.branch_id, Branch.is_archived.is_(False)).first()

    if not branch and branch_id:
        scope.ensure_access(branch_id)
        branch = db.query(Branch).filter(Branch.id == branch_id, Branch.is_archived.is_(False)).first()

    if not branch and not scope.is_global and scope.allowed_branch_ids:
        branch = db.query(Branch).filter(Branch.id == scope.allowed_branch_ids[0], Branch.is_archived.is_(False)).first()

    if not branch and scope.is_global:
        # Default to first active branch for super_admin
        branch = db.query(Branch).filter(Branch.is_archived.is_(False)).first()

    if not branch:
        raise HTTPException(status_code=404, detail="No active branches found.")

    # 2. Get Director info
    director_name = "لم يحدد بعد"
    director_username = ""
    director_phone = ""
    director_id = branch.director_id

    if director_id:
        dir_user = db.query(User).filter(User.id == director_id).first()
        if dir_user:
            director_name = dir_user.full_name
            director_username = dir_user.email.split("@")[0] if dir_user.email else ""
            director_phone = dir_user.phone or ""
    elif user and user.role in ["branch_director", "supervisor"]:
        director_name = user.full_name
        director_username = user.email.split("@")[0] if user.email else ""
        director_phone = user.phone or ""
        director_id = user.id

    # 3. Extra branch configuration from settings
    config_setting = db.query(Setting).filter(Setting.key == f"branch_config_{branch.id}").first()
    extra_config = {}
    if config_setting and config_setting.value:
        try:
            extra_config = json.loads(config_setting.value)
        except Exception:
            pass

    # 4. Get metrics counts for this branch
    rooms_count = db.query(Room).filter(Room.branch_id == branch.id, Room.is_archived.is_(False)).count()
    slots_count = db.execute(
        text("SELECT COUNT(*) FROM branch_timetable_slots WHERE branch_id = :bid AND is_active = 1"),
        {"bid": branch.id}
    ).scalar() or 0
    teachers_count = db.query(Teacher).filter(Teacher.branch_id == branch.id, Teacher.is_archived.is_(False)).count()
    
    # All branches for switcher
    all_branches = [
        {"id": b.id, "name": b.name, "city": b.city, "phone": b.phone, "address": b.address}
        for b in db.query(Branch).filter(Branch.is_archived.is_(False)).all()
    ]

    return {
        "branch": {
            "id": branch.id,
            "name": branch.name,
            "city": branch.city,
            "address": branch.address or "المقر المعتمد للفرع",
            "phone": branch.phone or "",
            "email": branch.email or "",
            "capacity": getattr(branch, "capacity", "350 مقعد") or "350 مقعد",
            "google_maps_url": branch.google_maps_url or "",
            "director_id": director_id,
            "director_name": director_name,
            "director_username": director_username,
            "director_phone": director_phone,
            "working_hours": extra_config.get("working_hours", "السبت - الخميس: 08:30 إلى 19:30"),
            "emergency_phone": extra_config.get("emergency_phone", branch.phone or "027 77 12 34"),
            "default_room_cap": extra_config.get("default_room_cap", "16 مقعد"),
            "auto_sms_template": extra_config.get(
                "auto_sms_template",
                "مرحباً بك في معهد الفصاحة الدولي! تم تأكيد تسجيلك رسمياً في الفوج المطلوب. يرجى التوجه للاستقبال يوم الافتتاح مصحوباً ببطاقة الهوية والوصل."
            ),
            "receipt_footer": extra_config.get(
                "receipt_footer",
                "معهد الفصاحة الدولي للغات والترجمة - وصل دفع رسمي معتمد. الرسوم غير قابلة للاسترجاع بعد انطلاق الدورة. يرجى الاحتفاظ بالوصل طوال فترة التدريب."
            ),
        },
        "stats": {
            "rooms_count": rooms_count,
            "slots_count": slots_count,
            "teachers_count": teachers_count,
        },
        "all_branches": all_branches,
    }


@router.get("/team")
def get_branch_team(
    branch_id: int = Query(..., description="ID of the branch"),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(branch_id)
    init_branch_portal_schema(db)
    
    users = db.query(User).filter(
        User.branch_id == branch_id,
        User.is_active.is_(True)
    ).all()

    teachers = db.query(Teacher).filter(
        Teacher.branch_id == branch_id,
        Teacher.is_archived.is_(False)
    ).all()

    team_members = []
    seen_user_ids = set()

    for u in users:
        seen_user_ids.add(u.id)
        role_label = "عضو إدارة"
        role_badge = "إدارة"
        can_students = True
        can_attendance = True
        can_cash = False
        can_groups = True
        can_payroll = False

        if u.role in ["branch_director", "director"]:
            role_label = "مدير الفرع المعتمد"
            role_badge = "مدير تنفيذي"
            can_cash = True
            can_payroll = True
        elif u.role in ["supervisor", "branch_supervisor"]:
            role_label = "المشرف الإداري"
            role_badge = "مشرف إداري"
            can_cash = False
            can_payroll = False
        elif u.role == "teacher":
            role_label = "أستاذ معتمد"
            role_badge = "كادر تدريسي"
            can_students = False
            can_cash = False
            can_groups = False
        elif u.role == "cashier":
            role_label = "أمين الصندوق"
            role_badge = "مالية وصندوق"
            can_students = False
            can_cash = True
            can_groups = False
        elif u.role == "agent":
            role_label = "عون إداري واستقبال"
            role_badge = "أمانة واستقبال"
            can_students = True
            can_attendance = True
            can_cash = True
            can_groups = True
            can_payroll = False

        team_members.append({
            "id": str(u.id),
            "name": u.full_name,
            "email": u.email,
            "role": role_label,
            "roleBadge": role_badge,
            "avatarLetter": u.full_name[0] if u.full_name else "م",
            "canManageStudents": can_students,
            "canEditAttendance": can_attendance,
            "canManageCash": can_cash,
            "canManageGroups": can_groups,
            "canManagePayroll": can_payroll,
            "accountStatus": "active" if u.is_active else "suspended"
        })

    for t in teachers:
        if t.user_id and t.user_id not in seen_user_ids:
            u = db.query(User).filter(User.id == t.user_id).first()
            if u:
                seen_user_ids.add(u.id)
                team_members.append({
                    "id": str(u.id),
                    "name": u.full_name,
                    "email": u.email,
                    "role": "أستاذ معتمد",
                    "roleBadge": "كادر تدريسي",
                    "avatarLetter": u.full_name[0] if u.full_name else "أ",
                    "canManageStudents": False,
                    "canEditAttendance": True,
                    "canManageCash": False,
                    "canManageGroups": False,
                    "canManagePayroll": False,
                    "accountStatus": "active"
                })

    return team_members


# ==========================================
# 2. Rooms CRUD (Scoped to branch_id)
# ==========================================
@router.get("/rooms")
def list_branch_rooms(
    branch_id: int = Query(..., description="ID of the branch"),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(branch_id)
    init_branch_portal_schema(db)

    # Fetch rooms
    rooms = db.query(Room).filter(
        Room.branch_id == branch_id,
        Room.is_archived.is_(False)
    ).order_by(Room.id.asc()).all()

    return [
        {
            "id": r.id,
            "branch_id": r.branch_id,
            "name": r.name,
            "capacity": r.capacity,
            "room_code": getattr(r, "room_code", None) or f"RM-0{r.id}",
            "floor": getattr(r, "floor", None) or "الطابق الأول",
            "equipment": getattr(r, "equipment", None) or "مجهزة بكامل الوسائل التعليمية",
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in rooms
    ]


@router.post("/rooms")
def create_branch_room(
    payload: RoomCreatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    init_branch_portal_schema(db)

    room = Room(
        branch_id=payload.branch_id,
        name=payload.name.strip(),
        capacity=payload.capacity,
        room_code=payload.room_code.strip() if payload.room_code else f"RM-{payload.branch_id}-{datetime.now().strftime('%M%S')}",
        floor=payload.floor.strip() if payload.floor else "الطابق الأرضي",
        equipment=payload.equipment.strip() if payload.equipment else "مجهزة بالوسائل التعليمية والمكيف",
        is_archived=False,
    )
    db.add(room)
    db.commit()
    db.refresh(room)

    return {
        "id": room.id,
        "branch_id": room.branch_id,
        "name": room.name,
        "capacity": room.capacity,
        "room_code": getattr(room, "room_code", f"RM-0{room.id}"),
        "floor": getattr(room, "floor", "الطابق الأول"),
        "equipment": getattr(room, "equipment", "مجهزة بالوسائل"),
        "message": "تمت إضافة القاعة بنجاح للفرع!"
    }


@router.put("/rooms/{room_id}")
def update_branch_room(
    room_id: int,
    payload: RoomUpdatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)

    room = db.query(Room).filter(Room.id == room_id, Room.is_archived.is_(False)).first()
    if not room:
        raise HTTPException(status_code=404, detail="القاعة غير موجودة.")
    scope.ensure_access(room.branch_id)

    if payload.name is not None:
        room.name = payload.name.strip()
    if payload.capacity is not None:
        room.capacity = payload.capacity
    if payload.room_code is not None:
        room.room_code = payload.room_code.strip()
    if payload.floor is not None:
        room.floor = payload.floor.strip()
    if payload.equipment is not None:
        room.equipment = payload.equipment.strip()

    db.commit()
    db.refresh(room)

    return {
        "id": room.id,
        "branch_id": room.branch_id,
        "name": room.name,
        "capacity": room.capacity,
        "room_code": getattr(room, "room_code", f"RM-0{room.id}"),
        "floor": getattr(room, "floor", "الطابق الأول"),
        "equipment": getattr(room, "equipment", "مجهزة بالوسائل"),
        "message": "تم تحديث بيانات القاعة بنجاح!"
    }


@router.delete("/rooms/{room_id}")
def delete_branch_room(
    room_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)

    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="القاعة غير موجودة.")
    scope.ensure_access(room.branch_id)

    room.is_archived = True
    db.commit()
    return {"message": "تم حذف وأرشفة القاعة بنجاح من الفرع!"}


# ==========================================
# 3. Timetable Slots CRUD (Flexible Time Range)
# ==========================================
@router.get("/timetable-slots")
def list_branch_timetable_slots(
    branch_id: Optional[int] = Query(None, description="ID of the branch"),
    day: Optional[str] = Query(None),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)

    query = "SELECT * FROM branch_timetable_slots WHERE is_active = 1"
    params: Dict[str, Any] = {}

    if branch_id is not None:
        scope.ensure_access(branch_id)
        query += " AND branch_id = :bid"
        params["bid"] = branch_id
    elif not scope.is_global:
        if not scope.allowed_branch_ids:
            return []
        placeholders = ", ".join(f":ab_{idx}" for idx in range(len(scope.allowed_branch_ids)))
        query += f" AND branch_id IN ({placeholders})"
        for idx, bid in enumerate(scope.allowed_branch_ids):
            params[f"ab_{idx}"] = bid

    if day and day != "ALL":
        query += " AND day = :day"
        params["day"] = day.lower()

    query += " ORDER BY id DESC, start_time ASC"

    rows = db.execute(text(query), params).mappings().all()
    return [dict(r) for r in rows]


@router.post("/timetable-slots")
def create_branch_timetable_slot(
    payload: TimetableSlotPayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_group_manage_permission),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    if payload.max_capacity < 1:
        raise HTTPException(status_code=400, detail="يجب أن يكون عدد المقاعد (الحد الأقصى للفوج) 1 على الأقل.")
    init_branch_portal_schema(db)

    now_str = datetime.now(timezone.utc).isoformat()
    start = payload.start_time.strip()
    end = payload.end_time.strip()
    duration = compute_duration(start, end)
    trange = payload.time_range or f"{start} - {end}"

    weekday_map = {
        "samedi": 0,
        "dimanche": 1,
        "lundi": 2,
        "mardi": 3,
        "mercredi": 4,
        "jeudi": 5,
        "vendredi": 6
    }
    weekday = weekday_map.get(payload.day.lower(), 0)

    db.execute(text("""
        INSERT INTO branch_timetable_slots (
            branch_id, day, weekday, group_code, subject_name, subject_category,
            teacher_name, teacher_id, room_name, room_id, start_time, end_time,
            time_range, enrolled_students, max_capacity, level_badge, duration_hours,
            is_active, created_at, updated_at
        ) VALUES (
            :branch_id, :day, :weekday, :group_code, :subject_name, :subject_category,
            :teacher_name, :teacher_id, :room_name, :room_id, :start_time, :end_time,
            :time_range, :enrolled_students, :max_capacity, :level_badge, :duration_hours,
            1, :now_str, :now_str
        )
    """), {
        "branch_id": payload.branch_id,
        "day": payload.day.lower(),
        "weekday": weekday,
        "group_code": payload.group_code.strip(),
        "subject_name": payload.subject_name.strip(),
        "subject_category": payload.subject_category.strip(),
        "teacher_name": payload.teacher_name.strip(),
        "teacher_id": payload.teacher_id,
        "room_name": payload.room_name.strip(),
        "room_id": payload.room_id,
        "start_time": start,
        "end_time": end,
        "time_range": trange,
        "enrolled_students": payload.enrolled_students,
        "max_capacity": payload.max_capacity,
        "level_badge": payload.level_badge.strip(),
        "duration_hours": duration,
        "now_str": now_str,
    })
    db.commit()

    return {"message": "تم تسكين وبرمجة الفوج والحصة بنجاح في جدول الفرع!"}


@router.put("/timetable-slots/{slot_id}")
def update_branch_timetable_slot(
    slot_id: int,
    payload: Dict[str, Any],
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_group_manage_permission),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)

    now_str = datetime.now(timezone.utc).isoformat()
    
    # Check if slot exists
    slot = db.execute(text("SELECT * FROM branch_timetable_slots WHERE id = :id"), {"id": slot_id}).mappings().first()
    if not slot:
        raise HTTPException(status_code=404, detail="الحصة غير موجودة.")
    scope.ensure_access(int(slot["branch_id"]))

    if "max_capacity" in payload and payload["max_capacity"] is not None:
        new_cap = int(payload["max_capacity"])
        if new_cap < 1:
            raise HTTPException(status_code=400, detail="يجب أن يكون عدد المقاعد 1 على الأقل.")
        current_enrolled = db.execute(
            text(
                "SELECT COUNT(*) FROM branch_enrollments "
                "WHERE branch_id = :bid AND group_code = :gcode AND COALESCE(status, 'active') != 'cancelled'"
            ),
            {"bid": slot["branch_id"], "gcode": slot["group_code"]},
        ).scalar() or 0
        if new_cap < int(current_enrolled):
            raise HTTPException(
                status_code=409,
                detail=f"لا يمكن تقليص السعة إلى {new_cap} لأن الفوج يضم حالياً {current_enrolled} طالباً مسجلاً.",
            )

    updates = []
    params: Dict[str, Any] = {"id": slot_id, "now_str": now_str}

    for key in ["room_name", "teacher_name", "start_time", "end_time", "time_range", "max_capacity", "enrolled_students", "group_code", "subject_name", "subject_category", "day", "level_badge"]:
        if key in payload and payload[key] is not None:
            updates.append(f"{key} = :{key}")
            params[key] = payload[key]

    # Recalculate duration and time_range if time changed
    start = payload.get("start_time") or slot["start_time"]
    end = payload.get("end_time") or slot["end_time"]
    dur = compute_duration(start, end)
    updates.append("duration_hours = :dur")
    params["dur"] = dur

    if "start_time" in payload or "end_time" in payload:
        updates.append("time_range = :trange")
        params["trange"] = f"{start} - {end}"

    updates.append("updated_at = :now_str")

    sql = f"UPDATE branch_timetable_slots SET {', '.join(updates)} WHERE id = :id"
    db.execute(text(sql), params)
    db.commit()

    return {"message": "تم تحديث بيانات الحصة بنجاح!"}


@router.delete("/timetable-slots/{slot_id}")
def delete_branch_timetable_slot(
    slot_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_group_manage_permission),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    slot_branch = db.execute(text("SELECT branch_id FROM branch_timetable_slots WHERE id = :id"), {"id": slot_id}).scalar()
    if slot_branch is not None:
        scope.ensure_access(int(slot_branch))

    db.execute(text("DELETE FROM branch_timetable_slots WHERE id = :id"), {"id": slot_id})
    db.commit()
    return {"message": "تم حذف الحصة من جدول الفرع بنجاح!"}


@router.post("/timetable-slots/batch")
def create_branch_timetable_slots_batch(
    payload: BatchTimetableSlotsPayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_group_manage_permission),
    db: Session = Depends(get_db),
):
    for p in payload.slots:
        scope.ensure_access(p.branch_id)
        if p.max_capacity < 1:
            raise HTTPException(status_code=400, detail="يجب أن يكون عدد المقاعد (الحد الأقصى للفوج) 1 على الأقل.")
    init_branch_portal_schema(db)
    now_str = datetime.now(timezone.utc).isoformat()
    weekday_map = {
        "samedi": 0, "dimanche": 1, "lundi": 2, "mardi": 3,
        "mercredi": 4, "jeudi": 5, "vendredi": 6
    }

    created_count = 0
    for p in payload.slots:
        start = p.start_time.strip()
        end = p.end_time.strip()
        duration = compute_duration(start, end)
        trange = p.time_range or f"{start} - {end}"
        weekday = weekday_map.get(p.day.lower(), 0)

        db.execute(text("""
            INSERT INTO branch_timetable_slots (
                branch_id, day, weekday, group_code, subject_name, subject_category,
                teacher_name, teacher_id, room_name, room_id, start_time, end_time,
                time_range, enrolled_students, max_capacity, level_badge, duration_hours,
                is_active, created_at, updated_at
            ) VALUES (
                :branch_id, :day, :weekday, :group_code, :subject_name, :subject_category,
                :teacher_name, :teacher_id, :room_name, :room_id, :start_time, :end_time,
                :time_range, :enrolled_students, :max_capacity, :level_badge, :duration_hours,
                1, :now_str, :now_str
            )
        """), {
            "branch_id": p.branch_id,
            "day": p.day.lower(),
            "weekday": weekday,
            "group_code": p.group_code.strip(),
            "subject_name": p.subject_name.strip(),
            "subject_category": p.subject_category,
            "teacher_name": p.teacher_name.strip(),
            "teacher_id": p.teacher_id,
            "room_name": p.room_name.strip(),
            "room_id": p.room_id,
            "start_time": start,
            "end_time": end,
            "time_range": trange,
            "enrolled_students": p.enrolled_students,
            "max_capacity": p.max_capacity,
            "level_badge": p.level_badge.strip(),
            "duration_hours": duration,
            "now_str": now_str,
        })
        created_count += 1

    db.commit()
    return {"message": f"تمت برمجة وتسكين {created_count} حصص للفوج بنجاح في جدول الفرع!"}


# ==========================================
# 6. Cash Transactions (Database Real-Time)
# ==========================================
@router.get("/cash-transactions")
def list_branch_cash_transactions(
    branch_id: int = Query(..., description="ID of the branch"),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(branch_id)
    init_branch_portal_schema(db)
    rows = db.execute(
        text("SELECT * FROM branch_cash_transactions WHERE branch_id = :bid ORDER BY id DESC"),
        {"bid": branch_id}
    ).mappings().all()

    return [
        {
            "id": str(r["id"]),
            "receiptNumber": r["receipt_number"],
            "time": r["created_at"][11:16] if len(r["created_at"]) >= 16 else "10:00",
            "date": r["created_at"][:10],
            "type": r["type"],
            "typeLabel": "تسجيل جديد" if r["type"] == "new_enrollment" else "قسط دراسي",
            "studentName": r["student_name"],
            "courseTitle": r["course_title"],
            "cashierName": r["cashier_name"],
            "amount": r["amount"],
            "paymentMethod": r["payment_method"],
            "paymentMethodLabel": "نقداً (Espèce)" if r["payment_method"] == "cash" else ("بريدي موب" if r["payment_method"] == "baridimob" else "شيك بنكي"),
            "status": r["status"],
            "notes": r["notes"] or "",
        }
        for r in rows
    ]


@router.post("/cash-transactions")
def create_branch_cash_transaction(
    payload: CashTransactionCreatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    if payload.amount <= 0:
        raise HTTPException(status_code=400, detail="المبلغ يجب أن يكون أكبر من الصفر")
    init_branch_portal_schema(db)
    now = datetime.now(timezone.utc)
    now_str = now.isoformat()
    receipt_num = payload.receipt_number or f"REC-{now.strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"

    db.execute(text("""
        INSERT INTO branch_cash_transactions (
            branch_id, receipt_number, student_name, course_title, cashier_name,
            amount, payment_method, type, status, notes, created_at
        ) VALUES (
            :branch_id, :receipt_number, :student_name, :course_title, :cashier_name,
            :amount, :payment_method, :type, :status, :notes, :created_at
        )
    """), {
        "branch_id": payload.branch_id,
        "receipt_number": receipt_num,
        "student_name": payload.student_name.strip(),
        "course_title": payload.course_title.strip(),
        "cashier_name": payload.cashier_name.strip(),
        "amount": payload.amount,
        "payment_method": payload.payment_method,
        "type": payload.type,
        "status": payload.status,
        "notes": payload.notes or "",
        "created_at": now_str,
    })
    db.commit()

    return {"message": f"تم تسجيل وإصدار وصل القبض {receipt_num} في قاعدة البيانات بنجاح!"}


@router.delete("/cash-transactions/{tx_id}")
def delete_branch_cash_transaction(
    tx_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    tx_branch = db.execute(text("SELECT branch_id FROM branch_cash_transactions WHERE id = :id"), {"id": tx_id}).scalar()
    if tx_branch is None:
        raise HTTPException(status_code=404, detail="الحركة المالية غير موجودة.")
    scope.ensure_access(int(tx_branch))
    db.execute(text("DELETE FROM branch_cash_transactions WHERE id = :id"), {"id": tx_id})
    db.commit()
    return {"message": "تم حذف الحركة المالية بنجاح!"}


@router.put("/cash-transactions/{tx_id}")
def update_branch_cash_transaction(
    tx_id: int,
    payload: CashTransactionUpdatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    tx_branch = db.execute(text("SELECT branch_id FROM branch_cash_transactions WHERE id = :id"), {"id": tx_id}).scalar()
    if tx_branch is None:
        raise HTTPException(status_code=404, detail="الحركة المالية غير موجودة.")
    scope.ensure_access(int(tx_branch))
    if payload.amount is not None and payload.amount <= 0:
        raise HTTPException(status_code=400, detail="المبلغ يجب أن يكون أكبر من الصفر")
    fields = []
    values = {"id": tx_id}
    if payload.student_name is not None:
        fields.append("student_name = :sname")
        values["sname"] = payload.student_name.strip()
    if payload.course_title is not None:
        fields.append("course_title = :ctitle")
        values["ctitle"] = payload.course_title.strip()
    if payload.amount is not None:
        fields.append("amount = :amt")
        values["amt"] = payload.amount
    if payload.payment_method is not None:
        fields.append("payment_method = :pmeth")
        values["pmeth"] = payload.payment_method
    if payload.notes is not None:
        fields.append("notes = :notes")
        values["notes"] = payload.notes
    if fields:
        query = f"UPDATE branch_cash_transactions SET {', '.join(fields)} WHERE id = :id"
        db.execute(text(query), values)
        db.commit()
    return {"message": "تم تحديث بيانات الحركة المالية بنجاح!"}


@router.get("/fund-transfers")
def list_branch_fund_transfers(
    branch_id: int = Query(..., description="ID of the branch"),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(branch_id)
    init_branch_portal_schema(db)
    rows = db.execute(
        text("SELECT * FROM branch_fund_transfers WHERE branch_id = :bid ORDER BY id DESC"),
        {"bid": branch_id}
    ).mappings().all()

    return [
        {
            "id": r["id"],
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


@router.post("/fund-transfers")
def create_branch_fund_transfer(
    payload: FundTransferCreatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    if payload.handover_amount <= 0:
        raise HTTPException(status_code=400, detail="المبلغ المسلّم يجب أن يكون أكبر من الصفر")
    init_branch_portal_schema(db)
    now = datetime.now(timezone.utc)
    now_str = now.isoformat()
    ref_num = f"TRF-{now.strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"

    initial_status = payload.status or "confirmed"

    db.execute(text("""
        INSERT INTO branch_fund_transfers (
            branch_id, branch_name, reference_num, sender_name, sender_role,
            receiver_name, receiver_role, transfer_type, handover_amount,
            central_deposit_amount, motif, status, created_at
        ) VALUES (
            :branch_id, :branch_name, :ref_num, :sender_name, :sender_role,
            :receiver_name, :receiver_role, :transfer_type, :handover_amount,
            :central_deposit_amount, :motif, :status, :created_at
        )
    """), {
        "branch_id": payload.branch_id,
        "branch_name": payload.branch_name or "الشلف - فرع الشطية",
        "ref_num": ref_num,
        "sender_name": payload.sender_name.strip(),
        "sender_role": payload.sender_role.strip(),
        "receiver_name": payload.receiver_name.strip(),
        "receiver_role": payload.receiver_role.strip(),
        "transfer_type": payload.transfer_type,
        "handover_amount": payload.handover_amount,
        "central_deposit_amount": payload.central_deposit_amount,
        "motif": payload.motif or "تسليم واستلام العهدة اليومية وإيداع الخزينة",
        "status": initial_status,
        "created_at": now_str,
    })
    db.commit()

    return {
        "message": f"تم توقيع واعتماد محضر تسليم العهدة رقم {ref_num} وإيداع الخزينة بنجاح!",
        "reference_num": ref_num
    }


@router.put("/fund-transfers/{transfer_id}/status")
def update_fund_transfer_status(
    transfer_id: int,
    payload: TransferStatusUpdatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    row = db.execute(text("SELECT * FROM branch_fund_transfers WHERE id = :id"), {"id": transfer_id}).mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="حركة التحويل غير موجودة.")
    scope.ensure_access(int(row["branch_id"]))
    
    note_update = f" - [تحديث الحالة إلى {payload.status}: {payload.notes}]" if payload.notes else ""
    new_motif = (row["motif"] or "") + note_update

    db.execute(text("""
        UPDATE branch_fund_transfers 
        SET status = :status, motif = :motif 
        WHERE id = :id
    """), {"id": transfer_id, "status": payload.status, "motif": new_motif})
    db.commit()

    return {"message": f"تم تحديث حالة العملية إلى '{payload.status}' بنجاح!"}


@router.get("/agents")
def list_branch_agents(
    branch_id: Optional[int] = Query(None, description="ID of the branch"),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    q = db.query(User).filter(User.role == "agent", User.is_archived.is_(False))
    if branch_id is not None:
        scope.ensure_access(branch_id)
        q = q.filter(User.branch_id == branch_id)
    elif not scope.is_global:
        if not scope.allowed_branch_ids:
            return []
        q = q.filter(User.branch_id.in_(scope.allowed_branch_ids))
    agents = q.all()

    # Get stats for each agent
    result = []
    for a in agents:
        tx_count = db.execute(
            text("SELECT COUNT(*), COALESCE(SUM(amount), 0) FROM branch_cash_transactions WHERE branch_id = :bid AND cashier_name LIKE :cname"),
            {"bid": a.branch_id, "cname": f"%{a.full_name}%"}
        ).first()

        result.append({
            "id": a.id,
            "full_name": a.full_name,
            "email": a.email,
            "phone": a.phone or "",
            "is_active": a.is_active,
            "branch_id": a.branch_id,
            "role": "agent",
            "role_label": "عون إداري واستقبال",
            "operations_count": tx_count[0] if tx_count else 0,
            "total_collected": float(tx_count[1]) if tx_count else 0.0,
            "created_at": a.created_at.isoformat() if a.created_at else "",
        })
    return result


@router.post("/agents")
def create_branch_agent(
    payload: AgentCreatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    init_branch_portal_schema(db)
    clean_email = payload.email.strip().lower()
    clean_phone = payload.phone.strip() if payload.phone and payload.phone.strip() else None
    user_service.ensure_unique_contact(db, email=clean_email, phone=clean_phone)

    new_user = User(
        email=clean_email,
        password_hash=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        phone=clean_phone,
        role="agent",
        branch_id=payload.branch_id,
        is_active=True,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": f"تم إنشاء حساب العون الإداري '{new_user.full_name}' وربطه بالفرع بنجاح!",
        "agent": {
            "id": new_user.id,
            "full_name": new_user.full_name,
            "email": new_user.email,
            "phone": new_user.phone,
            "role": new_user.role,
            "branch_id": new_user.branch_id,
        }
    }


@router.put("/agents/{agent_id}")
def update_branch_agent(
    agent_id: int,
    payload: AgentUpdatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    user = db.query(User).filter(User.id == agent_id, User.role == "agent").first()
    if not user:
        raise HTTPException(status_code=404, detail="العون الإداري غير موجود.")
    scope.ensure_access(user.branch_id)
    if payload.branch_id is not None:
        scope.ensure_access(payload.branch_id)

    if payload.full_name is not None:
        user.full_name = payload.full_name.strip()
    if payload.email is not None:
        user_service.ensure_unique_contact(db, email=payload.email, exclude_user_id=agent_id)
        user.email = payload.email.strip().lower()
    if payload.phone is not None:
        clean_phone = payload.phone.strip() if payload.phone.strip() else None
        user_service.ensure_unique_contact(db, phone=clean_phone, exclude_user_id=agent_id)
        user.phone = clean_phone
    if payload.password and payload.password.strip():
        user.password_hash = hash_password(payload.password.strip())
    if payload.is_active is not None:
        user.is_active = payload.is_active
    if payload.branch_id is not None:
        user.branch_id = payload.branch_id

    db.commit()
    db.refresh(user)

    return {
        "message": f"تم تحديث بيانات العون الإداري '{user.full_name}' بنجاح!",
        "agent": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone,
            "is_active": user.is_active,
            "branch_id": user.branch_id,
        }
    }


@router.delete("/agents/{agent_id}")
def delete_branch_agent(
    agent_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    user = db.query(User).filter(User.id == agent_id, User.role == "agent").first()
    if not user:
        raise HTTPException(status_code=404, detail="العون الإداري غير موجود.")
    scope.ensure_access(user.branch_id)

    db.delete(user)
    db.commit()
    return {"message": "تم حذف حساب العون الإداري نهائياً من قاعدة البيانات!"}


@router.get("/agent-operations")
def get_branch_agent_operations(
    branch_id: int = Query(..., description="ID of the branch"),
    agent_id: Optional[int] = Query(None),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(branch_id)
    init_branch_portal_schema(db)
    
    agent_name_filter = None
    if agent_id:
        agent = db.query(User).filter(User.id == agent_id, User.role == "agent").first()
        if not agent:
            raise HTTPException(status_code=404, detail="العون الإداري غير موجود.")
        if agent.branch_id != branch_id:
            raise PermissionDeniedError(message_key="permission_denied", details="العون الإداري لا ينتمي لهذا الفرع.")
        agent_name_filter = agent.full_name

    # 1. Cash transactions
    sql_tx = "SELECT * FROM branch_cash_transactions WHERE branch_id = :bid"
    params_tx: Dict[str, Any] = {"bid": branch_id}
    if agent_name_filter:
        sql_tx += " AND cashier_name LIKE :cname"
        params_tx["cname"] = f"%{agent_name_filter}%"
    sql_tx += " ORDER BY id DESC"
    txs = db.execute(text(sql_tx), params_tx).mappings().all()

    # 2. Fund transfers from agents
    sql_tr = "SELECT * FROM branch_fund_transfers WHERE branch_id = :bid"
    params_tr: Dict[str, Any] = {"bid": branch_id}
    if agent_name_filter:
        sql_tr += " AND sender_name LIKE :sname"
        params_tr["sname"] = f"%{agent_name_filter}%"
    sql_tr += " ORDER BY id DESC"
    transfers = db.execute(text(sql_tr), params_tr).mappings().all()

    # 3. Pre-registrations
    sql_pre = "SELECT * FROM branch_pre_registrations WHERE branch_id = :bid ORDER BY id DESC"
    pres = db.execute(text(sql_pre), {"bid": branch_id}).mappings().all()

    return {
        "transactions": [
            {
                "id": r["id"],
                "receiptNumber": r["receipt_number"],
                "studentName": r["student_name"],
                "courseTitle": r["course_title"],
                "cashierName": r["cashier_name"],
                "amount": r["amount"],
                "paymentMethod": r["payment_method"],
                "type": r["type"],
                "status": r["status"],
                "notes": r["notes"],
                "createdAt": r["created_at"],
            }
            for r in txs
        ],
        "fundTransfers": [
            {
                "id": r["id"],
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
            for r in transfers
        ],
        "preRegistrations": [
            {
                "id": r["id"],
                "preCode": r["pre_code"],
                "studentName": r["student_name"],
                "phone": r["phone"],
                "trackName": r["track_name"],
                "groupCode": r["group_code"],
                "feeAmount": r["fee_amount"],
                "status": r["status"],
                "notes": r["notes"],
                "createdAt": r["created_at"],
            }
            for r in pres
        ],
    }



# ==========================================
# 7. Admissions Desk (Database Real-Time)
# ==========================================
@router.get("/admissions")
def list_branch_admissions(
    branch_id: int = Query(..., description="ID of the branch"),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(branch_id)
    init_branch_portal_schema(db)
    rows = db.execute(
        text("SELECT * FROM branch_admissions WHERE branch_id = :bid ORDER BY id DESC"),
        {"bid": branch_id}
    ).mappings().all()

    return [
        {
            "id": str(r["id"]),
            "regNumber": r["reg_number"],
            "studentName": r["student_name"],
            "avatarText": "".join([w[0] for w in r["student_name"].split()[:2]]) if r["student_name"] else "ط",
            "trackName": r["track_name"],
            "groupCode": r["group_code"] or "Fouj-01",
            "phone": r["phone"] or "",
            "docStatus": r["doc_status"],
            "docStatusLabel": "ملف مكتمل ومؤكد" if r["doc_status"] == "complete" else "قيد المطابقة",
            "remainingHours": 48,
            "isExpired": False,
            "paymentStatus": r["payment_status"],
            "paymentStatusLabel": "مسدد بالكامل ومؤكد" if r["payment_status"] == "paid" else "دفعة معلقة",
            "feeAmount": r["fee_amount"],
            "createdAt": r["created_at"][:10],
        }
        for r in rows
    ]


@router.post("/admissions")
def create_branch_admission(
    payload: AdmissionCreatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    if payload.fee_amount < 0:
        raise HTTPException(status_code=400, detail="قيمة الرسوم لا يمكن أن تكون سالبة.")
    init_branch_portal_schema(db)
    now = datetime.now(timezone.utc)
    now_str = now.isoformat()
    reg_num = f"REG-{now.strftime('%Y')}-{datetime.now().strftime('%M%S%f')[:5]}"

    db.execute(text("""
        INSERT INTO branch_admissions (
            branch_id, reg_number, student_name, track_name, group_code, phone,
            fee_amount, payment_status, doc_status, created_at
        ) VALUES (
            :branch_id, :reg_number, :student_name, :track_name, :group_code, :phone,
            :fee_amount, :payment_status, :doc_status, :created_at
        )
    """), {
        "branch_id": payload.branch_id,
        "reg_number": reg_num,
        "student_name": payload.student_name.strip(),
        "track_name": payload.track_name.strip(),
        "group_code": payload.group_code or "Fouj-01",
        "phone": payload.phone or "",
        "fee_amount": payload.fee_amount,
        "payment_status": payload.payment_status,
        "doc_status": payload.doc_status,
        "created_at": now_str,
    })

    # Automatically record cash transaction if paid
    if payload.payment_status == "paid":
        receipt_num = f"REC-{now.strftime('%Y')}-{datetime.now().strftime('%M%S%f')[:5]}"
        db.execute(text("""
            INSERT INTO branch_cash_transactions (
                branch_id, receipt_number, student_name, course_title, cashier_name,
                amount, payment_method, type, status, notes, created_at
            ) VALUES (
                :branch_id, :receipt_number, :student_name, :course_title, :cashier_name,
                :amount, 'cash', 'new_enrollment', 'verified', 'رسوم تسجيل طالب جديد بشباك القبول', :created_at
            )
        """), {
            "branch_id": payload.branch_id,
            "receipt_number": receipt_num,
            "student_name": payload.student_name.strip(),
            "course_title": payload.track_name.strip(),
            "cashier_name": "شباك القبول",
            "amount": payload.fee_amount,
            "created_at": now_str,
        })

    db.commit()
    return {"message": f"تم تسجيل الطالب {payload.student_name} رسمياً برقم {reg_num} وحفظه في قاعدة البيانات!"}


@router.delete("/admissions/{adm_id}")
def delete_branch_admission(
    adm_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    adm_branch = db.execute(text("SELECT branch_id FROM branch_admissions WHERE id = :id"), {"id": adm_id}).scalar()
    if adm_branch is None:
        raise HTTPException(status_code=404, detail="سجل التسجيل غير موجود.")
    scope.ensure_access(int(adm_branch))
    db.execute(text("DELETE FROM branch_admissions WHERE id = :id"), {"id": adm_id})
    db.commit()
    return {"message": "تم حذف سجل التسجيل بنجاح!"}


# ==========================================
# 8. Live Reports & Budget Summaries
# ==========================================
@router.get("/reports")
def get_branch_live_reports(
    branch_id: int = Query(..., description="ID of the branch"),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(branch_id)
    init_branch_portal_schema(db)

    cash_total = db.execute(
        text("SELECT COALESCE(SUM(amount), 0) FROM branch_cash_transactions WHERE branch_id = :bid AND payment_method = 'cash'"),
        {"bid": branch_id}
    ).scalar() or 0.0

    baridimob_total = db.execute(
        text("SELECT COALESCE(SUM(amount), 0) FROM branch_cash_transactions WHERE branch_id = :bid AND payment_method = 'baridimob'"),
        {"bid": branch_id}
    ).scalar() or 0.0

    check_total = db.execute(
        text("SELECT COALESCE(SUM(amount), 0) FROM branch_cash_transactions WHERE branch_id = :bid AND payment_method = 'check'"),
        {"bid": branch_id}
    ).scalar() or 0.0

    total_revenue = cash_total + baridimob_total + check_total
    total_tx_count = db.execute(
        text("SELECT COUNT(*) FROM branch_cash_transactions WHERE branch_id = :bid"),
        {"bid": branch_id}
    ).scalar() or 0

    total_admissions = db.execute(
        text("SELECT COUNT(*) FROM branch_admissions WHERE branch_id = :bid"),
        {"bid": branch_id}
    ).scalar() or 0

    total_enrolled = db.execute(
        text("SELECT COALESCE(SUM(enrolled_students), 0) FROM branch_timetable_slots WHERE branch_id = :bid AND is_active = 1"),
        {"bid": branch_id}
    ).scalar() or 0

    total_rooms = db.query(Room).filter(Room.branch_id == branch_id, Room.is_archived.is_(False)).count()
    total_slots = db.execute(
        text("SELECT COUNT(*) FROM branch_timetable_slots WHERE branch_id = :bid AND is_active = 1"),
        {"bid": branch_id}
    ).scalar() or 0

    total_hours = db.execute(
        text("SELECT COALESCE(SUM(duration_hours), 0) FROM branch_timetable_slots WHERE branch_id = :bid AND is_active = 1"),
        {"bid": branch_id}
    ).scalar() or 0.0

    total_teachers = db.query(Teacher).filter(Teacher.branch_id == branch_id, Teacher.is_archived.is_(False)).count()

    return {
        "revenue": {
            "total": total_revenue,
            "cash": cash_total,
            "baridimob": baridimob_total,
            "check": check_total,
            "tx_count": total_tx_count,
        },
        "academic": {
            "total_admissions": total_admissions,
            "total_enrolled": total_enrolled,
            "total_rooms": total_rooms,
            "total_slots": total_slots,
            "total_weekly_hours": total_hours,
            "total_teachers": total_teachers,
        }
    }


# ==========================================
# 4. Subject Colors Customization
# ==========================================
@router.get("/subject-colors")
def get_subject_colors(db: Session = Depends(get_db)):
    setting = db.query(Setting).filter(Setting.key == "subject_colors").first()
    if setting and setting.value:
        try:
            return json.loads(setting.value)
        except Exception:
            pass
    return DEFAULT_SUBJECT_COLORS


@router.put("/subject-colors")
def save_subject_colors(
    colors: List[SubjectColorItem],
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    setting = db.query(Setting).filter(Setting.key == "subject_colors").first()
    data_str = json.dumps([c.model_dump() for c in colors], ensure_ascii=False)
    if not setting:
        setting = Setting(key="subject_colors", value=data_str)
        db.add(setting)
    else:
        setting.value = data_str
    db.commit()
    return {"message": "تم حفظ وتحديث ألوان المواد بنجاح!"}


# ==========================================
# 5. Branch Settings Update (Database Real-Time)
# ==========================================
@router.put("/settings")
def update_branch_settings(
    payload: BranchSettingsUpdatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    branch = db.query(Branch).filter(Branch.id == payload.branch_id).first()
    if not branch:
        raise HTTPException(status_code=404, detail="الفرع غير موجود.")

    if payload.branch_name:
        branch.name = payload.branch_name.strip()
    if payload.city:
        branch.city = payload.city.strip()
    if payload.address is not None:
        branch.address = payload.address.strip()
    if payload.phone is not None:
        branch.phone = payload.phone.strip()
    if payload.email is not None:
        branch.email = payload.email.strip()
    if payload.google_maps_url is not None:
        branch.google_maps_url = payload.google_maps_url.strip()

    # Update director credentials if provided (strictly scoped to this branch's director)
    dir_user = None
    if branch.director_id:
        candidate = db.query(User).filter(User.id == branch.director_id).first()
        if candidate and candidate.branch_id == branch.id and candidate.role in ("branch_director", "director"):
            dir_user = candidate

    if not dir_user and payload.user_email:
        candidate = db.query(User).filter(
            User.email == payload.user_email.strip().lower(),
            User.branch_id == branch.id,
            User.role.in_(["branch_director", "director"]),
        ).first()
        if candidate:
            dir_user = candidate
            branch.director_id = dir_user.id

    if dir_user:
        if payload.director_name:
            dir_user.full_name = payload.director_name.strip()
        if payload.director_phone:
            dir_user.phone = payload.director_phone.strip()
        if payload.director_username and not dir_user.email:
            dir_user.email = f"{payload.director_username.strip()}@fasaha.dz"
        if payload.director_password and len(payload.director_password.strip()) >= 5:
            dir_user.password_hash = hash_password(payload.director_password.strip())

    # Save branch operational config to settings table
    extra_keys = ["working_hours", "emergency_phone", "default_room_cap", "auto_sms_template", "receipt_footer"]
    config_setting = db.query(Setting).filter(Setting.key == f"branch_config_{payload.branch_id}").first()
    current_extra = {}
    if config_setting and config_setting.value:
        try:
            current_extra = json.loads(config_setting.value)
        except Exception:
            pass

    for k in extra_keys:
        val = getattr(payload, k, None)
        if val is not None:
            current_extra[k] = val

    if not config_setting:
        config_setting = Setting(key=f"branch_config_{payload.branch_id}", value=json.dumps(current_extra, ensure_ascii=False))
        db.add(config_setting)
    else:
        config_setting.value = json.dumps(current_extra, ensure_ascii=False)

    db.commit()
    db.refresh(branch)

    return {
        "message": f"تم تحديث كافة إعدادات فرع '{branch.name}' في قاعدة البيانات بنجاح!",
        "branch": {
            "id": branch.id,
            "name": branch.name,
            "city": branch.city,
            "address": branch.address,
            "phone": branch.phone,
            "email": branch.email,
        }
    }


# ==========================================
# 9. Student Enrollments CRUD (Inscriptions aux Groupes)
# ==========================================
@router.get("/enrollments")
def list_branch_enrollments(
    branch_id: int = Query(..., description="ID of the branch"),
    group_code: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(branch_id)
    init_branch_portal_schema(db)

    sql = "SELECT * FROM branch_enrollments WHERE branch_id = :bid"
    params: Dict[str, Any] = {"bid": branch_id}

    if group_code and group_code != "ALL":
        sql += " AND group_code = :group_code"
        params["group_code"] = group_code.strip()

    if status and status != "ALL":
        sql += " AND status = :status"
        params["status"] = status.strip()

    if search and search.strip():
        term = f"%{search.strip().lower()}%"
        sql += " AND (LOWER(full_name) LIKE :term OR LOWER(matricule) LIKE :term OR LOWER(student_phone) LIKE :term OR LOWER(group_code) LIKE :term OR LOWER(track_name) LIKE :term)"
        params["term"] = term

    sql += " ORDER BY id DESC"

    rows = db.execute(text(sql), params).mappings().all()

    return [
        {
            "id": r["id"],
            "matricule": r["matricule"],
            "first_name": r["first_name"],
            "last_name": r["last_name"],
            "full_name": r["full_name"],
            "gender": r["gender"],
            "school_level": r["school_level"],
            "student_phone": r["student_phone"] or "",
            "parent_name": r["parent_name"] or "",
            "parent_phone": r["parent_phone"] or "",
            "address": r["address"] or "",
            "track_name": r["track_name"],
            "group_code": r["group_code"],
            "group_name": r["group_name"] or r["group_code"],
            "teacher_name": r["teacher_name"] or "أستاذ المادة",
            "fee_amount": r["fee_amount"],
            "paid_amount": r["paid_amount"],
            "payment_status": r["payment_status"],
            "payment_method": r["payment_method"],
            "status": r["status"],
            "docs_checklist": r.get("docs_checklist") if hasattr(r, "get") else ('{"id_card":false,"photos":false,"form":false,"school_cert":false}'),
            "doc_status": (r.get("doc_status") if hasattr(r, "get") else "pending") or "pending",
            "doc_notes": (r.get("doc_notes") if hasattr(r, "get") else "") or "",
            "student_phone": r.get("student_phone") if hasattr(r, "get") else "",
            "parent_phone": r.get("parent_phone") if hasattr(r, "get") else "",
            "attendance_rate": r["attendance_rate"] if r["attendance_rate"] is not None else 100,
            "created_at": r["created_at"][:10],
            "formatted_date": r["created_at"][:10],
        }
        for r in rows
    ]


@router.post("/enrollments")
def create_branch_enrollment(
    payload: EnrollmentCreatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    init_branch_portal_schema(db)
    ensure_branch_group_capacity(db, payload.branch_id, payload.group_code)
    now = datetime.now(timezone.utc)
    now_str = now.isoformat()

    full_name = f"{payload.first_name.strip()} {payload.last_name.strip()}".strip()
    
    # Auto-generate matricule if omitted
    matricule = payload.matricule.strip() if (payload.matricule and payload.matricule.strip()) else f"EDU-2026-{datetime.now().strftime('%M%S%f')[:4]}"

    # Lookup teacher and group name from branch_timetable_slots if not provided
    teacher_name = payload.teacher_name
    group_name = payload.group_name
    if not teacher_name or not group_name:
        slot = db.execute(
            text("SELECT teacher_name, group_code, subject_name FROM branch_timetable_slots WHERE branch_id = :bid AND group_code = :gcode LIMIT 1"),
            {"bid": payload.branch_id, "gcode": payload.group_code.strip()}
        ).mappings().first()
        if slot:
            if not teacher_name:
                teacher_name = slot["teacher_name"]
            if not group_name:
                group_name = f"{slot['subject_name']} ({slot['group_code']})"

    db.execute(text("""
        INSERT INTO branch_enrollments (
            branch_id, matricule, first_name, last_name, full_name, gender,
            school_level, student_phone, parent_name, parent_phone, address,
            track_name, group_code, group_name, teacher_name, fee_amount,
            paid_amount, payment_status, payment_method, status, attendance_rate,
            created_at, updated_at
        ) VALUES (
            :branch_id, :matricule, :first_name, :last_name, :full_name, :gender,
            :school_level, :student_phone, :parent_name, :parent_phone, :address,
            :track_name, :group_code, :group_name, :teacher_name, :fee_amount,
            :paid_amount, :payment_status, :payment_method, :status, 100,
            :now_str, :now_str
        )
    """), {
        "branch_id": payload.branch_id,
        "matricule": matricule,
        "first_name": payload.first_name.strip(),
        "last_name": payload.last_name.strip(),
        "full_name": full_name,
        "gender": payload.gender or "ذكر",
        "school_level": payload.school_level or "ثانوي",
        "student_phone": payload.student_phone or "",
        "parent_name": payload.parent_name or "",
        "parent_phone": payload.parent_phone or "",
        "address": payload.address or "",
        "track_name": payload.track_name.strip(),
        "group_code": payload.group_code.strip(),
        "group_name": group_name or payload.group_code.strip(),
        "teacher_name": teacher_name or "أستاذ المادة",
        "fee_amount": payload.fee_amount,
        "paid_amount": payload.paid_amount,
        "payment_status": payload.payment_status,
        "payment_method": payload.payment_method,
        "status": payload.status or "active",
        "now_str": now_str,
    })

    # Update slot enrolled count
    db.execute(text("""
        UPDATE branch_timetable_slots
        SET enrolled_students = enrolled_students + 1
        WHERE branch_id = :bid AND group_code = :gcode
    """), {"bid": payload.branch_id, "gcode": payload.group_code.strip()})

    # Record cash transaction if paid
    if payload.paid_amount > 0:
        receipt_num = f"REC-{now.strftime('%Y')}-{datetime.now().strftime('%M%S%f')[:5]}"
        db.execute(text("""
            INSERT INTO branch_cash_transactions (
                branch_id, receipt_number, student_name, course_title, cashier_name,
                amount, payment_method, type, status, notes, created_at
            ) VALUES (
                :branch_id, :receipt_number, :student_name, :course_title, :cashier_name,
                :amount, :payment_method, 'new_enrollment', 'verified', :notes, :created_at
            )
        """), {
            "branch_id": payload.branch_id,
            "receipt_number": receipt_num,
            "student_name": full_name,
            "course_title": f"{payload.track_name} - {payload.group_code}",
            "cashier_name": "أمانة التسجيلات",
            "amount": payload.paid_amount,
            "payment_method": payload.payment_method,
            "notes": f"رسوم اشتراك الطالب {matricule}",
            "created_at": now_str,
        })

    db.commit()

    return {
        "status": "success",
        "message": f"تم تسجيل الطالب {full_name} في فوج {payload.group_code} بنجاح!",
        "matricule": matricule,
    }


@router.put("/enrollments/{enrollment_id}")
def update_branch_enrollment(
    enrollment_id: int,
    payload: EnrollmentUpdatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    now_str = datetime.now(timezone.utc).isoformat()

    row = db.execute(text("SELECT * FROM branch_enrollments WHERE id = :id"), {"id": enrollment_id}).mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="اشتراك الطالب غير موجود.")
    scope.ensure_access(int(row["branch_id"]))

    if payload.group_code is not None and payload.group_code.strip() != row["group_code"]:
        ensure_branch_group_capacity(db, int(row["branch_id"]), payload.group_code)
        db.execute(
            text("UPDATE branch_timetable_slots SET enrolled_students = MAX(0, enrolled_students - 1) WHERE branch_id = :bid AND group_code = :gcode"),
            {"bid": row["branch_id"], "gcode": row["group_code"]},
        )
        db.execute(
            text("UPDATE branch_timetable_slots SET enrolled_students = enrolled_students + 1 WHERE branch_id = :bid AND group_code = :gcode"),
            {"bid": row["branch_id"], "gcode": payload.group_code.strip()},
        )

    updates = []
    params: Dict[str, Any] = {"id": enrollment_id, "now_str": now_str}

    for k in ["first_name", "last_name", "gender", "school_level", "student_phone", "parent_name", "parent_phone", "address", "track_name", "group_code", "group_name", "teacher_name", "fee_amount", "paid_amount", "payment_status", "payment_method", "status"]:
        val = getattr(payload, k, None)
        if val is not None:
            updates.append(f"{k} = :{k}")
            params[k] = val

    if payload.first_name or payload.last_name:
        fn = payload.first_name or row["first_name"]
        ln = payload.last_name or row["last_name"]
        updates.append("full_name = :full_name")
        params["full_name"] = f"{fn} {ln}".strip()

    updates.append("updated_at = :now_str")

    sql = f"UPDATE branch_enrollments SET {', '.join(updates)} WHERE id = :id"
    db.execute(text(sql), params)
    db.commit()

    return {"message": "تم تحديث بيانات اشتراك الطالب بنجاح!"}


@router.delete("/enrollments/{enrollment_id}")
def delete_branch_enrollment(
    enrollment_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    row = db.execute(text("SELECT * FROM branch_enrollments WHERE id = :id"), {"id": enrollment_id}).mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="اشتراك الطالب غير موجود.")
    scope.ensure_access(int(row["branch_id"]))

    # Decrement enrolled count in slot
    db.execute(text("""
        UPDATE branch_timetable_slots
        SET enrolled_students = MAX(0, enrolled_students - 1)
        WHERE branch_id = :bid AND group_code = :gcode
    """), {"bid": row["branch_id"], "gcode": row["group_code"]})

    db.execute(text("DELETE FROM branch_enrollments WHERE id = :id"), {"id": enrollment_id})
    db.commit()

    return {"message": "تم حذف اشتراك الطالب بنجاح!"}


@router.post("/enrollments/{enrollment_id}/pay-installment")
def pay_enrollment_installment(
    enrollment_id: int,
    payload: InstallmentPaymentPayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    if payload.amount <= 0:
        raise HTTPException(status_code=400, detail="المبلغ يجب أن يكون أكبر من الصفر")
    init_branch_portal_schema(db)
    now = datetime.now(timezone.utc)
    now_str = now.isoformat()

    row = db.execute(text("SELECT * FROM branch_enrollments WHERE id = :id"), {"id": enrollment_id}).mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="اشتراك الطالب غير موجود.")
    scope.ensure_access(int(row["branch_id"]))

    new_paid = float(row["paid_amount"]) + float(payload.amount)
    fee = float(row["fee_amount"])
    new_status = "paid" if new_paid >= fee else "partial"

    # Update enrollment
    db.execute(text("""
        UPDATE branch_enrollments
        SET paid_amount = :paid, payment_status = :status, updated_at = :now_str
        WHERE id = :id
    """), {"paid": new_paid, "status": new_status, "now_str": now_str, "id": enrollment_id})

    # Record cash transaction
    receipt_num = f"REC-{now.strftime('%Y')}-{datetime.now().strftime('%M%S%f')[:5]}"
    db.execute(text("""
        INSERT INTO branch_cash_transactions (
            branch_id, receipt_number, student_name, course_title, cashier_name,
            amount, payment_method, type, status, notes, created_at
        ) VALUES (
            :bid, :receipt_num, :student_name, :course_title, :cashier_name,
            :amount, :pm, 'installment', 'verified', :notes, :created_at
        )
    """), {
        "bid": row["branch_id"],
        "receipt_num": receipt_num,
        "student_name": row["full_name"],
        "course_title": f"{row['track_name']} - {row['group_code']}",
        "cashier_name": payload.cashier_name or "شباك القبض الإداري",
        "amount": payload.amount,
        "pm": payload.payment_method or "cash",
        "notes": payload.notes or f"تسديد دفعة/قسط بمبلغ {payload.amount} دج",
        "created_at": now_str
    })
    db.commit()

    return {
        "message": f"تم تسجيل الدفعة بمبلغ {payload.amount} دج وإصدار الوصل {receipt_num} بنجاح!",
        "receipt_number": receipt_num,
        "new_paid_amount": new_paid,
        "payment_status": new_status
    }


@router.put("/enrollments/{enrollment_id}/documents")
def update_enrollment_documents(
    enrollment_id: int,
    payload: StudentDocumentsUpdatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    existing_enr = db.execute(
        text("SELECT branch_id FROM branch_enrollments WHERE id = :id"),
        {"id": enrollment_id},
    ).mappings().first()
    if not existing_enr:
        raise HTTPException(status_code=404, detail="اشتراك الطالب غير موجود.")
    scope.ensure_access(int(existing_enr["branch_id"]))
    now_str = datetime.now(timezone.utc).isoformat()

    updates = ["updated_at = :now_str"]
    params: Dict[str, Any] = {"id": enrollment_id, "now_str": now_str}

    if payload.docs_checklist is not None:
        updates.append("docs_checklist = :docs_checklist")
        params["docs_checklist"] = payload.docs_checklist

    if payload.doc_status is not None:
        updates.append("doc_status = :doc_status")
        params["doc_status"] = payload.doc_status

    if payload.doc_notes is not None:
        updates.append("doc_notes = :doc_notes")
        params["doc_notes"] = payload.doc_notes

    db.execute(text(f"UPDATE branch_enrollments SET {', '.join(updates)} WHERE id = :id"), params)

    # Récupérer l'étudiant pour envoi d'email de notification si demandé
    if payload.send_notification and payload.doc_notes:
        student_row = db.execute(
            text("SELECT full_name, student_phone, branch_id FROM branch_enrollments WHERE id = :id"),
            {"id": enrollment_id}
        ).fetchone()
        if student_row:
            s_name = student_row[0]
            s_phone = student_row[1]
            s_bid = student_row[2]
            # Trouver l'email du compte utilisateur
            user_row = db.execute(
                text("SELECT email FROM users WHERE phone = :p OR full_name LIKE :fn LIMIT 1"),
                {"p": s_phone, "fn": f"%{s_name.split()[0]}%"}
            ).fetchone()
            if user_row and user_row[0]:
                dest_email = user_row[0]
                from app.services.email_service import email_service
                subject = f"طلب استكمال وثائق الملف الإداري - معهد الفصاحة"
                safe_name = html.escape(str(s_name or ""))
                safe_notes = html.escape(str(payload.doc_notes or ""))
                content = f"""
                <div dir="rtl" style="font-family: Arial, sans-serif; line-height: 1.6; color: #2D0C4E; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px;">
                    <h2 style="color: #2D0C4E; border-bottom: 2px solid #8957BD; padding-bottom: 8px;">معهد الفصاحة الدولي - إشعار استكمال الملف الإداري</h2>
                    <p>عزيزي(تي) الطالب(ة) <strong>{safe_name}</strong>،</p>
                    <p>بعد مراجعة وتدقيق ملفك الإداري المودع لدى أمانة الفرع، يرجى موافاتنا بالوثائق التكميلية التالية في أقرب وقت:</p>
                    <div style="background-color: #fef3c7; border: 1px solid #f59e0b; padding: 12px 16px; border-radius: 8px; color: #92400e; font-weight: bold; margin: 15px 0;">
                        {safe_notes}
                    </div>
                    <p>يمكنك التوجه مباشرة إلى شباك الاستقبال بالفرع لإيداع الوثائق المطلوبة أو الاستفسار مع العون الإداري.</p>
                    <p style="font-size: 12px; color: #6b7280; margin-top: 25px; border-top: 1px solid #e5e7eb; padding-top: 10px;">أمانة وشؤون الطلاب • معهد الفصاحة الدولي</p>
                </div>
                """
                if hasattr(email_service, "send_via_smtp") and hasattr(email_service, "send_otp_email"):
                    try:
                        import httpx
                        from app.core.config import settings
                        if settings.BREVO_API_KEY:
                            pld = {
                                "sender": {"name": settings.BREVO_SENDER_NAME, "email": settings.BREVO_SENDER_EMAIL},
                                "to": [{"email": dest_email, "name": s_name}],
                                "subject": subject,
                                "htmlContent": content,
                            }
                            hdrs = {"accept": "application/json", "api-key": settings.BREVO_API_KEY, "content-type": "application/json"}
                            httpx.post(settings.BREVO_API_URL, json=pld, headers=hdrs, timeout=8.0)
                    except Exception:
                        pass

    db.commit()

    return {"message": "تم تحديث وثائق وملف الطالب بنجاح وإرسال الإشعار!"}


@router.get("/pre-registrations")
def list_branch_pre_registrations(
    branch_id: Optional[int] = Query(None, description="ID of the branch"),
    status: Optional[str] = Query(None),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    sql = "SELECT * FROM branch_pre_registrations WHERE 1=1"
    params = {}
    if branch_id is not None:
        scope.ensure_access(branch_id)
        sql += " AND branch_id = :bid"
        params["bid"] = branch_id
    elif not scope.is_global:
        if not scope.allowed_branch_ids:
            return []
        placeholders = ", ".join(f":ab_{idx}" for idx in range(len(scope.allowed_branch_ids)))
        sql += f" AND branch_id IN ({placeholders})"
        for idx, bid in enumerate(scope.allowed_branch_ids):
            params[f"ab_{idx}"] = bid
    if status and status != "ALL":
        sql += " AND status = :st"
        params["st"] = status
    sql += " ORDER BY id DESC"

    rows = db.execute(text(sql), params).mappings().all()
    return [
        {
            "id": r["id"],
            "branch_id": r["branch_id"],
            "pre_code": r["pre_code"],
            "student_name": r["student_name"],
            "phone": r["phone"] or "",
            "parent_phone": r["parent_phone"] or "",
            "track_name": r["track_name"],
            "group_code": r["group_code"],
            "fee_amount": r["fee_amount"],
            "status": r["status"],
            "notes": r["notes"] or "",
            "created_at": r["created_at"][:19] if r["created_at"] else "",
            "expires_at": r["expires_at"][:19] if r["expires_at"] else "",
        }
        for r in rows
    ]


@router.post("/pre-registrations")
def create_branch_pre_registration(
    payload: PreRegistrationCreatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    init_branch_portal_schema(db)
    ensure_branch_group_capacity(db, payload.branch_id, payload.group_code)
    now = datetime.now(timezone.utc)
    pre_code = f"PRE-{now.strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"

    db.execute(text("""
        INSERT INTO branch_pre_registrations (
            branch_id, pre_code, student_name, phone, parent_phone,
            track_name, group_code, fee_amount, status, notes,
            created_at, expires_at
        ) VALUES (
            :bid, :pre_code, :student_name, :phone, :parent_phone,
            :track_name, :group_code, :fee_amount, 'pending', :notes,
            datetime('now'), datetime('now', '+48 hours')
        )
    """), {
        "bid": payload.branch_id,
        "pre_code": pre_code,
        "student_name": payload.student_name.strip(),
        "phone": payload.phone or "",
        "parent_phone": payload.parent_phone or "",
        "track_name": payload.track_name.strip(),
        "group_code": payload.group_code.strip(),
        "fee_amount": payload.fee_amount,
        "notes": payload.notes or "حجز أولي عبر شباك الاستقبال - مهلة 48 ساعة"
    })
    db.commit()

    return {"message": f"تم تسجيل الحجز الأولي برقم {pre_code} بنجاح!", "pre_code": pre_code}


@router.post("/pre-registrations/{pre_id}/confirm")
def confirm_branch_pre_registration(
    pre_id: int,
    payload: PreRegistrationConfirmPayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    try:
        init_branch_portal_schema(db)
        now = datetime.now(timezone.utc)
        now_str = now.isoformat()

        row = db.execute(text("SELECT * FROM branch_pre_registrations WHERE id = :id"), {"id": pre_id}).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="الحجز الأولي غير موجود.")
        scope.ensure_access(int(row["branch_id"]))
        ensure_branch_group_capacity(db, int(row["branch_id"]), row["group_code"])

        # 1. Update status of pre-registration
        db.execute(text("UPDATE branch_pre_registrations SET status = 'confirmed' WHERE id = :id"), {"id": pre_id})

        # 2. Split student name
        name_parts = row["student_name"].strip().split()
        first_name = name_parts[0] if name_parts else row["student_name"]
        last_name = " ".join(name_parts[1:]) if len(name_parts) > 1 else "الطالب"
        matricule = f"EDU-2026-{datetime.now().strftime('%M%S%f')[:4]}"

        fee = float(row["fee_amount"])
        paid = float(payload.paid_amount)
        pay_status = "paid" if paid >= fee else "partial"

        # 3. Create full enrollment
        default_docs = '{"id_card":false,"photos":false,"form":true,"school_cert":false}'
        db.execute(text("""
            INSERT INTO branch_enrollments (
                branch_id, matricule, first_name, last_name, full_name, gender,
                school_level, student_phone, parent_phone, track_name, group_code,
                group_name, fee_amount, paid_amount, payment_status, payment_method,
                status, attendance_rate, docs_checklist, doc_status, created_at, updated_at
            ) VALUES (
                :bid, :matricule, :first_name, :last_name, :full_name, :gender,
                :school_level, :student_phone, :parent_phone, :track_name, :group_code,
                :group_name, :fee_amount, :paid_amount, :pay_status, :pm,
                'active', 100, :docs_checklist, 'pending', :now_str, :now_str
            )
        """), {
            "bid": row["branch_id"],
            "matricule": matricule,
            "first_name": first_name,
            "last_name": last_name,
            "full_name": row["student_name"],
            "gender": payload.gender or "ذكر",
            "school_level": payload.school_level or "ثانوي",
            "student_phone": row["phone"] or "",
            "parent_phone": row["parent_phone"] or "",
            "track_name": row["track_name"],
            "group_code": row["group_code"],
            "group_name": f"{row['track_name']} ({row['group_code']})",
            "fee_amount": fee,
            "paid_amount": paid,
            "pay_status": pay_status,
            "pm": payload.payment_method or "cash",
            "docs_checklist": default_docs,
            "now_str": now_str
        })

        # 4. Increment slot capacity
        db.execute(text("""
            UPDATE branch_timetable_slots
            SET enrolled_students = enrolled_students + 1
            WHERE branch_id = :bid AND group_code = :gcode
        """), {"bid": row["branch_id"], "gcode": row["group_code"]})

        # 5. Issue cash transaction
        receipt_num = f"REC-{now.strftime('%Y')}-{datetime.now().strftime('%M%S%f')[:5]}"
        if paid > 0:
            db.execute(text("""
                INSERT INTO branch_cash_transactions (
                    branch_id, receipt_number, student_name, course_title, cashier_name,
                    amount, payment_method, type, status, notes, created_at
                ) VALUES (
                    :bid, :receipt_num, :student_name, :course_title, :cashier_name,
                    :amount, :pm, 'new_enrollment', 'verified', :notes, :created_at
                )
            """), {
                "bid": row["branch_id"],
                "receipt_num": receipt_num,
                "student_name": row["student_name"],
                "course_title": f"{row['track_name']} - {row['group_code']}",
                "cashier_name": payload.cashier_name or "شباك القبول والاستقبال",
                "amount": paid,
                "pm": payload.payment_method or "cash",
                "notes": f"تأكيد حجز مسبق {row['pre_code']} وتسجيل نهائي برقم {matricule}",
                "created_at": now_str
            })

        db.commit()

        return {
            "message": f"تم تأكيد التسجيل بنجاح للطالب {row['student_name']} برقم قيد {matricule} وإصدار الوصل {receipt_num}!",
            "matricule": matricule,
            "receipt_number": receipt_num
        }
    except HTTPException:
        raise
    except Exception:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="تعذر تأكيد الحجز المسبق بسبب خطأ داخلي في الخادم.")


@router.delete("/pre-registrations/{pre_id}")
def delete_branch_pre_registration(
    pre_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    pre_branch = db.execute(
        text("SELECT branch_id FROM branch_pre_registrations WHERE id = :id"),
        {"id": pre_id},
    ).scalar()
    if pre_branch is None:
        raise HTTPException(status_code=404, detail="طلب الحجز المسبق غير موجود.")
    scope.ensure_access(int(pre_branch))
    db.execute(text("DELETE FROM branch_pre_registrations WHERE id = :id"), {"id": pre_id})
    db.commit()
    return {"message": "تم إلغاء أو حذف طلب الحجز المسبق بنجاح!"}



# ==========================================
# 10. Student Attendance & Call Sheet (Gestion des Présences)
# ==========================================
@router.get("/attendance")
def get_branch_attendance(
    branch_id: int = Query(..., description="ID of the branch"),
    group_code: str = Query(..., description="Group code"),
    session_date: str = Query(..., description="Date of session YYYY-MM-DD"),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(branch_id)
    init_branch_portal_schema(db)

    # 1. Check if records already exist for this date & group
    rows = db.execute(text("""
        SELECT * FROM branch_attendance_records
        WHERE branch_id = :bid AND group_code = :gcode AND session_date = :sdate
        ORDER BY id ASC
    """), {
        "bid": branch_id,
        "gcode": group_code.strip(),
        "sdate": session_date.strip()
    }).mappings().all()

    if rows:
        return [
            {
                "id": r["id"],
                "enrollment_id": r["enrollment_id"],
                "student_name": r["student_name"],
                "student_matricule": r["student_matricule"],
                "status": r["status"],
                "remarks": r["remarks"] or "",
                "session_number": r["session_number"],
                "theme_notes": r["theme_notes"] or "",
            }
            for r in rows
        ]

    # 2. If not yet recorded for this date, fetch enrolled students for this group
    enrolled = db.execute(text("""
        SELECT id, full_name, matricule, student_phone, attendance_rate, payment_status
        FROM branch_enrollments
        WHERE branch_id = :bid AND group_code = :gcode AND status = 'active'
        ORDER BY id ASC
    """), {
        "bid": branch_id,
        "gcode": group_code.strip()
    }).mappings().all()

    return [
        {
            "id": None,
            "enrollment_id": e["id"],
            "student_name": e["full_name"],
            "student_matricule": e["matricule"],
            "student_phone": e["student_phone"] or "",
            "attendance_rate": e["attendance_rate"] if e["attendance_rate"] is not None else 100,
            "payment_status": e["payment_status"],
            "status": "present",
            "remarks": "",
            "session_number": 1,
            "theme_notes": "",
        }
        for e in enrolled
    ]


@router.post("/attendance/save")
def save_branch_attendance(
    payload: AttendanceSavePayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    init_branch_portal_schema(db)
    now_str = datetime.now(timezone.utc).isoformat()

    # Clear previous records for this group, date, and branch
    db.execute(text("""
        DELETE FROM branch_attendance_records
        WHERE branch_id = :bid AND group_code = :gcode AND session_date = :sdate
    """), {
        "bid": payload.branch_id,
        "gcode": payload.group_code.strip(),
        "sdate": payload.session_date.strip()
    })

    # Insert new records
    for rec in payload.records:
        db.execute(text("""
            INSERT INTO branch_attendance_records (
                branch_id, group_code, session_date, session_number, theme_notes,
                enrollment_id, student_name, student_matricule, status, remarks,
                created_at, updated_at
            ) VALUES (
                :bid, :gcode, :sdate, :snum, :theme,
                :eid, :sname, :smat, :status, :remarks,
                :now_str, :now_str
            )
        """), {
            "bid": payload.branch_id,
            "gcode": payload.group_code.strip(),
            "sdate": payload.session_date.strip(),
            "snum": payload.session_number,
            "theme": payload.theme_notes or "",
            "eid": rec.enrollment_id,
            "sname": rec.student_name.strip(),
            "smat": rec.student_matricule.strip(),
            "status": rec.status,
            "remarks": rec.remarks or "",
            "now_str": now_str,
        })

    db.commit()
    return {"message": f"تم حفظ وتثبيت حضور ورقة المناداة لـ {len(payload.records)} طالباً بنجاح!"}


@router.get("/attendance/stats")
def get_branch_attendance_stats(
    branch_id: int = Query(...),
    group_code: str = Query(...),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(branch_id)
    init_branch_portal_schema(db)

    total_enrolled = db.execute(text("""
        SELECT COUNT(*) FROM branch_enrollments
        WHERE branch_id = :bid AND group_code = :gcode AND status = 'active'
    """), {"bid": branch_id, "gcode": group_code.strip()}).scalar() or 0

    sessions_count = db.execute(text("""
        SELECT COUNT(DISTINCT session_date) FROM branch_attendance_records
        WHERE branch_id = :bid AND group_code = :gcode
    """), {"bid": branch_id, "gcode": group_code.strip()}).scalar() or 0

    present_count = db.execute(text("""
        SELECT COUNT(*) FROM branch_attendance_records
        WHERE branch_id = :bid AND group_code = :gcode AND status = 'present'
    """), {"bid": branch_id, "gcode": group_code.strip()}).scalar() or 0

    absent_count = db.execute(text("""
        SELECT COUNT(*) FROM branch_attendance_records
        WHERE branch_id = :bid AND group_code = :gcode AND status = 'absent'
    """), {"bid": branch_id, "gcode": group_code.strip()}).scalar() or 0

    late_count = db.execute(text("""
        SELECT COUNT(*) FROM branch_attendance_records
        WHERE branch_id = :bid AND group_code = :gcode AND status IN ('late', 'justified')
    """), {"bid": branch_id, "gcode": group_code.strip()}).scalar() or 0

    return {
        "total_enrolled": total_enrolled,
        "sessions_count": sessions_count,
        "present_count": present_count,
        "absent_count": absent_count,
        "late_count": late_count,
    }


# ========================================================
# SECTION 6: EXAMS & RESULTS MANAGEMENT (Suivi des examens et des résultats)
# ========================================================

@router.get("/exams")
def list_branch_exams(
    branch_id: int = Query(...),
    group_code: Optional[str] = Query(None),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(branch_id)
    init_branch_portal_schema(db)
    query = "SELECT * FROM branch_exams WHERE branch_id = :bid"
    params: Dict[str, Any] = {"bid": branch_id}

    if group_code:
        query += " AND group_code = :gcode"
        params["gcode"] = group_code.strip()

    query += " ORDER BY exam_date DESC, id DESC"
    rows = db.execute(text(query), params).mappings().all()

    exams = []
    for r in rows:
        # compute statistics for this exam
        res_stats = db.execute(text("""
            SELECT COUNT(*) as count, AVG(score) as avg_score, MAX(score) as max_score, MIN(score) as min_score
            FROM branch_exam_results WHERE exam_id = :eid
        """), {"eid": r["id"]}).mappings().first()

        exams.append({
            "id": r["id"],
            "branchId": r["branch_id"],
            "examTitle": r["exam_title"],
            "trackName": r["track_name"],
            "groupCode": r["group_code"],
            "examType": r["exam_type"],
            "examDate": r["exam_date"],
            "totalMarks": r["total_marks"],
            "teacherName": r["teacher_name"],
            "status": r["status"],
            "createdAt": r["created_at"],
            "gradedCount": res_stats["count"] if res_stats else 0,
            "averageScore": round(res_stats["avg_score"], 2) if (res_stats and res_stats["avg_score"] is not None) else None,
            "highestScore": res_stats["max_score"] if (res_stats and res_stats["max_score"] is not None) else None,
            "lowestScore": res_stats["min_score"] if (res_stats and res_stats["min_score"] is not None) else None,
        })

    return exams


@router.post("/exams")
def create_branch_exam(
    payload: ExamCreatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    init_branch_portal_schema(db)
    now_str = datetime.now(timezone.utc).isoformat()

    res = db.execute(text("""
        INSERT INTO branch_exams (
            branch_id, exam_title, track_name, group_code, exam_type,
            exam_date, total_marks, teacher_name, status, created_at
        ) VALUES (
            :branch_id, :exam_title, :track_name, :group_code, :exam_type,
            :exam_date, :total_marks, :teacher_name, 'scheduled', :created_at
        )
    """), {
        "branch_id": payload.branch_id,
        "exam_title": payload.exam_title.strip(),
        "track_name": payload.track_name.strip(),
        "group_code": payload.group_code.strip(),
        "exam_type": payload.exam_type,
        "exam_date": payload.exam_date,
        "total_marks": payload.total_marks,
        "teacher_name": (payload.teacher_name or "").strip(),
        "created_at": now_str,
    })
    exam_id = res.lastrowid

    # Auto-populate student list from active enrollments in this group
    enrolled_students = db.execute(text("""
        SELECT id, full_name, matricule FROM branch_enrollments
        WHERE branch_id = :bid AND group_code = :gcode AND status = 'active'
    """), {"bid": payload.branch_id, "gcode": payload.group_code.strip()}).mappings().all()

    for st in enrolled_students:
        db.execute(text("""
            INSERT INTO branch_exam_results (
                exam_id, enrollment_id, student_name, student_matricule,
                score, max_score, appreciation, status, teacher_notes, created_at, updated_at
            ) VALUES (
                :eid, :enrollment_id, :sname, :smat,
                0.0, :max_s, 'في الانتظار', 'pending', '', :now_str, :now_str
            )
        """), {
            "eid": exam_id,
            "enrollment_id": st["id"],
            "sname": st["full_name"],
            "smat": st["matricule"],
            "max_s": payload.total_marks,
            "now_str": now_str,
        })

    db.commit()
    return {"message": "تمت جدولة الامتحان وإنشاء كشف النقاط للطلبة بنجاح!", "exam_id": exam_id}


@router.delete("/exams/{exam_id}")
def delete_branch_exam(
    exam_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_branch_director),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    exam_branch = db.execute(text("SELECT branch_id FROM branch_exams WHERE id = :id"), {"id": exam_id}).scalar()
    if exam_branch is None:
        raise HTTPException(status_code=404, detail="الامتحان غير موجود")
    scope.ensure_access(int(exam_branch))
    db.execute(text("DELETE FROM branch_exam_results WHERE exam_id = :id"), {"id": exam_id})
    db.execute(text("DELETE FROM branch_exams WHERE id = :id"), {"id": exam_id})
    db.commit()
    return {"message": "تم حذف الامتحان ونتائجه بنجاح!"}


@router.get("/exams/{exam_id}/results")
def get_exam_results(
    exam_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    exam = db.execute(text("SELECT * FROM branch_exams WHERE id = :id"), {"id": exam_id}).mappings().first()
    if not exam:
        raise HTTPException(status_code=404, detail="الامتحان غير موجود")
    scope.ensure_access(int(exam["branch_id"]))

    rows = db.execute(text("""
        SELECT * FROM branch_exam_results WHERE exam_id = :eid ORDER BY student_name ASC
    """), {"eid": exam_id}).mappings().all()

    return {
        "exam": {
            "id": exam["id"],
            "examTitle": exam["exam_title"],
            "trackName": exam["track_name"],
            "groupCode": exam["group_code"],
            "examType": exam["exam_type"],
            "examDate": exam["exam_date"],
            "totalMarks": exam["total_marks"],
            "teacherName": exam["teacher_name"],
            "status": exam["status"]
        },
        "results": [
            {
                "id": r["id"],
                "examId": r["exam_id"],
                "enrollmentId": r["enrollment_id"],
                "studentName": r["student_name"],
                "studentMatricule": r["student_matricule"],
                "score": r["score"],
                "maxScore": r["max_score"],
                "appreciation": r["appreciation"],
                "status": r["status"],
                "teacherNotes": r["teacher_notes"]
            }
            for r in rows
        ]
    }


@router.put("/exams/{exam_id}/results")
def save_exam_results(
    exam_id: int,
    payload: ExamResultsSavePayload,
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    exam = db.execute(text("SELECT branch_id FROM branch_exams WHERE id = :id"), {"id": exam_id}).mappings().first()
    if not exam:
        raise HTTPException(status_code=404, detail="الامتحان غير موجود")
    scope.ensure_access(int(exam["branch_id"]))
    now_str = datetime.now(timezone.utc).isoformat()

    for item in payload.grades:
        apprec = "ممتاز" if item.score >= 16 else ("جيد جداً" if item.score >= 14 else ("جيد" if item.score >= 12 else ("متوسط" if item.score >= 10 else "دون المتوسط")))
        db.execute(text("""
            UPDATE branch_exam_results
            SET score = :score, max_score = :max_score, appreciation = :apprec, status = 'graded',
                teacher_notes = :notes, updated_at = :now_str
            WHERE exam_id = :eid AND student_matricule = :mat
        """), {
            "score": item.score,
            "max_score": item.max_score,
            "apprec": item.appreciation or apprec,
            "notes": item.teacher_notes or "",
            "now_str": now_str,
            "eid": exam_id,
            "mat": item.student_matricule
        })

    # Update exam status to completed
    db.execute(text("UPDATE branch_exams SET status = 'completed' WHERE id = :id"), {"id": exam_id})
    db.commit()
    return {"message": f"تم حفظ درجات ونتائج الامتحان لـ {len(payload.grades)} طالباً بنجاح!"}
