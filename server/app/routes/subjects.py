import re
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.core.permissions import Action, require_permission
from app.db.session import get_db

router = APIRouter(prefix="/subjects", tags=["Academic Subjects"])

VALID_CYCLES = ("primary", "middle", "secondary", "common")

INITIAL_PRD_SUBJECTS = [
    # Primary
    ("أنشطة القسم التحضيري", "PREP", "primary", "#16a34a", "sparkles"),
    ("التاريخ والجغرافيا", "HIST_GEO", "primary", "#059669", "globe"),
    ("التربية الإسلامية", "ISLAM", "primary", "#10b981", "book"),
    ("التربية المدنية", "CIVIQ", "primary", "#06b6d4", "award"),
    ("التربية العلمية والتكنولوجية", "SCI_TECH", "primary", "#0284c7", "atom"),
    # Middle
    ("الإعلام الآلي", "INFO", "middle", "#3b82f6", "code"),
    ("التاريخ والجغرافيا", "HIST_GEO", "middle", "#0284c7", "globe"),
    ("التربية الإسلامية", "ISLAM", "middle", "#06b6d4", "book"),
    ("التربية المدنية", "CIVIQ", "middle", "#6366f1", "award"),
    # Secondary
    ("Philosophie", "PHILO", "secondary", "#7c3aed", "brain"),
    ("الاقتصاد والمناجمنت", "ECO", "secondary", "#8b5cf6", "calculator"),
    ("التسيير المحاسبي والمالي", "COMPTA", "secondary", "#6366f1", "calculator"),
    ("التاريخ والجغرافيا", "HIST_GEO", "secondary", "#ec4899", "globe"),
    # Common (Languages, Coding, Support, Mental Math)
    ("Langue Arabe", "AR", "common", "#d97706", "book"),
    ("Langue Française", "FR", "common", "#3b82f6", "globe"),
    ("Langue Anglaise", "EN", "common", "#6366f1", "globe"),
    ("Mathématiques", "MATH", "common", "#7c3aed", "calculator"),
    ("Sciences Physiques", "PHYS", "common", "#0284c7", "atom"),
    ("Sciences Naturelles", "SNV", "common", "#16a34a", "atom"),
    ("الحساب الذهني والسوروبان", "SOROBAN", "common", "#f59e0b", "none"),
    ("الروبوتيك والبرمجة", "ROBOT", "common", "#0d9488", "bot"),
    ("الدعم والمرافقة البيداغوجية", "SOUTIEN", "common", "#e11d48", "book"),
    ("Langue Allemande", "ALL", "common", "#b45309", "globe"),
    ("Langue Espagnole", "ESP", "common", "#ca8a04", "globe"),
    ("تحضير IELTS", "IELTS", "common", "#4a1257", "award"),
    ("تحضير DELF / DALF", "DELF", "common", "#0284c7", "award"),
    ("برمجة Python", "PYTHON", "common", "#059669", "code"),
]


def ensure_subjects_table(db: Session):
    db.execute(text("""
        CREATE TABLE IF NOT EXISTS academic_subjects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            code TEXT NOT NULL,
            cycle TEXT NOT NULL,
            color TEXT DEFAULT '#6366f1',
            icon TEXT DEFAULT 'book',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """))
    db.commit()

    count = db.execute(text("SELECT COUNT(*) FROM academic_subjects")).scalar() or 0
    if count == 0:
        for name, code, cycle, color, icon in INITIAL_PRD_SUBJECTS:
            db.execute(text("""
                INSERT INTO academic_subjects (name, code, cycle, color, icon)
                VALUES (:name, :code, :cycle, :color, :icon)
            """), {"name": name, "code": code, "cycle": cycle, "color": color, "icon": icon})
        db.commit()


class SubjectPayload(BaseModel):
    name: str
    code: str
    cycle: str = "common"
    color: str = "#6366f1"
    icon: Optional[str] = "book"


def _normalize_code(raw: str) -> str:
    cleaned = re.sub(r"[^A-Z0-9_]", "", (raw or "").upper().strip())
    return cleaned


