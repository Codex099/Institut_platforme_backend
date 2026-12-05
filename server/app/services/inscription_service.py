import hashlib
import hmac
import html
import io
import json
import os
import random
import secrets
import time
import uuid
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from typing import Any, Dict, List, Optional, Tuple

from PIL import Image
from reportlab.graphics import renderPDF, renderSVG
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import (
    AuthenticationError,
    BadRequestError,
    ConflictError,
    NotFoundError,
)
from app.core.security import hash_password
from app.models.branch import Branch
from app.models.registration import (
    BranchFormation,
    EducationLevel,
    Formation,
    FormationGroup,
    FormationType,
    Guardian,
    OtpCode,
    PricePlan,
    Registration,
    RegistrationDocument,
    RegistrationItem,
)
from app.models.setting import Setting
from app.models.student import Student
from app.models.user import User
from app.services.email_service import email_service

PRIVATE_UPLOAD_DIR = os.path.abspath(
    os.path.join(settings.STORAGE_LOCAL_DIR, "private")
)
os.makedirs(PRIVATE_UPLOAD_DIR, exist_ok=True)

MAX_UPLOAD_BYTES = min(int(getattr(settings, "MAX_UPLOAD_SIZE_MB", 5) or 5), 5) * 1024 * 1024

# Simple in-memory sliding window rate limiter (IP / target)
_RATE_BUCKETS: Dict[str, List[float]] = defaultdict(list)


def check_rate_limit(key: str, limit: int, window_seconds: int = 60) -> None:
    now = time.time()
    bucket = [t for t in _RATE_BUCKETS[key] if now - t < window_seconds]
    if len(bucket) >= limit:
        raise BadRequestError(
            message_key="validation_error",
            details="Trop de requêtes. Veuillez patienter quelques instants avant de réessayer.",
        )
    bucket.append(now)
    _RATE_BUCKETS[key] = bucket


def sanitize_text(value: Optional[str], max_len: int = 250) -> str:
    if not value:
        return ""
    cleaned = " ".join(str(value).strip().split())
    return html.escape(cleaned[:max_len], quote=False)


def compute_age(birth_date_str: str) -> int:
    try:
        dob = date.fromisoformat(birth_date_str.strip()[:10])
    except ValueError:
        raise BadRequestError(
            message_key="validation_error",
            details="تاريخ الميلاد غير صالح / Date de naissance invalide (YYYY-MM-DD).",
        )
    today = date.today()
    if dob > today or dob.year < 1920:
        raise BadRequestError(
            message_key="validation_error",
            details="تاريخ الميلاد خارج النطاق المقبول / Date de naissance hors limites.",
        )
    return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))


def _hash_otp(target: str, code: str, purpose: str) -> str:
    msg = f"{target.lower().strip()}:{purpose}:{code.strip()}".encode("utf-8")
    return hmac.new(settings.JWT_SECRET_KEY.encode("utf-8"), msg, hashlib.sha256).hexdigest()


