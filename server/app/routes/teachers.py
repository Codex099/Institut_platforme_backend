from datetime import date, datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.branch_scope import BranchScope, get_branch_scope
from app.core.exceptions import ConflictError, NotFoundError, PermissionDeniedError
from app.core.permissions import Action, Role, require_permission
from app.core.security import get_current_user_payload
from app.db.session import get_db
from app.models.group import Group
from app.models.schedule import ScheduleSlot
from app.models.session import ClassSession
from app.models.teacher import Teacher
from app.schemas.group import GroupResponse
from app.schemas.session import ClassSessionResponse
from app.schemas.teacher import TeacherCreate, TeacherResponse, TeacherUpdate

router = APIRouter(prefix="/teachers", tags=["Teachers"])


@router.get("", response_model=List[TeacherResponse])
def list_teachers(
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("teachers", Action.VIEW)),
    db: Session = Depends(get_db),
):
    query = db.query(Teacher).filter(Teacher.is_archived.is_(False))
    query = scope.apply_query_filter(query, Teacher)
    teachers = query.all()

    results = []
    for t in teachers:
        results.append(
            TeacherResponse(
                id=t.id,
                user_id=t.user_id,
                branch_id=t.branch_id,
                phone=t.phone,
                specialties=t.specialties,
                pay_mode=t.pay_mode,
                pay_rate=t.pay_rate,
                contract_notes=t.contract_notes,
                user_full_name=t.user.full_name if t.user else None,
                user_email=t.user.email if t.user else None,
                created_at=t.created_at,
            )
        )
    return results


@router.post("", response_model=TeacherResponse)
def create_teacher(
    data: TeacherCreate,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("teachers", Action.CREATE)),
    db: Session = Depends(get_db),
):
    scope.ensure_access(data.branch_id)
    teacher = Teacher(**data.model_dump())
    db.add(teacher)
    db.commit()
    db.refresh(teacher)
    return TeacherResponse(
        id=teacher.id,
        user_id=teacher.user_id,
        branch_id=teacher.branch_id,
        phone=teacher.phone,
        specialties=teacher.specialties,
        pay_mode=teacher.pay_mode,
        pay_rate=teacher.pay_rate,
        contract_notes=teacher.contract_notes,
        user_full_name=teacher.user.full_name if teacher.user else None,
        user_email=teacher.user.email if teacher.user else None,
        created_at=teacher.created_at,
    )


@router.get("/me/groups", response_model=List[GroupResponse])
def get_teacher_groups(
    current_user: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db),
):
    user_id = int(current_user["sub"])
    teacher = db.query(Teacher).filter(Teacher.user_id == user_id, Teacher.is_archived.is_(False)).first()
    if not teacher:
        raise PermissionDeniedError(message_key="teacher_forbidden_resource")

    # Find distinct groups assigned to teacher via slots
    group_ids = (
        db.query(ScheduleSlot.group_id)
        .filter(ScheduleSlot.teacher_id == teacher.id)
        .distinct()
        .all()
    )
    ids = [g[0] for g in group_ids]
    return db.query(Group).filter(Group.id.in_(ids), Group.is_archived.is_(False)).all()


@router.get("/me/sessions", response_model=List[ClassSessionResponse])
def get_teacher_sessions(
    days_ahead: int = 7,
    current_user: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db),
):
    user_id = int(current_user["sub"])
    teacher = db.query(Teacher).filter(Teacher.user_id == user_id, Teacher.is_archived.is_(False)).first()
    if not teacher:
        raise PermissionDeniedError(message_key="teacher_forbidden_resource")

    today = date.today()
    end_dt = today + timedelta(days=days_ahead)

    return (
        db.query(ClassSession)
        .filter(
            ClassSession.teacher_id == teacher.id,
            ClassSession.session_date >= today,
            ClassSession.session_date <= end_dt,
            ClassSession.status != "cancelled",
        )
        .order_by(ClassSession.session_date.asc(), ClassSession.start_time.asc())
        .all()
    )


import json
from pydantic import BaseModel
from app.models.user import User
from app.core.security import hash_password

DEFAULT_PAY_PARAMS = {
    "percentage": 50.0,
    "hourly_rate": 1200.0,
    "session_rate": 2000.0,
    "fixed_salary": 40000.0,
    "per_student_rate": 1000.0,
}

def _parse_pay_params(contract_notes: Optional[str]) -> dict:
    if not contract_notes:
        return dict(DEFAULT_PAY_PARAMS)
    try:
        data = json.loads(contract_notes)
        if isinstance(data, dict) and "pay_params" in data:
            return {**DEFAULT_PAY_PARAMS, **data["pay_params"]}
        if isinstance(data, dict) and "hourly_rate" in data:
            return {**DEFAULT_PAY_PARAMS, **data}
    except Exception:
        pass
    return dict(DEFAULT_PAY_PARAMS)