@router.get("")
def list_subjects(
    cycle: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    ensure_subjects_table(db)

    # Compute counts across all cycles from server
    rows_counts = db.execute(
        text("SELECT cycle, COUNT(*) FROM academic_subjects GROUP BY cycle")
    ).fetchall()
    counts = {"all": 0, "primary": 0, "middle": 0, "secondary": 0, "common": 0}
    for cyc, cnt in rows_counts:
        if cyc in counts:
            counts[cyc] = int(cnt)
        counts["all"] += int(cnt)

    sql = "SELECT id, name, code, cycle, color, icon FROM academic_subjects WHERE 1=1"
    params = {}
    if cycle and cycle in VALID_CYCLES:
        sql += " AND cycle = :cycle"
        params["cycle"] = cycle
    if search and search.strip():
        sql += " AND (LOWER(name) LIKE :q OR LOWER(code) LIKE :q)"
        params["q"] = f"%{search.strip().lower()}%"

    sql += """
        ORDER BY
            CASE cycle
                WHEN 'primary' THEN 1
                WHEN 'middle' THEN 2
                WHEN 'secondary' THEN 3
                ELSE 4
            END,
            name ASC
    """

    rows = db.execute(text(sql), params).fetchall()
    items = [
        {
            "id": r[0],
            "name": r[1],
            "code": r[2],
            "cycle": r[3],
            "color": r[4] or "#6366f1",
            "icon": r[5] or "",
        }
        for r in rows
    ]

    return {
        "items": items,
        "counts": counts,
        "approved_cycle": "Complexe (Tous cycles)",
    }


@router.post("")
def create_subject(
    payload: SubjectPayload,
    current_user: dict = Depends(require_permission("courses", Action.CREATE)),
    db: Session = Depends(get_db),
):
    ensure_subjects_table(db)
    name = payload.name.strip()
    code = _normalize_code(payload.code)
    cycle = payload.cycle.strip().lower()
    if cycle not in VALID_CYCLES:
        raise HTTPException(status_code=400, detail="الطور التعليمي غير صالح")
    if not name or not code:
        raise HTTPException(status_code=400, detail="يرجى إدخال اسم المادة ورمزها (أحرف لاتينية كبيرة)")

    dup = db.execute(
        text("SELECT id FROM academic_subjects WHERE code = :code AND cycle = :cycle"),
        {"code": code, "cycle": cycle},
    ).fetchone()
    if dup:
        raise HTTPException(status_code=409, detail=f"الرمز {code} مستخدم بالفعل في هذا الطور")

    res = db.execute(text("""
        INSERT INTO academic_subjects (name, code, cycle, color, icon)
        VALUES (:name, :code, :cycle, :color, :icon)
        RETURNING id
    """), {
        "name": name,
        "code": code,
        "cycle": cycle,
        "color": payload.color or "#6366f1",
        "icon": payload.icon if payload.icon is not None else "",
    })
    new_id = res.scalar()
    db.commit()
    return {"id": new_id, "name": name, "code": code, "cycle": cycle, "color": payload.color, "icon": payload.icon}


@router.put("/{subject_id}")
def update_subject(
    subject_id: int,
    payload: SubjectPayload,
    current_user: dict = Depends(require_permission("courses", Action.UPDATE)),
    db: Session = Depends(get_db),
):
    ensure_subjects_table(db)
    existing = db.execute(text("SELECT id FROM academic_subjects WHERE id = :id"), {"id": subject_id}).fetchone()
    if not existing:
        raise HTTPException(status_code=404, detail="المادة غير موجودة")

    name = payload.name.strip()
    code = _normalize_code(payload.code)
    cycle = payload.cycle.strip().lower()
    if cycle not in VALID_CYCLES:
        raise HTTPException(status_code=400, detail="الطور التعليمي غير صالح")
    if not name or not code:
        raise HTTPException(status_code=400, detail="يرجى إدخال اسم المادة ورمزها")

    dup = db.execute(
        text("SELECT id FROM academic_subjects WHERE code = :code AND cycle = :cycle AND id != :id"),
        {"code": code, "cycle": cycle, "id": subject_id},
    ).fetchone()
    if dup:
        raise HTTPException(status_code=409, detail=f"الرمز {code} مستخدم بالفعل في هذا الطور")

    db.execute(text("""
        UPDATE academic_subjects
        SET name = :name, code = :code, cycle = :cycle, color = :color, icon = :icon
        WHERE id = :id
    """), {
        "id": subject_id,
        "name": name,
        "code": code,
        "cycle": cycle,
        "color": payload.color or "#6366f1",
        "icon": payload.icon if payload.icon is not None else "",
    })
    db.commit()
    return {"id": subject_id, "name": name, "code": code, "cycle": cycle, "color": payload.color, "icon": payload.icon}


@router.delete("/{subject_id}")
def delete_subject(
    subject_id: int,
    current_user: dict = Depends(require_permission("courses", Action.DELETE_ARCHIVE)),
    db: Session = Depends(get_db),
):
    ensure_subjects_table(db)
    existing = db.execute(text("SELECT id FROM academic_subjects WHERE id = :id"), {"id": subject_id}).fetchone()
    if not existing:
        raise HTTPException(status_code=404, detail="المادة غير موجودة")

    db.execute(text("DELETE FROM academic_subjects WHERE id = :id"), {"id": subject_id})
    db.commit()
    return {"status": "SUCCESS", "message": "تم حذف المادة بنجاح"}

