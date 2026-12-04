import os

def update_branch_cash():
    path = "src/components/branch/BranchCashTab.tsx"
    with open(path, "rb") as f:
        content = f.read().decode("utf-8")
    
    # 1. Add downloadCSV and FileSpreadsheet imports
    if "downloadCSV" not in content:
        content = content.replace(
            'import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";',
            'import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";\r\nimport { downloadCSV } from "@/lib/exportExcel";'
        )
    if "FileSpreadsheet," not in content:
        content = content.replace(
            '  Wallet, \r\n',
            '  Wallet, \r\n  FileSpreadsheet,\r\n'
        )

    # 2. Add receipt modal state and handover state
    state_anchor = "const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);"
    new_states = """const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [receiptModalData, setReceiptModalData] = useState<any>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  // Handover state (persistent in SQLite)
  const [morningCashier, setMorningCashier] = useState("محمد رضا (أمين الصباح)");
  const [eveningCashier, setEveningCashier] = useState("سفيان بن عمار (أمين المساء)");
  const [handoverAmount, setHandoverAmount] = useState<number>(250000);
  const [centralDepositAmount, setCentralDepositAmount] = useState<number>(1000000);
  const [isHandoverSaved, setIsHandoverSaved] = useState<boolean>(false);
  const [latestHandoverRef, setLatestHandoverRef] = useState<string>("TRF-2026-9021");"""
    
    if "receiptModalData" not in content:
        content = content.replace(state_anchor, new_states)

    # 3. Add fund transfers fetch to useEffect
    fetch_fund_anchor = "useEffect(() => {\r\n    fetchTransactions();\r\n  }, [fetchTransactions]);"
    new_fetch_fund = """useEffect(() => {
    fetchTransactions();
    if (branchId) {
      fetch(`/api/v1/branch-portal/fund-transfers?branch_id=${branchId}`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            const latest = data[0];
            setMorningCashier(latest.senderName);
            setEveningCashier(latest.receiverName);
            setHandoverAmount(latest.handoverAmount);
            setCentralDepositAmount(latest.centralDepositAmount);
            setLatestHandoverRef(latest.referenceNum);
            setIsHandoverSaved(true);
          }
        })
        .catch(() => {});
    }
  }, [fetchTransactions, branchId]);"""

    if "fetch_fund_anchor" not in content and fetch_fund_anchor in content:
        content = content.replace(fetch_fund_anchor, new_fetch_fund)

    # 4. Update handleSignHandover to persist in SQLite
    old_handover = """  const handleSignHandover = () => {
    triggerToast("تم توقيع محضر تسليم العهدة النقدية المشتركة وإيداع الخزينة رسمياً!");
  };"""
    new_handover = """  const handleSignHandover = async () => {
    try {
      const res = await fetch("/api/v1/branch-portal/fund-transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branch_id: branchId,
          branch_name: branch?.name || "فرع الشلف - الشطية",
          sender_name: morningCashier,
          sender_role: "أمين الصباح",
          receiver_name: eveningCashier,
          receiver_role: "أمين المساء",
          transfer_type: "handover",
          handover_amount: handoverAmount,
          central_deposit_amount: centralDepositAmount,
          motif: `تسليم واستلام العهدة النقدية المشتركة وإيداع الخزينة المركزية لفرع ${branch?.name || "الفرع"}`
        })
      });
      if (res.ok) {
        const respData = await res.json();
        setIsHandoverSaved(true);
        setLatestHandoverRef(respData.reference_num || "TRF-2026-OK");
        triggerToast(`تم توقيع واعتماد محضر تسليم العهدة رقم ${respData.reference_num || "المسجل"} وحفظه بالداتابايز بنجاح! ✍️`);
      } else {
        triggerToast("تعذر تسجيل محضر التسليم بقاعدة البيانات.");
      }
    } catch {
      triggerToast("خطأ في الاتصال بالخادم.");
    }
  };"""

    if old_handover.replace("\n", "\r\n") in content:
        content = content.replace(old_handover.replace("\n", "\r\n"), new_handover.replace("\n", "\r\n"))
    elif old_handover in content:
        content = content.replace(old_handover, new_handover)

    # 5. Update handleDeleteTx to pass real branch, user, and entity IDs
    old_delete = """        await fetch("/api/v1/approvals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action_type: "حذف حركة مالية وإلغاء وصل قبض",
            branch_name: "فرع الجزائر العاصمة - حيدرة",
            requested_by: "الأستاذ عمر فاروق (مدير الفرع المشرف)",
            target_item: `وصل ${tx.receiptNumber} - للطالب ${tx.studentName} بمبلغ ${tx.amount} دج`,
            details: `طريقة الدفع: ${tx.paymentMethodLabel} - أمين الصندوق: ${tx.cashierName}`,
            reason: "خطأ في تسجيل الحركة المالية وطلب إلغاء الوصل واسترجاع القيد"
          })
        });"""

    new_delete = """        await fetch("/api/v1/approvals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action_type: "حذف حركة مالية وإلغاء وصل قبض",
            branch_name: branch?.name || "فرع الشلف - الشطية",
            requested_by: `${userName || "مدير الفرع"} (${roleLabel})`,
            target_item: `وصل ${tx.receiptNumber} - للطالب ${tx.studentName} بمبلغ ${tx.amount} دج`,
            details: `طريقة الدفع: ${tx.paymentMethodLabel} - أمين الصندوق: ${tx.cashierName} [TX_ID:${tx.id}]`,
            reason: "خطأ في تسجيل الحركة المالية وطلب إلغاء الوصل واسترجاع القيد",
            target_entity_type: "cash_transaction",
            target_entity_id: tx.id.toString(),
          })
        });"""

    if old_delete.replace("\n", "\r\n") in content:
        content = content.replace(old_delete.replace("\n", "\r\n"), new_delete.replace("\n", "\r\n"))
    elif old_delete in content:
        content = content.replace(old_delete, new_delete)

    # 6. Update handleEditTx to call PUT in backend
    old_edit = """  const handleEditTx = (tx: CashTransaction) => {
    const newNote = prompt("تعديل ملاحظة / اسم الطالب على الوصل:", tx.studentName);
    if (newNote) {
      setTransactions(prev => prev.map(t => t.id === tx.id ? { ...t, studentName: newNote } : t));
      triggerToast(`تم تعديل بيانات الوصل "${tx.receiptNumber}".`);
    }
  };"""

    new_edit = """  const handleEditTx = async (tx: CashTransaction) => {
    const newStudent = prompt("تعديل اسم الطالب على الوصل:", tx.studentName);
    if (!newStudent) return;
    const newAmtStr = prompt("تعديل مبلغ الوصل (دج):", tx.amount.toString());
    const newAmt = newAmtStr ? parseFloat(newAmtStr) : tx.amount;

    try {
      const res = await fetch(`/api/v1/branch-portal/cash-transactions/${tx.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: newStudent.trim(),
          amount: newAmt,
        }),
      });
      if (res.ok) {
        triggerToast(`تم تحديث بيانات الوصل "${tx.receiptNumber}" في الداتابايز بنجاح!`);
        fetchTransactions();
      } else {
        triggerToast("فشل تحديث الحركة المالية بالخادم.");
      }
    } catch {
      triggerToast("خطأ في الاتصال بالخادم.");
    }
  };"""

    if old_edit.replace("\n", "\r\n") in content:
        content = content.replace(old_edit.replace("\n", "\r\n"), new_edit.replace("\n", "\r\n"))
    elif old_edit in content:
        content = content.replace(old_edit, new_edit)

    # 7. Add Excel button in top bar next to print button
    old_top_bar = """          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="px-4 py-2.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة الجرد</span>
          </button>"""

    new_top_bar = """          {/* Excel Export Button */}
          <button
            type="button"
            onClick={() => {
              const headers = [
                "#",
                "رقم الوصل المالي",
                "التاريخ",
                "الوقت",
                "نوع الحركة",
                "اسم ولقب الطالب",
                "المقرر / الفوج",
                "أمين الصندوق",
                "المبلغ (دج)",
                "طريقة الدفع",
                "حالة القيد",
                "الملاحظات"
              ];
              const rows = filteredTx.map((tx, idx) => [
                idx + 1,
                tx.receiptNumber,
                tx.date,
                tx.time,
                tx.typeLabel,
                tx.studentName,
                tx.courseTitle,
                tx.cashierName,
                tx.amount,
                tx.paymentMethodLabel,
                tx.status === "verified" ? "مؤكد ومطابق" : "قيد المراجعة",
                tx.notes || ""
              ]);
              const dateStr = new Date().toISOString().slice(0, 10);
              downloadCSV(`كشف_الصندوق_والحركات_المالية_${branch?.name || "الفرع"}_${dateStr}.csv`, headers, rows);
              triggerToast("تم تنزيل كشف الصندوق المالي بصيغة Excel بنجاح! 📊");
            }}
            className="px-4 py-2.5 rounded-full border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
            title="تنزيل كشف الحركات المالية بصيغة Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>تصدير Excel</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="px-4 py-2.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة الجرد</span>
          </button>"""

    if old_top_bar.replace("\n", "\r\n") in content:
        content = content.replace(old_top_bar.replace("\n", "\r\n"), new_top_bar.replace("\n", "\r\n"))
    elif old_top_bar in content:
        content = content.replace(old_top_bar, new_top_bar)

    # 8. Wire table row receipt download
    old_row_download = """                        <button
                          type="button"
                          onClick={() => triggerToast(`تم تنزيل إيصال القبض ${tx.receiptNumber} بصيغة PDF`)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-purple-200 text-[#2D0C4E] hover:bg-purple-100 text-[10px] font-bold transition-colors cursor-pointer"
                          title="تحميل وصل القبض"
                        >
                          <Download className="w-3 h-3 text-[#8957BD]" />
                          <span>تحميل</span>
                        </button>"""

    new_row_download = """                        <button
                          type="button"
                          onClick={() => {
                            setReceiptModalData({
                              branchName: branch?.name || "فرع الشلف - الشطية",
                              branchCity: branch?.city || "الشلف",
                              receiptNumber: tx.receiptNumber,
                              date: tx.date || new Date().toISOString().split("T")[0],
                              studentName: tx.studentName,
                              studentMatricule: `EDU-${tx.receiptNumber.replace(/[^0-9]/g, '').slice(-4) || '2026'}`,
                              trackName: tx.courseTitle,
                              groupCode: tx.type === "new_enrollment" ? "Fouj-01" : "Fouj",
                              feeAmount: Math.abs(tx.amount),
                              paidAmount: Math.abs(tx.amount),
                              paymentMethod: tx.paymentMethodLabel,
                              cashierName: tx.cashierName || userName || "أمين الصندوق",
                            });
                            setIsReceiptModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-purple-200 text-[#2D0C4E] hover:bg-purple-100 text-[10px] font-bold transition-colors cursor-pointer"
                          title="معاينة وطباعة وصل القبض A4"
                        >
                          <Download className="w-3 h-3 text-[#8957BD]" />
                          <span>تحميل</span>
                        </button>"""

    if old_row_download.replace("\n", "\r\n") in content:
        content = content.replace(old_row_download.replace("\n", "\r\n"), new_row_download.replace("\n", "\r\n"))
    elif old_row_download in content:
        content = content.replace(old_row_download, new_row_download)

    # 9. Add Receipt Print Modal at bottom
    if "isReceiptModalOpen" in content and "templateType=\"student_receipt\"" not in content:
        closing = "    </div>\r\n  );\r\n};"
        if closing not in content:
            closing = "    </div>\n  );\n};"
        receipt_modal_code = """
      {/* Official Receipt Printable Modal */}
      <UniversalPrintModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        templateType="student_receipt"
        data={receiptModalData}
      />
"""
        content = content.replace(closing, receipt_modal_code + "\r\n" + closing)

    with open(path, "wb") as f:
        f.write(content.encode("utf-8"))
    print("BranchCashTab updated successfully!")