class TeacherAccountPayload(BaseModel):
    full_name: str
    username: str
    email: Optional[str] = None
    phone: Optional[str] = None
    password: str
    specialties: Optional[str] = None
    pay_mode: str = "percentage"
    pay_rate: float = 50.0
    pay_params: Optional[dict] = None
    contract_notes: Optional[str] = None
    branch_id: int = 2

class PasswordResetPayload(BaseModel):
    new_password: str

class TeacherAccountUpdatePayload(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    specialties: Optional[str] = None
    pay_mode: Optional[str] = None
    pay_rate: Optional[float] = None
    pay_params: Optional[dict] = None
    branch_id: Optional[int] = None
    is_active: Optional[bool] = None

@router.get("/accounts/all")
def get_all_teacher_accounts(
    branch_id: Optional[int] = None,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("teachers", Action.VIEW)),
    db: Session = Depends(get_db),
):
    query = db.query(Teacher).filter(Teacher.is_archived.is_(False))
    query = scope.apply_query_filter(query, Teacher)
    if branch_id:
        scope.ensure_access(branch_id)
        query = query.filter(Teacher.branch_id == branch_id)
    teachers = query.all()
    results = []
    for t in teachers:
        results.append({
            "id": t.id,
            "user_id": t.user_id,
            "branch_id": t.branch_id,
            "full_name": t.user.full_name if t.user else "أستاذ معتمد",
            "username": t.user.email.split("@")[0] if t.user and t.user.email else "",
            "email": t.user.email if t.user else "",
            "phone": t.phone or (t.user.phone if t.user else ""),
            "specialties": t.specialties,
            "pay_mode": t.pay_mode,
            "pay_rate": float(t.pay_rate) if t.pay_rate is not None else 50.0,
            "pay_params": _parse_pay_params(t.contract_notes),
            "is_active": t.user.is_active if t.user else True,
            "last_login_at": t.user.last_login_at.isoformat() if t.user and t.user.last_login_at else None,
            "created_at": t.created_at.isoformat() if t.created_at else None,
        })
    return results

@router.post("/accounts/create")
def create_teacher_account(
    payload: TeacherAccountPayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("teachers", Action.CREATE)),
    db: Session = Depends(get_db),
):
    scope.ensure_access(payload.branch_id)
    email = payload.email.strip().lower() if payload.email else f"{payload.username.strip().lower()}@fasaha.dz"
    user = db.query(User).filter((User.email == email) | (User.email == f"{payload.username.strip().lower()}@fasaha.dz")).first()
    if user:
        if user.role != Role.TEACHER.value:
            raise ConflictError(message_key="conflict_error", details="Email belongs to a non-teacher account.")
        if user.branch_id is not None:
            scope.ensure_access(user.branch_id)
        user.password_hash = hash_password(payload.password)
        user.full_name = payload.full_name
        user.phone = payload.phone
        user.is_active = True
    else:
        user = User(
            email=email,
            phone=payload.phone,
            password_hash=hash_password(payload.password),
            full_name=payload.full_name,
            role="teacher",
            branch_id=payload.branch_id,
            is_active=True,
            preferred_lang="ar",
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    notes_value = payload.contract_notes
    if payload.pay_params is not None:
        notes_value = json.dumps({"pay_params": payload.pay_params}, ensure_ascii=False)

    teacher = db.query(Teacher).filter(Teacher.user_id == user.id).first()
    if not teacher:
        teacher = Teacher(
            user_id=user.id,
            branch_id=payload.branch_id,
            phone=payload.phone,
            specialties=payload.specialties,
            pay_mode=payload.pay_mode,
            pay_rate=payload.pay_rate,
            contract_notes=notes_value,
        )
        db.add(teacher)
    else:
        teacher.phone = payload.phone
        teacher.specialties = payload.specialties
        teacher.pay_mode = payload.pay_mode
        teacher.pay_rate = payload.pay_rate
        teacher.contract_notes = notes_value

    db.commit()
    db.refresh(teacher)
    return {
        "status": "success",
        "message": "تم إنشاء / تحديث حساب الأستاذ بنجاح",
        "teacher_id": teacher.id,
        "username": payload.username,
        "email": user.email,
        "full_name": user.full_name,
    }

class TeacherCredentialsPayload(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None

@router.put("/accounts/{teacher_id}/credentials")
def update_teacher_credentials(
    teacher_id: int,
    payload: TeacherCredentialsPayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("teachers", Action.UPDATE)),
    db: Session = Depends(get_db),
):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher or not teacher.user:
        raise NotFoundError(message_key="resource_not_found")
    scope.ensure_access(teacher.branch_id)
    
    if payload.username and payload.username.strip():
        clean_user = payload.username.strip().lower()
        teacher.user.email = f"{clean_user}@fasaha.dz" if "@" not in clean_user else clean_user
    elif payload.email and payload.email.strip():
        teacher.user.email = payload.email.strip()
        
    if payload.password and payload.password.strip():
        teacher.user.password_hash = hash_password(payload.password.strip())
        
    db.commit()
    db.refresh(teacher.user)
    return {
        "status": "success",
        "message": f"تم تحديث بيانات الدخول للأستاذ {teacher.user.full_name} بنجاح",
        "username": teacher.user.email.split("@")[0],
        "email": teacher.user.email
    }

@router.put("/accounts/{teacher_id}/password")
def reset_teacher_password(
    teacher_id: int,
    payload: PasswordResetPayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("teachers", Action.UPDATE)),
    db: Session = Depends(get_db),
):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher or not teacher.user:
        raise NotFoundError(message_key="resource_not_found")
    scope.ensure_access(teacher.branch_id)
    teacher.user.password_hash = hash_password(payload.new_password)
    db.commit()
    return {
        "status": "success",
        "message": f"تم تعيين كلمة المرور الجديدة للأستاذ {teacher.user.full_name} بنجاح",
    }

