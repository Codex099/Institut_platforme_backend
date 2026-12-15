from fastapi import APIRouter, Depends, Request, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import AuthenticationError, BadRequestError
from app.core.security import get_current_user_payload, hash_password
from app.services.otp_service import OtpService
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import (
    ChangePasswordRequest,
    LoginRequest,
    RefreshTokenRequest,
    TokenResponse,
    UserMeResponse,
)
from app.schemas.common import StatusResponse
from app.services.auth_service import auth_service
from app.services.inscription_service import check_rate_limit

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, request: Request, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else "unknown"
    ident = data.email or data.username
    if not ident:
        raise AuthenticationError(message_key="auth_invalid_credentials")
    limit = max(1, int(getattr(settings, "RATE_LIMIT_LOGIN_PER_MINUTE", 10) or 10))
    check_rate_limit(f"login_ip:{ip}", limit=limit, window_seconds=60)
    check_rate_limit(f"login_id:{ident.lower().strip()}", limit=limit, window_seconds=60)
    user = auth_service.authenticate_user(db, ident, data.password, ip_address=ip)
    return auth_service.generate_tokens(db, user)


@router.post("/refresh", response_model=TokenResponse)
def refresh_token(data: RefreshTokenRequest, db: Session = Depends(get_db)):
    return auth_service.refresh_access_token(db, data.refresh_token)


@router.post("/logout", response_model=StatusResponse)
def logout(data: RefreshTokenRequest):
    auth_service.logout(data.refresh_token)
    return StatusResponse(code="SUCCESS", message="Logged out successfully.")


@router.get("/me", response_model=UserMeResponse)
def get_me(current_user: dict = Depends(get_current_user_payload), db: Session = Depends(get_db)):
    user_id = int(current_user["sub"])
    user = db.query(User).filter(User.id == user_id).first()
    granted_branches, custom_perms = auth_service.get_user_grants_and_perms(db, user)

    return UserMeResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        branch_id=user.branch_id,
        branch_name=user.branch.name if user.branch else None,
        is_active=user.is_active,
        preferred_lang=user.preferred_lang,
        granted_branches=granted_branches,
        permissions=custom_perms,
    )


@router.post("/change-password", response_model=StatusResponse)
def change_password(
    data: ChangePasswordRequest,
    current_user: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db),
):
    user_id = int(current_user["sub"])
    auth_service.change_password(db, user_id, data.old_password, data.new_password)
    return StatusResponse(code="SUCCESS", message="Password updated successfully.")


class ForgotPasswordSendOtpRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=180)


class ForgotPasswordResetRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=180)
    otp_code: str = Field(..., min_length=6, max_length=6)
    new_password: str = Field(..., min_length=6, max_length=128)


@router.post("/forgot-password/send-otp", response_model=StatusResponse)
def forgot_password_send_otp(
    data: ForgotPasswordSendOtpRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"forgot_otp_ip:{ip}", limit=5, window_seconds=60)
    clean_email = data.email.strip().lower()
    user = db.query(User).filter(User.email == clean_email, User.is_archived.is_(False)).first()
    if user:
        OtpService.send_otp(db, clean_email, purpose="password_reset")
    return StatusResponse(
        code="SUCCESS",
        message="إذا كان البريد الإلكتروني مسجلاً، فقد تم إرسال رمز التحقق المكون من 6 أرقام إلى بريدك.",
    )


@router.post("/forgot-password/reset", response_model=StatusResponse)
def forgot_password_reset(
    data: ForgotPasswordResetRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"forgot_reset_ip:{ip}", limit=10, window_seconds=60)
    clean_email = data.email.strip().lower()
    OtpService.verify_otp(db, clean_email, data.otp_code, purpose="password_reset")
    user = db.query(User).filter(User.email == clean_email, User.is_archived.is_(False)).first()
    if not user:
        raise BadRequestError(message_key="resource_not_found", details="الحساب غير موجود.")
    user.password_hash = hash_password(data.new_password)
    db.commit()
    return StatusResponse(
        code="SUCCESS",
        message="تم تغيير كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول.",
    )

