from datetime import datetime, timedelta, timezone
from decimal import Decimal
import hashlib
import hmac
import io
from PIL import Image
import pytest

from app.core.config import settings
from app.db.ensure_schema import seed_reference_data
from app.models.registration import (
    BranchFormation,
    EducationLevel,
    Formation,
    FormationGroup,
    FormationType,
    OtpCode,
    PricePlan,
    Registration,
)
from tests.conftest import make_auth_headers


def _make_png_bytes() -> bytes:
    buf = io.BytesIO()
    img = Image.new("RGB", (20, 20), color=(45, 12, 78))
    img.save(buf, format="PNG")
    return buf.getvalue()


def _seed_inscription_catalog(db, branch_id: int):
    seed_reference_data(db)
    ft_lang = db.query(FormationType).filter(FormationType.code == "languages").first()
    ft_supp = db.query(FormationType).filter(FormationType.code == "support").first()

    f_lang = Formation(
        type_id=ft_lang.id,
        code="TEST-ENG",
        name_ar="الإنجليزية التفاعلية",
        name_fr="Anglais Interactif",
        mode="both",
        is_active=True,
    )
    f_supp = Formation(
        type_id=ft_supp.id,
        code="TEST-MATH",
        name_ar="الرياضيات",
        name_fr="Mathématiques",
        mode="both",
        is_active=True,
    )
    db.add_all([f_lang, f_supp])
    db.flush()

    db.add_all([
        BranchFormation(branch_id=branch_id, formation_id=f_lang.id, is_active=True),
        BranchFormation(branch_id=branch_id, formation_id=f_supp.id, is_active=True),
    ])

    g_std = FormationGroup(
        formation_id=f_lang.id,
        branch_id=branch_id,
        mode="presentiel",
        group_code="ENG-STD-01",
        name_ar="فوج إنجليزية عادي",
        schedule_ar="السبت 10:00 - 12:00",
        capacity=2,
        enrolled_count=0,
        is_accelerated=False,
        is_active=True,
    )
    g_acc = FormationGroup(
        formation_id=f_supp.id,
        branch_id=branch_id,
        mode="presentiel",
        group_code="MATH-ACC-01",
        name_ar="فوج رياضيات مكثف",
        schedule_ar="الأحد والثلاثاء 16:00 - 18:00",
        capacity=1,
        enrolled_count=0,
        is_accelerated=True,
        is_active=True,
    )
    g_online = FormationGroup(
        formation_id=f_lang.id,
        branch_id=None,
        mode="online",
        group_code="ENG-ONL-01",
        name_ar="فوج أونلاين مسائي",
        schedule_ar="الإثنين 19:00 - 21:00",
        capacity=10,
        enrolled_count=0,
        is_accelerated=False,
        is_active=True,
    )
    db.add_all([g_std, g_acc, g_online])
    db.flush()

    p_lang_std = PricePlan(
        formation_id=f_lang.id,
        mode="both",
        label_ar="عادي",
        label_fr="Standard",
        amount=Decimal("20000.00"),
        is_accelerated_rate=False,
        is_active=True,
    )
    p_lang_acc = PricePlan(
        formation_id=f_lang.id,
        mode="both",
        label_ar="مكثف",
        label_fr="Accéléré",
        amount=Decimal("30000.00"),
        is_accelerated_rate=True,
        is_active=True,
    )
    p_supp_std = PricePlan(
        formation_id=f_supp.id,
        mode="both",
        label_ar="عادي دعم",
        label_fr="Support Standard",
        amount=Decimal("12000.00"),
        is_accelerated_rate=False,
        is_active=True,
    )
    p_supp_acc = PricePlan(
        formation_id=f_supp.id,
        mode="both",
        label_ar="مكثف دعم",
        label_fr="Support Accéléré",
        amount=Decimal("19500.00"),
        is_accelerated_rate=True,
        is_active=True,
    )
    db.add_all([p_lang_std, p_lang_acc, p_supp_std, p_supp_acc])
    db.commit()

    level = db.query(EducationLevel).filter(EducationLevel.category == "secondaire").first()
    return {
        "f_lang": f_lang,
        "f_supp": f_supp,
        "g_std": g_std,
        "g_acc": g_acc,
        "g_online": g_online,
        "p_lang_std": p_lang_std,
        "p_lang_acc": p_lang_acc,
        "p_supp_std": p_supp_std,
        "p_supp_acc": p_supp_acc,
        "level": level,
    }


