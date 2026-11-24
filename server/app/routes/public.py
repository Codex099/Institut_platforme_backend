from typing import List, Optional
from fastapi import APIRouter, Depends, File, Request, UploadFile
from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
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


@router.post("/preregistrations/{id}/documents", response_model=DocumentResponse)
def upload_preregistration_document(
    id: int,
    file: UploadFile = File(...),
    kind: str = "registration",
    db: Session = Depends(get_db),
):
    enr = db.query(Enrollment).filter(Enrollment.id == id).first()
    if not enr:
        raise NotFoundError(message_key="enrollment_not_found")
    return document_service.upload_document(
        db=db,
        upload_file=file,
        owner_type="enrollment",
        owner_id=enr.id,
        kind=kind,
        visibility="internal",
    )


@router.get("/preregistrations/{reference}", response_model=EnrollmentResponse)
def track_preregistration_status(reference: str, db: Session = Depends(get_db)):
    enr = db.query(Enrollment).filter(Enrollment.reference == reference.strip()).first()
    if not enr:
        raise NotFoundError(message_key="enrollment_not_found")
    return enr


@router.post("/otp/send", response_model=OtpStatusResponse)
def send_otp_code(data: SendOtpRequest, db: Session = Depends(get_db)):
    """Envoie un code de confirmation à 6 chiffres par email via Brevo."""
    otp_service.send_otp(db, email=data.email, purpose=data.purpose or "preregistration")
    
    dev_code = None
    from app.core.config import settings
    if settings.DEBUG or not settings.BREVO_API_KEY:
        from app.models.otp import EmailVerification
        record = db.query(EmailVerification).filter(EmailVerification.email == data.email.lower().strip()).order_by(EmailVerification.id.desc()).first()
        if record:
            dev_code = record.otp_code

    return OtpStatusResponse(
        code="SUCCESS",
        message="Code de vérification envoyé avec succès à votre adresse email.",
        email=data.email,
        is_verified=False,
        dev_code=dev_code,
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
    "ticker_text": "📢 التسجيلات متواصلة لدورات اللغة الألمانية والإنجليزية المكثفة لفصل الخريف 2025 • خصم 15% للتسجيل المبكر • مقاعد محدودة!",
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
    "featured_alert": "⚡ تنبيه: تبقّت 38 مقعداً فقط بالفوج الثاني للغة الألمانية B2 المكثف بفرع سيدي يحيى."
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
def update_site_content(data: dict, db: Session = Depends(get_db)):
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


@router.get("/offers")
def get_public_offers(db: Session = Depends(get_db)):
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
def get_all_offers_cms(db: Session = Depends(get_db)):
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
def create_offer(payload: OfferPayload, db: Session = Depends(get_db)):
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
def update_offer(offer_id: int, payload: OfferPayload, db: Session = Depends(get_db)):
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
def delete_offer(offer_id: int, db: Session = Depends(get_db)):
    db.execute(text("DELETE FROM public_offers WHERE id = :id"), {"id": offer_id})
    db.commit()
    return {"status": "SUCCESS", "message": f"تم حذف العرض #{offer_id} بنجاح"}




