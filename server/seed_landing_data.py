import os
import sys
from datetime import date, timedelta

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.db.session import SessionLocal
from app.models.branch import Branch
from app.models.course import Course
from app.models.level import Level
from app.models.group import Group

def seed_landing_data():
    db = SessionLocal()
    try:
        print("[*] Seeding branches, courses, levels, and groups...")

        # 1. Branches
        branches_data = [
            {
                "name": "الجزائر العاصمة - حيدرة",
                "code": "ALG",
                "city": "الجزائر العاصمة",
                "address": "حي الأعمال، شارع ديدوش مراد / حيدرة، الجزائر",
                "phone": "+213 23 45 67 89",
                "email": "algiers@dar-elfassaha.dz",
            },
            {
                "name": "وهران - العقيد لطفي",
                "code": "ORN",
                "city": "وهران",
                "address": "حي العقيد لطفي، المجمع التجاري، وهران",
                "phone": "+213 41 23 45 67",
                "email": "oran@dar-elfassaha.dz",
            },
            {
                "name": "قسنطينة - سيدي مبروك",
                "code": "CST",
                "city": "قسنطينة",
                "address": "شارع الاستقلال، سيدي مبروك، قسنطينة",
                "phone": "+213 31 89 12 34",
                "email": "constantine@dar-elfassaha.dz",
            },
        ]

        created_branches = []
        for b_info in branches_data:
            existing = db.query(Branch).filter(Branch.code == b_info["code"]).first()
            if not existing:
                b = Branch(
                    name=b_info["name"],
                    code=b_info["code"],
                    city=b_info["city"],
                    address=b_info["address"],
                    phone=b_info["phone"],
                    email=b_info["email"],
                    is_active=True,
                )
                db.add(b)
                db.flush()
                created_branches.append(b)
            else:
                existing.name = b_info["name"]
                existing.address = b_info["address"]
                existing.phone = b_info["phone"]
                existing.email = b_info["email"]
                db.flush()
                created_branches.append(existing)

        # Also get or keep the Chlef branch
        chlef_branch = db.query(Branch).filter(Branch.code == "CHL").first()
        if chlef_branch:
            created_branches.append(chlef_branch)

        # 2. Courses
        courses_data = [
            {
                "name_ar": "الإنجليزية العامة المكثفة",
                "name_en": "General English Intensive",
                "type": "language",
                "subject": "English",
                "description_ar": "برنامج شامل لتطوير مهارات القراءة والكتابة والاستماع والتحدث وفق الإطار المرجعي الأوروبي (CEFR).",
                "description_en": "Comprehensive program to develop CEFR reading, writing, listening, and speaking skills.",
                "level_name_ar": "مستوى تمهيدي إلى متوسط (A1 - B2)",
                "level_name_en": "Beginner to Intermediate (A1 - B2)",
                "price": 38000.00,
                "groups": ["فوج الصباح مكثف (Group A)", "فوج المساء السريع (Group B)"]
            },
            {
                "name_ar": "التحضير لاختبارات آيلتس وتوفل",
                "name_en": "IELTS & TOEFL Academic Prep",
                "type": "language",
                "subject": "English",
                "description_ar": "تدريب استراتيجي متقدم لاجتياز اختبارات IELTS Academic و TOEFL iBT بدرجات تتجاوز 7.5.",
                "description_en": "Strategic exam preparation aiming for IELTS 7.5+ and high-band TOEFL iBT scores.",
                "level_name_ar": "مستوى متقدم لاجتياز الامتحانات الرسمية",
                "level_name_en": "Advanced Academic Exam Prep",
                "price": 32000.00,
                "groups": ["فوج نهاية الأسبوع (IELTS Weekend)", "فوج المساء المركز (TOEFL Evening)"]
            },
            {
                "name_ar": "الإنجليزية للأعمال والمهنيين",
                "name_en": "Business English for Professionals",
                "type": "language",
                "subject": "English",
                "description_ar": "دورة تنفيذية لإتقان مهارات التفاوض، تقديم العروض، والمراسلات التجارية لرواد الأعمال والمدراء.",
                "description_en": "Executive English for negotiations, professional presentations, and corporate correspondence.",
                "level_name_ar": "مستوى مهني متقدم (Corporate & Executive)",
                "level_name_en": "Corporate & Executive Track",
                "price": 45000.00,
                "groups": ["فوج التنفيذيين المسائي (Exec Evening)"]
            },
            {
                "name_ar": "المحادثة والطلاقة اللغوية",
                "name_en": "Conversational English Mastery",
                "type": "language",
                "subject": "English",
                "description_ar": "ورش عمل تفاعلية 100% للتغلب على حاجز الخوف، وتنمية الثقة، واكتساب نبرة صوت طبيعية وسلسة.",
                "description_en": "Interactive workshops focused 100% on fluency, speech confidence, and accent reduction.",
                "level_name_ar": "مستوى المحادثة والطلاقة (Conversation Club)",
                "level_name_en": "Conversation Club (B1-C1)",
                "price": 28000.00,
                "groups": ["نادي المحادثة السبت (Saturday Club)", "نادي المحادثة الثلاثاء (Tuesday Club)"]
            },
            {
                "name_ar": "برنامج الصغار واليافعين",
                "name_en": "Young Learners & Teens Programme",
                "type": "language",
                "subject": "English",
                "description_ar": "تعليم ممتع يعتمد على الألعاب والوسائط التفاعلية للأطفال من سن 7 إلى 15 سنة لبناء أساس لغوي متين.",
                "description_en": "Fun, gamified English learning for kids aged 7-15 to build native-like foundation.",
                "level_name_ar": "براعم ويافعين (Kids & Teens Level 1-3)",
                "level_name_en": "Kids & Teens Levels 1-3",
                "price": 26000.00,
                "groups": ["فوج البراعم الصباحي (Junior Sat)", "فوج اليافعين المسائي (Teens Wed)"]
            },
            {
                "name_ar": "كتابة أكاديمية ومراسلات رسمية",
                "name_en": "Academic Writing & Correspondence",
                "type": "language",
                "subject": "English",
                "description_ar": "صياغة البحوث والتقارير الأكاديمية والرسائل الرسمية للطلاب الجامعيين والباحثين.",
                "description_en": "Academic papers, dissertation drafting, and formal administrative letter composition.",
                "level_name_ar": "المسار الأكاديمي والبحثي",
                "level_name_en": "Academic & Research Writing",
                "price": 28000.00,
                "groups": ["فوج الأكاديميين (Scholars Group)"]
            },
        ]

        main_branch = created_branches[0]  # Algiers

        for c_data in courses_data:
            existing_c = db.query(Course).filter(
                Course.branch_id == main_branch.id,
                Course.name_ar == c_data["name_ar"]
            ).first()

            if not existing_c:
                c = Course(
                    branch_id=main_branch.id,
                    type=c_data["type"],
                    name_ar=c_data["name_ar"],
                    name_en=c_data["name_en"],
                    subject=c_data["subject"],
                    description_ar=c_data["description_ar"],
                    description_en=c_data["description_en"],
                    is_published=True,
                )
                db.add(c)
                db.flush()
                course = c
            else:
                course = existing_c

            # Level
            existing_lvl = db.query(Level).filter(
                Level.course_id == course.id,
                Level.name_ar == c_data["level_name_ar"]
            ).first()

            if not existing_lvl:
                lvl = Level(
                    course_id=course.id,
                    name_ar=c_data["level_name_ar"],
                    name_en=c_data["level_name_en"],
                    price=c_data["price"],
                    registration_fee=2000.00,
                    program_description_ar=c_data["description_ar"],
                    program_description_en=c_data["description_en"],
                    default_capacity=16,
                )
                db.add(lvl)
                db.flush()
                level = lvl
            else:
                level = existing_lvl

            # Groups for each branch
            for br in created_branches:
                for grp_name in c_data["groups"]:
                    full_grp_name = f"{grp_name} - {br.city}"
                    existing_grp = db.query(Group).filter(
                        Group.level_id == level.id,
                        Group.branch_id == br.id,
                        Group.name == full_grp_name
                    ).first()

                    if not existing_grp:
                        grp = Group(
                            level_id=level.id,
                            branch_id=br.id,
                            name=full_grp_name,
                            capacity=16,
                            start_date=date.today() + timedelta(days=7),
                            end_date=date.today() + timedelta(days=97),
                            status="active",
                        )
                        db.add(grp)
                        db.flush()

        db.commit()
        print("[+] Seeding completed successfully!")
        print(f"[+] Total Branches: {db.query(Branch).count()}")
        print(f"[+] Total Courses: {db.query(Course).count()}")
        print(f"[+] Total Levels: {db.query(Level).count()}")
        print(f"[+] Total Groups: {db.query(Group).count()}")

    except Exception as e:
        db.rollback()
        print(f"[!] Error seeding data: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_landing_data()
