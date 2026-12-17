import json
import os
import random
import secrets
import uuid
from datetime import date, datetime, timezone
from decimal import Decimal
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, File, Form, Query, Request, UploadFile
from fastapi.responses import FileResponse, Response, StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.branch_scope import BranchScope, get_branch_scope
from app.core.config import settings
from app.core.exceptions import (
    BadRequestError,
    ConflictError,
    NotFoundError,
    PermissionDeniedError,
)
from app.core.security import get_current_user_payload, hash_password
from app.db.session import get_db
from app.models.branch import Branch
from app.models.registration import (
    BranchFormation,
    EducationLevel,
    Formation,
    FormationGroup,
    FormationType,
    Guardian,
    PricePlan,
    Registration,
    RegistrationDocument,
    RegistrationItem,
)
from app.models.setting import Setting
from app.models.student import Student
from app.models.user import User
from app.services.email_service import email_service
from app.services.inscription_service import (
    PRIVATE_UPLOAD_DIR,
    check_rate_limit,
    compute_age,
    detect_and_validate_file_bytes,
    generate_qr_svg,
    generate_registration_receipt_pdf,
    get_online_requirements,
    get_plans_for_group,
    sanitize_text,
    send_registration_otp,
    sign_doc_token,
    verify_and_consume_otp,
    verify_doc_token,
)

router = APIRouter(prefix="/inscription", tags=["Inscription Overhaul"])


# =====================================================================
# PYDANTIC SCHEMAS
# =====================================================================

class SelectedGroupItemInput(BaseModel):
    formation_id: int
    group_id: int
    price_plan_id: Optional[int] = None


class GuardianInput(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=160)
    relationship: str = Field(default="father", min_length=2, max_length=60)
    phone: str = Field(..., min_length=6, max_length=50)
    email: Optional[str] = Field(default=None, max_length=180)
    national_id: Optional[str] = Field(default=None, max_length=80)
    address: Optional[str] = Field(default=None, max_length=255)


class DraftSaveRequest(BaseModel):
    draft_key: Optional[str] = None
    mode: str = Field(..., pattern="^(online|presentiel)$")
    branch_id: Optional[int] = None
    payload: Dict[str, Any] = Field(default_factory=dict)


class AgeCheckRequest(BaseModel):
    birth_date: str


class SendOtpPayload(BaseModel):
    email: str
    purpose: str = "registration"


class ConfirmRegistrationRequest(BaseModel):
    draft_key: str
    idempotency_key: Optional[str] = None
    mode: str = Field(..., pattern="^(online|presentiel)$")
    branch_id: Optional[int] = None
    items: List[SelectedGroupItemInput] = Field(..., min_length=1)
    first_name: str = Field(..., min_length=2, max_length=100)
    last_name: str = Field(..., min_length=2, max_length=100)
    birth_date: str
    birth_place: str = Field(..., min_length=2, max_length=150)
    email: str = Field(..., min_length=5, max_length=180)
    phone: str = Field(..., min_length=6, max_length=50)
    education_level_id: Optional[int] = None
    education_level_detail: Optional[str] = Field(default=None, max_length=255)
    employee_sector: Optional[str] = Field(default=None, max_length=150)
    guardian: Optional[GuardianInput] = None
    otp_code: str = Field(..., min_length=6, max_length=6)
    confirmed_dialog: bool = False


class AdminFormationPayload(BaseModel):
    type_code: str = Field(..., pattern="^(languages|support)$")
    name_ar: str = Field(..., min_length=2, max_length=180)
    name_fr: str = Field(..., min_length=2, max_length=180)
    name_en: Optional[str] = None
    mode: str = Field(default="both", pattern="^(online|presentiel|both)$")
    description_ar: Optional[str] = ""
    description_fr: Optional[str] = ""
    branch_ids: List[int] = Field(default_factory=list)
    is_active: bool = True


class AdminGroupPayload(BaseModel):
    formation_id: int
    branch_id: Optional[int] = None
    mode: str = Field(default="presentiel", pattern="^(online|presentiel)$")
    group_code: str = Field(..., min_length=2, max_length=60)
    name_ar: str = Field(..., min_length=2, max_length=160)
    name_fr: Optional[str] = None
    schedule_ar: str = Field(..., min_length=2, max_length=200)
    schedule_fr: Optional[str] = None
    teacher_name: Optional[str] = ""
    room_name: Optional[str] = ""
    capacity: int = Field(default=20, ge=1, le=500)
    level_target: Optional[str] = ""
    is_accelerated: bool = False
    is_active: bool = True


class AdminPricePlanPayload(BaseModel):
    formation_id: Optional[int] = None
    group_id: Optional[int] = None
    mode: str = Field(default="both", pattern="^(online|presentiel|both)$")
    label_ar: str = Field(..., min_length=2, max_length=160)
    label_fr: str = Field(..., min_length=2, max_length=160)
    amount: float = Field(..., ge=0)
    billing_period: str = Field(default="session", max_length=40)
    is_accelerated_rate: bool = False
    is_active: bool = True


class ReviewPayload(BaseModel):
    status: str = Field(..., pattern="^(approved|rejected)$")
    review_note: Optional[str] = None


class OnlineConfigPayload(BaseModel):
    requires_documents: bool = False
    requires_level: bool = False


def _require_staff(current_user: dict = Depends(get_current_user_payload)) -> dict:
    allowed = {"super_admin", "branch_director", "supervisor", "branch_supervisor", "agent", "administrative_agent", "receptionist"}
    if current_user.get("role") not in allowed:
        raise PermissionDeniedError(message_key="permission_denied")
    return current_user


def _require_admin(current_user: dict = Depends(get_current_user_payload)) -> dict:
    if current_user.get("role") not in {"super_admin", "branch_director"}:
        raise PermissionDeniedError(message_key="permission_denied")
    return current_user


# =====================================================================
# PUBLIC REAL-TIME CATALOG ENDPOINTS
# =====================================================================