def _insert_otp(db, target: str, code: str, expired: bool = False):
    msg = f"{target.lower().strip()}:registration:{code.strip()}".encode("utf-8")
    code_hash = hmac.new(settings.JWT_SECRET_KEY.encode("utf-8"), msg, hashlib.sha256).hexdigest()
    now = datetime.now(timezone.utc)
    exp = now - timedelta(minutes=2) if expired else now + timedelta(minutes=10)
    rec = OtpCode(
        target=target.lower().strip(),
        channel="email",
        purpose="registration",
        code_hash=code_hash,
        expires_at=exp,
        attempts=0,
        max_attempts=5,
        created_at=now,
    )
    db.add(rec)
    db.commit()
    return rec


def test_age_check_and_upload_validation(client, db, seed_data):
    branch_id = seed_data["branch1"].id
    _seed_inscription_catalog(db, branch_id)

    # Minor vs Adult age check
    minor_res = client.post("/api/v1/inscription/age-check", json={"birth_date": "2012-05-10"})
    assert minor_res.status_code == 200
    assert minor_res.json()["requires_guardian"] is True

    adult_res = client.post("/api/v1/inscription/age-check", json={"birth_date": "1998-05-10"})
    assert adult_res.status_code == 200
    assert adult_res.json()["requires_guardian"] is False

    # Create draft
    drf = client.post(
        "/api/v1/inscription/drafts",
        json={"draft_key": "drf_test_upload", "mode": "presentiel", "branch_id": branch_id, "payload": {}},
    )
    assert drf.status_code == 200

    # Reject fake executable/text disguised as .jpg
    bad_up = client.post(
        "/api/v1/inscription/documents/upload",
        data={"draft_key": "drf_test_upload", "doc_type": "national_id"},
        files={"file": ("spoof.jpg", b"#!/bin/bash\nrm -rf /", "image/jpeg")},
    )
    assert bad_up.status_code == 400

    # Accept valid PNG image
    good_up = client.post(
        "/api/v1/inscription/documents/upload",
        data={"draft_key": "drf_test_upload", "doc_type": "national_id"},
        files={"file": ("id.png", _make_png_bytes(), "image/png")},
    )
    assert good_up.status_code == 200
    assert good_up.json()["mime_type"] == "image/png"