def sign_doc_token(doc_id: int, expires_minutes: int = 120) -> str:
    exp = int(time.time()) + expires_minutes * 60
    payload = f"{doc_id}:{exp}"
    sig = hmac.new(settings.JWT_SECRET_KEY.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{exp}.{sig}"


def verify_doc_token(doc_id: int, token: str) -> bool:
    try:
        exp_str, sig = token.split(".", 1)
        exp = int(exp_str)
        if exp < int(time.time()):
            return False
        payload = f"{doc_id}:{exp}"
        expected = hmac.new(settings.JWT_SECRET_KEY.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
        return hmac.compare_digest(sig, expected)
    except Exception:
        return False


def detect_and_validate_file_bytes(raw_bytes: bytes) -> Tuple[str, str]:
    """Validate file content by magic bytes and Pillow verification (JPG/PNG/PDF only)."""
    if not raw_bytes:
        raise BadRequestError(message_key="validation_error", details="الملف فارغ / Fichier vide.")
    if len(raw_bytes) > MAX_UPLOAD_BYTES:
        raise BadRequestError(
            message_key="validation_error",
            details="حجم الملف يتجاوز الحد المسموح (5 ميغابايت كحد أقصى).",
        )

    # Check PDF signature
    if raw_bytes.startswith(b"%PDF-"):
        return "application/pdf", ".pdf"

    # Check PNG / JPEG via magic bytes + Pillow decode verification
    if raw_bytes.startswith(b"\x89PNG\r\n\x1a\n") or raw_bytes.startswith(b"\xff\xd8\xff"):
        try:
            with Image.open(io.BytesIO(raw_bytes)) as img:
                fmt = (img.format or "").upper()
                img.verify()
            if fmt == "PNG":
                return "image/png", ".png"
            if fmt in ("JPEG", "JPG"):
                return "image/jpeg", ".jpg"
        except Exception:
            pass

    raise BadRequestError(
        message_key="validation_error",
        details="نوع الملف غير مدعوم. يُسمح فقط بصيغ JPG أو PNG أو PDF / Formats autorisés : JPG, PNG, PDF uniquement.",
    )


def get_online_requirements(db: Session) -> Dict[str, bool]:
    setting = db.query(Setting).filter(Setting.key == "inscription_online_config", Setting.branch_id.is_(None)).first()
    defaults = {"requires_documents": False, "requires_level": False}
    if setting and setting.value:
        try:
            parsed = json.loads(setting.value)
            defaults["requires_documents"] = bool(parsed.get("requires_documents", False))
            defaults["requires_level"] = bool(parsed.get("requires_level", False))
        except Exception:
            pass
    return defaults


def get_plans_for_group(db: Session, group: FormationGroup) -> List[PricePlan]:
    """Return active price plans strictly matching the group's accelerated status & mode."""
    group_specific = (
        db.query(PricePlan)
        .filter(
            PricePlan.group_id == group.id,
            PricePlan.is_active.is_(True),
            PricePlan.is_accelerated_rate.is_(group.is_accelerated),
        )
        .order_by(PricePlan.amount.asc())
        .all()
    )
    if group_specific:
        return group_specific

    return (
        db.query(PricePlan)
        .filter(
            PricePlan.formation_id == group.formation_id,
            PricePlan.group_id.is_(None),
            PricePlan.is_active.is_(True),
            PricePlan.is_accelerated_rate.is_(group.is_accelerated),
            PricePlan.mode.in_([group.mode, "both"]),
        )
        .order_by(PricePlan.amount.asc())
        .all()
    )


def send_registration_otp(db: Session, target: str, purpose: str = "registration", ip: Optional[str] = None) -> None:
    clean_target = target.strip().lower()
    if "@" not in clean_target or "." not in clean_target.split("@")[-1]:
        raise BadRequestError(message_key="validation_error", details="البريد الإلكتروني غير صالح / Email invalide.")

    check_rate_limit(f"otp_ip:{ip or 'unknown'}", limit=10, window_seconds=60)
    check_rate_limit(f"otp_target:{clean_target}", limit=4, window_seconds=120)

    now = datetime.now(timezone.utc)
    latest = (
        db.query(OtpCode)
        .filter(OtpCode.target == clean_target, OtpCode.purpose == purpose, OtpCode.consumed_at.is_(None))
        .order_by(OtpCode.created_at.desc())
        .first()
    )
    if latest and latest.created_at:
        created = latest.created_at if latest.created_at.tzinfo else latest.created_at.replace(tzinfo=timezone.utc)
        elapsed = (now - created).total_seconds()
        if elapsed < settings.OTP_COOLDOWN_SECONDS:
            wait_sec = int(settings.OTP_COOLDOWN_SECONDS - elapsed)
            raise BadRequestError(
                message_key="validation_error",
                details=f"يرجى الانتظار {wait_sec} ثانية قبل إعادة إرسال الرمز / Veuillez patienter {wait_sec}s.",
            )

    otp_code = f"{secrets.randbelow(900000) + 100000}"
    expires_at = now + timedelta(minutes=min(max(settings.OTP_EXPIRE_MINUTES, 5), 10))
    record = OtpCode(
        target=clean_target,
        channel="email",
        purpose=purpose,
        code_hash=_hash_otp(clean_target, otp_code, purpose),
        expires_at=expires_at,
        attempts=0,
        max_attempts=settings.OTP_MAX_ATTEMPTS,
        created_at=now,
    )
    db.add(record)
    db.commit()

    email_service.send_otp_email(to_email=clean_target, otp_code=otp_code)


def verify_and_consume_otp(db: Session, target: str, otp_code: str, purpose: str = "registration") -> None:
    clean_target = target.strip().lower()
    now = datetime.now(timezone.utc)
    record = (
        db.query(OtpCode)
        .filter(OtpCode.target == clean_target, OtpCode.purpose == purpose, OtpCode.consumed_at.is_(None))
        .order_by(OtpCode.created_at.desc())
        .first()
    )
    if not record:
        raise BadRequestError(
            message_key="validation_error",
            details="لم يتم طلب رمز تحقق لهذا البريد / Aucun code OTP actif trouvé.",
        )
    if record.attempts >= record.max_attempts:
        raise BadRequestError(
            message_key="validation_error",
            details="تم تجاوز الحد الأقصى للمحاولات (5). يرجى طلب رمز جديد / Tentatives maximales dépassées.",
        )
    exp = record.expires_at if record.expires_at.tzinfo else record.expires_at.replace(tzinfo=timezone.utc)
    if exp < now:
        raise BadRequestError(
            message_key="validation_error",
            details="انتهت صلاحية رمز التحقق. يرجى طلب رمز جديد / Code expiré.",
        )

    expected_hash = _hash_otp(clean_target, otp_code.strip(), purpose)
    if not hmac.compare_digest(record.code_hash, expected_hash):
        record.attempts += 1
        db.commit()
        rem = max(0, record.max_attempts - record.attempts)
        raise BadRequestError(
            message_key="validation_error",
            details=f"رمز التحقق غير صحيح (تبقى {rem} محاولات) / Code OTP incorrect ({rem} essai(s) restant(s)).",
        )

    record.consumed_at = now
    db.commit()


def generate_qr_svg(verify_url: str) -> str:
    widget = qr.QrCodeWidget(verify_url)
    bounds = widget.getBounds()
    w = bounds[2] - bounds[0]
    h = bounds[3] - bounds[1]
    size = 150
    d = Drawing(size, size, transform=[size / w, 0, 0, size / h, 0, 0])
    d.add(widget)
    return renderSVG.drawToString(d)


def generate_registration_receipt_pdf(reg: Registration, db: Session) -> io.BytesIO:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36,
    )
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "RegTitle",
        parent=styles["Heading1"],
        fontSize=16,
        textColor=HexColor("#2D0C4E"),
        spaceAfter=6,
    )
    sub_style = ParagraphStyle(
        "RegSub",
        parent=styles["Normal"],
        fontSize=10,
        textColor=HexColor("#5B4670"),
        spaceAfter=14,
    )
    bold_style = ParagraphStyle("RegBold", parent=styles["Normal"], fontSize=10, fontName="Helvetica-Bold")
    normal_style = ParagraphStyle("RegNormal", parent=styles["Normal"], fontSize=10)

    student = reg.student
    branch = reg.branch
    student_label = f"{student.first_name} {student.last_name}" if student else "Student"
    branch_label = branch.name if branch else "Online / Distance Learning"
    conf_date = reg.confirmed_at.strftime("%Y-%m-%d %H:%M") if reg.confirmed_at else datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")

    elements = [
        Paragraph("INSTITUT INTERNATIONAL DES LANGUES — BON D'INSCRIPTION", title_style),
        Paragraph(f"Receipt N°: <b>{reg.receipt_number}</b> | Mode: <b>{reg.mode.upper()}</b> | Date: {conf_date}", sub_style),
    ]

    info_rows = [
        [Paragraph("<b>Étudiant / الطالب</b>", bold_style), Paragraph(html.escape(student_label), normal_style)],
        [Paragraph("<b>Email</b>", bold_style), Paragraph(html.escape(student.email or ""), normal_style)],
        [Paragraph("<b>Téléphone</b>", bold_style), Paragraph(html.escape(student.phone or ""), normal_style)],
        [Paragraph("<b>Centre / الفرع</b>", bold_style), Paragraph(html.escape(branch_label), normal_style)],
        [Paragraph("<b>Statut</b>", bold_style), Paragraph(html.escape(reg.status.upper()), bold_style)],
    ]
    info_table = Table(info_rows, colWidths=[160, 350])
    info_table.setStyle(
        TableStyle([
            ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#DDD6FE")),
            ("BACKGROUND", (0, 0), (0, -1), HexColor("#FAF5FF")),
            ("PADDING", (0, 0), (-1, -1), 7),
        ])
    )
    elements.append(info_table)
    elements.append(Spacer(1, 16))

    item_rows = [["Formation", "Groupe", "Type", "Tarif (DZD)"]]
    for it in reg.items:
        f_name = it.formation.name_fr if it.formation else f"Formation #{it.formation_id}"
        g_name = it.group.group_code if it.group else f"Group #{it.group_id}"
        rate_type = "Accéléré" if it.is_accelerated else "Standard"
        item_rows.append([f_name, g_name, rate_type, f"{float(it.unit_amount):,.2f} DZD"])
    item_rows.append(["", "", "TOTAL", f"{float(reg.total_amount):,.2f} DZD"])

    items_table = Table(item_rows, colWidths=[210, 120, 80, 100])
    items_table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), HexColor("#2D0C4E")),
            ("TEXTCOLOR", (0, 0), (-1, 0), HexColor("#F5C443")),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#CBD5E1")),
            ("BACKGROUND", (0, -1), (-1, -1), HexColor("#FEF7DF")),
            ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
            ("PADDING", (0, 0), (-1, -1), 7),
        ])
    )
    elements.append(items_table)
    elements.append(Spacer(1, 20))

    verify_url = f"{settings.FRONTEND_URL.rstrip('/')}/verify/{reg.qr_token}"
    qr_widget = qr.QrCodeWidget(verify_url)
    bounds = qr_widget.getBounds()
    w = bounds[2] - bounds[0]
    h = bounds[3] - bounds[1]
    qr_drawing = Drawing(110, 110, transform=[110 / w, 0, 0, 110 / h, 0, 0])
    qr_drawing.add(qr_widget)

    qr_table = Table(
        [[
            qr_drawing,
            Paragraph(
                f"<b>Vérification officielle par QR Code</b><br/>"
                f"Token: <font size='8'>{reg.qr_token}</font><br/>"
                f"Scannez ce code pour vérifier l'authenticité et le statut du dossier.",
                normal_style,
            ),
        ]],
        colWidths=[130, 380],
    )
    qr_table.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    elements.append(qr_table)

    doc.build(elements)
    buffer.seek(0)
    return buffer
