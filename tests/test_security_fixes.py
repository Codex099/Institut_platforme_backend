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
    assert client.delete("/api/v1/approvals/branches/1", headers=agent1_h).status_code == 403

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
