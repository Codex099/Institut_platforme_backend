import os

def wire_teacher_payroll():
    path = "src/components/teacher/TeacherPayrollTab.tsx"
    with open(path, "rb") as f:
        content = f.read().decode("utf-8")
    
    if "UniversalPrintModal" not in content:
        content = content.replace(
            'import React, { useState, useEffect, useCallback } from "react";',
            'import React, { useState, useEffect, useCallback } from "react";\r\nimport { UniversalPrintModal } from "@/components/print/UniversalPrintModal";'
        )
    
    if "isPrintModalOpen" not in content:
        content = content.replace(
            'const [toastMessage, setToastMessage] = useState<string | null>(null);',
            'const [toastMessage, setToastMessage] = useState<string | null>(null);\r\n  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);'
        )
    
    content = content.replace(
        "onClick={() => window.print()}",
        "onClick={() => setIsPrintModalOpen(true)}"
    )

    if "<UniversalPrintModal" not in content:
        modal_code = """
      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="payroll_slip"
        data={{
          branchName: branchName || "فرع الشلف - الشطية",
          branchCity: "الشلف",
          date: new Date().toISOString().split("T")[0],
          month: activeMonth,
          teacherName: teacherName || "د. هانز كريستيان شنايدر",
          specialties: "اللغات الحية والترجمة الأكاديمية",
          ccpAccount: "0018492041 33",
          hourlyRate: hourlyRate,
          breakdowns: breakdowns.map(b => ({
            name: b.name,
            level: b.level,
            completedHours: b.completedHours,
            hourlyRate: hourlyRate,
            totalAmount: b.completedHours * hourlyRate,
          })),
          totalHours: totalHours,
          bonus: 5000,
          netTotal: netTotal,
          supervisorName: "إدارة الموارد البشرية والمالية",
        }}
      />
"""
        closing = "    </div>\r\n  );\r\n};"
        if closing not in content:
            closing = "    </div>\n  );\n};"
        content = content.replace(closing, modal_code + "\r\n" + closing)
    
    with open(path, "wb") as f:
        f.write(content.encode("utf-8"))
    print("TeacherPayrollTab wired successfully!")


def wire_teacher_justifications():
    path = "src/components/teacher/TeacherJustificationsTab.tsx"
    with open(path, "rb") as f:
        content = f.read().decode("utf-8")
    
    if "UniversalPrintModal" not in content:
        content = content.replace(
            'import React, { useState } from "react";',
            'import React, { useState } from "react";\r\nimport { UniversalPrintModal } from "@/components/print/UniversalPrintModal";'
        )
    
    if "isPrintModalOpen" not in content:
        content = content.replace(
            'const [toastMessage, setToastMessage] = useState<string | null>(null);',
            'const [toastMessage, setToastMessage] = useState<string | null>(null);\r\n  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);'
        )
    
    content = content.replace(
        "onClick={() => window.print()}",
        "onClick={() => setIsPrintModalOpen(true)}"
    )

    if "<UniversalPrintModal" not in content:
        modal_code = """
      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="justifications_register"
        data={{
          branchName: "فرع الشلف - الشطية",
          branchCity: "الشلف",
          date: new Date().toISOString().split("T")[0],
          justifications: justifications,
          supervisorName: "د. هانز كريستيان شنايدر",
        }}
      />
"""
        closing = "    </div>\r\n  );\r\n};"
        if closing not in content:
            closing = "    </div>\n  );\n};"
        content = content.replace(closing, modal_code + "\r\n" + closing)
    
    with open(path, "wb") as f:
        f.write(content.encode("utf-8"))
    print("TeacherJustificationsTab wired successfully!")


def wire_branch_dashboard():
    path = "src/components/branch/BranchDashboard.tsx"
    with open(path, "rb") as f:
        content = f.read().decode("utf-8")
    
    if "UniversalPrintModal" not in content:
        content = content.replace(
            'import { useBranchContext } from "@/lib/useBranchContext";',
            'import { useBranchContext } from "@/lib/useBranchContext";\r\nimport { UniversalPrintModal } from "@/components/print/UniversalPrintModal";'
        )
    
    if "isPrintModalOpen" not in content:
        content = content.replace(
            'const [toastMessage, setToastMessage] = useState<string | null>(null);',
            'const [toastMessage, setToastMessage] = useState<string | null>(null);\r\n  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);'
        )
    
    content = content.replace(
        "onClick={() => window.print()}",
        "onClick={() => setIsPrintModalOpen(true)}"
    )

    if "<UniversalPrintModal" not in content:
        modal_code = """
      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="cash_closing"
        data={{
          branchName: branch?.name || "فرع الشلف - الشطية",
          branchCity: branch?.city || "الشلف",
          date: new Date().toISOString().split("T")[0],
          initialBalance: 50000,
          totalIncome: reportsData?.revenue?.total || 142000,
          totalExpense: 12000,
          finalBalance: (50000 + (reportsData?.revenue?.total || 142000)) - 12000,
          transactions: [
            { created_at: new Date().toISOString(), type: "income", title: "مقبوضات الاشتراكات والدورات اليومية", payment_method: "نقداً / بريدي موب", amount: reportsData?.revenue?.total || 142000 },
            { created_at: new Date().toISOString(), type: "expense", title: "مصاريف تشغيلية ولوجستية للفرع", payment_method: "نقداً", amount: 12000 },
          ],
          supervisorName: userName || "مدير الفرع",
        }}
      />
"""
        closing = "    </div>\r\n  );\r\n};"
        if closing not in content:
            closing = "    </div>\n  );\n};"
        content = content.replace(closing, modal_code + "\r\n" + closing)
    
    with open(path, "wb") as f:
        f.write(content.encode("utf-8"))
    print("BranchDashboard wired successfully!")


