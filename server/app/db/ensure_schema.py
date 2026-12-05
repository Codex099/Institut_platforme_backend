import logging
from decimal import Decimal
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

from app.db.base import Base
from app.db.session import SessionLocal, engine
import app.models  # noqa: F401
from app.models.branch import Branch
from app.models.registration import (
    BranchFormation,
    EducationLevel,
    Formation,
    FormationGroup,
    FormationType,
    PricePlan,
)

logger = logging.getLogger(__name__)


def _add_column_if_missing(table_name: str, column_name: str, ddl_type: str) -> None:
    inspector = inspect(engine)
    if table_name not in inspector.get_table_names():
        return
    existing = {c["name"] for c in inspector.get_columns(table_name)}
    if column_name not in existing:
        with engine.begin() as conn:
            conn.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {column_name} {ddl_type}"))


def seed_reference_data(db: Session) -> None:
    """Seed reference-only catalog metadata (formation types & education levels)
    and non-destructively migrate existing branch_timetable_slots/public_offers into
    the structured registration catalog if formations table is empty.
    """
    # 1. Formation types (languages | support)
    types_spec = [
        ("languages", "اللغات الحية", "Langues vivantes", "Languages", 1),
        ("support", "دروس الدعم", "Cours de soutien", "Academic Support", 2),
    ]
    type_map: dict[str, FormationType] = {}
    for code, ar, fr, en, order in types_spec:
        ft = db.query(FormationType).filter(FormationType.code == code).first()
        if not ft:
            ft = FormationType(code=code, label_ar=ar, label_fr=fr, label_en=en, sort_order=order)
            db.add(ft)
            db.flush()
        type_map[code] = ft

    # 2. Education levels reference hierarchy
    levels_spec = [
        ("primaire", "prim_1", "أولى ابتدائي", "1ère Année Primaire", "1st Grade Primary", False, 1),
        ("primaire", "prim_2", "ثانية ابتدائي", "2ème Année Primaire", "2nd Grade Primary", False, 2),
        ("primaire", "prim_3", "ثالثة ابتدائي", "3ème Année Primaire", "3rd Grade Primary", False, 3),
        ("primaire", "prim_4", "رابعة ابتدائي", "4ème Année Primaire", "4th Grade Primary", False, 4),
        ("primaire", "prim_5", "خامسة ابتدائي", "5ème Année Primaire", "5th Grade Primary", False, 5),
        ("moyen", "moy_1", "أولى متوسط", "1ère Année Moyenne", "1st Year Middle", False, 10),
        ("moyen", "moy_2", "ثانية متوسط", "2ème Année Moyenne", "2nd Year Middle", False, 11),
        ("moyen", "moy_3", "ثالثة متوسط", "3ème Année Moyenne", "3rd Year Middle", False, 12),
        ("moyen", "moy_4", "رابعة متوسط", "4ème Année Moyenne (BEM)", "4th Year Middle", False, 13),
        ("secondaire", "sec_1", "أولى ثانوي", "1ère Année Secondaire", "1st Year High School", False, 20),
        ("secondaire", "sec_2", "ثانية ثانوي", "2ème Année Secondaire", "2nd Year High School", False, 21),
        ("secondaire", "sec_3", "ثالثة ثانوي", "3ème Année Secondaire (BAC)", "3rd Year High School (BAC)", False, 22),
        ("employee", "emp_1", "موظف / إطار مهني", "Fonctionnaire / Salarié", "Employee / Professional", True, 30),
        ("other", "other_1", "أخرى (تحديد يدوي)", "Autre (à préciser)", "Other (specify)", True, 40),
    ]
    for cat, code, ar, fr, en, req_det, order in levels_spec:
        existing_lvl = db.query(EducationLevel).filter(EducationLevel.code == code).first()
        if not existing_lvl:
            db.add(
                EducationLevel(
                    category=cat,
                    code=code,
                    label_ar=ar,
                    label_fr=fr,
                    label_en=en,
                    requires_details=req_det,
                    sort_order=order,
                    is_active=True,
                )
            )
    db.commit()

    # 3. Non-destructive backfill from existing public_offers & branch_timetable_slots
    if db.query(Formation).count() == 0:
        try:
            offers = db.execute(
                text(
                    "SELECT id, code, title, language_code, levels, price_da, price_accelerated, category, description "
                    "FROM public_offers WHERE is_active = 1 ORDER BY display_order ASC, id ASC"
                )
            ).fetchall()
        except Exception:
            offers = []

        branches = db.query(Branch).filter(Branch.is_active.is_(True), Branch.is_archived.is_(False)).all()

        for idx, off in enumerate(offers):
            off_code = str(off[1] or f"form-{off[0]}")
            title_ar = str(off[2])
            lang_code = str(off[3] or "").upper()
            price_norm = Decimal(str(off[5] or 18000))
            price_acc = Decimal(str(off[6] or (float(price_norm) * 1.4)))
            cat = str(off[7] or "language").lower()
            ft = type_map["support"] if cat == "academic" else type_map["languages"]

            f_obj = Formation(
                type_id=ft.id,
                code=off_code,
                name_ar=title_ar,
                name_fr=title_ar,
                name_en=title_ar,
                mode="both",
                description_ar=str(off[8] or ""),
                description_fr=str(off[8] or ""),
                is_active=True,
                sort_order=idx + 1,
            )
            db.add(f_obj)
            db.flush()

            # Link active branches
            for br in branches:
                db.add(BranchFormation(branch_id=br.id, formation_id=f_obj.id, is_active=True))

            # Price plans linked to this formation (Standard + Accelerated)
            db.add(
                PricePlan(
                    formation_id=f_obj.id,
                    mode="both",
                    label_ar="المسار العادي (Normal)",
                    label_fr="Formule Standard (Normale)",
                    amount=price_norm,
                    currency="DZD",
                    billing_period="session",
                    is_accelerated_rate=False,
                    is_active=True,
                )
            )
            db.add(
                PricePlan(
                    formation_id=f_obj.id,
                    mode="both",
                    label_ar="المسار المكثف (Accéléré)",
                    label_fr="Formule Accélérée (Intensive)",
                    amount=price_acc,
                    currency="DZD",
                    billing_period="session",
                    is_accelerated_rate=True,
                    is_active=True,
                )
            )

            # Create one Online group for each formation (standard + accelerated) so Online flow works immediately
            db.add(
                FormationGroup(
                    formation_id=f_obj.id,
                    branch_id=None,
                    mode="online",
                    group_code=f"ONL-{lang_code or f_obj.id}-01",
                    name_ar=f"فوج أونلاين مسائي - {title_ar}",
                    name_fr=f"Groupe Online Soir - {title_ar}",
                    schedule_ar="الإثنين والأربعاء | 19:00 - 21:00 (مباشر عبر المنصة)",
                    schedule_fr="Lundi & Mercredi | 19:00 - 21:00 (Live)",
                    teacher_name="أستاذ معتمد للتعليم عن بُعد",
                    room_name="القاعة الافتراضية",
                    capacity=25,
                    enrolled_count=4,
                    level_target=str(off[4] or "A1-B2"),
                    is_accelerated=False,
                    is_active=True,
                )
            )
            db.add(
                FormationGroup(
                    formation_id=f_obj.id,
                    branch_id=None,
                    mode="online",
                    group_code=f"ONL-{lang_code or f_obj.id}-ACC",
                    name_ar=f"فوج أونلاين مكثف - {title_ar}",
                    name_fr=f"Groupe Online Accéléré - {title_ar}",
                    schedule_ar="الأحد، الثلاثاء والخميس | 18:30 - 21:00 (مكثف)",
                    schedule_fr="Dim, Mar & Jeu | 18:30 - 21:00 (Accéléré)",
                    teacher_name="أستاذ معتمد للتعليم عن بُعد",
                    room_name="القاعة الافتراضية المكثفة",
                    capacity=20,
                    enrolled_count=2,
                    level_target=str(off[4] or "A1-B2"),
                    is_accelerated=True,
                    is_active=True,
                )
            )

        db.flush()

        # Import existing branch_timetable_slots as presentiel groups matched by subject/category
        all_formations = db.query(Formation).all()
        try:
            slots = db.execute(
                text(
                    "SELECT id, branch_id, day, group_code, subject_name, subject_category, teacher_name, "
                    "room_name, time_range, enrolled_students, max_capacity, level_badge FROM branch_timetable_slots WHERE is_active = 1"
                )
            ).fetchall()
        except Exception:
            slots = []

        for s in slots:
            subj = str(s[4] or "")
            cat = str(s[5] or "")
            is_support = "دعم" in cat or "رياضيات" in subj or "فيزياء" in subj or "علوم" in subj or "فلسفة" in subj
            matched = None
            ignore_words = {"اللغة", "العلوم", "علوم", "دروس", "دورة", "طور", "والتكنولوجيا", "الشاملة", "التفاعلية"}
            subj_words = [w for w in subj.replace("-", " ").split() if len(w) > 2 and w not in ignore_words]
            for f_obj in all_formations:
                if any(word in f_obj.name_ar for word in subj_words):
                    matched = f_obj
                    break
            if not matched and all_formations:
                target_type = type_map["support"].id if is_support else type_map["languages"].id
                matched = next((f for f in all_formations if f.type_id == target_type), all_formations[0])
            if matched:
                is_acc = "مكثف" in subj or "ACC" in str(s[3] or "").upper()
                db.add(
                    FormationGroup(
                        formation_id=matched.id,
                        branch_id=s[1],
                        mode="presentiel",
                        group_code=str(s[3] or f"GRP-{s[0]}"),
                        name_ar=subj,
                        name_fr=subj,
                        schedule_ar=f"{s[2]} | {s[8]}",
                        schedule_fr=f"{s[2]} | {s[8]}",
                        teacher_name=str(s[6] or ""),
                        room_name=str(s[7] or ""),
                        capacity=max(1, int(s[10] or 20)),
                        enrolled_count=max(0, int(s[9] or 0)),
                        level_target=str(s[11] or ""),
                        is_accelerated=is_acc,
                        is_active=True,
                    )
                )

        db.commit()


def ensure_inscription_schema() -> None:
    """Create missing tables, apply additive columns, and seed reference data safely."""
    try:
        Base.metadata.create_all(bind=engine)
        _add_column_if_missing("branches", "lat", "REAL")
        _add_column_if_missing("branches", "lng", "REAL")
        _add_column_if_missing("students", "birth_place", "VARCHAR(150)")
        _add_column_if_missing("students", "education_level_id", "INTEGER")
        _add_column_if_missing("students", "education_level_detail", "VARCHAR(255)")
        _add_column_if_missing("students", "employee_sector", "VARCHAR(150)")
        _add_column_if_missing("students", "study_mode", "VARCHAR(20)")

        db = SessionLocal()
        try:
            seed_reference_data(db)
        finally:
            db.close()
    except Exception as exc:
        logger.warning("ensure_inscription_schema warning: %s", exc)
