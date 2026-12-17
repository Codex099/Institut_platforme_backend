import io
import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Ensure server/ is on sys.path
SERVER_DIR = Path(__file__).resolve().parent.parent / "server"
if str(SERVER_DIR) not in sys.path:
    sys.path.insert(0, str(SERVER_DIR))

# Provide isolated test environment variables before importing Settings
_TEST_ENV = {
    "PROJECT_NAME": "TestEcole",
    "ENV": "test",
    "DEBUG": "True",
    "SERVER_HOST": "127.0.0.1",
    "SERVER_PORT": "8000",
    "DATABASE_URL": "sqlite:///./test_unused.db",
    "JWT_SECRET_KEY": "test-jwt-secret-key-at-least-32-bytes-long",
    "JWT_REFRESH_SECRET_KEY": "test-jwt-refresh-secret-key-32-bytes-long",
    "ACCESS_TOKEN_EXPIRE_MINUTES": "30",
    "REFRESH_TOKEN_EXPIRE_DAYS": "7",
    "INITIAL_ADMIN_EMAIL": "admin@test.local",
    "INITIAL_ADMIN_PASSWORD": "AdminPassword123!",
    "INITIAL_ADMIN_FULL_NAME": "Admin Test",
    "INITIAL_ADMIN_PHONE": "0550000000",
    "DEFAULT_BRANCH_NAME": "Main",
    "DEFAULT_BRANCH_CODE": "MAIN",
    "DEFAULT_BRANCH_CITY": "Chlef",
    "DEFAULT_BRANCH_ADDRESS": "Chlef",
    "DEFAULT_BRANCH_PHONE": "0550000000",
    "DEFAULT_BRANCH_EMAIL": "main@test.local",
    "DEFAULT_RESERVATION_HOURS": "48",
    "DEFAULT_DEPOSIT_MIN": "1000",
    "DEFAULT_GROUP_CAPACITY": "20",
    "ATTENDANCE_EDIT_WINDOW_HOURS": "24",
    "ROOM_CAPACITY_POLICY": "strict",
    "STORAGE_BACKEND": "local",
    "STORAGE_LOCAL_DIR": "uploads",
    "MAX_UPLOAD_SIZE_MB": "5",
    "RATE_LIMIT_LOGIN_PER_MINUTE": "10",
    "RATE_LIMIT_PUBLIC_PER_MINUTE": "60",
}
for _k, _v in _TEST_ENV.items():
    os.environ.setdefault(_k, _v)

from app.core.security import create_access_token, hash_password  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.db.session import get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models.branch import Branch  # noqa: E402
from app.models.teacher import Teacher  # noqa: E402
from app.models.user import User  # noqa: E402
from app.routes.branch_portal import init_branch_portal_schema  # noqa: E402
from app.services.document_service import DocumentService  # noqa: E402