def wire_pre_registration_modal():
    path = "src/components/PreRegistrationModal.tsx"
    with open(path, "rb") as f:
        content = f.read().decode("utf-8")
    
    if "UniversalPrintModal" not in content:
        content = content.replace(
            'import { X, CheckCircle2, Clock, AlertCircle, Upload, Printer, ArrowLeft, KeyRound, Loader2 } from "lucide-react";',
            'import { X, CheckCircle2, Clock, AlertCircle, Upload, Printer, ArrowLeft, KeyRound, Loader2 } from "lucide-react";\r\nimport { UniversalPrintModal } from "@/components/print/UniversalPrintModal";'
        )
    
    if "isPrintModalOpen" not in content:
        content = content.replace(
            'const [referenceCode, setReferenceCode] = useState<string>("");',
            'const [referenceCode, setReferenceCode] = useState<string>("");\r\n  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);'
        )
    
    content = content.replace(
        "onClick={() => window.print()}",
        "onClick={() => setIsPrintModalOpen(true)}"
    )

    if "<UniversalPrintModal" not in content:
        modal_code = """
      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="registration_form"
        data={{
          branchName: backendBranches.find(b => b.id === selectedBranchId)?.name || "فرع الجزائر العاصمة - حيدرة",
          branchCity: backendBranches.find(b => b.id === selectedBranchId)?.city || "الجزائر",
          date: new Date().toISOString().split("T")[0],
          refNumber: referenceCode || "PRE-884210",
          fullName: fullName || "طالب معهد الفصاحة",
          phone: phone || "0550 00 00 00",
          chosenTrack: "برنامج التكوين اللغوي المعتمد",
          supervisorName: "مصلحة التسجيل الإلكتروني",
        }}
      />
"""
        closing = "    </div>\r\n  );\r\n};"
        if closing not in content:
            closing = "    </div>\n  );\n};"
        content = content.replace(closing, modal_code + "\r\n" + closing)
    
    with open(path, "wb") as f:
        f.write(content.encode("utf-8"))
    print("PreRegistrationModal wired successfully!")


def wire_register_page():
    path = "src/app/register/page.tsx"
    with open(path, "rb") as f:
        content = f.read().decode("utf-8")
    
    if "UniversalPrintModal" not in content:
        content = content.replace(
            'import { LevelTestModal } from "@/components/LevelTestModal";',
            'import { LevelTestModal } from "@/components/LevelTestModal";\r\nimport { UniversalPrintModal } from "@/components/print/UniversalPrintModal";'
        )
    
    if "isPrintModalOpen" not in content:
        content = content.replace(
            'const [isTestModalOpen, setIsTestModalOpen] = useState(false);',
            'const [isTestModalOpen, setIsTestModalOpen] = useState(false);\r\n  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);'
        )
    
    content = content.replace(
        "onClick={() => window.print()}",
        "onClick={() => setIsPrintModalOpen(true)}"
    )

    if "<UniversalPrintModal" not in content:
        modal_code = """
      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="registration_form"
        data={{
          branchName: selectedBranch?.name || "فرع الجزائر العاصمة - حيدرة",
          branchCity: selectedBranch?.city || "الجزائر",
          date: new Date().toISOString().split("T")[0],
          refNumber: reservationCode || "REG-99120",
          fullName: arabicName || latinName || "المترشح للتكوين",
          phone: phone || "0550 12 34 56",
          chosenTrack: "برنامج التحضير اللغوي المعتمد",
          supervisorName: "أمانة القبول المركزي",
        }}
      />
"""
        closing = "    </div>\r\n  );\r\n}"
        if closing not in content:
            closing = "    </div>\n  );\n}"
        content = content.replace(closing, modal_code + "\r\n" + closing)
    
    with open(path, "wb") as f:
        f.write(content.encode("utf-8"))
    print("RegisterPage wired successfully!")


wire_teacher_payroll()
wire_teacher_justifications()
wire_branch_dashboard()
wire_pre_registration_modal()
wire_register_page()
