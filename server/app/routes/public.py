from datetime import datetime, timezone
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, Request, UploadFile
from sqlalchemy.orm import Session

from app.core.branch_scope import BranchScope, get_branch_scope
from app.core.exceptions import BadRequestError, ConflictError, NotFoundError, PermissionDeniedError
from app.core.permissions import Action, require_permission
from app.db.session import get_db
from app.models.announcement import Announcement
from app.models.branch import Branch
from app.models.contact_message import ContactMessage
from app.models.course import Course
from app.models.enrollment import Enrollment
from app.models.group import Group
from app.schemas.announcement import AnnouncementResponse
from app.schemas.branch import BranchResponse
from app.schemas.common import StatusResponse
from app.schemas.contact_message import ContactMessageCreate, ContactMessageResponse
from app.schemas.course import CourseResponse
from app.schemas.document import DocumentResponse
from app.schemas.enrollment import EnrollmentResponse, PublicPreregistrationRequest
from app.schemas.group import GroupAvailabilityResponse
from app.schemas.otp import OtpStatusResponse, SendOtpRequest, VerifyOtpRequest
from app.services.document_service import document_service
from app.services.enrollment_service import enrollment_service
from app.services.otp_service import otp_service

router = APIRouter(prefix="/public", tags=["Public Portal"])


from pydantic import BaseModel
from sqlalchemy import text

@router.get("/faculty")
def get_public_faculty(branch_id: Optional[int] = None, db: Session = Depends(get_db)):
    """Public-safe faculty directory (no email, phone, username, or salary)."""
    from app.models.teacher import Teacher
    query = db.query(Teacher).filter(Teacher.is_archived.is_(False))
    if branch_id:
        query = query.filter(Teacher.branch_id == branch_id)
    teachers = query.all()
    results = []
    for t in teachers:
        if t.user and not t.user.is_active:
            continue
        results.append({
            "id": t.id,
            "branch_id": t.branch_id,
            "branch_name": t.branch.name if t.branch else None,
            "full_name": t.user.full_name if t.user else "أستاذ معتمد",
            "specialties": t.specialties,
        })
    return results


@router.get("/branches")
def get_public_branches(db: Session = Depends(get_db)):
    branches = db.query(Branch).filter(Branch.is_active.is_(True), Branch.is_archived.is_(False)).all()
    default_images = [
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80"
    ]
    results = []
    for idx, b in enumerate(branches):
        img = b.image_url if b.image_url else default_images[idx % len(default_images)]
        results.append({
            "id": b.id,
            "name": b.name,
            "code": b.code,
            "address": b.address or "",
            "city": b.city or "الجزائر",
            "phone": b.phone or "",
            "email": b.email or "",
            "image_url": img,
            "google_maps_url": getattr(b, "google_maps_url", "") or "",
            "is_active": b.is_active,
            "director_id": b.director_id,
            "director": b.director.full_name if b.director else "لم يحدد بعد"
        })
    return results


@router.get("/branches/{branch_id}")
def get_public_branch_detail(branch_id: int, db: Session = Depends(get_db)):
    b = db.query(Branch).filter(Branch.id == branch_id, Branch.is_archived.is_(False)).first()
    if not b:
        raise HTTPException(status_code=404, detail="الفرع غير موجود")
    return {
        "id": b.id,
        "name": b.name,
        "code": b.code,
        "address": b.address or "",
        "city": b.city or "الجزائر",
        "phone": b.phone or "",
        "email": b.email or "",
        "image_url": b.image_url or "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
        "google_maps_url": getattr(b, "google_maps_url", "") or "",
        "is_active": b.is_active,
        "director_id": b.director_id,
        "director": b.director.full_name if b.director else "لم يحدد بعد"
    }


@router.get("/filters")
def get_public_filters(db: Session = Depends(get_db)):
    try:
        rows = db.execute(text("SELECT id, code, label_ar, label_en, color_tag, sort_order FROM public_filters WHERE is_active = 1 ORDER BY sort_order ASC, id ASC")).fetchall()
        return [
            {
                "id": r[0],
                "code": r[1],
                "label": r[2],
                "label_ar": r[2],
                "label_en": r[3] or r[2],
                "color_tag": r[4],
                "sort_order": r[5],
            }
            for r in rows
        ]
    except Exception:
        return []


