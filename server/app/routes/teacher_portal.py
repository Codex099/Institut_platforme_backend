from datetime import date, datetime, timezone
from typing import Any, Dict, List, Optional
import json
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.db.session import get_db
from app.core.branch_scope import BranchScope, get_branch_scope
from app.core.exceptions import PermissionDeniedError
from app.core.security import get_current_user_payload
from app.models.user import User
from app.models.teacher import Teacher
from app.models.branch import Branch
from app.routes.branch_portal import ensure_branch_group_capacity, init_branch_portal_schema


def require_teacher_portal_access(current_user: dict = Depends(get_current_user_payload)) -> dict:
    """Require authenticated teacher or authorized staff role."""
    if current_user.get("role") not in ("teacher", "super_admin", "branch_director", "director", "agent"):
        raise PermissionDeniedError(message_key="permission_denied")
    return current_user


def _resolve_teacher_for_actor(
    current_user: dict,
    requested_teacher_id: Optional[int],
    db: Session,
) -> Teacher:
    """Ensure a teacher can only access/modify their own record; staff must have branch access."""
    role = current_user.get("role")
    uid = int(current_user["sub"])
    if role == "teacher":
        own_teacher = db.query(Teacher).filter(Teacher.user_id == uid, Teacher.is_archived.is_(False)).first()
        if not own_teacher:
            raise PermissionDeniedError(message_key="teacher_forbidden_resource")
        if requested_teacher_id is not None and requested_teacher_id != own_teacher.id:
            raise PermissionDeniedError(message_key="permission_denied")
        return own_teacher

    if requested_teacher_id is not None:
        teacher = db.query(Teacher).filter(Teacher.id == requested_teacher_id, Teacher.is_archived.is_(False)).first()
        if not teacher:
            raise HTTPException(status_code=404, detail="Teacher not found")
        if role != "super_admin":
            allowed = []
            if current_user.get("branch_id") is not None:
                allowed.append(current_user["branch_id"])
            allowed.extend(current_user.get("granted_branches") or [])
            if teacher.branch_id not in allowed:
                raise PermissionDeniedError(message_key="branch_access_denied")
        return teacher

    raise PermissionDeniedError(message_key="permission_denied")


def _ensure_branch_for_teacher_actor(current_user: dict, branch_id: int, db: Session) -> None:
    role = current_user.get("role")
    if role == "super_admin":
        return
    if role == "teacher":
        own_teacher = db.query(Teacher).filter(Teacher.user_id == int(current_user["sub"]), Teacher.is_archived.is_(False)).first()
        if not own_teacher or own_teacher.branch_id != branch_id:
            raise PermissionDeniedError(message_key="branch_access_denied")
        return
    allowed = []
    if current_user.get("branch_id") is not None:
        allowed.append(current_user["branch_id"])
    allowed.extend(current_user.get("granted_branches") or [])
    if branch_id not in allowed:
        raise PermissionDeniedError(message_key="branch_access_denied")


router = APIRouter(
    prefix="/teacher-portal",
    tags=["Teacher Portal Operations"],
    dependencies=[Depends(require_teacher_portal_access)],
)


# ==========================================
# Pydantic Schemas
# ==========================================
class AttendanceItem(BaseModel):
    enrollment_id: Optional[int] = None
    student_name: str
    student_matricule: Optional[str] = ""
    status: str = "present"  # present, late, absent, excused
    remarks: Optional[str] = ""


class TeacherAttendanceSavePayload(BaseModel):
    branch_id: int
    group_code: str
    session_date: str
    session_number: int = 1
    theme_notes: Optional[str] = ""
    records: List[AttendanceItem]


class QuickStudentCreatePayload(BaseModel):
    branch_id: int
    group_code: str
    group_name: Optional[str] = None
    teacher_name: Optional[str] = None
    full_name: str
    student_phone: Optional[str] = ""
    note: Optional[str] = ""


class QuickStudentUpdatePayload(BaseModel):
    full_name: str
    student_phone: Optional[str] = ""
    note: Optional[str] = ""


class QuickSlotCreatePayload(BaseModel):
    branch_id: int
    day: str
    group_code: str
    subject_name: Optional[str] = "لغة حية وتواصل"
    room_name: Optional[str] = "القاعة 01"
    start_time: str
    end_time: str
    teacher_name: str
    teacher_id: Optional[int] = None
    notes: Optional[str] = ""


