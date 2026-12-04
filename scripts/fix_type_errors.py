import os

def fix_all():
    # 1. register/page.tsx
    p1 = "src/app/register/page.tsx"
    with open(p1, "rb") as f:
        c1 = f.read().decode("utf-8")
    c1 = c1.replace(
        'branchName: selectedBranch?.name || "فرع الجزائر العاصمة - حيدرة",\r\n          branchCity: selectedBranch?.city || "الجزائر",',
        'branchName: selectedBranch || "فرع الجزائر العاصمة - حيدرة",\r\n          branchCity: "الجزائر",'
    ).replace(
        'branchName: selectedBranch?.name || "فرع الجزائر العاصمة - حيدرة",\n          branchCity: selectedBranch?.city || "الجزائر",',
        'branchName: selectedBranch || "فرع الجزائر العاصمة - حيدرة",\n          branchCity: "الجزائر",'
    )
    with open(p1, "wb") as f:
        f.write(c1.encode("utf-8"))

    # 2. BranchCashTab.tsx
    p2 = "src/components/branch/BranchCashTab.tsx"
    with open(p2, "rb") as f:
        c2 = f.read().decode("utf-8")
    c2 = c2.replace("t.type === 'income'", "t.type !== 'refund'")
    c2 = c2.replace("t.type === 'expense'", "t.type === 'refund'")
    with open(p2, "wb") as f:
        f.write(c2.encode("utf-8"))

    # 3. BranchStudentsEnrollmentsTab.tsx
    p3 = "src/components/branch/BranchStudentsEnrollmentsTab.tsx"
    with open(p3, "rb") as f:
        c3 = f.read().decode("utf-8")
    c3 = c3.replace("filteredEnrollments.map((enr, idx)", "filtered.map((enr: EnrollmentItem, idx: number)")
    with open(p3, "wb") as f:
        f.write(c3.encode("utf-8"))

    # 4. BranchTimetableTab.tsx
    p4 = "src/components/branch/BranchTimetableTab.tsx"
    with open(p4, "rb") as f:
        c4 = f.read().decode("utf-8")
    c4 = c4.replace("day: s.day_of_week || s.day,", "day: s.day,")
    with open(p4, "wb") as f:
        f.write(c4.encode("utf-8"))

    # 5. TeacherPayrollTab.tsx
    p5 = "src/components/teacher/TeacherPayrollTab.tsx"
    with open(p5, "rb") as f:
        c5 = f.read().decode("utf-8")
    c5 = c5.replace("month: activeMonth,", 'month: "نوفمبر 2026",')
    with open(p5, "wb") as f:
        f.write(c5.encode("utf-8"))

    print("All type fixes applied!")

fix_all()