@router.get("/testimonials")
def get_public_testimonials(db: Session = Depends(get_db)):
    try:
        rows = db.execute(text("SELECT id, student_name, role_title, branch_city, comment, rating, avatar_initials FROM testimonials WHERE is_active = 1 ORDER BY id DESC")).fetchall()
        return [
            {
                "id": r[0],
                "student_name": r[1],
                "name": r[1],
                "role_title": r[2],
                "role": r[2],
                "branch_city": r[3],
                "city": r[3],
                "comment": r[4],
                "rating": r[5],
                "avatar_initials": r[6],
            }
            for r in rows
        ]
    except Exception:
        return []


@router.get("/courses", response_model=List[CourseResponse])
def get_public_courses(
    branch_id: Optional[int] = None,
    course_type: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Course).filter(Course.is_published.is_(True), Course.is_archived.is_(False))
    if branch_id:
        query = query.filter(Course.branch_id == branch_id)
    if course_type:
        query = query.filter(Course.type == course_type)
    return query.all()


@router.get("/groups", response_model=List[GroupAvailabilityResponse])
def get_public_groups(branch_id: Optional[int] = None, level_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Group).filter(Group.status.in_(["upcoming", "active"]), Group.is_archived.is_(False))
    if branch_id:
        query = query.filter(Group.branch_id == branch_id)
    if level_id:
        query = query.filter(Group.level_id == level_id)

    groups = query.all()
    results = []
    for g in groups:
        cap = enrollment_service.get_effective_capacity(db, g)
        conf, res, occupied = enrollment_service.get_occupied_spots(db, g.id)
        avail = max(0, cap - occupied)
        results.append(
            GroupAvailabilityResponse(
                group_id=g.id,
                group_name=g.name,
                total_capacity=cap,
                confirmed_enrollments=conf,
                active_reservations=res,
                available_spots=avail,
                is_full=(avail == 0),
            )
        )
    return results


@router.get("/announcements", response_model=List[AnnouncementResponse])
def get_public_announcements(branch_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Announcement).filter(
        Announcement.is_public.is_(True),
        Announcement.is_archived.is_(False),
    )
    if branch_id:
        query = query.filter((Announcement.branch_id == branch_id) | (Announcement.branch_id.is_(None)))
    return query.order_by(Announcement.published_at.desc()).limit(20).all()


@router.post("/contact", response_model=ContactMessageResponse)
def submit_contact_form(data: ContactMessageCreate, db: Session = Depends(get_db)):
    msg = ContactMessage(**data.model_dump())
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


@router.post("/preregistrations", response_model=EnrollmentResponse)
def public_preregistration(data: PublicPreregistrationRequest, request: Request, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else None
    return enrollment_service.public_preregistration(db, data, ip_address=ip)


from fastapi.responses import FileResponse
from app.services.storage_service import storage_service
from app.models.document import Document

@router.post("/upload-document")
def upload_public_document(
    request: Request,
    file: UploadFile = File(...),
    doc_kind: str = Form("id_card"),
    student_name: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    matricule: Optional[str] = Form(None),
    db: Session = Depends(get_db)
):
    """
    Téléverse et stocke physiquement le document d'un étudiant dans uploads/
    et l'enregistre dans la table `documents` de la base de données.
    """
    from app.services.inscription_service import check_rate_limit
    ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"pub_upload:{ip}", limit=15, window_seconds=60)

    # Unauthenticated callers cannot mutate arbitrary existing enrollments by matricule
    if matricule and matricule.strip():
        raise PermissionDeniedError(
            message_key="permission_denied",
            details="Modification directe par matricule non autorisée sur cet endpoint public.",
        )

    if file.content_type not in {"image/jpeg", "image/png", "image/webp", "application/pdf"}:
        raise BadRequestError(
            message_key="validation_error",
            details="Formats autorisés : JPG, PNG, WEBP ou PDF uniquement.",
        )

    clean_kind = doc_kind.strip().lower()
    file_doc = document_service.upload_document(
        db=db,
        upload_file=file,
        owner_type="student",
        owner_id=0,
        kind=clean_kind,
        visibility="internal",
    )

    file_url = f"/api/v1/public/documents/stream/{file_doc.id}"

    return {
        "status": "SUCCESS",
        "document_id": file_doc.id,
        "file_url": file_url,
        "file_name": file.filename,
        "mime_type": file_doc.mime_type,
        "file_size": file_doc.file_size
    }


