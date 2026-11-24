import sys
import os

# Add server directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__))))

from app.db.session import SessionLocal
from app.models.user import User
from app.models.teacher import Teacher
from app.models.branch import Branch
from app.core.security import hash_password
from app.core.permissions import Role

def seed():
    db = SessionLocal()
    try:
        print("Starting user and teacher seeding...")

        # 1. Super Admin (المدير العام - Big Boss)
        admin = db.query(User).filter(User.email == "admin@fasaha.dz").first()
        if not admin:
            admin = User(
                email="admin@fasaha.dz",
                phone="0550000001",
                password_hash=hash_password("admin123"),
                full_name="د. عبد الرزاق بن يحيى - المدير العام والمشرف الأكبر",
                role=Role.SUPER_ADMIN,
                branch_id=None,
                is_active=True,
                preferred_lang="ar",
            )
            db.add(admin)
            print("Created Super Admin: admin@fasaha.dz")
        else:
            admin.password_hash = hash_password("admin123")
            admin.is_active = True
            admin.role = Role.SUPER_ADMIN
            print("Updated Super Admin: admin@fasaha.dz")

        # 2. Branch Director (مدير فرع الجزائر العاصمة - حيدرة)
        director = db.query(User).filter(User.email == "director@fasaha.dz").first()
        if not director:
            director = User(
                email="director@fasaha.dz",
                phone="0550000002",
                password_hash=hash_password("director123"),
                full_name="الأستاذ عمر فاروق - مدير فرع حيدرة",
                role=Role.BRANCH_DIRECTOR,
                branch_id=2, # Alger - Hydra
                is_active=True,
                preferred_lang="ar",
            )
            db.add(director)
            print("Created Branch Director: director@fasaha.dz")
        else:
            director.password_hash = hash_password("director123")
            director.is_active = True
            director.role = Role.BRANCH_DIRECTOR
            director.branch_id = 2
            print("Updated Branch Director: director@fasaha.dz")

        db.commit()

        # 3. Teachers
        teachers_data = [
            {
                "email": "h.schneider@fasaha.dz",
                "phone": "0550112233",
                "full_name": "د. هانز كريستيان شنايدر (Dr. Hans Christian Schneider)",
                "specialties": "اللغة الألمانية (B1, B2, C1, TestDaF, Medical German)",
                "pay_mode": "hourly",
                "pay_rate": 3500.0,
                "contract_notes": "خبير معتمد من معهد غوته ميونخ، رئيس قسم اللغة الألمانية بالفرع",
            },
            {
                "email": "m.kadri@fasaha.dz",
                "phone": "0550223344",
                "full_name": "أ. مريم قادري (Mme. Meriem Kadri)",
                "specialties": "اللغة الإنجليزية الأكاديمية (IELTS, TOEFL, Business English)",
                "pay_mode": "hourly",
                "pay_rate": 3000.0,
                "contract_notes": "ماستر لسانيات إنجليزية، خبرة 8 سنوات في التحضير لشهادة الآيلتس",
            },
            {
                "email": "c.mendoza@fasaha.dz",
                "phone": "0550334455",
                "full_name": "أ. كارلوس ميندوزا (Prof. Carlos Mendoza)",
                "specialties": "اللغة الإسبانية والترجمة (DELE A1-C1, Spanish for Business)",
                "pay_mode": "hourly",
                "pay_rate": 2800.0,
                "contract_notes": "أستاذ لغة إسبانية، معتمد لتدريب وتصحيح امتحانات DELE الرسمية",
            },
            {
                "email": "a.larbi@fasaha.dz",
                "phone": "0550445566",
                "full_name": "د. أمينة العربي (Dr. Amina Larbi)",
                "specialties": "الترجمة الفورية والأكاديمية (Arabic - French - English)",
                "pay_mode": "hourly",
                "pay_rate": 3200.0,
                "contract_notes": "دكتوراه في علوم الترجمة، ترجمة مؤتمرات وتقارير دولية",
            },
        ]

        for t_info in teachers_data:
            user = db.query(User).filter(User.email == t_info["email"]).first()
            if not user:
                user = User(
                    email=t_info["email"],
                    phone=t_info["phone"],
                    password_hash=hash_password("teacher123"),
                    full_name=t_info["full_name"],
                    role=Role.TEACHER,
                    branch_id=2,
                    is_active=True,
                    preferred_lang="ar",
                )
                db.add(user)
                db.commit()
                db.refresh(user)
                print(f"Created teacher user: {t_info['email']}")
            else:
                user.password_hash = hash_password("teacher123")
                user.is_active = True
                user.role = Role.TEACHER
                user.branch_id = 2
                db.commit()

            teacher = db.query(Teacher).filter(Teacher.user_id == user.id).first()
            if not teacher:
                teacher = Teacher(
                    user_id=user.id,
                    branch_id=2,
                    phone=t_info["phone"],
                    specialties=t_info["specialties"],
                    pay_mode=t_info["pay_mode"],
                    pay_rate=t_info["pay_rate"],
                    contract_notes=t_info["contract_notes"],
                )
                db.add(teacher)
                db.commit()
                print(f"Created teacher profile for {t_info['email']}")
            else:
                teacher.specialties = t_info["specialties"]
                teacher.phone = t_info["phone"]
                teacher.pay_rate = t_info["pay_rate"]
                teacher.contract_notes = t_info["contract_notes"]
                db.commit()

        print("Seeding completed successfully!")
    finally:
        db.close()

if __name__ == "__main__":
    seed()