def update_branch_admissions():
    path = "src/components/branch/BranchAdmissionsTab.tsx"
    with open(path, "rb") as f:
        content = f.read().decode("utf-8")

    # In handleDeleteStudentWithApproval: send real branch name, real user, and target_entity_type
    old_adm_delete = """        await fetch("/api/v1/approvals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action_type: "حذف تسجيل طالب واسترجاع الرسوم",
            branch_name: "فرع الجزائر العاصمة - حيدرة",
            requested_by: "الأستاذ عمر فاروق (مدير الفرع المشرف)",
            target_item: `الطالب ${item.studentName} (${item.regNumber}) - المسار: ${item.trackName}`,
            details: `المبلغ: ${item.feeAmount} دج - الفوج: ${item.groupCode}`,
            reason: reason
          })
        });"""

    new_adm_delete = """        await fetch("/api/v1/approvals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action_type: "حذف تسجيل طالب واسترجاع الرسوم",
            branch_name: branch?.name || "فرع الشلف - الشطية",
            requested_by: `${userName || "مدير الفرع"} (${roleLabel})`,
            target_item: `الطالب ${item.studentName} (${item.regNumber}) - المسار: ${item.trackName}`,
            details: `المبلغ: ${item.feeAmount} دج - الفوج: ${item.groupCode} [ADMISSION_ID:${item.id}]`,
            reason: reason,
            target_entity_type: "admission",
            target_entity_id: item.id.toString(),
          })
        });"""

    if old_adm_delete.replace("\n", "\r\n") in content:
        content = content.replace(old_adm_delete.replace("\n", "\r\n"), new_adm_delete.replace("\n", "\r\n"))
    elif old_adm_delete in content:
        content = content.replace(old_adm_delete, new_adm_delete)

    with open(path, "wb") as f:
        f.write(content.encode("utf-8"))
    print("BranchAdmissionsTab updated successfully!")

update_branch_cash()
update_branch_admissions()