@router.get("/documents/stream/{doc_id}")
def stream_document_file(
    doc_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("documents", Action.VIEW)),
    db: Session = Depends(get_db),
):
    """Permet à l'administration de consulter et prévisualiser le document archivé (PDF / Image)."""
    doc = db.query(Document).filter(Document.id == doc_id, Document.is_archived.is_(False)).first()
    if not doc:
        raise NotFoundError(message_key="document_not_found")
    document_service.ensure_document_access(db, doc, scope, current_user)

    file_path = storage_service.get_file_path(doc.file_key)
    return FileResponse(
        path=file_path,
        filename=doc.original_name,
        media_type=doc.mime_type,
        headers={"X-Content-Type-Options": "nosniff"},
    )



@router.get("/preregistrations/{reference}", response_model=EnrollmentResponse)
def track_preregistration_status(reference: str, db: Session = Depends(get_db)):
    enr = db.query(Enrollment).filter(Enrollment.reference == reference.strip()).first()
    if not enr:
        raise NotFoundError(message_key="enrollment_not_found")
    return enr


@router.post("/otp/send", response_model=OtpStatusResponse)
def send_otp_code(data: SendOtpRequest, db: Session = Depends(get_db)):
    """Envoie un code de confirmation à 6 chiffres par email."""
    otp_service.send_otp(db, email=data.email, purpose=data.purpose or "preregistration")
    
    return OtpStatusResponse(
        code="SUCCESS",
        message="تم إرسال رمز التحقق إلى بريدك الإلكتروني بنجاح.",
        email=data.email,
        is_verified=False,
        dev_code=None,
    )


@router.post("/otp/verify", response_model=OtpStatusResponse)
def verify_otp_code(data: VerifyOtpRequest, db: Session = Depends(get_db)):
    """Vérifie la validité du code OTP saisi par l'élève."""
    otp_service.verify_otp(db, email=data.email, otp_code=data.otp_code, purpose=data.purpose or "preregistration")
    return OtpStatusResponse(
        code="SUCCESS",
        message="Adresse email confirmée avec succès.",
        email=data.email,
        is_verified=True,
    )


import json
from app.models.setting import Setting

DEFAULT_SITE_CONTENT = {
    "institute_name": "معهد الفصاحة الدولي للغات الحية والترجمة",
    "institute_slogan": "المرجع الأكاديمي الوطني الرائد في تعليم اللغات والتحضير للشهادات الدولية المعتمدة",
    "ticker_text": " التسجيلات متواصلة لدورات اللغة الألمانية والإنجليزية المكثفة لفصل الخريف 2025 • خصم 15% للتسجيل المبكر • مقاعد محدودة!",
    "phone": "0550 12 34 56",
    "whatsapp": "0550 12 34 56",
    "email": "contact@fasaha.dz",
    "working_hours": "السبت - الخميس: 08:30 إلى 19:30",
    "hero_title": "ريادة تدريس اللغات الحية والترجمة المعتمدة",
    "hero_subtitle": "برامج مكثفة، شهادات دولية معترف بها رسمياً، وكادر تدريسي معتمد دولياً لفتح آفاق الدراسة والهجرة والعمل الاحترافي.",
    "hero_badge": "المركز الأول في معدلات النجاح الدولي 2024 / 2025",
    "hero_primary_btn": "سجل الآن في الدورات المكثفة",
    "stat_graduates": "12,500+ خريج متميز",
    "stat_success": "98.4% نسبة النجاح بالامتحانات الدولية",
    "stat_teachers": "65+ أستاذ وخبير دولي",
    "stat_branches": "4 فروع معتمدة بالجزائر",
    "featured_alert": "⚡ تنبيه: تبقّت 38 مقعداً فقط بالفوج الثاني للغة الألمانية B2 المكثف بفرع سيدي يحيى.",
    "home_videos_title": "أفواج صغيرة ومتابعة فردية لكل متعلم",
    "home_videos_subtitle": "عدد محدود في كل فوج، حصص دعم، وتقارير حضور دورية — كل تلميذ يحظى باهتمام خاص وتأهيل احترافي.",
    "home_video_1_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "home_video_1_title": "مقتطفات من الحصص التفاعلية واكتساب الطلاقة اللغوية",
    "home_video_2_url": "https://www.youtube.com/watch?v=ScMzIvxBSi4",
    "home_video_2_title": "تغطية إعلامية وشهادات طلابنا في الامتحانات الرسمية",
    "home_video_3_url": "https://www.youtube.com/watch?v=kJQP7kiw5Fk",
    "home_video_3_title": "حفل توزيع الشهادات الدولية والاعتمادات الرسمية"
}