@router.put("/accounts/{teacher_id}/toggle-active")
def toggle_teacher_active(
    teacher_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("teachers", Action.UPDATE)),
    db: Session = Depends(get_db),
):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher or not teacher.user:
        raise NotFoundError(message_key="resource_not_found")
    scope.ensure_access(teacher.branch_id)
    teacher.user.is_active = not teacher.user.is_active
    db.commit()
    return {
        "status": "success",
        "is_active": teacher.user.is_active
    }

@router.put("/accounts/{teacher_id}/update")
def update_teacher_account(
    teacher_id: int,
    payload: TeacherAccountUpdatePayload,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("teachers", Action.UPDATE)),
    db: Session = Depends(get_db),
):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher:
        raise NotFoundError(message_key="resource_not_found")
    scope.ensure_access(teacher.branch_id)
    if payload.branch_id is not None:
        scope.ensure_access(payload.branch_id)
    if teacher.user:
        if payload.full_name is not None:
            teacher.user.full_name = payload.full_name
        if payload.phone is not None:
            teacher.user.phone = payload.phone
        if payload.is_active is not None:
            teacher.user.is_active = payload.is_active
    if payload.phone is not None:
        teacher.phone = payload.phone
    if payload.specialties is not None:
        teacher.specialties = payload.specialties
    if payload.pay_mode is not None:
        teacher.pay_mode = payload.pay_mode
    if payload.pay_rate is not None:
        teacher.pay_rate = payload.pay_rate
    if payload.pay_params is not None:
        teacher.contract_notes = json.dumps({"pay_params": payload.pay_params}, ensure_ascii=False)
    if payload.branch_id is not None:
        teacher.branch_id = payload.branch_id
    db.commit()
    db.refresh(teacher)
    return {"status": "success", "message": "تم تحديث بيانات الأستاذ بنجاح"}

@router.delete("/accounts/{teacher_id}")
def delete_teacher_account(
    teacher_id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("teachers", Action.DELETE_ARCHIVE)),
    db: Session = Depends(get_db),
):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher:
        raise NotFoundError(message_key="resource_not_found")
    scope.ensure_access(teacher.branch_id)
    user = teacher.user
    db.delete(teacher)
    if user:
        db.delete(user)
    db.commit()
    return {"status": "success", "message": "تم حذف حساب الأستاذ بنجاح"}


@router.get("/{id}", response_model=TeacherResponse)
def get_teacher(
    id: int,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("teachers", Action.VIEW)),
    db: Session = Depends(get_db),
):
    t = db.query(Teacher).filter(Teacher.id == id, Teacher.is_archived.is_(False)).first()
    if not t:
        raise NotFoundError(message_key="resource_not_found")
    scope.ensure_access(t.branch_id)
    return TeacherResponse(
        id=t.id,
        user_id=t.user_id,
        branch_id=t.branch_id,
        phone=t.phone,
        specialties=t.specialties,
        pay_mode=t.pay_mode,
        pay_rate=t.pay_rate,
        contract_notes=t.contract_notes,
        user_full_name=t.user.full_name if t.user else None,
        user_email=t.user.email if t.user else None,
        created_at=t.created_at,
    )


@router.put("/{id}", response_model=TeacherResponse)
def update_teacher(
    id: int,
    data: TeacherUpdate,
    scope: BranchScope = Depends(get_branch_scope),
    current_user: dict = Depends(require_permission("teachers", Action.UPDATE)),
    db: Session = Depends(get_db),
):
    t = db.query(Teacher).filter(Teacher.id == id, Teacher.is_archived.is_(False)).first()
    if not t:
        raise NotFoundError(message_key="resource_not_found")
    scope.ensure_access(t.branch_id)

    for field, val in data.model_dump(exclude_unset=True).items():
        setattr(t, field, val)

    db.commit()
    db.refresh(t)
    return TeacherResponse(
        id=t.id,
        user_id=t.user_id,
        branch_id=t.branch_id,
        phone=t.phone,
        specialties=t.specialties,
        pay_mode=t.pay_mode,
        pay_rate=t.pay_rate,
        contract_notes=t.contract_notes,
        user_full_name=t.user.full_name if t.user else None,
        user_email=t.user.email if t.user else None,
        created_at=t.created_at,
    )