class QuickGroupCreatePayload(BaseModel):
    branch_id: int
    group_code: str
    group_name: str
    subject_name: Optional[str] = "لغة وتواصل"
    schedule: Optional[str] = "الأحد والثلاثاء"
    teacher_name: str
    teacher_id: Optional[int] = None
    room_name: Optional[str] = "القاعة 01"
    start_time: Optional[str] = "10:00"
    end_time: Optional[str] = "12:00"


class CertificationItem(BaseModel):
    id: Optional[str] = None
    title: str
    issuer: str
    year: str
    regNumber: Optional[str] = ""
    color: Optional[str] = "bg-purple-50 text-purple-800 border-purple-200"


class CertificationsListPayload(BaseModel):
    teacher_id: Optional[int] = None
    teacher_email: Optional[str] = None
    certifications: List[CertificationItem]


class TeacherProfileUpdatePayload(BaseModel):
    teacher_id: Optional[int] = None
    teacher_email: Optional[str] = None
    arabic_name: Optional[str] = None
    latin_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    job_title: Optional[str] = None
    bio: Optional[str] = None
    specialties: Optional[str] = None
    ccp_account: Optional[str] = None
    rip_number: Optional[str] = None


# ==========================================
# 1. Main Dashboard Context Endpoint (Real-Time SQLite)
# ==========================================
@router.get("/dashboard")
def get_teacher_dashboard(
    teacher_email: Optional[str] = None,
    teacher_id: Optional[int] = None,
    branch_id: Optional[int] = None,
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    today_str = date.today().isoformat()

    if current_user.get("role") == "teacher":
        own_teacher = _resolve_teacher_for_actor(current_user, teacher_id, db)
        teacher_id = own_teacher.id
        teacher_email = None
        if branch_id is not None and branch_id != own_teacher.branch_id:
            raise PermissionDeniedError(message_key="branch_access_denied")
        branch_id = own_teacher.branch_id
    elif branch_id is not None:
        _ensure_branch_for_teacher_actor(current_user, branch_id, db)

    # 1. Find Teacher User
    teacher_user = None
    teacher_record = None

    if teacher_email and teacher_email.strip():
        teacher_user = db.query(User).filter(User.email == teacher_email.strip()).first()
    elif teacher_id:
        teacher_record = db.query(Teacher).filter(Teacher.id == teacher_id).first()
        if teacher_record:
            teacher_user = db.query(User).filter(User.id == teacher_record.user_id).first()

    if not teacher_user:
        # Default to first teacher in DB
        teacher_user = db.query(User).filter(User.role == "teacher").first()

    if not teacher_user:
        # Fallback to any user
        teacher_user = db.query(User).first()

    if teacher_user:
        teacher_record = db.query(Teacher).filter(Teacher.user_id == teacher_user.id).first()

    bid = branch_id or (teacher_user.branch_id if teacher_user and teacher_user.branch_id else 1)
    branch_obj = db.query(Branch).filter(Branch.id == bid).first()

    t_name = teacher_user.full_name if teacher_user else "د. هانز كريستيان شنايدر"
    t_email = teacher_user.email if teacher_user else "h.schneider@fasaha.dz"
    t_phone = (teacher_record.phone if teacher_record and teacher_record.phone else (teacher_user.phone if teacher_user else "")) or "0550112233"
    t_specs = (teacher_record.specialties if teacher_record and teacher_record.specialties else "مشرف مسار اللغة الألمانية والترجمة الدبلوماسية المعتمدة")
    b_name = branch_obj.name if branch_obj else "المركز الرئيسي"
    b_city = branch_obj.city if branch_obj else "الجزائر العاصمة"

    # 2. Get Weekly Timetable Slots for this teacher
    slots_rows = db.execute(
        text("""
            SELECT id, branch_id, day, weekday, group_code, subject_name, subject_category,
                   teacher_name, teacher_id, room_name, room_id, start_time, end_time,
                   time_range, enrolled_students, max_capacity, level_badge, duration_hours, is_active
            FROM branch_timetable_slots
            WHERE branch_id = :bid
              AND (
                teacher_id = :tid 
                OR teacher_name LIKE :tname_pattern
                OR :tname_exact LIKE '%' || teacher_name || '%'
              )
              AND is_active = 1
            ORDER BY weekday ASC, start_time ASC
        """),
        {
            "bid": bid,
            "tid": teacher_record.id if teacher_record else 0,
            "tname_pattern": f"%{t_name.split()[0]}%",
            "tname_exact": t_name,
        },
    ).mappings().all()

    # If no slots for this teacher specifically, also check all active slots in the branch
    if not slots_rows:
        slots_rows = db.execute(
            text("""
                SELECT id, branch_id, day, weekday, group_code, subject_name, subject_category,
                       teacher_name, teacher_id, room_name, room_id, start_time, end_time,
                       time_range, enrolled_students, max_capacity, level_badge, duration_hours, is_active
                FROM branch_timetable_slots
                WHERE branch_id = :bid AND is_active = 1
                ORDER BY weekday ASC, start_time ASC
            """),
            {"bid": bid},
        ).mappings().all()

    weekly_slots = []
    for s in slots_rows:
        weekly_slots.append({
            "id": f"slot-{s['id']}",
            "slot_db_id": s["id"],
            "day": s["day"],
            "timeRange": s["time_range"] or f"{s['start_time']} - {s['end_time']}",
            "startTime": s["start_time"],
            "endTime": s["end_time"],
            "groupName": f"{s['subject_name']} ({s['group_code']})",
            "groupCode": s["group_code"],
            "subjectName": s["subject_name"],
            "room": s["room_name"],
            "notes": f"المستوى: {s['level_badge']} • {s['teacher_name']}",
            "enrolledCount": s["enrolled_students"],
            "maxCapacity": s["max_capacity"],
        })

    # 3. Derive Assigned Groups & Count live students in each from branch_enrollments
    distinct_group_codes = list({s["group_code"] for s in slots_rows if s["group_code"]})

    # Also check if there are groups with enrolled students assigned to this teacher in branch_enrollments
    extra_group_codes = db.execute(
        text("""
            SELECT DISTINCT group_code FROM branch_enrollments
            WHERE branch_id = :bid AND (teacher_name LIKE :tname OR :tname LIKE '%' || teacher_name || '%')
        """),
        {"bid": bid, "tname": f"%{t_name.split()[0]}%"},
    ).scalars().all()

    all_group_codes = list(set(distinct_group_codes + [g for g in extra_group_codes if g]))

    assigned_groups = []
    for gcode in all_group_codes:
        # Find matching slot for info
        matching_slot = next((s for s in slots_rows if s["group_code"] == gcode), None)

        # Count real enrolled students from branch_enrollments
        std_count = db.execute(
            text("""
                SELECT COUNT(*) FROM branch_enrollments
                WHERE branch_id = :bid AND group_code = :gcode AND status = 'active'
            """),
            {"bid": bid, "gcode": gcode},
        ).scalar() or 0

        grp_name = matching_slot["subject_name"] if matching_slot else f"فوج {gcode}"
        grp_schedule = (
            f"{matching_slot['day']} ({matching_slot['time_range'] or matching_slot['start_time']})"
            if matching_slot
            else "حصة أسبوعية منتظمة"
        )
        grp_room = matching_slot["room_name"] if matching_slot else "القاعة 01"

        assigned_groups.append({
            "id": f"grp-{gcode}",
            "code": gcode,
            "name": f"{grp_name} ({gcode})",
            "subject": grp_name,
            "room": grp_room,
            "studentsCount": std_count,
            "schedule": grp_schedule,
            "color": "bg-purple-700",
        })

    # 4. Real-time KPIs from branch_attendance_records & branch_enrollments
    total_students_enrolled = sum(g["studentsCount"] for g in assigned_groups)

    # Attendance stats for today
    today_present = db.execute(
        text("""
            SELECT COUNT(*) FROM branch_attendance_records
            WHERE branch_id = :bid AND session_date = :today AND status = 'present'
        """),
        {"bid": bid, "today": today_str},
    ).scalar() or 0

    today_late = db.execute(
        text("""
            SELECT COUNT(*) FROM branch_attendance_records
            WHERE branch_id = :bid AND session_date = :today AND status = 'late'
        """),
        {"bid": bid, "today": today_str},
    ).scalar() or 0

    today_absent = db.execute(
        text("""
            SELECT COUNT(*) FROM branch_attendance_records
            WHERE branch_id = :bid AND session_date = :today AND status IN ('absent', 'excused')
        """),
        {"bid": bid, "today": today_str},
    ).scalar() or 0

    total_today_roll = today_present + today_late + today_absent
    attendance_rate = (
        round((today_present / total_today_roll) * 100)
        if total_today_roll > 0
        else (100 if total_students_enrolled > 0 else 0)
    )

    # 5. List all registered teachers for easy profile switching
    teachers_list = []
    all_t = db.query(Teacher).filter(Teacher.is_archived.is_(False)).all()
    for t in all_t:
        u = t.user
        if u:
            teachers_list.append({
                "id": t.id,
                "user_id": u.id,
                "full_name": u.full_name,
                "email": u.email,
                "specialties": t.specialties or "أستاذ معتمد",
                "branch_id": t.branch_id or u.branch_id or 1,
            })

    parsed_params = {"percentage": 50.0, "hourly_rate": 1200.0, "session_rate": 2000.0, "fixed_salary": 40000.0, "per_student_rate": 1000.0}
    if teacher_record and teacher_record.contract_notes:
        try:
            import json as _json
            _d = _json.loads(teacher_record.contract_notes)
            if isinstance(_d, dict) and "pay_params" in _d:
                parsed_params.update(_d["pay_params"])
        except Exception:
            pass

    return {
        "teacher": {
            "id": teacher_record.id if teacher_record else (teacher_user.id if teacher_user else 1),
            "user_id": teacher_user.id if teacher_user else 1,
            "full_name": t_name,
            "email": t_email,
            "phone": t_phone,
            "specialties": t_specs,
            "pay_mode": teacher_record.pay_mode if teacher_record and teacher_record.pay_mode else "hourly",
            "pay_rate": float(teacher_record.pay_rate) if teacher_record and teacher_record.pay_rate is not None else 2500.0,
            "pay_params": parsed_params,
            "branch_id": bid,
            "branch_name": b_name,
            "branch_city": b_city,
        },
        "stats": {
            "assigned_groups_count": len(assigned_groups),
            "total_students_count": total_students_enrolled,
            "attendance_rate": attendance_rate,
            "today_lates_count": today_late,
            "today_absents_count": today_absent,
            "today_present_count": today_present,
        },
        "groups": assigned_groups,
        "weekly_slots": weekly_slots,
        "all_teachers": teachers_list,
        "today_date": today_str,
    }


# ==========================================
# 2. Get Live Students for Selected Group & Roll Call
# ==========================================
@router.get("/group-students")
def get_group_students_for_teacher(
    branch_id: int = Query(...),
    group_code: str = Query(...),
    session_date: Optional[str] = None,
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    _ensure_branch_for_teacher_actor(current_user, branch_id, db)
    init_branch_portal_schema(db)
    target_date = session_date.strip() if session_date else date.today().isoformat()
    clean_gcode = group_code.strip()

    # 1. Check if attendance already recorded today for this group
    existing_records = db.execute(
        text("""
            SELECT id, enrollment_id, student_name, student_matricule, status, remarks, session_number, theme_notes
            FROM branch_attendance_records
            WHERE branch_id = :bid AND group_code = :gcode AND session_date = :sdate
            ORDER BY id ASC
        """),
        {"bid": branch_id, "gcode": clean_gcode, "sdate": target_date},
    ).mappings().all()

    # 2. Fetch all active enrolled students for this group
    enrolled_students = db.execute(
        text("""
            SELECT id, matricule, first_name, last_name, full_name, student_phone, track_name, attendance_rate, payment_status
            FROM branch_enrollments
            WHERE branch_id = :bid AND group_code = :gcode AND status = 'active'
            ORDER BY id ASC
        """),
        {"bid": branch_id, "gcode": clean_gcode},
    ).mappings().all()

    # Build response: merge enrolled list with existing attendance status
    results = []
    is_locked = len(existing_records) > 0
    theme_notes = existing_records[0]["theme_notes"] if existing_records else ""
    session_number = existing_records[0]["session_number"] if existing_records else 1

    existing_by_matricule = {r["student_matricule"]: r for r in existing_records if r["student_matricule"]}
    existing_by_name = {r["student_name"].strip(): r for r in existing_records}

    for std in enrolled_students:
        s_mat = std["matricule"]
        s_name = std["full_name"]

        rec = existing_by_matricule.get(s_mat) or existing_by_name.get(s_name.strip())

        status = rec["status"] if rec else "present"
        note = rec["remarks"] if rec else ""

        results.append({
            "id": f"std-{std['id']}",
            "enrollment_id": std["id"],
            "name": s_name,
            "studentNumber": s_mat,
            "avatarLetter": s_name.strip()[0] if s_name.strip() else "ط",
            "phone": std["student_phone"] or "غير مسجل",
            "status": status,
            "note": note,
            "attendanceRate": std["attendance_rate"] if std["attendance_rate"] is not None else 100,
            "paymentStatus": std["payment_status"],
            "trackName": std["track_name"],
        })

    # If there are attendance records for students not currently in enrolled_students list, include them as well
    enrolled_names = {s["name"].strip() for s in results}
    for r in existing_records:
        if r["student_name"].strip() not in enrolled_names:
            results.append({
                "id": f"att-{r['id']}",
                "enrollment_id": r["enrollment_id"],
                "name": r["student_name"],
                "studentNumber": r["student_matricule"] or f"FAS-{r['id']}",
                "avatarLetter": r["student_name"].strip()[0] if r["student_name"].strip() else "ط",
                "phone": "مسجل بالكشف",
                "status": r["status"],
                "note": r["remarks"] or "",
                "attendanceRate": 100,
                "paymentStatus": "paid",
                "trackName": clean_gcode,
            })

    return {
        "group_code": clean_gcode,
        "session_date": target_date,
        "is_locked": is_locked,
        "theme_notes": theme_notes,
        "session_number": session_number,
        "students": results,
    }


# ==========================================
# 3. Save Attendance / Live Roll Call to Database
# ==========================================
@router.post("/attendance/save")
def save_teacher_attendance(
    payload: TeacherAttendanceSavePayload,
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    _ensure_branch_for_teacher_actor(current_user, payload.branch_id, db)
    init_branch_portal_schema(db)
    ensure_branch_group_capacity(db, payload.branch_id, payload.group_code)
    now_str = datetime.now(timezone.utc).isoformat()
    target_date = payload.session_date.strip()
    clean_gcode = payload.group_code.strip()

    # Clear prior records for this group & date
    db.execute(
        text("""
            DELETE FROM branch_attendance_records
            WHERE branch_id = :bid AND group_code = :gcode AND session_date = :sdate
        """),
        {"bid": payload.branch_id, "gcode": clean_gcode, "sdate": target_date},
    )

    # Insert new records
    for rec in payload.records:
        db.execute(
            text("""
                INSERT INTO branch_attendance_records (
                    branch_id, group_code, session_date, session_number, theme_notes,
                    enrollment_id, student_name, student_matricule, status, remarks,
                    created_at, updated_at
                ) VALUES (
                    :bid, :gcode, :sdate, :snum, :theme,
                    :eid, :sname, :smat, :status, :remarks,
                    :now_str, :now_str
                )
            """),
            {
                "bid": payload.branch_id,
                "gcode": clean_gcode,
                "sdate": target_date,
                "snum": payload.session_number,
                "theme": payload.theme_notes or "",
                "eid": rec.enrollment_id,
                "sname": rec.student_name.strip(),
                "smat": (rec.student_matricule or "").strip(),
                "status": rec.status,
                "remarks": rec.remarks or "",
                "now_str": now_str,
            },
        )

        # Update enrollment attendance rate if enrollment_id is present
        if rec.enrollment_id:
            total_sessions = db.execute(
                text("""
                    SELECT COUNT(*) FROM branch_attendance_records
                    WHERE enrollment_id = :eid
                """),
                {"eid": rec.enrollment_id},
            ).scalar() or 0

            present_sessions = db.execute(
                text("""
                    SELECT COUNT(*) FROM branch_attendance_records
                    WHERE enrollment_id = :eid AND status = 'present'
                """),
                {"eid": rec.enrollment_id},
            ).scalar() or 0

            new_rate = round((present_sessions / total_sessions) * 100) if total_sessions > 0 else 100
            db.execute(
                text("""
                    UPDATE branch_enrollments
                    SET attendance_rate = :rate, updated_at = :now_str
                    WHERE id = :eid
                """),
                {"rate": new_rate, "now_str": now_str, "eid": rec.enrollment_id},
            )

    db.commit()
    return {
        "status": "success",
        "message": f"تم حفظ واعتماد كشف حضور الفوج {clean_gcode} لـ {len(payload.records)} طالباً وتحديث الإدارة بنجاح!",
        "count": len(payload.records),
        "is_locked": True,
    }


# ==========================================
# 4. Quick Add Student to Group
# ==========================================
@router.post("/students/quick-add")
def quick_add_student(
    payload: QuickStudentCreatePayload,
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    _ensure_branch_for_teacher_actor(current_user, payload.branch_id, db)
    init_branch_portal_schema(db)
    ensure_branch_group_capacity(db, payload.branch_id, payload.group_code)
    now_str = datetime.now(timezone.utc).isoformat()
    parts = payload.full_name.strip().split(maxsplit=1)
    fname = parts[0]
    lname = parts[1] if len(parts) > 1 else "-"
    matricule = f"FAS-2025-{db.execute(text('SELECT COUNT(*) FROM branch_enrollments')).scalar() + 101}"

    db.execute(
        text("""
            INSERT INTO branch_enrollments (
                branch_id, matricule, first_name, last_name, full_name,
                gender, school_level, student_phone, parent_name, parent_phone,
                address, track_name, group_code, group_name, teacher_name,
                fee_amount, paid_amount, payment_status, payment_method, status,
                attendance_rate, created_at, updated_at
            ) VALUES (
                :bid, :mat, :fname, :lname, :fullname,
                'ذكر', 'مستوى عام', :phone, 'الولي', :phone,
                'العنوان', :track, :gcode, :gname, :tname,
                3500.0, 3500.0, 'paid', 'cash', 'active',
                100, :now_str, :now_str
            )
        """),
        {
            "bid": payload.branch_id,
            "mat": matricule,
            "fname": fname,
            "lname": lname,
            "fullname": payload.full_name.strip(),
            "phone": payload.student_phone.strip() if payload.student_phone else "",
            "track": payload.group_code.strip(),
            "gcode": payload.group_code.strip(),
            "gname": payload.group_name or f"فوج {payload.group_code.strip()}",
            "tname": payload.teacher_name or "الأستاذ المشرف",
            "now_str": now_str,
        },
    )
    db.commit()

    new_id = db.execute(text("SELECT last_insert_rowid()")).scalar()
    return {
        "status": "success",
        "message": f"تمت إضافة الطالب {payload.full_name} إلى الفوج بنجاح",
        "student": {
            "id": f"std-{new_id}",
            "enrollment_id": new_id,
            "name": payload.full_name.strip(),
            "studentNumber": matricule,
            "avatarLetter": payload.full_name.strip()[0],
            "phone": payload.student_phone.strip() or "غير مسجل",
            "status": "present",
            "note": payload.note or "",
            "attendanceRate": 100,
            "paymentStatus": "paid",
            "trackName": payload.group_code.strip(),
        },
    }


# ==========================================
# 5. Quick Update Student Info
# ==========================================
@router.put("/students/{enrollment_id}")
def quick_update_student(
    enrollment_id: int,
    payload: QuickStudentUpdatePayload,
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    enr_branch = db.execute(text("SELECT branch_id FROM branch_enrollments WHERE id = :eid"), {"eid": enrollment_id}).scalar()
    if enr_branch is not None:
        _ensure_branch_for_teacher_actor(current_user, int(enr_branch), db)
    now_str = datetime.now(timezone.utc).isoformat()
    parts = payload.full_name.strip().split(maxsplit=1)
    fname = parts[0]
    lname = parts[1] if len(parts) > 1 else "-"

    db.execute(
        text("""
            UPDATE branch_enrollments
            SET full_name = :fullname, first_name = :fname, last_name = :lname,
                student_phone = :phone, updated_at = :now_str
            WHERE id = :eid
        """),
        {
            "fullname": payload.full_name.strip(),
            "fname": fname,
            "lname": lname,
            "phone": payload.student_phone.strip() if payload.student_phone else "",
            "now_str": now_str,
            "eid": enrollment_id,
        },
    )
    db.commit()
    return {"status": "success", "message": "تم تحديث بيانات الطالب بنجاح"}


# ==========================================
# 6. Quick Delete Student from Group
# ==========================================
@router.delete("/students/{enrollment_id}")
def quick_delete_student(
    enrollment_id: int,
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    enr_branch = db.execute(text("SELECT branch_id FROM branch_enrollments WHERE id = :eid"), {"eid": enrollment_id}).scalar()
    if enr_branch is not None:
        _ensure_branch_for_teacher_actor(current_user, int(enr_branch), db)
    db.execute(
        text("DELETE FROM branch_enrollments WHERE id = :eid"),
        {"eid": enrollment_id},
    )
    db.execute(
        text("DELETE FROM branch_attendance_records WHERE enrollment_id = :eid"),
        {"eid": enrollment_id},
    )
    db.commit()
    return {"status": "success", "message": "تم حذف الطالب وسجلاته من الفوج بنجاح"}


# ==========================================
# 7. Timetable Slots Management (Add / Delete)
# ==========================================
@router.post("/timetable-slots")
def create_teacher_slot(
    payload: QuickSlotCreatePayload,
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    _ensure_branch_for_teacher_actor(current_user, payload.branch_id, db)
    init_branch_portal_schema(db)
    ensure_branch_group_capacity(db, payload.branch_id, payload.group_code)
    now_str = datetime.now(timezone.utc).isoformat()

    day_map = {"الأحد": 0, "الاثنين": 1, "الثلاثاء": 2, "الأربعاء": 3, "الخميس": 4, "الجمعة": 5, "السبت": 6}
    weekday = day_map.get(payload.day, 0)

    time_range = f"{payload.start_time} - {payload.end_time}"

    db.execute(
        text("""
            INSERT INTO branch_timetable_slots (
                branch_id, day, weekday, group_code, subject_name, subject_category,
                teacher_name, teacher_id, room_name, room_id, start_time, end_time,
                time_range, enrolled_students, max_capacity, level_badge, duration_hours,
                is_active, created_at, updated_at
            ) VALUES (
                :bid, :day, :wday, :gcode, :sname, 'لغات',
                :tname, :tid, :rname, 1, :stime, :etime,
                :trange, 0, 16, 'B1', 2.0,
                1, :now_str, :now_str
            )
        """),
        {
            "bid": payload.branch_id,
            "day": payload.day,
            "wday": weekday,
            "gcode": payload.group_code.strip(),
            "sname": payload.subject_name or f"مقرر {payload.group_code.strip()}",
            "tname": payload.teacher_name,
            "tid": payload.teacher_id,
            "rname": payload.room_name or "القاعة 01",
            "stime": payload.start_time,
            "etime": payload.end_time,
            "trange": time_range,
            "now_str": now_str,
        },
    )
    db.commit()
    new_id = db.execute(text("SELECT last_insert_rowid()")).scalar()
    return {
        "status": "success",
        "message": "تمت إضافة الحصة إلى الجدول الأسبوعي بنجاح",
        "slot_id": new_id,
    }


@router.delete("/timetable-slots/{slot_id}")
def delete_teacher_slot(
    slot_id: int,
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    init_branch_portal_schema(db)
    slot_branch = db.execute(text("SELECT branch_id FROM branch_timetable_slots WHERE id = :sid"), {"sid": slot_id}).scalar()
    if slot_branch is not None:
        _ensure_branch_for_teacher_actor(current_user, int(slot_branch), db)
    db.execute(text("DELETE FROM branch_timetable_slots WHERE id = :sid"), {"sid": slot_id})
    db.commit()
    return {"status": "success", "message": "تم حذف الحصة من الجدول الأسبوعي بنجاح"}


# ==========================================
# 8. Teacher Profile & Customizable Certifications (SQLite)
# ==========================================
@router.get("/profile")
def get_teacher_profile(
    teacher_email: Optional[str] = None,
    teacher_id: Optional[int] = None,
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    if current_user.get("role") == "teacher":
        own_teacher = _resolve_teacher_for_actor(current_user, teacher_id, db)
        teacher_id = own_teacher.id
        teacher_email = None
    teacher_record = None
    teacher_user = None

    if teacher_id:
        teacher_record = db.query(Teacher).filter(Teacher.id == teacher_id).first()
        if teacher_record:
            teacher_user = db.query(User).filter(User.id == teacher_record.user_id).first()
    elif teacher_email:
        teacher_user = db.query(User).filter(User.email == teacher_email.strip()).first()
        if teacher_user:
            teacher_record = db.query(Teacher).filter(Teacher.user_id == teacher_user.id).first()

    if not teacher_user:
        teacher_user = db.query(User).filter(User.role == "teacher").first()
        if teacher_user:
            teacher_record = db.query(Teacher).filter(Teacher.user_id == teacher_user.id).first()

    tid = teacher_record.id if teacher_record else 1
    row = db.execute(text("""
        SELECT t.id, t.user_id, t.branch_id, t.phone, t.specialties, t.certifications,
               t.bio, t.latin_name, t.job_title, t.ccp_account, t.rip_number,
               u.full_name, u.email, b.name as branch_name, b.city as branch_city
        FROM teachers t
        LEFT JOIN users u ON u.id = t.user_id
        LEFT JOIN branches b ON b.id = t.branch_id
        WHERE t.id = :tid
    """), {"tid": tid}).mappings().first()

    certs = []
    if row and row["certifications"]:
        try:
            certs = json.loads(row["certifications"])
        except Exception:
            certs = []

    return {
        "id": tid,
        "user_id": row["user_id"] if row else 1,
        "branch_id": row["branch_id"] if row else 1,
        "branch_name": row["branch_name"] if row and row["branch_name"] else "الشلف- فرع الشطية",
        "arabic_name": row["full_name"] if row and row["full_name"] else "د. هانز كريستيان شنايدر",
        "latin_name": row["latin_name"] if row and row["latin_name"] else "Dr. Hans Christian Schneider",
        "email": row["email"] if row and row["email"] else "h.schneider@fasaha.dz",
        "phone": (row["phone"] if row and row["phone"] else "") or "0550112233",
        "job_title": row["job_title"] if row and row["job_title"] else "مشرف مسار اللغة الألمانية والترجمة الدبلوماسية المعتمدة",
        "bio": row["bio"] if row and row["bio"] else "دكتوراه في اللسانيات المقارنة والترجمة الدبلوماسية من جامعة هايدلبرغ (ألمانيا)",
        "specialties": row["specialties"] if row and row["specialties"] else "اللغة الألمانية (B1, B2, C1, TestDaF, Medical German)",
        "ccp_account": row["ccp_account"] if row and row["ccp_account"] else "0012345678",
        "rip_number": row["rip_number"] if row and row["rip_number"] else "007 99999 0012345678 45",
        "certifications": certs,
    }


@router.put("/profile")
def update_teacher_profile(
    payload: TeacherProfileUpdatePayload,
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    teacher = _resolve_teacher_for_actor(current_user, payload.teacher_id, db)
    tid = teacher.id
    db.execute(text("""
        UPDATE teachers
        SET phone = COALESCE(:phone, phone),
            specialties = COALESCE(:specs, specialties),
            latin_name = COALESCE(:latin, latin_name),
            job_title = COALESCE(:job, job_title),
            bio = COALESCE(:bio, bio),
            ccp_account = COALESCE(:ccp, ccp_account),
            rip_number = COALESCE(:rip, rip_number)
        WHERE id = :tid
    """), {
        "tid": tid,
        "phone": payload.phone,
        "specs": payload.specialties,
        "latin": payload.latin_name,
        "job": payload.job_title,
        "bio": payload.bio,
        "ccp": payload.ccp_account,
        "rip": payload.rip_number,
    })

    if payload.arabic_name:
        teacher_rec = db.query(Teacher).filter(Teacher.id == tid).first()
        if teacher_rec and teacher_rec.user_id:
            db.execute(text("""
                UPDATE users SET full_name = :fname WHERE id = :uid
            """), {"fname": payload.arabic_name.strip(), "uid": teacher_rec.user_id})

    db.commit()
    return {"status": "success", "message": "تم تحديث بيانات الملف الشخصي والأكاديمي للأستاذ بنجاح!"}


@router.put("/certifications")
def save_teacher_certifications(
    payload: CertificationsListPayload,
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    teacher = _resolve_teacher_for_actor(current_user, payload.teacher_id, db)
    tid = teacher.id
    certs_data = [c.model_dump() for c in payload.certifications]
    certs_json = json.dumps(certs_data, ensure_ascii=False)

    db.execute(text("""
        UPDATE teachers SET certifications = :certs WHERE id = :tid
    """), {"certs": certs_json, "tid": tid})
    db.commit()

    return {
        "status": "success",
        "message": f"تم حفظ وتحديث {len(payload.certifications)} من الشهادات والاعتمادات الرسمية بنجاح!",
        "count": len(payload.certifications),
    }


@router.post("/certifications")
def add_teacher_certification(
    cert: CertificationItem,
    teacher_id: Optional[int] = Query(None),
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    teacher = _resolve_teacher_for_actor(current_user, teacher_id, db)
    tid = teacher.id
    current = db.execute(text("SELECT certifications FROM teachers WHERE id = :tid"), {"tid": tid}).scalar()
    certs = []
    if current:
        try:
            certs = json.loads(current)
        except Exception:
            certs = []

    new_item = cert.model_dump()
    if not new_item.get("id"):
        new_item["id"] = f"cert-{int(datetime.now().timestamp() * 1000)}"

    certs.append(new_item)
    certs_json = json.dumps(certs, ensure_ascii=False)

    db.execute(text("UPDATE teachers SET certifications = :certs WHERE id = :tid"), {"certs": certs_json, "tid": tid})
    db.commit()

    return {
        "status": "success",
        "message": f"تمت إضافة الشهادة/الاعتماد '{cert.title}' بنجاح في قاعدة البيانات!",
        "certification": new_item,
    }


@router.delete("/certifications/{cert_id}")
def delete_teacher_certification(
    cert_id: str,
    teacher_id: Optional[int] = Query(None),
    current_user: dict = Depends(require_teacher_portal_access),
    db: Session = Depends(get_db),
):
    teacher = _resolve_teacher_for_actor(current_user, teacher_id, db)
    tid = teacher.id
    current = db.execute(text("SELECT certifications FROM teachers WHERE id = :tid"), {"tid": tid}).scalar()
    certs = []
    if current:
        try:
            certs = json.loads(current)
        except Exception:
            certs = []

    filtered = [c for c in certs if str(c.get("id")) != str(cert_id)]
    certs_json = json.dumps(filtered, ensure_ascii=False)

    db.execute(text("UPDATE teachers SET certifications = :certs WHERE id = :tid"), {"certs": certs_json, "tid": tid})
    db.commit()

    return {
        "status": "success",
        "message": "تم حذف الشهادة من السجل الأكاديمي بنجاح",
    }