@router.get("/site-content")
def get_site_content(db: Session = Depends(get_db)):
    setting = db.query(Setting).filter(Setting.key == "site_content", Setting.branch_id.is_(None)).first()
    if setting and setting.value:
        try:
            stored = json.loads(setting.value)
            merged = {**DEFAULT_SITE_CONTENT, **stored}
            return merged
        except Exception:
            pass
    return DEFAULT_SITE_CONTENT

@router.post("/site-content")
@router.put("/site-content")
def update_site_content(
    data: dict,
    current_user: dict = Depends(require_permission("settings", Action.UPDATE)),
    db: Session = Depends(get_db),
):
    setting = db.query(Setting).filter(Setting.key == "site_content", Setting.branch_id.is_(None)).first()
    merged = {**DEFAULT_SITE_CONTENT, **data}
    json_str = json.dumps(merged, ensure_ascii=False)
    if setting:
        setting.value = json_str
    else:
        setting = Setting(key="site_content", value=json_str, branch_id=None)
        db.add(setting)
    db.commit()
    db.refresh(setting)
    return merged


class OfferPayload(BaseModel):
    title: str
    code: Optional[str] = None
    language_code: Optional[str] = "DE"
    levels: Optional[str] = "A1 إلى B2"
    certifications: Optional[str] = "شهادة معتمدة"
    duration_hours: Optional[int] = 100
    price_da: Optional[int] = 30000
    description: Optional[str] = ""
    features: Optional[list] = []
    color_tag: Optional[str] = "#D97706"
    is_active: Optional[bool] = True
    display_order: Optional[int] = 0


def ensure_public_offers_table(db: Session):
    db.execute(text("""
        CREATE TABLE IF NOT EXISTS public_offers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE,
            title TEXT NOT NULL,
            language_code TEXT DEFAULT 'EN',
            levels TEXT DEFAULT 'A1 - C1',
            certifications TEXT DEFAULT '',
            duration_hours INTEGER DEFAULT 60,
            price_da INTEGER DEFAULT 0,
            description TEXT DEFAULT '',
            features TEXT DEFAULT '[]',
            color_tag TEXT DEFAULT '#2D0C4E',
            is_active INTEGER DEFAULT 1,
            display_order INTEGER DEFAULT 0
        )
    """))
    db.commit()


@router.get("/offers")
def get_public_offers(db: Session = Depends(get_db)):
    ensure_public_offers_table(db)
    rows = db.execute(text("SELECT id, code, title, language_code, levels, certifications, duration_hours, price_da, description, features, color_tag, is_active, display_order FROM public_offers WHERE is_active = 1 ORDER BY display_order ASC, id ASC")).fetchall()
    results = []
    for r in rows:
        feat = []
        try:
            feat = json.loads(r[9]) if r[9] else []
        except Exception:
            feat = [r[9]] if r[9] else []
        results.append({
            "id": r[0],
            "code": r[1] or f"course-{r[0]}",
            "title": r[2],
            "language_code": r[3],
            "levels": r[4],
            "certifications": r[5],
            "duration_hours": r[6],
            "price_da": r[7],
            "description": r[8],
            "features": feat,
            "color_tag": r[10] or "#D97706",
            "is_active": bool(r[11]),
            "display_order": r[12] or 0
        })
    return results


@router.get("/offers/all")
def get_all_offers_cms(
    current_user: dict = Depends(require_permission("courses", Action.VIEW)),
    db: Session = Depends(get_db),
):
    ensure_public_offers_table(db)
    rows = db.execute(text("SELECT id, code, title, language_code, levels, certifications, duration_hours, price_da, description, features, color_tag, is_active, display_order FROM public_offers ORDER BY display_order ASC, id ASC")).fetchall()
    results = []
    for r in rows:
        feat = []
        try:
            feat = json.loads(r[9]) if r[9] else []
        except Exception:
            feat = [r[9]] if r[9] else []
        results.append({
            "id": r[0],
            "code": r[1] or f"course-{r[0]}",
            "title": r[2],
            "language_code": r[3],
            "levels": r[4],
            "certifications": r[5],
            "duration_hours": r[6],
            "price_da": r[7],
            "description": r[8],
            "features": feat,
            "color_tag": r[10] or "#D97706",
            "is_active": bool(r[11]),
            "display_order": r[12] or 0
        })
    return results


