"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useBranchContext } from "@/lib/useBranchContext";
import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";
import { downloadCSV } from "@/lib/exportExcel";
import {
  Wallet,
  Banknote,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  Printer,
  Download,
  Search,
  Plus,
  Edit3,
  Trash2,
  Receipt,
  X,
} from "lucide-react";

const fmtAmount = (val: number) =>
  Math.max(0, Math.round(Number(val) || 0)).toLocaleString("en-US");

export const BranchCashTab: React.FC = () => {
  const { branch, branchId, userName, roleLabel } = useBranchContext();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [fundTransfers, setFundTransfers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterKind, setFilterKind] = useState<"ALL" | "payment" | "handover">("ALL");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showHandoverModal, setShowHandoverModal] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printData, setPrintData] = useState<any>(null);

  // New Cash Receipt Form
  const [studentName, setStudentName] = useState("");
  const [courseTitle, setCourseTitle] = useState("رسوم دورة تدريبية");
  const [receiptAmount, setReceiptAmount] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handover to GM Form
  const [handoverAmount, setHandoverAmount] = useState<string>("");
  const [handoverMotif, setHandoverMotif] = useState(
    "توريد وتسليم الإيرادات النقدية للخزينة المركزية"
  );

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const getAuthHeaders = (withJson = true): Record<string, string> => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("access_token")
        : null;
    const headers: Record<string, string> = {};
    if (withJson) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  const fetchFinanceData = useCallback(async () => {
    if (!branchId) return;
    try {
      setLoading(true);
      const headers = getAuthHeaders(false);
      const [txRes, ftRes] = await Promise.all([
        fetch(`/api/v1/branch-portal/cash-transactions?branch_id=${branchId}`, { headers }),
        fetch(`/api/v1/branch-portal/fund-transfers?branch_id=${branchId}`, { headers }),
      ]);
      if (txRes.ok) {
        const txData = await txRes.json();
        setTransactions(Array.isArray(txData) ? txData : []);
      }
      if (ftRes.ok) {
        const ftData = await ftRes.json();
        setFundTransfers(Array.isArray(ftData) ? ftData : []);
      }
    } catch {
      triggerToast("تعذر تحميل البيانات المالية من الخادم");
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    fetchFinanceData();
  }, [fetchFinanceData]);

  // KPIs
  const validTransactions = transactions.filter((t) => (Number(t.amount) || 0) > 0);
  const grossCashTotal = validTransactions.reduce(
    (sum, t) => sum + (Number(t.amount) || 0),
    0
  );

  const getTransferAmount = (ft: any) =>
    Number(ft.handoverAmount ?? ft.handover_amount ?? ft.amount ?? 0) || 0;

  // Transfers sent to GM vs received from agents
  const gmTransfers = fundTransfers.filter(
    (ft) => (ft.receiverName || ft.receiver_name || "").includes("المدير العام") ||
            (ft.receiverRole || ft.receiver_role || "").includes("المدير العام")
  );
  const pendingTransfersTotal = gmTransfers
    .filter((ft) => ft.status === "pending")
    .reduce((sum, ft) => sum + getTransferAmount(ft), 0);
  const confirmedTransfersTotal = gmTransfers
    .filter((ft) => ft.status === "confirmed")
    .reduce((sum, ft) => sum + getTransferAmount(ft), 0);

  const availableVaultBalance = Math.max(
    0,
    grossCashTotal - pendingTransfersTotal - confirmedTransfersTotal
  );

  // Unified Ledger
  const unifiedLedger = [
    ...validTransactions.map((tx) => ({
      id: `tx-${tx.id}`,
      rawId: tx.id,
      raw: tx,
      kind: "payment" as const,
      reference: tx.receiptNumber || tx.receipt_number || `REC-${tx.id}`,
      title: `${tx.studentName || tx.student_name || "طالب"} — ${tx.courseTitle || tx.course_title || "تكوين"}`,
      subLabel: `أمين الصندوق: ${tx.cashierName || tx.cashier_name || "الإدارة"}`,
      amount: Number(tx.amount) || 0,
      status: tx.status || "verified",
      createdAt: tx.createdAt || tx.created_at || "",
    })),
    ...fundTransfers.map((ft) => {
      const sender = ft.senderName || ft.sender_name || "المرسل";
      const receiver = ft.receiverName || ft.receiver_name || "المستلم";
      return {
        id: `ft-${ft.id}`,
        rawId: ft.id,
        raw: ft,
        kind: "handover" as const,
        reference: ft.referenceNum || ft.reference || `TRF-${ft.id}`,
        title: `تحويل أموال: ${sender} ⬅ ${receiver}`,
        subLabel: ft.motif || "تسليم أموال نقدية",
        amount: getTransferAmount(ft),
        status: ft.status || "pending",
        createdAt: ft.createdAt || ft.created_at || "",
      };
    }),
  ].sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );

  const filteredLedger = unifiedLedger.filter((item) => {
    if (filterKind !== "ALL" && item.kind !== filterKind) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.reference.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.subLabel.toLowerCase().includes(q)
    );
  });

  const handleIssueReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(receiptAmount) || 0;
    if (!studentName.trim() || amt <= 0) {
      triggerToast("يرجى إدخال اسم الطالب ومبلغ صحيح");
      return;
    }
    try {
      setIsSubmitting(true);
      const res = await fetch("/api/v1/branch-portal/cash-transactions", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          branch_id: branchId || 1,
          student_name: studentName.trim(),
          course_title: courseTitle.trim() || "رسوم دورة تدريبية",
          cashier_name: userName || "مدير الفرع",
          amount: amt,
          payment_method: "cash",
          type: "new_enrollment",
          status: "verified",
        }),
      });
      if (res.ok) {
        triggerToast(`تم تسجيل وصل قبض نقدي بمبلغ ${fmtAmount(amt)} دج بنجاح`);
        setShowAddModal(false);
        setStudentName("");
        setReceiptAmount("");
        fetchFinanceData();
      } else {
        triggerToast("تعذر تسجيل الوصل المالي");
      }
    } catch {
      triggerToast("خطأ في الاتصال بالخادم");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(handoverAmount) || 0;
    if (amt <= 0) {
      triggerToast("يرجى إدخال مبلغ صحيح للتسليم");
      return;
    }
    try {
      setIsSubmitting(true);
      const res = await fetch("/api/v1/branch-portal/fund-transfers", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          branch_id: branchId || 1,
          branch_name: branch?.name || "الفرع المعتمد",
          sender_name: userName || "مدير الفرع",
          sender_role: "مدير الفرع",
          receiver_name: "المدير العام",
          receiver_role: "المدير العام",
          transfer_type: "central_deposit",
          handover_amount: amt,
          central_deposit_amount: amt,
          motif: handoverMotif.trim() || "توريد أموال للخزينة المركزية",
        }),
      });
      if (res.ok) {
        triggerToast(`تم تسجيل محضر تسليم مبلغ ${fmtAmount(amt)} دج للمدير العام`);
        setShowHandoverModal(false);
        setHandoverAmount("");
        fetchFinanceData();
      } else {
        triggerToast("تعذر تسجيل محضر التسليم");
      }
    } catch {
      triggerToast("خطأ في الاتصال بالخادم");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmAgentHandover = async (transferId: number) => {
    try {
      const res = await fetch(`/api/v1/branch-portal/fund-transfers/${transferId}/status`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ status: "confirmed", notes: "تم الاستلام والمصادقة من مدير الفرع" }),
      });
      if (res.ok) {
        triggerToast("تم تأكيد استلام المبلغ في خزينة الفرع بنجاح");
        fetchFinanceData();
      } else {
        triggerToast("تعذر تأكيد الاستلام");
      }
    } catch {
      triggerToast("خطأ في الاتصال بالخادم");
    }
  };

  const handleEditTx = async (tx: any) => {
    const currentName = tx.studentName || tx.student_name || "";
    const newStudent = prompt("تعديل اسم الطالب على الوصل:", currentName);
    if (!newStudent) return;
    const newAmtStr = prompt("تعديل مبلغ الوصل (دج):", String(tx.amount || 0));
    const newAmt = newAmtStr ? parseFloat(newAmtStr) : tx.amount;

    try {
      const res = await fetch(`/api/v1/branch-portal/cash-transactions/${tx.id}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ student_name: newStudent.trim(), amount: newAmt }),
      });
      if (res.ok) {
        triggerToast("تم تحديث بيانات الوصل بنجاح");
        fetchFinanceData();
      } else {
        triggerToast("فشل تحديث الوصل");
      }
    } catch {
      triggerToast("خطأ في الاتصال بالخادم");
    }
  };

  const handleRequestDeleteTx = async (tx: any) => {
    const ref = tx.receiptNumber || tx.receipt_number || `REC-${tx.id}`;
    if (!confirm(`هل تريد إرسال طلب إلغاء الوصل "${ref}" إلى المدير العام؟`)) return;
    try {
      await fetch("/api/v1/approvals", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          action_type: "حذف حركة مالية وإلغاء وصل قبض",
          branch_name: branch?.name || "الفرع",
          requested_by: `${userName || "مدير الفرع"} (${roleLabel})`,
          target_item: `وصل ${ref} - بمبلغ ${tx.amount} دج`,
          details: `طلب إلغاء وصل قبض [TX_ID:${tx.id}]`,
          reason: "طلب مراجعة وإلغاء وصل مالي",
          target_entity_type: "cash_transaction",
          target_entity_id: String(tx.id),
        }),
      });
      triggerToast("تم إرسال طلب الإلغاء إلى المدير العام للموافقة");
    } catch {
      triggerToast("تعذر إرسال الطلب");
    }
  };

  const handleExportCSV = () => {
    const headers = ["المرجع", "النوع", "البيان", "المبلغ (دج)", "الحالة", "التاريخ"];
    const rows = filteredLedger.map((item) => [
      item.reference,
      item.kind === "payment" ? "قبض نقدي" : "تسليم أموال",
      item.title,
      String(item.amount),
      item.status,
      item.createdAt ? item.createdAt.split("T")[0] : "",
    ]);
    downloadCSV(`branch_finance_${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
    triggerToast("تم تصدير الكشف المالي بنجاح");
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {toastMsg && (
        <div className="fixed bottom-6 left-6 z-50 px-5 py-3.5 rounded-2xl bg-[#2f003b] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#fee083]/40">
          <CheckCircle2 className="w-5 h-5 text-[#fee083] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 1. Header Card (Stitch Finance) */}
      <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#2f003b] text-[#fee083] flex items-center justify-center shrink-0">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-extrabold text-[#2f003b]">المالية وخزينة الفرع</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#fee083]/40 text-[#715c08] text-[11px] font-extrabold">
                خزينة الكاش الموحدة
              </span>
            </div>
            <p className="text-xs text-[#4e444e] mt-1">
              مراقبة السيولة النقدية بالفرع، قبض الوصولات، وتوريد الأموال للمدير العام
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#2f003b] hover:bg-[#4a1257] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 text-[#fee083]" />
            <span>قبض مبلغ / وصل جديد</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setHandoverAmount(String(availableVaultBalance > 0 ? availableVaultBalance : ""));
              setShowHandoverModal(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-[#ffeffd] hover:bg-[#ffe7ff] text-[#2f003b] border border-[#d1c2cf]/50 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowRightLeft className="w-4 h-4 text-[#4a1257]" />
            <span>تسليم أموال للمدير العام</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-[#715c08] hover:bg-[#574605] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>تصدير الكشف المالي</span>
          </button>
        </div>
      </div>

      {/* 2. 4-Column Stitch KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-[#4e444e] font-bold mb-1">الرصيد النقدي بالخزينة</div>
            <div className="text-xl font-extrabold font-mono text-[#2f003b]">
              {fmtAmount(availableVaultBalance)} دج
            </div>
            <div className="text-[11px] text-[#80737f] mt-1">متاح للتوريد المركزي</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#ffeffd] text-[#4a1257] flex items-center justify-center">
            <Banknote className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-[#4e444e] font-bold mb-1">إجمالي المقبوضات (كاش)</div>
            <div className="text-xl font-extrabold font-mono text-emerald-700">
              {fmtAmount(grossCashTotal)} دج
            </div>
            <div className="text-[11px] text-emerald-600 mt-1">
              {validTransactions.length} وصل قبض مسجل
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-[#4e444e] font-bold mb-1">أموال قيد التسليم</div>
            <div className="text-xl font-extrabold font-mono text-[#715c08]">
              {fmtAmount(pendingTransfersTotal)} دج
            </div>
            <div className="text-[11px] text-[#80737f] mt-1">بانتظار مصادقة المدير العام</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#fee083]/40 text-[#715c08] flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-[#4e444e] font-bold mb-1">الأموال المسلمة والمعتمدة</div>
            <div className="text-xl font-extrabold font-mono text-[#2f003b]">
              {fmtAmount(confirmedTransfersTotal)} دج
            </div>
            <div className="text-[11px] text-[#80737f] mt-1">
              {gmTransfers.filter((f) => f.status === "confirmed").length} عملية توريد مؤكدة
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#ffeffd] text-[#2f003b] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. Unified Cash Ledger */}
      <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { id: "ALL", label: "الكل" },
              { id: "payment", label: "مقبوضات الطلبة (كاش)" },
              { id: "handover", label: "محاضر تسليم الأموال" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterKind(f.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                  filterKind === f.id
                    ? "bg-[#4a1257] text-white"
                    : "bg-[#ffeffd] text-[#4e444e] hover:bg-[#ffe7ff]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#80737f] absolute top-1/2 right-3 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالمرجع، اسم الطالب، أو البيان..."
              className="w-full pr-9 pl-4 py-2 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/50 text-xs outline-none focus:border-[#4a1257]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
              <tr>
                <th className="py-3 px-4">المرجع</th>
                <th className="py-3 px-4">النوع</th>
                <th className="py-3 px-4">البيان والتفاصيل</th>
                <th className="py-3 px-4">المبلغ</th>
                <th className="py-3 px-4">الحالة</th>
                <th className="py-3 px-4">التاريخ</th>
                <th className="py-3 px-4 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffe7ff]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#80737f]">
                    جاري تحميل الحركات المالية...
                  </td>
                </tr>
              ) : filteredLedger.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#80737f]">
                    لا توجد حركات مالية مطابقة.
                  </td>
                </tr>
              ) : (
                filteredLedger.map((item) => {
                  const isPendingAgentHandover =
                    item.kind === "handover" &&
                    item.status === "pending" &&
                    !(item.raw.receiverRole || item.raw.receiver_role || "").includes("المدير العام");

                  return (
                    <tr key={item.id} className="hover:bg-[#fff7fb]">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#4a1257]">
                        {item.reference}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                            item.kind === "payment"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-[#ffeffd] text-[#4a1257]"
                          }`}
                        >
                          {item.kind === "payment" ? "قبض كاش" : "تسليم أموال"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#2f003b]">{item.title}</div>
                        <div className="text-[11px] text-[#80737f] mt-0.5">{item.subLabel}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-extrabold text-emerald-700">
                        {fmtAmount(item.amount)} دج
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                            item.status === "confirmed" || item.status === "verified"
                              ? "bg-emerald-100 text-emerald-800"
                              : item.status === "contested"
                              ? "bg-[#ffdad6] text-[#ba1a1a]"
                              : "bg-[#fee083] text-[#231b00]"
                          }`}
                        >
                          {item.status === "confirmed" || item.status === "verified"
                            ? "مؤكد"
                            : item.status === "contested"
                            ? "معترض عليه"
                            : "قيد الانتظار"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#4e444e]">
                        {item.createdAt ? item.createdAt.split("T")[0] : "—"}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setPrintData({
                                reference: item.reference,
                                studentName: item.title,
                                amount: item.amount,
                                branchName: branch?.name || "الفرع",
                                date: item.createdAt ? item.createdAt.split("T")[0] : new Date().toISOString().split("T")[0],
                              });
                              setIsPrintModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-[#ffe7ff] text-[#2f003b] hover:bg-[#fddfff] cursor-pointer"
                            title="طباعة وصل رسمي A4"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          {isPendingAgentHandover && (
                            <button
                              type="button"
                              onClick={() => handleConfirmAgentHandover(item.rawId)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                            >
                              تأكيد الاستلام
                            </button>
                          )}

                          {item.kind === "payment" && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleEditTx(item.raw)}
                                className="p-1.5 rounded-lg bg-[#ffeffd] text-[#4a1257] hover:bg-[#ffe7ff] cursor-pointer"
                                title="تعديل"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRequestDeleteTx(item.raw)}
                                className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                                title="طلب إلغاء"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: New Cash Receipt */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-[#ffe7ff]">
            <div className="bg-[#2f003b] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#fee083]" />
                <span>تسجيل وصل قبض نقدي (كاش)</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleIssueReceipt} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#2f003b] mb-1">اسم الطالب *</label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="مثال: أمين بوعلام"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#2f003b] mb-1">البيان / الدورة</label>
                <input
                  type="text"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#2f003b] mb-1">المبلغ المقبوض (دج) *</label>
                <input
                  type="number"
                  min={1}
                  required
                  dir="ltr"
                  value={receiptAmount}
                  onChange={(e) => setReceiptAmount(e.target.value)}
                  placeholder="5000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#fff7fb] font-mono font-bold outline-none focus:border-[#4a1257]"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#2f003b] hover:bg-[#4a1257] text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? "جاري الحفظ..." : "تأكيد القبض"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Handover to General Manager */}
      {showHandoverModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-[#ffe7ff]">
            <div className="bg-[#2f003b] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-[#fee083]" />
                <span>محضر تسليم الأموال للمدير العام</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowHandoverModal(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitHandover} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#4e444e] mb-1">المُسلّم</label>
                  <input
                    type="text"
                    readOnly
                    value={userName || "مدير الفرع"}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#ffeffd] text-[#2f003b] font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#4e444e] mb-1">المُستلم</label>
                  <input
                    type="text"
                    readOnly
                    value="المدير العام"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#ffeffd] text-[#2f003b] font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-[#2f003b] mb-1">المبلغ المُسلّم (دج) *</label>
                <input
                  type="number"
                  min={1}
                  required
                  dir="ltr"
                  value={handoverAmount}
                  onChange={(e) => setHandoverAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#fff7fb] font-mono font-bold outline-none focus:border-[#4a1257]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#2f003b] mb-1">البيان / سبب التوريد</label>
                <input
                  type="text"
                  value={handoverMotif}
                  onChange={(e) => setHandoverMotif(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowHandoverModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#2f003b] hover:bg-[#4a1257] text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? "جاري التسجيل..." : "تأكيد التسليم"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Print Modal */}
      {isPrintModalOpen && printData && (
        <UniversalPrintModal
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
          templateType="cash_closing"
          data={printData}
        />
      )}
    </div>
  );
};