@router.get("/catalog/config")
def get_catalog_config(db: Session = Depends(get_db)):
    ftypes = db.query(FormationType).order_by(FormationType.sort_order.asc()).all()
    branches = (
        db.query(Branch)
        .filter(Branch.is_active.is_(True), Branch.is_archived.is_(False))
        .order_by(Branch.id.asc())
        .all()
    )
    levels = (
        db.query(EducationLevel)
        .filter(EducationLevel.is_active.is_(True))
        .order_by(EducationLevel.sort_order.asc(), EducationLevel.id.asc())
        .all()
    )
    return {
        "formation_types": [
            {
                "id": ft.id,
                "code": ft.code,
                "label_ar": ft.label_ar,
                "label_fr": ft.label_fr,
                "label_en": ft.label_en,
            }
            for ft in ftypes
        ],
        "branches": [
            {
                "id": b.id,
                "name": b.name,
                "code": b.code,
                "city": b.city or "",
                "address": b.address or "",
                "phone": b.phone or "",
                "lat": b.lat,
                "lng": b.lng,
                "google_maps_url": b.google_maps_url or "",
            }
            for b in branches
        ],
        "education_levels": [
            {
                "id": lv.id,
                "category": lv.category,
                "code": lv.code,
                "label_ar": lv.label_ar,
                "label_fr": lv.label_fr,
                "label_en": lv.label_en,
                "requires_details": lv.requires_details,
            }
            for lv in levels
        ],
        "online_config": get_online_requirements(db),
    }


@router.get("/catalog/formations")
def get_catalog_formations(
    mode: str = Query(..., pattern="^(online|presentiel)$"),
    branch_id: Optional[int] = None,
    type_code: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Formation).filter(
        Formation.is_active.is_(True),
        Formation.mode.in_([mode, "both"]),
    )
    if type_code:
        ft = db.query(FormationType).filter(FormationType.code == type_code).first()
        if not ft:
            return []
        query = query.filter(Formation.type_id == ft.id)

    if mode == "presentiel":
        if not branch_id:
            raise BadRequestError(
                message_key="validation_error",
                details="branch_id is required for présentiel mode.",
            )
        linked_ids = [
            row[0]
            for row in db.query(BranchFormation.formation_id)
            .filter(BranchFormation.branch_id == branch_id, BranchFormation.is_active.is_(True))
            .all()
        ]
        if not linked_ids:
            return []
        query = query.filter(Formation.id.in_(linked_ids))

    formations = query.order_by(Formation.sort_order.asc(), Formation.id.asc()).all()
    results = []
    for f in formations:
        g_q = db.query(FormationGroup).filter(
            FormationGroup.formation_id == f.id,
            FormationGroup.mode == mode,
            FormationGroup.is_active.is_(True),
        )
        if mode == "presentiel" and branch_id:
            g_q = g_q.filter(FormationGroup.branch_id == branch_id)
        groups_for_f = g_q.all()
        if not groups_for_f:
            # Show formation only if it has configured groups for this track/branch
            continue
        results.append({
            "id": f.id,
            "code": f.code,
            "type_code": f.formation_type.code if f.formation_type else "languages",
            "type_label_ar": f.formation_type.label_ar if f.formation_type else "",
            "type_label_fr": f.formation_type.label_fr if f.formation_type else "",
            "name_ar": f.name_ar,
            "name_fr": f.name_fr,
            "name_en": f.name_en or f.name_fr,
            "description_ar": f.description_ar or "",
            "description_fr": f.description_fr or "",
            "groups_count": len(groups_for_f),
            "available_seats_total": sum(max(0, g.capacity - g.enrolled_count) for g in groups_for_f),
        })
    return results


