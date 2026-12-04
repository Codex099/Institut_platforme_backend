import os

def wire_branch_admissions():
    path = "src/components/branch/BranchAdmissionsTab.tsx"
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
            'const [toastMessage, setToastMessage] = useState<string | null>(null);\r\n  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);\r\n  const [printReceiptData, setPrintReceiptData] = useState<any>(null);'
        )

    # In handleConfirmPaymentAndIssueReceipt:
    old_confirm = 'const handleConfirmPaymentAndIssueReceipt = () => {\r\n    if (!selectedStudentForCashier) return;\r\n    showToast(`تم تثبيت تحصيل مبلغ ${netPrice.toLocaleString()} دج بنجاح وإصدار الوصل المالي المعتمد!`);'
    new_confirm = """const handleConfirmPaymentAndIssueReceipt = () => {
    if (!selectedStudentForCashier) return;
    const rData = {
      branchName: branch?.name || "فرع الشلف - الشطية",
      branchCity: branch?.city || "الشلف",
      receiptNumber: `REC-${(selectedStudentForCashier.id || "001").toString().padStart(5, "0")}`,
      date: new Date().toISOString().split("T")[0],
      studentName: selectedStudentForCashier.studentName,
      studentMatricule: selectedStudentForCashier.regNumber,
      trackName: selectedStudentForCashier.trackName,
      groupCode: selectedStudentForCashier.groupCode,
      feeAmount: netPrice,
      paidAmount: netPrice,
      paymentMethod: paymentMethod === "baridimob" ? "بريدي موب (BaridiMob)" : paymentMethod === "card" ? "بطاقة CIB / بنكية" : "نقداً (Espèce)",
      cashierName: userName || "أمين الصندوق والتحصيل",
    };
    setPrintReceiptData(rData);
    setIsPrintModalOpen(true);
    showToast(`تم تثبيت تحصيل مبلغ ${netPrice.toLocaleString()} دج بنجاح وإصدار الوصل المالي المعتمد!`);"""

    if old_confirm in content:
        content = content.replace(old_confirm, new_confirm)
    else:
        # Check LF version
        old_confirm_lf = old_confirm.replace("\r\n", "\n")
        new_confirm_lf = new_confirm.replace("\r\n", "\n")
        content = content.replace(old_confirm_lf, new_confirm_lf)

    # In table row: add receipt button
    old_row_btn = """                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStudentForCashier(item);
                            showToast(`تم تعيين ملف ${item.studentName} في شباك التحصيل.`);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#2D0C4E] text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          تحصيل الصندوق
                        </button>"""

    new_row_btn = """                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStudentForCashier(item);
                            showToast(`تم تعيين ملف ${item.studentName} في شباك التحصيل.`);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#2D0C4E] text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          تحصيل الصندوق
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPrintReceiptData({
                              branchName: branch?.name || "فرع الشلف - الشطية",
                              branchCity: branch?.city || "الشلف",
                              receiptNumber: `REC-${(item.id || "001").toString().padStart(5, "0")}`,
                              date: new Date().toISOString().split("T")[0],
                              studentName: item.studentName,
                              studentMatricule: item.regNumber,
                              trackName: item.trackName,
                              groupCode: item.groupCode,
                              feeAmount: item.feeAmount,
                              paidAmount: item.paymentStatus === "paid" ? item.feeAmount : 0,
                              paymentMethod: "نقداً (Espèce)",
                              cashierName: userName || "أمين الصندوق والتحصيل",
                            });
                            setIsPrintModalOpen(true);
                          }}
                          className="p-1.5 rounded-xl border border-blue-200 text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                          title="طباعة وصل السداد A4"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>"""

    if old_row_btn in content:
        content = content.replace(old_row_btn, new_row_btn)
    else:
        old_row_btn_crlf = old_row_btn.replace("\n", "\r\n")
        new_row_btn_crlf = new_row_btn.replace("\n", "\r\n")
        content = content.replace(old_row_btn_crlf, new_row_btn_crlf)

    if "<UniversalPrintModal" not in content:
        modal_code = """
      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="student_receipt"
        data={printReceiptData}
      />
"""
        closing = "    </div>\r\n  );\r\n};"
        if closing not in content:
            closing = "    </div>\n  );\n};"
        content = content.replace(closing, modal_code + "\r\n" + closing)

    with open(path, "wb") as f:
        f.write(content.encode("utf-8"))
    print("BranchAdmissionsTab wired successfully!")

wire_branch_admissions()