@pytest.fixture(scope="module")
def test_db_setup(tmp_path_factory):
    db_file = tmp_path_factory.mktemp("sec_db") / "test_sec.db"
    engine = create_engine(
        f"sqlite:///{db_file}", connect_args={"check_same_thread": False}
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    _init_db = TestingSessionLocal()
    init_branch_portal_schema(_init_db)
    _init_db.close()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    db = TestingSessionLocal()
    b1 = Branch(name="Branch 1", code="BR1", city="Chlef", is_active=True)
    b2 = Branch(name="Branch 2", code="BR2", city="Alger", is_active=True)
    db.add_all([b1, b2])
    db.flush()

    super_admin = User(
        email="super@fasaha.dz",
        password_hash=hash_password("Secret123!"),
        full_name="Super Admin",
        role="super_admin",
        branch_id=b1.id,
        is_active=True,
    )
    dir1 = User(
        email="dir1@fasaha.dz",
        password_hash=hash_password("Secret123!"),
        full_name="Director 1",
        role="branch_director",
        branch_id=b1.id,
        is_active=True,
    )
    agent1 = User(
        email="agent1@fasaha.dz",
        password_hash=hash_password("Secret123!"),
        full_name="Agent 1",
        role="agent",
        branch_id=b1.id,
        is_active=True,
    )
    agent2 = User(
        email="agent2@fasaha.dz",
        password_hash=hash_password("Secret123!"),
        full_name="Agent 2",
        role="agent",
        branch_id=b2.id,
        is_active=True,
    )
    teacher_u1 = User(
        email="teacher1@fasaha.dz",
        password_hash=hash_password("Secret123!"),
        full_name="Teacher One",
        phone="0550112233",
        role="teacher",
        branch_id=b1.id,
        is_active=True,
    )
    teacher_u2 = User(
        email="teacher2@fasaha.dz",
        password_hash=hash_password("Secret123!"),
        full_name="Teacher Two",
        phone="0550445566",
        role="teacher",
        branch_id=b2.id,
        is_active=True,
    )
    inactive_u = User(
        email="inactive@fasaha.dz",
        password_hash=hash_password("Secret123!"),
        full_name="Inactive User",
        role="agent",
        branch_id=b1.id,
        is_active=False,
    )
    db.add_all([super_admin, dir1, agent1, agent2, teacher_u1, teacher_u2, inactive_u])
    db.flush()

    t1 = Teacher(user_id=teacher_u1.id, branch_id=b1.id, specialties="English")
    t2 = Teacher(user_id=teacher_u2.id, branch_id=b2.id, specialties="German")
    db.add_all([t1, t2])
    db.commit()

    data = {
        "b1_id": b1.id,
        "b2_id": b2.id,
        "super_id": super_admin.id,
        "dir1_id": dir1.id,
        "agent1_id": agent1.id,
        "agent2_id": agent2.id,
        "t1_id": t1.id,
        "t2_id": t2.id,
        "tokens": {
            "super_admin": create_access_token(str(super_admin.id), "super_admin", b1.id),
            "dir1": create_access_token(str(dir1.id), "branch_director", b1.id),
            "agent1": create_access_token(str(agent1.id), "agent", b1.id),
            "teacher1": create_access_token(str(teacher_u1.id), "teacher", b1.id),
            "inactive": create_access_token(str(inactive_u.id), "agent", b1.id),
        },
    }
    db.close()
    yield data
    app.dependency_overrides.clear()


@pytest.fixture()
def client(test_db_setup):
    return TestClient(app)


def _auth(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_unauthenticated_endpoints_rejected(client, test_db_setup):
    t1_id = test_db_setup["t1_id"]
    b1_id = test_db_setup["b1_id"]

    # Teachers accounts endpoints must reject unauthenticated calls
    assert client.get("/api/v1/teachers/accounts/all").status_code == 401
    assert client.post("/api/v1/teachers/accounts/create", json={}).status_code in (401, 422)
    assert client.put(f"/api/v1/teachers/accounts/{t1_id}/password", json={"new_password": "hacked"}).status_code == 401
    assert client.delete(f"/api/v1/teachers/accounts/{t1_id}").status_code == 401

    # Teacher portal endpoints must reject unauthenticated calls
    assert client.get("/api/v1/teacher-portal/dashboard").status_code == 401
    assert client.get(f"/api/v1/teacher-portal/profile?teacher_id={t1_id}").status_code == 401
    assert client.put("/api/v1/teacher-portal/profile", json={"teacher_id": t1_id, "phone": "000"}).status_code == 401

    # Public CMS / offer mutations & document stream must reject unauthenticated calls
    assert client.post("/api/v1/public/site-content", json={"hero_title": "Hacked"}).status_code == 401
    assert client.get("/api/v1/public/offers/all").status_code == 401
    assert client.post("/api/v1/public/offers", json={"title": "Fake"}).status_code == 401
    assert client.delete("/api/v1/public/offers/1").status_code == 401
    assert client.get("/api/v1/public/documents/stream/1").status_code == 401

    # Subjects write endpoints must reject unauthenticated calls
    assert client.post("/api/v1/subjects", json={"name": "Hack", "code": "HACK"}).status_code == 401
    assert client.delete("/api/v1/subjects/1").status_code == 401


def test_public_faculty_is_safe_and_redacted(client):
    res = client.get("/api/v1/public/faculty")
    assert res.status_code == 200
    items = res.json()
    assert len(items) >= 2
    for item in items:
        assert "full_name" in item
        assert "email" not in item
        assert "phone" not in item
        assert "pay_rate" not in item
        assert "username" not in item


def test_approvals_privilege_escalation_blocked(client, test_db_setup):
    dir1_h = _auth(test_db_setup["tokens"]["dir1"])
    agent1_h = _auth(test_db_setup["tokens"]["agent1"])
    super_h = _auth(test_db_setup["tokens"]["super_admin"])

    # Branch director & agent MUST NOT be able to overwrite super_admin settings/password
    res_dir = client.put(
        "/api/v1/approvals/settings",
        headers=dir1_h,
        json={"admin_new_password": "PwnedPassword123"},
    )
    assert res_dir.status_code == 403

    res_agent = client.put(
        "/api/v1/approvals/settings",
        headers=agent1_h,
        json={"admin_new_password": "PwnedPassword123"},
    )
    assert res_agent.status_code == 403

    # Agent MUST NOT be able to approve requests, manage directors, or manage branches
    assert client.put("/api/v1/approvals/1/action", headers=agent1_h, json={"status": "approved"}).status_code == 403
    assert client.get("/api/v1/approvals/directors/accounts", headers=agent1_h).status_code == 403
    assert client.put("/api/v1/approvals/branches/1", headers=agent1_h, json={"name": "Hacked"}).status_code == 403
    assert client.delete("/api/v1/approvals/branches/1", headers=agent1_h).status_code in (403, 405)

    # Super admin CAN read settings
    assert client.get("/api/v1/approvals/settings", headers=super_h).status_code == 200


def test_users_privilege_escalation_and_idor_blocked(client, test_db_setup):
    dir1_h = _auth(test_db_setup["tokens"]["dir1"])
    super_id = test_db_setup["super_id"]
    agent2_id = test_db_setup["agent2_id"]

    # Branch director cannot create a super_admin
    res_create = client.post(
        "/api/v1/users",
        headers=dir1_h,
        json={
            "email": "rogue_admin@fasaha.dz",
            "password": "Password123!",
            "full_name": "Rogue Admin",
            "role": "super_admin",
            "branch_id": None,
        },
    )
    assert res_create.status_code == 403

    # Branch director cannot reset super_admin's password
    res_reset_super = client.post(
        f"/api/v1/users/{super_id}/reset-password",
        headers=dir1_h,
        json={"new_password": "Hacked123!"},
    )
    assert res_reset_super.status_code == 403

    # Branch director of branch 1 cannot view or reset password of agent in branch 2
    assert client.get(f"/api/v1/users/{agent2_id}", headers=dir1_h).status_code == 403
    assert client.post(
        f"/api/v1/users/{agent2_id}/reset-password",
        headers=dir1_h,
        json={"new_password": "Hacked123!"},
    ).status_code == 403


def test_branch_portal_cross_branch_and_role_isolation(client, test_db_setup):
    agent1_h = _auth(test_db_setup["tokens"]["agent1"])
    b2_id = test_db_setup["b2_id"]

    # Agent of branch 1 cannot query branch 2
    assert client.get(f"/api/v1/branch-portal/context?branch_id={b2_id}", headers=agent1_h).status_code == 403

    # Agent cannot create/delete agents or update branch settings
    assert client.post(
        "/api/v1/branch-portal/agents",
        headers=agent1_h,
        json={
            "full_name": "New Agent",
            "email": "newagent@fasaha.dz",
            "password": "Password123!",
            "branch_id": test_db_setup["b1_id"],
        },
    ).status_code == 403


def test_teacher_portal_isolation(client, test_db_setup):
    t1_h = _auth(test_db_setup["tokens"]["teacher1"])
    t1_id = test_db_setup["t1_id"]
    t2_id = test_db_setup["t2_id"]

    # Teacher 1 can view own dashboard
    assert client.get(f"/api/v1/teacher-portal/dashboard?teacher_id={t1_id}", headers=t1_h).status_code == 200
    # Teacher 1 cannot view or edit Teacher 2's profile or dashboard
    assert client.get(f"/api/v1/teacher-portal/dashboard?teacher_id={t2_id}", headers=t1_h).status_code == 403
    assert client.get(f"/api/v1/teacher-portal/profile?teacher_id={t2_id}", headers=t1_h).status_code == 403
    assert client.put(
        "/api/v1/teacher-portal/profile",
        headers=t1_h,
        json={"teacher_id": t2_id, "phone": "0550999999"},
    ).status_code == 403


def test_inactive_user_token_rejected(client, test_db_setup):
    inactive_h = _auth(test_db_setup["tokens"]["inactive"])
    res = client.get("/api/v1/auth/me", headers=inactive_h)
    assert res.status_code == 401


def test_document_upload_rejects_spoofed_mime():
    from starlette.datastructures import Headers, UploadFile

    spoofed = UploadFile(
        file=io.BytesIO(b"<script>alert(1)</script>"),
        filename="evil.html",
        headers=Headers({"content-type": "image/jpeg"}),
    )
    with pytest.raises(Exception):
        DocumentService.validate_file(spoofed)


def test_security_headers_present(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.headers.get("X-Content-Type-Options") == "nosniff"
    assert res.headers.get("X-Frame-Options") == "DENY"


def test_dashboard_and_branches_cross_branch_blocked(client, test_db_setup):
    dir1_h = _auth(test_db_setup["tokens"]["dir1"])
    agent1_h = _auth(test_db_setup["tokens"]["agent1"])
    super_h = _auth(test_db_setup["tokens"]["super_admin"])
    b2_id = test_db_setup["b2_id"]

    # General dashboard restricted to super_admin
    assert client.get("/api/v1/dashboard/general", headers=dir1_h).status_code == 403
    assert client.get("/api/v1/dashboard/general", headers=agent1_h).status_code == 403
    assert client.get("/api/v1/dashboard/general", headers=super_h).status_code == 200

    # Branch director of branch 1 cannot view or update branch 2
    assert client.get(f"/api/v1/branches/{b2_id}", headers=dir1_h).status_code == 403
    assert client.put(
        f"/api/v1/branches/{b2_id}",
        headers=dir1_h,
        json={"name": "Hacked Branch 2"},
    ).status_code == 403


def test_login_rate_limiting_enforced(client):
    # Exceed RATE_LIMIT_LOGIN_PER_MINUTE (10 in test env)
    statuses = []
    for _ in range(12):
        r = client.post(
            "/api/v1/auth/login",
            json={"email": "ratelimit@fasaha.dz", "password": "wrong"},
        )
        statuses.append(r.status_code)
    assert 400 in statuses or 429 in statuses


def test_pre_registrations_branch_scope_and_forgot_password_rate_limit(client, test_db_setup):
    from sqlalchemy import text as sa_text
    from app.db.session import get_db

    agent1_h = _auth(test_db_setup["tokens"]["agent1"])
    super_h = _auth(test_db_setup["tokens"]["super_admin"])
    b1_id = test_db_setup["b1_id"]
    b2_id = test_db_setup["b2_id"]

    # Seed one pre-registration in branch 1 and one in branch 2
    db_gen = app.dependency_overrides[get_db]()
    db = next(db_gen)
    db.execute(
        sa_text(
            "INSERT INTO branch_pre_registrations (branch_id, pre_code, student_name, track_name, group_code, status, created_at, expires_at) "
            "VALUES (:b1, 'PRE-B1', 'Student B1', 'English', 'ENG-A1', 'pending', '2026-12-15T00:00:00Z', '2026-12-20T00:00:00Z'), "
            "(:b2, 'PRE-B2', 'Student B2', 'German', 'GER-A1', 'pending', '2026-12-15T00:00:00Z', '2026-12-20T00:00:00Z')"
        ),
        {"b1": b1_id, "b2": b2_id},
    )
    db.commit()
    try:
        next(db_gen)
    except StopIteration:
        pass

    # Agent 1 omitting branch_id must ONLY see branch 1 pre-registrations
    res_agent = client.get("/api/v1/branch-portal/pre-registrations", headers=agent1_h)
    assert res_agent.status_code == 200
    branch_ids = {item["branch_id"] for item in res_agent.json()}
    assert b2_id not in branch_ids

    # Super admin omitting branch_id sees both branches
    res_super = client.get("/api/v1/branch-portal/pre-registrations", headers=super_h)
    assert res_super.status_code == 200
    assert {b1_id, b2_id}.issubset({item["branch_id"] for item in res_super.json()})

    # Forgot password send-otp rate limit per IP (limit=5/min)
    otp_statuses = []
    for idx in range(7):
        r = client.post(
            "/api/v1/auth/forgot-password/send-otp",
            json={"email": f"nobody{idx}@fasaha.dz"},
        )
        otp_statuses.append(r.status_code)
    assert 400 in otp_statuses or 429 in otp_statuses


def test_group_capacity_permissions_and_enforcement(client, test_db_setup):
    b1_id = test_db_setup["b1_id"]
    agent1_h = _auth(test_db_setup["tokens"]["agent1"])
    dir1_h = _auth(test_db_setup["tokens"]["dir1"])
    t1_h = _auth(test_db_setup["tokens"]["teacher1"])

    agent_with_perm_token = create_access_token(
        str(test_db_setup["agent1_id"]),
        "agent",
        b1_id,
        extra_claims={"custom_permissions": [{"resource": "groups", "action": "create"}]},
    )
    agent_perm_h = _auth(agent_with_perm_token)

    slot_payload = {
        "slots": [
            {
                "branch_id": b1_id,
                "day": "dimanche",
                "group_code": "GRP-CAP-2",
                "subject_name": "English VIP",
                "subject_category": "english",
                "teacher_name": "Teacher One",
                "room_name": "Room 1",
                "start_time": "10:00",
                "end_time": "12:00",
                "enrolled_students": 0,
                "max_capacity": 2,
                "level_badge": "B1",
            }
        ]
    }

    # Agent without permission cannot create group
    assert client.post("/api/v1/branch-portal/timetable-slots/batch", headers=agent1_h, json=slot_payload).status_code == 403

    # Agent with groups:create permission CAN create group with capacity=2
    assert client.post("/api/v1/branch-portal/timetable-slots/batch", headers=agent_perm_h, json=slot_payload).status_code == 200

    # Enroll 2 students -> succeeds
    for i in range(1, 3):
        r = client.post(
            "/api/v1/branch-portal/enrollments",
            headers=dir1_h,
            json={
                "branch_id": b1_id,
                "first_name": f"Student{i}",
                "last_name": "Test",
                "track_name": "English VIP",
                "group_code": "GRP-CAP-2",
                "fee_amount": 5000,
                "paid_amount": 0,
            },
        )
        assert r.status_code == 200

    # 3rd enrollment must be blocked with 409 Conflict
    r3 = client.post(
        "/api/v1/branch-portal/enrollments",
        headers=dir1_h,
        json={
            "branch_id": b1_id,
            "first_name": "Student3",
            "last_name": "Overflow",
            "track_name": "English VIP",
            "group_code": "GRP-CAP-2",
            "fee_amount": 5000,
            "paid_amount": 0,
        },
    )
    assert r3.status_code == 409

    # Teacher quick-add into full group must also be blocked with 409
    r_teacher = client.post(
        "/api/v1/teacher-portal/students/quick-add",
        headers=t1_h,
        json={
            "branch_id": b1_id,
            "group_code": "GRP-CAP-2",
            "full_name": "Student4 TeacherOverflow",
        },
    )
    assert r_teacher.status_code == 409

    # Pre-registration into full group must also be blocked with 409
    r_pre = client.post(
        "/api/v1/branch-portal/pre-registrations",
        headers=agent1_h,
        json={
            "branch_id": b1_id,
            "student_name": "Student5 PreOverflow",
            "track_name": "English VIP",
            "group_code": "GRP-CAP-2",
            "fee_amount": 5000,
        },
    )
    assert r_pre.status_code == 409

    # Shrinking max_capacity below current enrolled (2) must be rejected with 409
    slots = client.get(f"/api/v1/branch-portal/timetable-slots?branch_id={b1_id}", headers=dir1_h).json()
    target_slot = next(s for s in slots if s["group_code"] == "GRP-CAP-2")
    r_shrink = client.put(
        f"/api/v1/branch-portal/timetable-slots/{target_slot['id']}",
        headers=dir1_h,
        json={"max_capacity": 1},
    )
    assert r_shrink.status_code == 409


def test_unique_email_and_phone_enforced(client, test_db_setup):
    super_h = _auth(test_db_setup["tokens"]["super_admin"])
    dir1_h = _auth(test_db_setup["tokens"]["dir1"])
    b1_id = test_db_setup["b1_id"]

    # Create a teacher with unique email + phone
    r1 = client.post(
        "/api/v1/teachers/accounts/create",
        headers=dir1_h,
        json={
            "username": "uniqteacher1",
            "email": "uniqteacher1@fasaha.dz",
            "password": "Password123!",
            "full_name": "Unique Teacher 1",
            "phone": "0555998877",
            "branch_id": b1_id,
        },
    )
    assert r1.status_code == 200

    # Duplicate email on teacher creation -> 409
    r_dup_email = client.post(
        "/api/v1/teachers/accounts/create",
        headers=dir1_h,
        json={
            "username": "uniqteacher1",
            "email": "uniqteacher1@fasaha.dz",
            "password": "Password123!",
            "full_name": "Dup Email Teacher",
            "phone": "0555998800",
            "branch_id": b1_id,
        },
    )
    assert r_dup_email.status_code == 409

    # Duplicate phone on agent creation -> 409
    r_dup_phone = client.post(
        "/api/v1/branch-portal/agents",
        headers=dir1_h,
        json={
            "full_name": "Dup Phone Agent",
            "email": "dupphoneagent@fasaha.dz",
            "password": "Password123!",
            "phone": "0555998877",
            "branch_id": b1_id,
        },
    )
    assert r_dup_phone.status_code == 409

    # Duplicate phone on /users -> 409
    r_dup_user_phone = client.post(
        "/api/v1/users",
        headers=super_h,
        json={
            "email": "dupphoneuser@fasaha.dz",
            "password": "Password123!",
            "full_name": "Dup Phone User",
            "phone": "0555998877",
            "role": "agent",
            "branch_id": b1_id,
        },
    )
    assert r_dup_user_phone.status_code == 409


def test_public_finalize_requires_otp_and_blocks_staff_takeover(client, test_db_setup):
    from datetime import datetime, timedelta, timezone
    from app.core.security import verify_password
    from app.models.otp import EmailVerification

    b1_id = test_db_setup["b1_id"]

    # 1. Calling finalize without OTP for super_admin must fail (400)
    r_no_otp = client.post(
        "/api/v1/public/preregistrations/finalize",
        json={
            "email": "super@fasaha.dz",
            "arabic_name": "Attacker",
            "latin_name": "Attacker",
            "phone": "0550999888",
            "branch_id": b1_id,
            "fee_amount": 18500.0,
        },
    )
    assert r_no_otp.status_code == 400

    # 2. Even with a valid OTP for a staff email (dir1@fasaha.dz), takeover must be blocked (403)
    gen = app.dependency_overrides[get_db]()
    db = next(gen)
    try:
        db.add(
            EmailVerification(
                email="dir1@fasaha.dz",
                otp_code="654321",
                purpose="preregistration",
                is_verified=False,
                expires_at=datetime.now(timezone.utc) + timedelta(minutes=10),
                attempts=0,
            )
        )
        db.commit()
    finally:
        gen.close()

    r_staff = client.post(
        "/api/v1/public/preregistrations/finalize",
        json={
            "email": "dir1@fasaha.dz",
            "arabic_name": "Attacker",
            "latin_name": "Attacker",
            "phone": "0550999888",
            "otp_code": "654321",
            "branch_id": b1_id,
            "fee_amount": 18500.0,
        },
    )
    assert r_staff.status_code == 403

    # Verify dir1 password hash was NOT overwritten
    gen2 = app.dependency_overrides[get_db]()
    db2 = next(gen2)
    try:
        dir1_user = db2.query(User).filter(User.email == "dir1@fasaha.dz").first()
        assert verify_password("Secret123!", dir1_user.password_hash)
    finally:
        gen2.close()

    # 3. Negative fee must be rejected
    r_neg = client.post(
        "/api/v1/public/preregistrations/finalize",
        json={
            "email": "newstudent_neg@fasaha.dz",
            "arabic_name": "New Student",
            "latin_name": "New Student",
            "phone": "0550112200",
            "branch_id": b1_id,
            "fee_amount": -500.0,
        },
    )
    assert r_neg.status_code == 400


def test_documents_and_public_upload_idor_blocked(client, test_db_setup, tmp_path, monkeypatch):
    from PIL import Image
    from app.models.student import Student
    from app.services.storage_service import storage_service

    monkeypatch.setattr(storage_service, "local_dir", str(tmp_path))
    img_buf = io.BytesIO()
    Image.new("RGB", (2, 2), color="red").save(img_buf, format="PNG")
    png_bytes = img_buf.getvalue()

    super_h = _auth(test_db_setup["tokens"]["super_admin"])
    dir1_h = _auth(test_db_setup["tokens"]["dir1"])
    b2_id = test_db_setup["b2_id"]

    # Create a student belonging strictly to branch 2
    gen = app.dependency_overrides[get_db]()
    db = next(gen)
    try:
        b2_student = Student(
            branch_id=b2_id,
            student_number="STU-B2-001",
            first_name="Ali",
            last_name="Benali",
            status="active",
        )
        db.add(b2_student)
        db.commit()
        db.refresh(b2_student)
        b2_student_id = b2_student.id
    finally:
        gen.close()

    # Public upload must reject unauthenticated matricule mutation and unsupported mime types
    r_mat = client.post(
        "/api/v1/public/upload-document",
        data={"doc_kind": "id_card", "matricule": "EDU-2026-0001"},
        files={"file": ("id.png", png_bytes, "image/png")},
    )
    assert r_mat.status_code == 403

    r_html = client.post(
        "/api/v1/public/upload-document",
        data={"doc_kind": "id_card"},
        files={"file": ("evil.html", b"<script>alert(1)</script>", "text/html")},
    )
    assert r_html.status_code == 400

    # Super admin uploads document for branch-2 student; dir1 (branch 1) cannot upload, download, stream, or delete it
    r_dir1_up = client.post(
        "/api/v1/documents",
        headers=dir1_h,
        data={"owner_type": "student", "owner_id": str(b2_student_id), "kind": "id_card"},
        files={"file": ("id.png", png_bytes, "image/png")},
    )
    assert r_dir1_up.status_code == 403

    r_super_up = client.post(
        "/api/v1/documents",
        headers=super_h,
        data={"owner_type": "student", "owner_id": str(b2_student_id), "kind": "id_card"},
        files={"file": ("id.png", png_bytes, "image/png")},
    )
    assert r_super_up.status_code == 200
    doc_id = r_super_up.json()["id"]

    assert client.get(f"/api/v1/documents/{doc_id}/download", headers=dir1_h).status_code == 403
    assert client.get(f"/api/v1/public/documents/stream/{doc_id}", headers=dir1_h).status_code == 403
    assert client.delete(f"/api/v1/documents/{doc_id}", headers=dir1_h).status_code == 403


def test_approvals_current_password_and_branch_none_bypasses(client, test_db_setup):
    super_h = _auth(test_db_setup["tokens"]["super_admin"])
    dir1_h = _auth(test_db_setup["tokens"]["dir1"])
    b1_id = test_db_setup["b1_id"]
    b2_id = test_db_setup["b2_id"]

    # Super admin changing password WITHOUT admin_current_password -> 403
    r_no_cur = client.put(
        "/api/v1/approvals/settings",
        headers=super_h,
        json={"admin_new_password": "NewPassword123!"},
    )
    assert r_no_cur.status_code == 403

    # Wrong current password -> 403
    r_bad_cur = client.put(
        "/api/v1/approvals/settings",
        headers=super_h,
        json={"admin_current_password": "WrongPassword!", "admin_new_password": "NewPassword123!"},
    )
    assert r_bad_cur.status_code == 403

    # Too-short new password -> 400
    r_short = client.put(
        "/api/v1/approvals/settings",
        headers=super_h,
        json={"admin_current_password": "Secret123!", "admin_new_password": "123"},
    )
    assert r_short.status_code == 400

    # dir1 cannot inspect branch 2 via approvals/branches/all
    r_branches = client.get("/api/v1/approvals/branches/all", headers=dir1_h)
    assert r_branches.status_code == 200
    returned_ids = {b["id"] for b in r_branches.json()}
    assert b1_id in returned_ids
    assert b2_id not in returned_ids

    # dir1 cannot hijack super_admin account via branch-portal/settings user_email
    client.put(
        "/api/v1/branch-portal/settings",
        headers=dir1_h,
        json={
            "branch_id": b1_id,
            "user_email": "super@fasaha.dz",
            "director_password": "HijackedPassword999!",
        },
    )
    gen = app.dependency_overrides[get_db]()
    db = next(gen)
    try:
        from app.core.security import verify_password
        super_u = db.query(User).filter(User.email == "super@fasaha.dz").first()
        assert verify_password("Secret123!", super_u.password_hash)
    finally:
        gen.close()

    # dir1 cannot bypass BranchScope using branch_id=None on settings / announcements / closure-days
    assert client.put(
        "/api/v1/settings",
        headers=dir1_h,
        json={"key": "hack_global", "value": "1", "branch_id": None},
    ).status_code == 403

    assert client.post(
        "/api/v1/announcements",
        headers=dir1_h,
        json={
            "branch_id": None,
            "title_ar": "إعلان",
            "title_en": "Ann",
            "body_ar": "نص",
            "body_en": "Body",
        },
    ).status_code == 403

    assert client.post(
        "/api/v1/closure-days",
        headers=dir1_h,
        json={
            "branch_id": None,
            "name_ar": "عطلة",
            "name_en": "Holiday",
            "start_date": "2026-12-20",
            "end_date": "2026-12-21",
        },
    ).status_code == 403


def test_branch_portal_remaining_routes_scoped_and_validated(client, test_db_setup):
    dir1_h = _auth(test_db_setup["tokens"]["dir1"])
    agent1_h = _auth(test_db_setup["tokens"]["agent1"])
    b1_id = test_db_setup["b1_id"]
    b2_id = test_db_setup["b2_id"]

    # Cross-branch reads/writes for branch 2 must be blocked for dir1 (branch 1)
    assert client.get(f"/api/v1/branch-portal/team?branch_id={b2_id}", headers=dir1_h).status_code == 403
    assert client.get(f"/api/v1/branch-portal/rooms?branch_id={b2_id}", headers=dir1_h).status_code == 403
    assert client.get(f"/api/v1/branch-portal/cash-transactions?branch_id={b2_id}", headers=dir1_h).status_code == 403
    assert client.get(f"/api/v1/branch-portal/fund-transfers?branch_id={b2_id}", headers=dir1_h).status_code == 403
    assert client.get(f"/api/v1/branch-portal/agents?branch_id={b2_id}", headers=dir1_h).status_code == 403
    assert client.get(f"/api/v1/branch-portal/admissions?branch_id={b2_id}", headers=dir1_h).status_code == 403
    assert client.get(f"/api/v1/branch-portal/reports?branch_id={b2_id}", headers=dir1_h).status_code == 403
    assert client.get(f"/api/v1/branch-portal/enrollments?branch_id={b2_id}", headers=dir1_h).status_code == 403
    assert client.get(
        f"/api/v1/branch-portal/attendance?branch_id={b2_id}&group_code=G1&session_date=2026-12-15",
        headers=dir1_h,
    ).status_code == 403
    assert client.get(f"/api/v1/branch-portal/exams?branch_id={b2_id}", headers=dir1_h).status_code == 403

    # Agent cannot create/delete rooms or overwrite subject colors (requires branch_director)
    assert client.post(
        "/api/v1/branch-portal/rooms",
        headers=agent1_h,
        json={"branch_id": b1_id, "name": "Unauthorized Room", "capacity": 15},
    ).status_code == 403
    assert client.put(
        "/api/v1/branch-portal/subject-colors",
        headers=agent1_h,
        json=[],
    ).status_code == 403

    # Negative installment amount must return 400/422
    enrs = client.get(f"/api/v1/branch-portal/enrollments?branch_id={b1_id}", headers=dir1_h).json()
    assert len(enrs) >= 1
    eid = enrs[0]["id"]
    r_neg_inst = client.post(
        f"/api/v1/branch-portal/enrollments/{eid}/pay-installment",
        headers=agent1_h,
        json={"amount": -1000.0},
    )
    assert r_neg_inst.status_code in (400, 422)

    # Also verify global settings (branch_id=None) are hidden from non-global users on GET /api/v1/settings
    super_h = _auth(test_db_setup["tokens"]["super_admin"])
    assert client.put(
        "/api/v1/settings",
        headers=super_h,
        json={"key": "secret_global_cfg", "value": "hidden", "branch_id": None},
    ).status_code == 200
    dir_settings = client.get("/api/v1/settings", headers=dir1_h)
    assert dir_settings.status_code == 200
    assert all(s.get("branch_id") is not None for s in dir_settings.json())


def test_teacher_portal_group_and_dashboard_isolation(client, test_db_setup):
    dir1_h = _auth(test_db_setup["tokens"]["dir1"])
    t1_h = _auth(test_db_setup["tokens"]["teacher1"])
    b1_id = test_db_setup["b1_id"]
    t2_id = test_db_setup["t2_id"]

    # Create another teacher in branch 1
    r_other = client.post(
        "/api/v1/teachers/accounts/create",
        headers=dir1_h,
        json={
            "username": "otherteacher_b1",
            "email": "other_b1@fasaha.dz",
            "password": "Password123!",
            "full_name": "Other Branch1 Teacher",
            "phone": "0555112299",
            "branch_id": b1_id,
        },
    )
    assert r_other.status_code == 200
    other_tid = r_other.json()["teacher_id"]
    gen = app.dependency_overrides[get_db]()
    db = next(gen)
    try:
        other_teacher = db.query(Teacher).filter(Teacher.id == other_tid).first()
        other_uid = other_teacher.user_id
    finally:
        gen.close()
    other_h = _auth(create_access_token(str(other_uid), "teacher", b1_id))

    # Create a group slot exclusively assigned to Teacher One (GRP-ISO-1)
    r_slot = client.post(
        "/api/v1/branch-portal/timetable-slots",
        headers=dir1_h,
        json={
            "branch_id": b1_id,
            "day": "dimanche",
            "group_code": "GRP-ISO-1",
            "subject_name": "English",
            "subject_category": "languages",
            "teacher_name": "Teacher One",
            "room_name": "Room B",
            "start_time": "10:00",
            "end_time": "12:00",
            "max_capacity": 10,
        },
    )
    assert r_slot.status_code == 200

    # Other teacher in same branch MUST NOT access or mutate GRP-ISO-1
    assert client.get(
        f"/api/v1/teacher-portal/group-students?branch_id={b1_id}&group_code=GRP-ISO-1",
        headers=other_h,
    ).status_code == 403
    assert client.post(
        "/api/v1/teacher-portal/students/quick-add",
        headers=other_h,
        json={"branch_id": b1_id, "group_code": "GRP-ISO-1", "full_name": "Intruder"},
    ).status_code == 403

    # Teacher One dashboard must not leak all_teachers list
    r_dash = client.get("/api/v1/teacher-portal/dashboard", headers=t1_h)
    assert r_dash.status_code == 200
    assert r_dash.json()["all_teachers"] == []

    # dir1 (branch 1) must not view branch 2 teacher dashboard or profile
    assert client.get(f"/api/v1/teacher-portal/dashboard?teacher_id={t2_id}", headers=dir1_h).status_code == 403
    assert client.get(f"/api/v1/teacher-portal/profile?teacher_id={t2_id}", headers=dir1_h).status_code == 403