@router.get("/catalog/groups")
def get_catalog_groups(
    formation_id: int,
    mode: str = Query(..., pattern="^(online|presentiel)$"),
    branch_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    q = db.query(FormationGroup).filter(
        FormationGroup.formation_id == formation_id,
        FormationGroup.mode == mode,
        FormationGroup.is_active.is_(True),
    )
    if mode == "presentiel" and branch_id:
        q = q.filter(FormationGroup.branch_id == branch_id)

    groups = q.order_by(FormationGroup.is_accelerated.asc(), FormationGroup.id.asc()).all()
    results = []
    for g in groups:
        rem = max(0, g.capacity - g.enrolled_count)
        plans = get_plans_for_group(db, g)
        results.append({
            "id": g.id,
            "formation_id": g.formation_id,
            "branch_id": g.branch_id,
            "mode": g.mode,
            "group_code": g.group_code,
            "name_ar": g.name_ar,
            "name_fr": g.name_fr or g.name_ar,
            "schedule_ar": g.schedule_ar,
            "schedule_fr": g.schedule_fr or g.schedule_ar,
            "teacher_name": g.teacher_name or "",
            "room_name": g.room_name or "",
            "capacity": g.capacity,
            "enrolled_count": g.enrolled_count,
            "remaining_seats": rem,
            "is_full": rem <= 0,
            "level_target": g.level_target or "",
            "is_accelerated": bool(g.is_accelerated),
            "price_plans": [
                {
                    "id": p.id,
                    "label_ar": p.label_ar,
                    "label_fr": p.label_fr,
                    "amount": float(p.amount),
                    "currency": p.currency,
                    "billing_period": p.billing_period,
                    "is_accelerated_rate": bool(p.is_accelerated_rate),
                }
                for p in plans
            ],
        })
    return results


@router.post("/age-check")
def check_student_age(data: AgeCheckRequest):
    age = compute_age(data.birth_date)
    return {"age": age, "requires_guardian": age < 18}


# =====================================================================
# SERVER DRAFT AUTO-SAVE & RESUME
# =====================================================================

@router.post("/drafts")
def save_registration_draft(data: DraftSaveRequest, db: Session = Depends(get_db)):
    requested_key = (data.draft_key or "").strip()
    reg = db.query(Registration).filter(Registration.draft_key == requested_key).first() if requested_key else None
    key = reg.draft_key if reg else f"drf_{secrets.token_urlsafe(16)}"
    if reg and reg.status in {"confirmed", "approved"}:
        # Don't overwrite finalized registration
        return {"draft_key": reg.draft_key, "status": reg.status}

    payload_json = json.dumps(data.payload, ensure_ascii=False)
    if not reg:
        reg = Registration(
            draft_key=key,
            mode=data.mode,
            branch_id=data.branch_id if data.mode == "presentiel" else None,
            status="draft",
            total_amount=Decimal("0"),
            draft_payload_json=payload_json,
        )
        db.add(reg)
    else:
        reg.mode = data.mode
        reg.branch_id = data.branch_id if data.mode == "presentiel" else None
        reg.draft_payload_json = payload_json

    db.commit()
    db.refresh(reg)
    return {"draft_key": reg.draft_key, "registration_id": reg.id, "status": reg.status}


@router.get("/drafts/{draft_key}")
def get_registration_draft(draft_key: str, request: Request, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"draft_get:{ip}", limit=30, window_seconds=60)
    reg = db.query(Registration).filter(Registration.draft_key == draft_key).first()
    if not reg:
        raise NotFoundError(message_key="resource_not_found")
    payload = {}
    if reg.draft_payload_json:
        try:
            payload = json.loads(reg.draft_payload_json)
        except Exception:
            payload = {}

    docs = [
        {
            "id": d.id,
            "doc_type": d.doc_type,
            "original_name": d.original_name,
            "mime_type": d.mime_type,
            "file_size": d.file_size,
            "status": d.status,
            "preview_url": f"/api/v1/inscription/documents/{d.id}/file?token={sign_doc_token(d.id)}",
        }
        for d in reg.documents
    ]
    return {
        "draft_key": reg.draft_key,
        "mode": reg.mode,
        "branch_id": reg.branch_id,
        "status": reg.status,
        "qr_token": reg.qr_token,
        "receipt_number": reg.receipt_number,
        "total_amount": float(reg.total_amount),
        "payload": payload,
        "documents": docs,
    }


# =====================================================================
# DOCUMENT UPLOAD (CONTENT MIME VALIDATION + PRIVATE STORAGE)
# =====================================================================

@router.post("/documents/upload")
async def upload_registration_document(
    request: Request,
    file: UploadFile = File(...),
    draft_key: str = Form(...),
    doc_type: str = Form(...),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"upload:{ip}", limit=25, window_seconds=60)

    clean_type = doc_type.strip().lower()
    if clean_type not in {"national_id", "photo", "parental_authorization", "level_certificate"}:
        raise BadRequestError(message_key="validation_error", details="Invalid document type.")

    reg = db.query(Registration).filter(Registration.draft_key == draft_key.strip()).first()
    if not reg:
        raise NotFoundError(message_key="resource_not_found")

    raw_bytes = await file.read()
    mime_type, ext = detect_and_validate_file_bytes(raw_bytes)
    safe_key = f"{uuid.uuid4().hex}{ext}"
    target_path = os.path.join(PRIVATE_UPLOAD_DIR, safe_key)
    with open(target_path, "wb") as f_out:
        f_out.write(raw_bytes)

    # Replace existing document of same type for this draft cleanly
    existing_doc = (
        db.query(RegistrationDocument)
        .filter(
            RegistrationDocument.registration_id == reg.id,
            RegistrationDocument.doc_type == clean_type,
        )
        .first()
    )
    if existing_doc:
        old_path = os.path.join(PRIVATE_UPLOAD_DIR, os.path.basename(existing_doc.file_key))
        if os.path.exists(old_path):
            try:
                os.remove(old_path)
            except Exception:
                pass
        existing_doc.file_key = safe_key
        existing_doc.original_name = sanitize_text(file.filename or f"{clean_type}{ext}", 200)
        existing_doc.mime_type = mime_type
        existing_doc.file_size = len(raw_bytes)
        existing_doc.status = "pending"
        doc_rec = existing_doc
    else:
        doc_rec = RegistrationDocument(
            registration_id=reg.id,
            doc_type=clean_type,
            file_key=safe_key,
            original_name=sanitize_text(file.filename or f"{clean_type}{ext}", 200),
            mime_type=mime_type,
            file_size=len(raw_bytes),
            status="pending",
        )
        db.add(doc_rec)

    db.commit()
    db.refresh(doc_rec)

    return {
        "id": doc_rec.id,
        "doc_type": doc_rec.doc_type,
        "original_name": doc_rec.original_name,
        "mime_type": doc_rec.mime_type,
        "file_size": doc_rec.file_size,
        "preview_url": f"/api/v1/inscription/documents/{doc_rec.id}/file?token={sign_doc_token(doc_rec.id)}",
    }


@router.delete("/documents/{doc_id}")
def delete_registration_document(doc_id: int, draft_key: str, request: Request, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"doc_del:{ip}", limit=20, window_seconds=60)
    reg = db.query(Registration).filter(Registration.draft_key == draft_key.strip()).first()
    if not reg or reg.status in {"confirmed", "approved"}:
        raise BadRequestError(message_key="validation_error", details="Cannot delete document.")
    doc = (
        db.query(RegistrationDocument)
        .filter(RegistrationDocument.id == doc_id, RegistrationDocument.registration_id == reg.id)
        .first()
    )
    if not doc:
        raise NotFoundError(message_key="resource_not_found")
    old_path = os.path.join(PRIVATE_UPLOAD_DIR, os.path.basename(doc.file_key))
    if os.path.exists(old_path):
        try:
            os.remove(old_path)
        except Exception:
            pass
    db.delete(doc)
    db.commit()
    return {"status": "deleted"}


@router.get("/documents/{doc_id}/file")
def get_private_document(
    doc_id: int,
    token: Optional[str] = None,
    db: Session = Depends(get_db),
    request: Request = None,
):
    doc = db.query(RegistrationDocument).filter(RegistrationDocument.id == doc_id).first()
    if not doc:
        raise NotFoundError(message_key="document_not_found")

    authorized = False
    if token and verify_doc_token(doc_id, token):
        authorized = True
    elif request and request.headers.get("Authorization"):
        from app.core.security import decode_token
        try:
            bearer = request.headers["Authorization"].split(" ", 1)[1]
            payload = decode_token(bearer, is_refresh=False)
            uid = int(payload.get("sub"))
            actor = db.query(User).filter(User.id == uid, User.is_archived.is_(False), User.is_active.is_(True)).first()
            if actor:
                role = actor.role
                reg_branch_id = doc.registration.branch_id if doc.registration else None
                if role == "super_admin":
                    authorized = True
                elif role in {"branch_director", "director", "supervisor", "branch_supervisor", "agent", "administrative_agent", "receptionist"}:
                    if reg_branch_id is not None:
                        allowed = {actor.branch_id} if actor.branch_id is not None else set()
                        allowed.update(payload.get("granted_branches") or [])
                        if reg_branch_id in allowed:
                            authorized = True
                elif doc.registration and doc.registration.user_id and doc.registration.user_id == actor.id:
                    authorized = True
        except Exception:
            pass

    if not authorized:
        raise PermissionDeniedError(message_key="permission_denied")

    path = os.path.join(PRIVATE_UPLOAD_DIR, os.path.basename(doc.file_key))
    if not os.path.exists(path):
        raise NotFoundError(message_key="document_not_found")
    return FileResponse(
        path=path,
        filename=doc.original_name,
        media_type=doc.mime_type,
        headers={"X-Content-Type-Options": "nosniff"},
    )


# =====================================================================
# OTP & TRANSACTIONAL FINALIZATION + QR RECEIPT
# =====================================================================

@router.post("/otp/send")
def send_inscription_otp(data: SendOtpPayload, request: Request, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else "unknown"
    send_registration_otp(db, target=data.email, purpose=data.purpose or "registration", ip=ip)
    return {
        "status": "SUCCESS",
        "message": "تم إرسال رمز التحقق المكون من 6 أرقام إلى بريدك الإلكتروني بنجاح.",
        "expires_in_minutes": min(max(settings.OTP_EXPIRE_MINUTES, 5), 10),
        "cooldown_seconds": settings.OTP_COOLDOWN_SECONDS,
    }


class VerifyOtpPayload(BaseModel):
    email: str
    otp_code: str = Field(..., min_length=6, max_length=6)
    purpose: str = "registration"


@router.post("/otp/verify")
def verify_inscription_otp(data: VerifyOtpPayload, db: Session = Depends(get_db)):
    clean_email = sanitize_text(data.email, 180).lower()
    verify_and_consume_otp(db, target=clean_email, otp_code=data.otp_code, purpose=data.purpose or "registration")
    return {"status": "SUCCESS", "verified": True, "message": "تم التحقق من البريد الإلكتروني بنجاح."}


@router.post("/confirm")
def confirm_inscription(data: ConfirmRegistrationRequest, request: Request, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"confirm:{ip}", limit=10, window_seconds=60)

    if not data.confirmed_dialog:
        raise BadRequestError(
            message_key="validation_error",
            details="يجب تأكيد صحة جميع البيانات قبل المتابعة / Veuillez confirmer vos informations.",
        )

    # Idempotency check
    if data.idempotency_key:
        existing_idem = (
            db.query(Registration)
            .filter(Registration.idempotency_key == data.idempotency_key, Registration.qr_token.isnot(None))
            .first()
        )
        if existing_idem:
            return _build_confirmation_response(existing_idem, db, newly_created=False)

    reg = db.query(Registration).filter(Registration.draft_key == data.draft_key.strip()).first()
    if not reg:
        raise NotFoundError(message_key="resource_not_found")
    if reg.status in {"confirmed", "approved"} and reg.qr_token:
        return _build_confirmation_response(reg, db, newly_created=False)

    # Server-side age & guardian rule
    age = compute_age(data.birth_date)
    is_minor = age < 18
    if is_minor:
        if not data.guardian or not data.guardian.full_name.strip() or not data.guardian.phone.strip():
            raise BadRequestError(
                message_key="validation_error",
                details="بما أن العمر أقل من 18 سنة، فإن معلومات ولي الأمر إلزامية / Informations du tuteur obligatoires (< 18 ans).",
            )

    # Mode-specific requirements
    online_req = get_online_requirements(db)
    branch: Optional[Branch] = None
    if data.mode == "presentiel":
        if not data.branch_id:
            raise BadRequestError(message_key="validation_error", details="الرجاء اختيار الفرع / Centre requis.")
        branch = db.query(Branch).filter(Branch.id == data.branch_id, Branch.is_active.is_(True)).first()
        if not branch:
            raise NotFoundError(message_key="resource_not_found")

        # Validate education level
        if not data.education_level_id:
            raise BadRequestError(message_key="validation_error", details="المستوى الدراسي مطلوب / Niveau scolaire requis.")
        edu_lvl = db.query(EducationLevel).filter(EducationLevel.id == data.education_level_id).first()
        if not edu_lvl:
            raise BadRequestError(message_key="validation_error", details="المستوى الدراسي غير صالح.")
        if edu_lvl.category == "other" and not (data.education_level_detail or "").strip():
            raise BadRequestError(message_key="validation_error", details="يرجى تحديد المستوى الدراسي يدوياً.")

        # Validate uploaded documents
        uploaded_types = {d.doc_type for d in reg.documents}
        required_docs = {"national_id", "photo", "level_certificate"}
        if is_minor:
            required_docs.add("parental_authorization")
        missing_docs = required_docs - uploaded_types
        if missing_docs:
            raise BadRequestError(
                message_key="validation_error",
                details=f"وثائق ناقصة مطلوبة: {', '.join(sorted(missing_docs))}",
            )
    else:
        if online_req["requires_level"] and not data.education_level_id:
            raise BadRequestError(message_key="validation_error", details="المستوى مطلوب / Niveau requis.")
        if online_req["requires_documents"]:
            uploaded_types = {d.doc_type for d in reg.documents}
            if not {"national_id", "photo"}.issubset(uploaded_types):
                raise BadRequestError(message_key="validation_error", details="الوثائق المطلوبة غير مكتملة.")

    # Verify selected groups & compute server-side total price
    seen_groups = set()
    resolved_items: List[Dict[str, Any]] = []
    server_total = Decimal("0.00")

    for item_in in data.items:
        if item_in.group_id in seen_groups:
            continue
        seen_groups.add(item_in.group_id)

        grp = db.query(FormationGroup).filter(FormationGroup.id == item_in.group_id, FormationGroup.is_active.is_(True)).first()
        if not grp:
            raise NotFoundError(message_key="resource_not_found")
        if grp.mode != data.mode:
            raise BadRequestError(message_key="validation_error", details="عدم تطابق نمط الفوج مع المسار المختار.")
        if data.mode == "presentiel" and grp.branch_id != data.branch_id:
            raise BadRequestError(message_key="validation_error", details="الفوج لا ينتمي إلى الفرع المختار.")
        if grp.enrolled_count >= grp.capacity:
            raise ConflictError(
                message_key="group_full",
                details=f"الفوج ({grp.name_ar}) ممتلئ حالياً / Le groupe {grp.group_code} est complet.",
            )

        valid_plans = get_plans_for_group(db, grp)
        if not valid_plans:
            raise BadRequestError(
                message_key="validation_error",
                details=f"لا توجد تسعيرة مفعّلة للفوج {grp.group_code} في قاعدة البيانات.",
            )

        chosen_plan: Optional[PricePlan] = None
        if item_in.price_plan_id:
            chosen_plan = next((p for p in valid_plans if p.id == item_in.price_plan_id), None)
        if not chosen_plan:
            chosen_plan = valid_plans[0]

        # Double-check accelerated rule
        if bool(chosen_plan.is_accelerated_rate) != bool(grp.is_accelerated):
            raise BadRequestError(
                message_key="validation_error",
                details="التسعيرة المختارة لا تطابق نظام الفوج (عادي / مكثف).",
            )

        unit_price = Decimal(str(chosen_plan.amount))
        server_total += unit_price
        resolved_items.append({"group": grp, "plan": chosen_plan, "unit_price": unit_price})

    # Verify and consume OTP immediately
    clean_email = sanitize_text(data.email, 180).lower()
    verify_and_consume_otp(db, target=clean_email, otp_code=data.otp_code, purpose="registration")

    # Transactional persistence + atomic capacity update
    clean_first = sanitize_text(data.first_name, 100)
    clean_last = sanitize_text(data.last_name, 100)
    clean_phone = sanitize_text(data.phone, 50)
    clean_birth_place = sanitize_text(data.birth_place, 150)
    full_name_str = f"{clean_first} {clean_last}".strip()
    dob_obj = date.fromisoformat(data.birth_date.strip()[:10])
    target_branch_id = branch.id if branch else (db.query(Branch.id).order_by(Branch.id.asc()).limit(1).scalar() or 1)

    # Atomic seat reservation check & increment
    for entry in resolved_items:
        grp: FormationGroup = entry["group"]
        res = db.execute(
            text(
                "UPDATE formation_groups SET enrolled_count = enrolled_count + 1 "
                "WHERE id = :gid AND enrolled_count < capacity"
            ),
            {"gid": grp.id},
        )
        if res.rowcount == 0:
            db.rollback()
            raise ConflictError(
                message_key="group_full",
                details=f"تم امتلاء مقاعد الفوج ({grp.name_ar}) للتو / Plus de places disponibles.",
            )

    raw_password: Optional[str] = None
    user = db.query(User).filter(User.email == clean_email).first()
    if not user:
        raw_password = f"Lang@{secrets.randbelow(9000) + 1000}"
        user = User(
            email=clean_email,
            phone=clean_phone,
            password_hash=hash_password(raw_password),
            full_name=full_name_str,
            role="student",
            branch_id=target_branch_id,
            is_active=True,
            preferred_lang="ar",
            is_archived=False,
        )
        db.add(user)
        db.flush()
    else:
        if user.is_archived or not user.is_active or user.role != "student":
            db.rollback()
            raise PermissionDeniedError(
                message_key="permission_denied",
                details="Impossible d'utiliser cette adresse email pour une inscription étudiante.",
            )

    student = db.query(Student).filter(Student.user_id == user.id, Student.is_archived.is_(False)).first()
    matricule = f"REG-{datetime.now(timezone.utc).year}-{secrets.randbelow(90000) + 10000}"
    if not student:
        student = Student(
            user_id=user.id,
            branch_id=target_branch_id,
            student_number=matricule,
            first_name=clean_first,
            last_name=clean_last,
            birth_date=dob_obj,
            birth_place=clean_birth_place,
            phone=clean_phone,
            email=clean_email,
            education_level_id=data.education_level_id,
            education_level_detail=sanitize_text(data.education_level_detail, 255) if data.education_level_detail else None,
            employee_sector=sanitize_text(data.employee_sector, 150) if data.employee_sector else None,
            study_mode=data.mode,
            status="candidate",
            is_archived=False,
        )
        db.add(student)
        db.flush()
    else:
        student.branch_id = target_branch_id
        student.first_name = clean_first
        student.last_name = clean_last
        student.birth_date = dob_obj
        student.birth_place = clean_birth_place
        student.phone = clean_phone
        student.education_level_id = data.education_level_id
        student.education_level_detail = sanitize_text(data.education_level_detail, 255) if data.education_level_detail else None
        student.employee_sector = sanitize_text(data.employee_sector, 150) if data.employee_sector else None
        student.study_mode = data.mode

    if is_minor and data.guardian:
        db.add(
            Guardian(
                student_id=student.id,
                full_name=sanitize_text(data.guardian.full_name, 160),
                relationship_type=sanitize_text(data.guardian.relationship, 60),
                phone=sanitize_text(data.guardian.phone, 50),
                email=sanitize_text(data.guardian.email, 180) if data.guardian.email else None,
                national_id=sanitize_text(data.guardian.national_id, 80) if data.guardian.national_id else None,
                address=sanitize_text(data.guardian.address, 255) if data.guardian.address else None,
            )
        )

    qr_token = secrets.token_urlsafe(24)
    receipt_number = f"BON-{datetime.now(timezone.utc).year}-{secrets.randbelow(900000) + 100000}"
    now_utc = datetime.now(timezone.utc)

    reg.student_id = student.id
    reg.user_id = user.id
    reg.mode = data.mode
    reg.branch_id = branch.id if branch else None
    reg.status = "confirmed"
    reg.qr_token = qr_token
    reg.receipt_number = receipt_number
    reg.total_amount = server_total
    reg.idempotency_key = data.idempotency_key
    reg.confirmed_at = now_utc

    db.query(RegistrationItem).filter(RegistrationItem.registration_id == reg.id).delete()
    for entry in resolved_items:
        grp = entry["group"]
        plan = entry["plan"]
        db.add(
            RegistrationItem(
                registration_id=reg.id,
                formation_id=grp.formation_id,
                group_id=grp.id,
                price_plan_id=plan.id,
                unit_amount=entry["unit_price"],
                is_accelerated=bool(grp.is_accelerated),
            )
        )

    # Sync to existing branch portal tables if presentiel so branch staff see the enrollment immediately
    if data.mode == "presentiel" and branch:
        first_grp = resolved_items[0]["group"]
        summary_tracks = " + ".join(
            (e["group"].formation.name_ar if e["group"].formation else e["group"].name_ar)
            for e in resolved_items
        )
        summary_codes = ", ".join(e["group"].group_code for e in resolved_items)
        try:
            db.execute(
                text(
                    "INSERT INTO branch_admissions (branch_id, reg_number, student_name, track_name, group_code, phone, fee_amount, payment_status, doc_status, created_at) "
                    "VALUES (:bid, :reg, :sname, :tname, :gcode, :phone, :fee, 'pending', 'pending_review', CURRENT_TIMESTAMP)"
                ),
                {
                    "bid": branch.id,
                    "reg": receipt_number,
                    "sname": full_name_str,
                    "tname": summary_tracks[:180],
                    "gcode": summary_codes[:60],
                    "phone": clean_phone,
                    "fee": float(server_total),
                },
            )
            db.execute(
                text(
                    "INSERT INTO branch_enrollments (branch_id, matricule, first_name, last_name, full_name, gender, school_level, student_phone, parent_name, parent_phone, address, track_name, group_code, group_name, teacher_name, fee_amount, paid_amount, payment_status, payment_method, status, attendance_rate, doc_status, created_at, updated_at) "
                    "VALUES (:bid, :mat, :fn, :ln, :full, 'N/A', :lvl, :sphone, :pname, :pphone, :addr, :tname, :gcode, :gname, :tch, :fee, 0, 'unpaid', 'cash', 'pending_validation', 0, 'pending_review', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)"
                ),
                {
                    "bid": branch.id,
                    "mat": receipt_number,
                    "fn": clean_first,
                    "ln": clean_last,
                    "full": full_name_str,
                    "lvl": sanitize_text(data.education_level_detail, 120) or "مسجل عبر المنصة",
                    "sphone": clean_phone,
                    "pname": sanitize_text(data.guardian.full_name, 120) if data.guardian else "—",
                    "pphone": sanitize_text(data.guardian.phone, 50) if data.guardian else clean_phone,
                    "addr": clean_birth_place,
                    "tname": summary_tracks[:180],
                    "gcode": summary_codes[:60],
                    "gname": first_grp.name_ar,
                    "tch": first_grp.teacher_name or "مؤطر الفرع",
                    "fee": float(server_total),
                },
            )
        except Exception:
            pass

    db.commit()
    db.refresh(reg)

    # Send email copy of credentials only when a new account was generated
    if raw_password is not None:
        try:
            email_service.send_credentials_email(
                to_email=clean_email,
                username=clean_email,
                password=raw_password,
                full_name=full_name_str,
                branch_name=branch.name if branch else "التعليم عن بُعد (Online)",
                reservation_code=receipt_number,
            )
        except Exception:
            pass

    resp = _build_confirmation_response(reg, db, newly_created=True)
    resp["credentials"] = (
        {"username": clean_email, "password": raw_password}
        if raw_password is not None
        else {"username": clean_email, "password": None, "existing_account": True}
    )
    return resp


def _build_confirmation_response(reg: Registration, db: Session, newly_created: bool = False) -> Dict[str, Any]:
    student = reg.student
    branch = reg.branch
    items_out = []
    for it in reg.items:
        items_out.append({
            "formation_id": it.formation_id,
            "formation_name_ar": it.formation.name_ar if it.formation else "",
            "formation_name_fr": it.formation.name_fr if it.formation else "",
            "group_id": it.group_id,
            "group_code": it.group.group_code if it.group else "",
            "group_name_ar": it.group.name_ar if it.group else "",
            "schedule_ar": it.group.schedule_ar if it.group else "",
            "is_accelerated": bool(it.is_accelerated),
            "unit_amount": float(it.unit_amount),
            "plan_label_ar": it.price_plan.label_ar if it.price_plan else "",
            "plan_label_fr": it.price_plan.label_fr if it.price_plan else "",
        })

    return {
        "status": "SUCCESS",
        "newly_created": newly_created,
        "registration_id": reg.id,
        "mode": reg.mode,
        "registration_status": reg.status,
        "receipt_number": reg.receipt_number,
        "qr_token": reg.qr_token,
        "qr_svg_url": f"/api/v1/inscription/qr/{reg.qr_token}.svg",
        "pdf_url": f"/api/v1/inscription/receipt/{reg.qr_token}/pdf",
        "verify_path": f"/verify/{reg.qr_token}",
        "confirmed_at": reg.confirmed_at.isoformat() if reg.confirmed_at else None,
        "total_amount": float(reg.total_amount),
        "branch": {
            "id": branch.id,
            "name": branch.name,
            "city": branch.city,
            "address": branch.address,
            "phone": branch.phone,
        }
        if branch
        else None,
        "student": {
            "id": student.id,
            "student_number": student.student_number,
            "full_name": f"{student.first_name} {student.last_name}",
            "email": student.email,
            "phone": student.phone,
            "birth_date": student.birth_date.isoformat() if student.birth_date else None,
            "birth_place": student.birth_place,
        }
        if student
        else None,
        "items": items_out,
    }


@router.get("/qr/{qr_token}.svg")
def get_qr_svg(qr_token: str, db: Session = Depends(get_db)):
    reg = db.query(Registration).filter(Registration.qr_token == qr_token.strip()).first()
    if not reg:
        raise NotFoundError(message_key="resource_not_found")
    verify_url = f"{settings.FRONTEND_URL.rstrip('/')}/verify/{reg.qr_token}"
    svg_str = generate_qr_svg(verify_url)
    return Response(content=svg_str, media_type="image/svg+xml")


@router.get("/receipt/{qr_token}/pdf")
def download_receipt_pdf(qr_token: str, db: Session = Depends(get_db)):
    reg = db.query(Registration).filter(Registration.qr_token == qr_token.strip()).first()
    if not reg:
        raise NotFoundError(message_key="resource_not_found")
    pdf_buf = generate_registration_receipt_pdf(reg, db)
    filename = f"bon-{reg.receipt_number or 'inscription'}.pdf"
    return StreamingResponse(
        pdf_buf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/verify/{qr_token}")
def verify_qr_registration(
    qr_token: str,
    staff: dict = Depends(_require_staff),
    db: Session = Depends(get_db),
):
    reg = db.query(Registration).filter(Registration.qr_token == qr_token.strip()).first()
    if not reg:
        raise NotFoundError(message_key="resource_not_found")
    data = _build_confirmation_response(reg, db, newly_created=False)
    data["documents"] = [
        {
            "id": d.id,
            "doc_type": d.doc_type,
            "original_name": d.original_name,
            "status": d.status,
            "review_note": d.review_note,
            "preview_url": f"/api/v1/inscription/documents/{d.id}/file?token={sign_doc_token(d.id)}",
        }
        for d in reg.documents
    ]
    return data


@router.get("/my-registrations")
def get_student_registrations(
    current_user: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db),
):
    user_id = int(current_user.get("sub"))
    regs = (
        db.query(Registration)
        .filter(Registration.user_id == user_id, Registration.qr_token.isnot(None))
        .order_by(Registration.id.desc())
        .all()
    )
    out = []
    for r in regs:
        item = _build_confirmation_response(r, db, newly_created=False)
        item["documents"] = [
            {
                "id": d.id,
                "doc_type": d.doc_type,
                "original_name": d.original_name,
                "status": d.status,
                "review_note": d.review_note,
                "preview_url": f"/api/v1/inscription/documents/{d.id}/file?token={sign_doc_token(d.id)}",
            }
            for d in r.documents
        ]
        out.append(item)
    return out


# =====================================================================
# ADMIN / STAFF CRUD FOR FORMATIONS, GROUPS, PRICE PLANS & REVIEWS
# =====================================================================

@router.get("/admin/overview")
def admin_inscription_overview(
    admin: dict = Depends(_require_admin),
    db: Session = Depends(get_db),
):
    formations = db.query(Formation).order_by(Formation.sort_order.asc(), Formation.id.asc()).all()
    groups = db.query(FormationGroup).order_by(FormationGroup.id.desc()).all()
    plans = db.query(PricePlan).order_by(PricePlan.id.desc()).all()
    regs = (
        db.query(Registration)
        .filter(Registration.qr_token.isnot(None))
        .order_by(Registration.id.desc())
        .limit(100)
        .all()
    )

    return {
        "online_config": get_online_requirements(db),
        "formations": [
            {
                "id": f.id,
                "code": f.code,
                "type_code": f.formation_type.code if f.formation_type else "languages",
                "name_ar": f.name_ar,
                "name_fr": f.name_fr,
                "mode": f.mode,
                "is_active": f.is_active,
                "branch_ids": [bf.branch_id for bf in f.branch_links if bf.is_active],
            }
            for f in formations
        ],
        "groups": [
            {
                "id": g.id,
                "formation_id": g.formation_id,
                "formation_name": g.formation.name_ar if g.formation else "",
                "branch_id": g.branch_id,
                "branch_name": g.branch.name if g.branch else "Online",
                "mode": g.mode,
                "group_code": g.group_code,
                "name_ar": g.name_ar,
                "name_fr": g.name_fr or g.name_ar,
                "schedule_ar": g.schedule_ar,
                "teacher_name": g.teacher_name or "",
                "room_name": g.room_name or "",
                "capacity": g.capacity,
                "enrolled_count": g.enrolled_count,
                "is_accelerated": bool(g.is_accelerated),
                "is_active": bool(g.is_active),
            }
            for g in groups
        ],
        "price_plans": [
            {
                "id": p.id,
                "formation_id": p.formation_id,
                "formation_name": p.formation.name_ar if p.formation else "",
                "group_id": p.group_id,
                "mode": p.mode,
                "label_ar": p.label_ar,
                "label_fr": p.label_fr,
                "amount": float(p.amount),
                "currency": p.currency,
                "billing_period": p.billing_period,
                "is_accelerated_rate": bool(p.is_accelerated_rate),
                "is_active": bool(p.is_active),
            }
            for p in plans
        ],
        "registrations": [
            {
                **_build_confirmation_response(r, db, newly_created=False),
                "documents": [
                    {
                        "id": d.id,
                        "doc_type": d.doc_type,
                        "original_name": d.original_name,
                        "status": d.status,
                        "review_note": d.review_note,
                        "preview_url": f"/api/v1/inscription/documents/{d.id}/file?token={sign_doc_token(d.id)}",
                    }
                    for d in r.documents
                ],
            }
            for r in regs
        ],
    }


@router.post("/admin/online-config")
def admin_update_online_config(
    payload: OnlineConfigPayload,
    admin: dict = Depends(_require_admin),
    db: Session = Depends(get_db),
):
    val = json.dumps(payload.model_dump(), ensure_ascii=False)
    s = db.query(Setting).filter(Setting.key == "inscription_online_config", Setting.branch_id.is_(None)).first()
    if s:
        s.value = val
    else:
        db.add(Setting(key="inscription_online_config", value=val, branch_id=None))
    db.commit()
    return {"status": "SUCCESS", **payload.model_dump()}


@router.post("/admin/formations")
def admin_create_formation(payload: AdminFormationPayload, admin: dict = Depends(_require_admin), db: Session = Depends(get_db)):
    ft = db.query(FormationType).filter(FormationType.code == payload.type_code).first()
    if not ft:
        raise BadRequestError(message_key="validation_error", details="Invalid formation type.")
    code = f"{payload.type_code[:3].upper()}-{secrets.token_hex(3).upper()}"
    f_obj = Formation(
        type_id=ft.id,
        code=code,
        name_ar=sanitize_text(payload.name_ar, 180),
        name_fr=sanitize_text(payload.name_fr, 180),
        name_en=sanitize_text(payload.name_en or payload.name_fr, 180),
        mode=payload.mode,
        description_ar=sanitize_text(payload.description_ar, 500),
        description_fr=sanitize_text(payload.description_fr, 500),
        is_active=payload.is_active,
    )
    db.add(f_obj)
    db.flush()
    for bid in payload.branch_ids:
        db.add(BranchFormation(branch_id=bid, formation_id=f_obj.id, is_active=True))
    db.commit()
    db.refresh(f_obj)
    return {"status": "SUCCESS", "id": f_obj.id}


@router.put("/admin/formations/{formation_id}")
def admin_update_formation(
    formation_id: int,
    payload: AdminFormationPayload,
    admin: dict = Depends(_require_admin),
    db: Session = Depends(get_db),
):
    f_obj = db.query(Formation).filter(Formation.id == formation_id).first()
    if not f_obj:
        raise NotFoundError(message_key="resource_not_found")
    ft = db.query(FormationType).filter(FormationType.code == payload.type_code).first()
    if ft:
        f_obj.type_id = ft.id
    f_obj.name_ar = sanitize_text(payload.name_ar, 180)
    f_obj.name_fr = sanitize_text(payload.name_fr, 180)
    f_obj.mode = payload.mode
    f_obj.is_active = payload.is_active

    db.query(BranchFormation).filter(BranchFormation.formation_id == f_obj.id).delete()
    for bid in payload.branch_ids:
        db.add(BranchFormation(branch_id=bid, formation_id=f_obj.id, is_active=True))
    db.commit()
    return {"status": "SUCCESS"}


@router.delete("/admin/formations/{formation_id}")
def admin_delete_formation(formation_id: int, admin: dict = Depends(_require_admin), db: Session = Depends(get_db)):
    f_obj = db.query(Formation).filter(Formation.id == formation_id).first()
    if not f_obj:
        raise NotFoundError(message_key="resource_not_found")
    f_obj.is_active = False
    db.commit()
    return {"status": "SUCCESS"}


@router.post("/admin/groups")
def admin_create_group(
    payload: AdminGroupPayload,
    admin: dict = Depends(_require_admin),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    if payload.mode == "presentiel" and not payload.branch_id:
        raise BadRequestError(message_key="validation_error", details="Branch required for presentiel group.")
    scope.ensure_access(payload.branch_id if payload.mode == "presentiel" else None)
    g = FormationGroup(
        formation_id=payload.formation_id,
        branch_id=payload.branch_id if payload.mode == "presentiel" else None,
        mode=payload.mode,
        group_code=sanitize_text(payload.group_code, 60),
        name_ar=sanitize_text(payload.name_ar, 160),
        name_fr=sanitize_text(payload.name_fr or payload.name_ar, 160),
        schedule_ar=sanitize_text(payload.schedule_ar, 200),
        schedule_fr=sanitize_text(payload.schedule_fr or payload.schedule_ar, 200),
        teacher_name=sanitize_text(payload.teacher_name, 150),
        room_name=sanitize_text(payload.room_name, 100),
        capacity=payload.capacity,
        enrolled_count=0,
        level_target=sanitize_text(payload.level_target, 100),
        is_accelerated=payload.is_accelerated,
        is_active=payload.is_active,
    )
    db.add(g)
    db.commit()
    db.refresh(g)
    return {"status": "SUCCESS", "id": g.id}


@router.put("/admin/groups/{group_id}")
def admin_update_group(
    group_id: int,
    payload: AdminGroupPayload,
    admin: dict = Depends(_require_admin),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    g = db.query(FormationGroup).filter(FormationGroup.id == group_id).first()
    if not g:
        raise NotFoundError(message_key="resource_not_found")
    scope.ensure_access(g.branch_id)
    target_branch_id = payload.branch_id if payload.mode == "presentiel" else None
    scope.ensure_access(target_branch_id)
    g.formation_id = payload.formation_id
    g.branch_id = payload.branch_id if payload.mode == "presentiel" else None
    g.mode = payload.mode
    g.group_code = sanitize_text(payload.group_code, 60)
    g.name_ar = sanitize_text(payload.name_ar, 160)
    g.name_fr = sanitize_text(payload.name_fr or payload.name_ar, 160)
    g.schedule_ar = sanitize_text(payload.schedule_ar, 200)
    g.teacher_name = sanitize_text(payload.teacher_name, 150)
    g.room_name = sanitize_text(payload.room_name, 100)
    g.capacity = max(g.enrolled_count, payload.capacity)
    g.level_target = sanitize_text(payload.level_target, 100)
    g.is_accelerated = payload.is_accelerated
    g.is_active = payload.is_active
    db.commit()
    return {"status": "SUCCESS"}


@router.delete("/admin/groups/{group_id}")
def admin_delete_group(
    group_id: int,
    admin: dict = Depends(_require_admin),
    scope: BranchScope = Depends(get_branch_scope),
    db: Session = Depends(get_db),
):
    g = db.query(FormationGroup).filter(FormationGroup.id == group_id).first()
    if not g:
        raise NotFoundError(message_key="resource_not_found")
    scope.ensure_access(g.branch_id)
    g.is_active = False
    db.commit()
    return {"status": "SUCCESS"}


@router.post("/admin/price-plans")
def admin_create_price_plan(payload: AdminPricePlanPayload, admin: dict = Depends(_require_admin), db: Session = Depends(get_db)):
    if not payload.formation_id and not payload.group_id:
        raise BadRequestError(message_key="validation_error", details="formation_id or group_id is required.")
    plan = PricePlan(
        formation_id=payload.formation_id,
        group_id=payload.group_id,
        mode=payload.mode,
        label_ar=sanitize_text(payload.label_ar, 160),
        label_fr=sanitize_text(payload.label_fr, 160),
        amount=Decimal(str(payload.amount)),
        currency="DZD",
        billing_period=sanitize_text(payload.billing_period, 40),
        is_accelerated_rate=payload.is_accelerated_rate,
        is_active=payload.is_active,
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return {"status": "SUCCESS", "id": plan.id}


@router.put("/admin/price-plans/{plan_id}")
def admin_update_price_plan(
    plan_id: int,
    payload: AdminPricePlanPayload,
    admin: dict = Depends(_require_admin),
    db: Session = Depends(get_db),
):
    plan = db.query(PricePlan).filter(PricePlan.id == plan_id).first()
    if not plan:
        raise NotFoundError(message_key="resource_not_found")
    plan.formation_id = payload.formation_id
    plan.group_id = payload.group_id
    plan.mode = payload.mode
    plan.label_ar = sanitize_text(payload.label_ar, 160)
    plan.label_fr = sanitize_text(payload.label_fr, 160)
    plan.amount = Decimal(str(payload.amount))
    plan.billing_period = sanitize_text(payload.billing_period, 40)
    plan.is_accelerated_rate = payload.is_accelerated_rate
    plan.is_active = payload.is_active
    db.commit()
    return {"status": "SUCCESS"}


@router.delete("/admin/price-plans/{plan_id}")
def admin_delete_price_plan(plan_id: int, admin: dict = Depends(_require_admin), db: Session = Depends(get_db)):
    plan = db.query(PricePlan).filter(PricePlan.id == plan_id).first()
    if not plan:
        raise NotFoundError(message_key="resource_not_found")
    plan.is_active = False
    db.commit()
    return {"status": "SUCCESS"}


@router.post("/admin/registrations/{reg_id}/review")
def admin_review_registration(
    reg_id: int,
    payload: ReviewPayload,
    scope: BranchScope = Depends(get_branch_scope),
    staff: dict = Depends(_require_staff),
    db: Session = Depends(get_db),
):
    reg = db.query(Registration).filter(Registration.id == reg_id).first()
    if not reg:
        raise NotFoundError(message_key="resource_not_found")
    if reg.branch_id is not None:
        scope.ensure_access(reg.branch_id)
    elif not scope.is_global:
        raise PermissionDeniedError(message_key="branch_access_denied")
    reg.status = payload.status
    reg.review_note = sanitize_text(payload.review_note, 500)
    reg.reviewed_by = int(staff.get("sub"))
    reg.reviewed_at = datetime.now(timezone.utc)
    db.commit()
    return {"status": "SUCCESS", "registration_status": reg.status}


@router.post("/admin/documents/{doc_id}/review")
def admin_review_document(
    doc_id: int,
    payload: ReviewPayload,
    scope: BranchScope = Depends(get_branch_scope),
    staff: dict = Depends(_require_staff),
    db: Session = Depends(get_db),
):
    doc = db.query(RegistrationDocument).filter(RegistrationDocument.id == doc_id).first()
    if not doc:
        raise NotFoundError(message_key="resource_not_found")
    reg_branch_id = doc.registration.branch_id if doc.registration else None
    if reg_branch_id is not None:
        scope.ensure_access(reg_branch_id)
    elif not scope.is_global:
        raise PermissionDeniedError(message_key="branch_access_denied")
    doc.status = payload.status
    doc.review_note = sanitize_text(payload.review_note, 500)
    db.commit()
    return {"status": "SUCCESS", "doc_status": doc.status}