def test_accelerated_price_guardian_rule_and_multi_group_presentiel(client, db, seed_data):
    branch_id = seed_data["branch1"].id
    cat = _seed_inscription_catalog(db, branch_id)

    # Verify accelerated group ONLY returns accelerated price plan
    grp_res = client.get(
        f"/api/v1/inscription/catalog/groups?formation_id={cat['f_supp'].id}&mode=presentiel&branch_id={branch_id}"
    )
    assert grp_res.status_code == 200
    plans = grp_res.json()[0]["price_plans"]
    assert len(plans) == 1
    assert plans[0]["is_accelerated_rate"] is True
    assert plans[0]["amount"] == 19500.0

    # Create draft & upload 4 documents for minor (< 18)
    client.post(
        "/api/v1/inscription/drafts",
        json={"draft_key": "drf_minor_01", "mode": "presentiel", "branch_id": branch_id, "payload": {}},
    )
    png_bytes = _make_png_bytes()
    for dtype in ["national_id", "photo", "level_certificate"]:
        r = client.post(
            "/api/v1/inscription/documents/upload",
            data={"draft_key": "drf_minor_01", "doc_type": dtype},
            files={"file": (f"{dtype}.png", png_bytes, "image/png")},
        )
        assert r.status_code == 200

    _insert_otp(db, "minor@example.com", "123456")

    # Under 18 without guardian must fail
    fail_no_guardian = client.post(
        "/api/v1/inscription/confirm",
        json={
            "draft_key": "drf_minor_01",
            "mode": "presentiel",
            "branch_id": branch_id,
            "items": [
                {"formation_id": cat["f_lang"].id, "group_id": cat["g_std"].id, "price_plan_id": cat["p_lang_std"].id},
                {"formation_id": cat["f_supp"].id, "group_id": cat["g_acc"].id, "price_plan_id": cat["p_supp_acc"].id},
            ],
            "first_name": "Yasmine",
            "last_name": "Khelifi",
            "birth_date": "2012-03-15",
            "birth_place": "Chlef",
            "email": "minor@example.com",
            "phone": "0550112233",
            "education_level_id": cat["level"].id,
            "otp_code": "123456",
            "confirmed_dialog": True,
        },
    )
    assert fail_no_guardian.status_code == 400

    # Under 18 with guardian but missing parental_authorization doc must fail
    fail_no_auth_doc = client.post(
        "/api/v1/inscription/confirm",
        json={
            "draft_key": "drf_minor_01",
            "mode": "presentiel",
            "branch_id": branch_id,
            "items": [
                {"formation_id": cat["f_lang"].id, "group_id": cat["g_std"].id, "price_plan_id": cat["p_lang_std"].id},
            ],
            "first_name": "Yasmine",
            "last_name": "Khelifi",
            "birth_date": "2012-03-15",
            "birth_place": "Chlef",
            "email": "minor@example.com",
            "phone": "0550112233",
            "education_level_id": cat["level"].id,
            "guardian": {"full_name": "Ahmed Khelifi", "relationship": "father", "phone": "0550998877"},
            "otp_code": "123456",
            "confirmed_dialog": True,
        },
    )
    assert fail_no_auth_doc.status_code == 400

    # Upload parental authorization
    r_auth = client.post(
        "/api/v1/inscription/documents/upload",
        data={"draft_key": "drf_minor_01", "doc_type": "parental_authorization"},
        files={"file": ("auth.png", png_bytes, "image/png")},
    )
    assert r_auth.status_code == 200

    # Wrong OTP decrements attempts
    bad_otp = client.post(
        "/api/v1/inscription/confirm",
        json={
            "draft_key": "drf_minor_01",
            "mode": "presentiel",
            "branch_id": branch_id,
            "items": [
                {"formation_id": cat["f_lang"].id, "group_id": cat["g_std"].id, "price_plan_id": cat["p_lang_std"].id},
                {"formation_id": cat["f_supp"].id, "group_id": cat["g_acc"].id, "price_plan_id": cat["p_supp_acc"].id},
            ],
            "first_name": "Yasmine",
            "last_name": "Khelifi",
            "birth_date": "2012-03-15",
            "birth_place": "Chlef",
            "email": "minor@example.com",
            "phone": "0550112233",
            "education_level_id": cat["level"].id,
            "guardian": {"full_name": "Ahmed Khelifi", "relationship": "father", "phone": "0550998877"},
            "otp_code": "999999",
            "confirmed_dialog": True,
        },
    )
    assert bad_otp.status_code == 400

    # Confirm successfully with both Languages (20,000) + Accelerated Support (19,500) = 39,500 DZD
    ok_res = client.post(
        "/api/v1/inscription/confirm",
        json={
            "draft_key": "drf_minor_01",
            "idempotency_key": "idem_minor_1",
            "mode": "presentiel",
            "branch_id": branch_id,
            "items": [
                {"formation_id": cat["f_lang"].id, "group_id": cat["g_std"].id, "price_plan_id": cat["p_lang_std"].id},
                {"formation_id": cat["f_supp"].id, "group_id": cat["g_acc"].id, "price_plan_id": cat["p_supp_acc"].id},
            ],
            "first_name": "Yasmine",
            "last_name": "Khelifi",
            "birth_date": "2012-03-15",
            "birth_place": "Chlef",
            "email": "minor@example.com",
            "phone": "0550112233",
            "education_level_id": cat["level"].id,
            "guardian": {"full_name": "Ahmed Khelifi", "relationship": "father", "phone": "0550998877"},
            "otp_code": "123456",
            "confirmed_dialog": True,
        },
    )
    assert ok_res.status_code == 200
    body = ok_res.json()
    assert body["total_amount"] == 39500.0
    assert len(body["items"]) == 2
    assert len(body["qr_token"]) >= 20

    # Verify PDF & QR SVG generation work
    qr_svg = client.get(body["qr_svg_url"])
    assert qr_svg.status_code == 200
    assert "<svg" in qr_svg.text

    pdf_res = client.get(body["pdf_url"])
    assert pdf_res.status_code == 200
    assert pdf_res.content.startswith(b"%PDF-")

    # Verify QR endpoint requires staff role (401 without auth, 200 with staff auth)
    assert client.get(f"/api/v1/inscription/verify/{body['qr_token']}").status_code == 401
    staff_headers = make_auth_headers(seed_data["agent"])
    staff_verify = client.get(f"/api/v1/inscription/verify/{body['qr_token']}", headers=staff_headers)
    assert staff_verify.status_code == 200
    assert staff_verify.json()["receipt_number"] == body["receipt_number"]

    # Capacity limit: g_acc had capacity=1, now full -> second student gets 409 Conflict
    client.post(
        "/api/v1/inscription/drafts",
        json={"draft_key": "drf_second", "mode": "presentiel", "branch_id": branch_id, "payload": {}},
    )
    for dtype in ["national_id", "photo", "level_certificate"]:
        client.post(
            "/api/v1/inscription/documents/upload",
            data={"draft_key": "drf_second", "doc_type": dtype},
            files={"file": (f"{dtype}.png", png_bytes, "image/png")},
        )
    _insert_otp(db, "adult2@example.com", "654321")
    full_res = client.post(
        "/api/v1/inscription/confirm",
        json={
            "draft_key": "drf_second",
            "mode": "presentiel",
            "branch_id": branch_id,
            "items": [
                {"formation_id": cat["f_supp"].id, "group_id": cat["g_acc"].id, "price_plan_id": cat["p_supp_acc"].id},
            ],
            "first_name": "Nabil",
            "last_name": "Mansouri",
            "birth_date": "1999-02-01",
            "birth_place": "Alger",
            "email": "adult2@example.com",
            "phone": "0550445566",
            "education_level_id": cat["level"].id,
            "otp_code": "654321",
            "confirmed_dialog": True,
        },
    )
    assert full_res.status_code == 409