@router.post("/offers")
def create_offer(
    payload: OfferPayload,
    current_user: dict = Depends(require_permission("courses", Action.CREATE)),
    db: Session = Depends(get_db),
):
    ensure_public_offers_table(db)
    import time
    feat_json = json.dumps(payload.features if payload.features else [], ensure_ascii=False)
    base_code = payload.code or f"course-{payload.language_code.lower()}-{int(payload.price_da)}"
    code = base_code
    existing = db.execute(text("SELECT id FROM public_offers WHERE code = :code"), {"code": code}).fetchone()
    if existing:
        code = f"{base_code}-{int(time.time() * 1000)}"

    result = db.execute(text("""
        INSERT INTO public_offers (code, title, language_code, levels, certifications, duration_hours, price_da, description, features, color_tag, is_active, display_order)
        VALUES (:code, :title, :lang, :levels, :cert, :dur, :price, :desc, :features, :color, :active, :order)
        RETURNING id
    """), {
        "code": code,
        "title": payload.title.strip(),
        "lang": payload.language_code.upper().strip(),
        "levels": payload.levels.strip(),
        "cert": payload.certifications.strip(),
        "dur": payload.duration_hours,
        "price": payload.price_da,
        "desc": payload.description.strip(),
        "features": feat_json,
        "color": payload.color_tag or "#D97706",
        "active": 1 if payload.is_active else 0,
        "order": payload.display_order or 0
    })
    new_id = result.scalar()
    db.commit()
    return {"status": "SUCCESS", "message": "تم إضافة العرض الجديد بنجاح", "id": new_id}


@router.put("/offers/{offer_id}")
def update_offer(
    offer_id: int,
    payload: OfferPayload,
    current_user: dict = Depends(require_permission("courses", Action.UPDATE)),
    db: Session = Depends(get_db),
):
    feat_json = json.dumps(payload.features if payload.features else [], ensure_ascii=False)
    db.execute(text("""
        UPDATE public_offers SET
            title = :title,
            language_code = :lang,
            levels = :levels,
            certifications = :cert,
            duration_hours = :dur,
            price_da = :price,
            description = :desc,
            features = :features,
            color_tag = :color,
            is_active = :active,
            display_order = :order,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = :id
    """), {
        "id": offer_id,
        "title": payload.title.strip(),
        "lang": payload.language_code.upper().strip(),
        "levels": payload.levels.strip(),
        "cert": payload.certifications.strip(),
        "dur": payload.duration_hours,
        "price": payload.price_da,
        "desc": payload.description.strip(),
        "features": feat_json,
        "color": payload.color_tag or "#D97706",
        "active": 1 if payload.is_active else 0,
        "order": payload.display_order or 0
    })
    db.commit()
    return {"status": "SUCCESS", "message": f"تم تحديث العرض #{offer_id} بنجاح"}


@router.delete("/offers/{offer_id}")
def delete_offer(
    offer_id: int,
    current_user: dict = Depends(require_permission("courses", Action.DELETE_ARCHIVE)),
    db: Session = Depends(get_db),
):
    db.execute(text("DELETE FROM public_offers WHERE id = :id"), {"id": offer_id})
    db.commit()
    return {"status": "SUCCESS", "message": f"تم حذف العرض #{offer_id} بنجاح"}


@router.get("/timetable-slots")
def get_public_timetable_slots(branch_id: Optional[int] = None, db: Session = Depends(get_db)):
    try:
        sql = "SELECT id, branch_id, day, weekday, group_code, subject_name, subject_category, teacher_name, room_name, start_time, end_time, time_range, enrolled_students, max_capacity, level_badge FROM branch_timetable_slots WHERE is_active = 1"
        params = {}
        if branch_id:
            sql += " AND branch_id = :branch_id"
            params["branch_id"] = branch_id
        sql += " ORDER BY branch_id ASC, id ASC"
        
        rows = db.execute(text(sql), params).fetchall()
        results = []
        for r in rows:
            results.append({
                "id": r[0],
                "branch_id": r[1],
                "day": r[2],
                "weekday": r[3],
                "group_code": r[4],
                "subject_name": r[5],
                "subject_category": r[6],
                "teacher_name": r[7],
                "room_name": r[8],
                "start_time": r[9],
                "end_time": r[10],
                "time_range": r[11],
                "enrolled_students": r[12],
                "max_capacity": r[13],
                "level_badge": r[14],
            })
        return results
    except Exception as e:
        return []


