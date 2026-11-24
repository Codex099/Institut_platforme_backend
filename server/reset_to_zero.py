import sys
import os
from sqlalchemy import text

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__))))

from app.db.session import SessionLocal
from app.models.user import User
from app.models.teacher import Teacher
from app.models.branch import Branch
from app.core.security import hash_password
from app.core.permissions import Role

def reset_all_to_zero():
    db = SessionLocal()
    try:
        print("Resetting database records to 0 for a brand new launch...")

        # 1. Clean data tables
        db.execute(User.__table__.delete().where(~User.email.in_(["admin@fasaha.dz", "director@fasaha.dz", "h.schneider@fasaha.dz"])))
        
        tables_to_clear = [
            "attendance",
            "sessions",
            "schedule_slots",
            "enrollments",
            "installments",
            "payments",
            "expenses",
            "teacher_payroll",
            "student_parents",
            "students",
            "parents",
            "groups",
            "fund_transfers",
            "cash_movements",
            "documents",
            "contact_messages",
            "import_jobs"
        ]

        for t in tables_to_clear:
            try:
                db.execute(text(f"DELETE FROM {t};"))
                print(f"Cleared table: {t} -> 0 records")
            except Exception as e:
                print(f"Notice clearing {t}: {e}")

        # Reset cash registers to 0.00
        try:
            db.execute(text("UPDATE cash_registers SET balance = 0.0;"))
            print("Reset cash registers balance to 0.00 DA")
        except Exception as e:
            print(f"Notice cash_registers: {e}")

        # Ensure the 3 users exist with correct passwords
        # Big Boss
        bb = db.query(User).filter(User.email == "admin@fasaha.dz").first()
        if not bb:
            bb = User(
                email="admin@fasaha.dz",
                phone="0550000001",
                password_hash=hash_password("admin123"),
                full_name="المدير العام والمشرف الأكبر (Big Boss)",
                role=Role.SUPER_ADMIN,
                branch_id=None,
                is_active=True,
                preferred_lang="ar",
            )
            db.add(bb)
        else:
            bb.password_hash = hash_password("admin123")
            bb.role = Role.SUPER_ADMIN
            bb.full_name = "المدير العام والمشرف الأكبر (Big Boss)"
            bb.is_active = True

        # Director
        dr = db.query(User).filter(User.email == "director@fasaha.dz").first()
        if not dr:
            dr = User(
                email="director@fasaha.dz",
                phone="0550000002",
                password_hash=hash_password("director123"),
                full_name="الأستاذ عمر فاروق - مدير فرع حيدرة",
                role=Role.BRANCH_DIRECTOR,
                branch_id=1,
                is_active=True,
                preferred_lang="ar",
            )
            db.add(dr)
        else:
            dr.password_hash = hash_password("director123")
            dr.role = Role.BRANCH_DIRECTOR
            dr.branch_id = 1
            dr.is_active = True

        # Teacher
        tc = db.query(User).filter(User.email == "h.schneider@fasaha.dz").first()
        if not tc:
            tc = User(
                email="h.schneider@fasaha.dz",
                phone="0550112233",
                password_hash=hash_password("teacher123"),
                full_name="د. هانز كريستيان شنايدر (Dr. Hans Christian Schneider)",
                role=Role.TEACHER,
                branch_id=1,
                is_active=True,
                preferred_lang="ar",
            )
            db.add(tc)
        else:
            tc.password_hash = hash_password("teacher123")
            tc.role = Role.TEACHER
            tc.branch_id = 1
            tc.is_active = True

        db.commit()

        # Teacher profile
        db.query(Teacher).filter(Teacher.user_id != tc.id).delete()
        t_prof = db.query(Teacher).filter(Teacher.user_id == tc.id).first()
        if not t_prof:
            t_prof = Teacher(
                user_id=tc.id,
                branch_id=1,
                phone="0550112233",
                specialties="اللغة الألمانية (B1, B2, TestDaF)",
                pay_mode="hourly",
                pay_rate=3500.0,
                contract_notes="خبير معتمد لتدريس اللغة الألمانية",
            )
            db.add(t_prof)
        db.commit()

        print("Successfully reset to 0! Only the 3 authorized accounts remain.")
    finally:
        db.close()

if __name__ == "__main__":
    reset_all_to_zero()