def test_online_track_complete_and_expired_otp(client, db, seed_data):
    branch_id = seed_data["branch1"].id
    cat = _seed_inscription_catalog(db, branch_id)

    client.post(
        "/api/v1/inscription/drafts",
        json={"draft_key": "drf_online_1", "mode": "online", "payload": {}},
    )
    # Expired OTP rejected
    _insert_otp(db, "online@example.com", "111222", expired=True)
    exp_res = client.post(
        "/api/v1/inscription/confirm",
        json={
            "draft_key": "drf_online_1",
            "mode": "online",
            "items": [
                {"formation_id": cat["f_lang"].id, "group_id": cat["g_online"].id, "price_plan_id": cat["p_lang_std"].id},
            ],
            "first_name": "Salma",
            "last_name": "Boudiaf",
            "birth_date": "1997-08-20",
            "birth_place": "Oran",
            "email": "online@example.com",
            "phone": "0661223344",
            "otp_code": "111222",
            "confirmed_dialog": True,
        },
    )
    assert exp_res.status_code == 400

    # Valid OTP completes Online registration without branch or physical documents
    _insert_otp(db, "online@example.com", "333444", expired=False)
    ok_res = client.post(
        "/api/v1/inscription/confirm",
        json={
            "draft_key": "drf_online_1",
            "idempotency_key": "idem_online_1",
            "mode": "online",
            "items": [
                {"formation_id": cat["f_lang"].id, "group_id": cat["g_online"].id, "price_plan_id": cat["p_lang_std"].id},
            ],
            "first_name": "Salma",
            "last_name": "Boudiaf",
            "birth_date": "1997-08-20",
            "birth_place": "Oran",
            "email": "online@example.com",
            "phone": "0661223344",
            "otp_code": "333444",
            "confirmed_dialog": True,
        },
    )
    assert ok_res.status_code == 200
    body = ok_res.json()
    assert body["mode"] == "online"
    assert body["branch"] is None
    assert body["total_amount"] == 20000.0
    assert body["qr_token"]

    # Idempotency retry returns exact same receipt
    retry_res = client.post(
        "/api/v1/inscription/confirm",
        json={
            "draft_key": "drf_online_1",
            "idempotency_key": "idem_online_1",
            "mode": "online",
            "items": [
                {"formation_id": cat["f_lang"].id, "group_id": cat["g_online"].id, "price_plan_id": cat["p_lang_std"].id},
            ],
            "first_name": "Salma",
            "last_name": "Boudiaf",
            "birth_date": "1997-08-20",
            "birth_place": "Oran",
            "email": "online@example.com",
            "phone": "0661223344",
            "otp_code": "333444",
            "confirmed_dialog": True,
        },
    )
    assert retry_res.status_code == 200
    assert retry_res.json()["qr_token"] == body["qr_token"]