import secrets
from app.core.security import hash_password
from app.models.user import User
from app.models.student import Student
from app.services.email_service import email_service

class FinalizeRegistrationRequest(BaseModel):
    email: str
    arabic_name: str
    latin_name: str
    phone: str
    otp_code: Optional[str] = None
    birth_date: Optional[str] = None
    gender: Optional[str] = "male"
    branch_id: int
    branch_name: Optional[str] = None
    track_name: Optional[str] = None
    group_code: Optional[str] = None
    group_name: Optional[str] = None
    teacher_name: Optional[str] = None
    schedule: Optional[str] = None
    fee_amount: Optional[float] = 18500.0


@router.post("/preregistrations/finalize")
def finalize_preregistration(
    data: FinalizeRegistrationRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Finalise l'inscription après vérification OTP obligatoire :
    1. Vérifie et consomme le code OTP (jamais de contournement)
    2. Refuse toute modification ou réinitialisation sur un compte non-étudiant ou suspendu
    3. Crée le profil Student lié s'il s'agit d'un nouvel étudiant
    """
    from app.services.inscription_service import check_rate_limit

    ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"pub_finalize:{ip}", limit=10, window_seconds=60)

    clean_email = data.email.strip().lower()
    clean_phone = data.phone.strip()

    if data.fee_amount is not None and float(data.fee_amount) < 0:
        raise BadRequestError(message_key="validation_error", details="Le montant doit être positif.")

    branch = db.query(Branch).filter(
        Branch.id == data.branch_id,
        Branch.is_active.is_(True),
        Branch.is_archived.is_(False),
    ).first()
    if not branch:
        raise NotFoundError(message_key="resource_not_found")

    # 0. Vérification OTP obligatoire + consommation immédiate
    if data.otp_code and data.otp_code.strip():
        otp_service.verify_otp(db, email=clean_email, otp_code=data.otp_code.strip(), purpose="preregistration")
    elif not otp_service.is_email_verified(db, clean_email, purpose="preregistration"):
        raise BadRequestError(
            message_key="validation_error",
            details="Vérification OTP requise avant de finaliser l'inscription.",
        )
    otp_service.consume_verification(db, clean_email, purpose="preregistration")

    # 1. Vérification de l'utilisateur existant (bloquer staff / comptes archivés ou suspendus)
    existing_user = db.query(User).filter(User.email == clean_email).first()

    # Génération d'un username unique pour l'affichage
    email_base = clean_email.split("@")[0].replace(".", "_")[:10]
    username = f"std_{email_base}_{secrets.randbelow(900) + 100}"

    uid_seq = uuid.uuid4().hex[:6].upper()
    year_now = datetime.now(timezone.utc).year
    reservation_code = f"FAS-{year_now}-{uid_seq}"
    matricule = f"REG-{year_now}-{uid_seq}"

    raw_password: Optional[str] = None
    if existing_user:
        if existing_user.is_archived or not existing_user.is_active or existing_user.role != "student":
            raise PermissionDeniedError(
                message_key="permission_denied",
                details="Impossible d'utiliser cette adresse email pour une préinscription publique.",
            )
        user = existing_user
    else:
        if clean_phone:
            phone_owner = db.query(User).filter(User.phone == clean_phone, User.is_archived.is_(False)).first()
            if phone_owner:
                raise ConflictError(
                    message_key="validation_error",
                    details="Ce numéro de téléphone est déjà associé à un autre compte.",
                )
        raw_password = f"Fasaha@{secrets.randbelow(9000) + 1000}"
        user = User(
            email=clean_email,
            phone=clean_phone,
            password_hash=hash_password(raw_password),
            full_name=data.arabic_name,
            role="student",
            branch_id=data.branch_id,
            is_active=True,
            preferred_lang="ar",
            is_archived=False,
        )
        db.add(user)
        db.flush()
    
    # 2. Gestion du profil Student
    student = db.query(Student).filter(Student.user_id == user.id, Student.is_archived.is_(False)).first()
    first_name_parts = data.arabic_name.split(" ")
    first_name = first_name_parts[0] if first_name_parts else data.arabic_name
    last_name = " ".join(first_name_parts[1:]) if len(first_name_parts) > 1 else data.latin_name
    
    if not student:
        student = Student(
            user_id=user.id,
            branch_id=data.branch_id,
            student_number=matricule,
            first_name=first_name,
            last_name=last_name,
            phone=clean_phone,
            email=clean_email,
            gender=data.gender or "male",
            status="candidate",
            is_archived=False,
        )
        db.add(student)
        db.flush()
    else:
        student.branch_id = data.branch_id
        student.status = "candidate"
    
    # 3. Récupération des informations sur la branche
    branch = db.query(Branch).filter(Branch.id == data.branch_id).first()
    branch_name_str = branch.name if branch else (data.branch_name or f"الفرع #{data.branch_id}")
    
    # 4. Insertion dans branch_admissions pour l'administration du فرع
    try:
        db.execute(
            text("""
                INSERT INTO branch_admissions (
                    branch_id, reg_number, student_name, track_name, group_code, phone, fee_amount, payment_status, doc_status, created_at
                ) VALUES (
                    :branch_id, :reg_number, :student_name, :track_name, :group_code, :phone, :fee_amount, 'pending', 'pending_review', CURRENT_TIMESTAMP
                )
            """),
            {
                "branch_id": data.branch_id,
                "reg_number": matricule,
                "student_name": f"{data.arabic_name} ({data.latin_name})",
                "track_name": data.track_name or "برنامج لغات معتمد",
                "group_code": data.group_code or "GRP-A1",
                "phone": clean_phone,
                "fee_amount": float(data.fee_amount or 18500.0),
            }
        )
    except Exception as e:
        pass # Table ou contrainte
        
    # 5. Insertion dans branch_pre_registrations
    try:
        db.execute(
            text("""
                INSERT INTO branch_pre_registrations (
                    branch_id, pre_code, student_name, phone, parent_phone, track_name, group_code, fee_amount, status, notes, created_at
                ) VALUES (
                    :branch_id, :pre_code, :student_name, :phone, :parent_phone, :track_name, :group_code, :fee_amount, 'pending', :notes, CURRENT_TIMESTAMP
                )
            """),
            {
                "branch_id": data.branch_id,
                "pre_code": reservation_code,
                "student_name": f"{data.arabic_name} ({data.latin_name})",
                "phone": clean_phone,
                "parent_phone": clean_phone,
                "track_name": data.track_name or "برنامج لغات معتمد",
                "group_code": data.group_code or "GRP-A1",
                "fee_amount": float(data.fee_amount or 18500.0),
                "notes": f"تأكيد أولي عبر OTP - التوقيت: {data.schedule or 'حسب الجدول المعتمد'}"
            }
        )
    except Exception as e:
        pass

    # 6. Insertion ou mise à jour dans branch_enrollments (pour l'agent et le suivi administratif)
    default_docs_json = '{"id_card":true,"photos":true,"form":true,"school_cert":false,"id_card_url":"/docs/cin_preview.pdf","photo_url":"/docs/photo_preview.jpg"}'
    try:
        db.execute(
            text("""
                INSERT INTO branch_enrollments (
                    branch_id, matricule, first_name, last_name, full_name, gender, school_level,
                    student_phone, parent_name, parent_phone, address, track_name, group_code,
                    group_name, teacher_name, fee_amount, paid_amount, payment_status, payment_method,
                    status, attendance_rate, doc_status, docs_checklist, created_at, updated_at
                ) VALUES (
                    :branch_id, :matricule, :first_name, :last_name, :full_name, :gender, :school_level,
                    :student_phone, :parent_name, :parent_phone, :address, :track_name, :group_code,
                    :group_name, :teacher_name, :fee_amount, 0, 'unpaid', 'cash',
                    'pending_validation', 0, 'pending_review', :docs_checklist, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
                )
            """),
            {
                "branch_id": data.branch_id,
                "matricule": matricule,
                "first_name": first_name,
                "last_name": last_name,
                "full_name": f"{data.arabic_name} ({data.latin_name})",
                "gender": data.gender or "male",
                "school_level": "جامعي / ثانوي",
                "student_phone": clean_phone,
                "parent_name": "الولي القانوني",
                "parent_phone": clean_phone,
                "address": branch.address if branch else "مقر الفرع",
                "track_name": data.track_name or "برنامج لغات معتمد",
                "group_code": data.group_code or "GRP-A1",
                "group_name": data.group_name or data.track_name or "فوج التحضير اللغوي",
                "teacher_name": data.teacher_name or "أستاذ معتمد بالفرع",
                "fee_amount": float(data.fee_amount or 18500.0),
                "docs_checklist": default_docs_json,
            }
        )
    except Exception as e:
        pass

    db.commit()

    # 7. Envoi de l'email avec les identifiants uniquement pour les nouveaux comptes
    if raw_password is not None:
        try:
            email_service.send_credentials_email(
                to_email=clean_email,
                username=clean_email,
                password=raw_password,
                full_name=data.arabic_name,
                branch_name=branch_name_str,
                reservation_code=reservation_code
            )
        except Exception:
            pass

    return {
        "status": "SUCCESS",
        "message": "تم تأكيد التسجيل وإنشاء حساب الطالب وإرسال بيانات الدخول إلى البريد الإلكتروني بنجاح",
        "data": {
            "username": clean_email,
            "display_username": username,
            "password": raw_password,
            "reservation_code": reservation_code,
            "matricule": matricule,
            "branch_id": data.branch_id,
            "branch_name": branch_name_str,
            "full_name": data.arabic_name,
            "track_name": data.track_name,
            "group_name": data.group_name,
            "teacher_name": data.teacher_name,
            "fee_amount": data.fee_amount or 18500.0,
            "login_url": "/login",
            "student_url": "/student"
        }
    }


@router.get("/settings")
def get_public_platform_settings(db: Session = Depends(get_db)):
    """Paramètres publics non sensibles pour le site et l'inscription en ligne."""
    inst_setting = db.query(Setting).filter(Setting.key == "institution_name").first()
    acad_setting = db.query(Setting).filter(Setting.key == "academic_year").first()
    gates_setting = db.query(Setting).filter(Setting.key == "approval_gates").first()

    gates = {}
    if gates_setting and gates_setting.value:
        try:
            gates = json.loads(gates_setting.value)
        except Exception:
            pass

    return {
        "institution_name": inst_setting.value if inst_setting else "معهد الفصاحة الدولي للغات الحية والترجمة",
        "academic_year": acad_setting.value if acad_setting else "2026 / 2027",
        "gate_discount_limit": gates.get("gate_discount_limit", True),
    }


class PublicPreRegistrationPayload(BaseModel):
    branch_id: int = 1
    branch_name: Optional[str] = ""
    student_name: str
    phone: str
    email: Optional[str] = ""
    parent_phone: Optional[str] = ""
    track_name: str
    group_code: Optional[str] = "GEN-01"
    fee_amount: float = 0.0
    notes: Optional[str] = ""


@router.post("/pre-registrations")
def create_public_pre_registration(payload: PublicPreRegistrationPayload, db: Session = Depends(get_db)):
    from datetime import datetime, timezone
    import uuid
    from app.routes.branch_portal import init_branch_portal_schema
    from app.services.email_service import email_service

    init_branch_portal_schema(db)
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
        "phone": payload.phone.strip(),
        "parent_phone": (payload.parent_phone or "").strip(),
        "track_name": payload.track_name.strip(),
        "group_code": (payload.group_code or "GEN-01").strip(),
        "fee_amount": payload.fee_amount,
        "notes": (payload.notes or "").strip(),
    })
    db.commit()

    email_sent = False
    clean_email = (payload.email or "").strip()
    if "@" in clean_email:
        try:
            branch_label = (payload.branch_name or "").strip()
            if not branch_label:
                br = db.query(Branch).filter(Branch.id == payload.branch_id).first()
                branch_label = br.name if br else f"فرع #{payload.branch_id}"
            email_sent = email_service.send_registration_confirmation_email(
                to_email=clean_email,
                student_name=payload.student_name.strip(),
                pre_code=pre_code,
                branch_name=branch_label,
                track_name=payload.track_name.strip(),
                group_code=(payload.group_code or "GEN-01").strip(),
                fee_amount=payload.fee_amount,
            )
        except Exception:
            email_sent = False

    return {
        "pre_code": pre_code,
        "branch_id": payload.branch_id,
        "status": "pending",
        "confirmation_email_sent": email_sent,
    }







