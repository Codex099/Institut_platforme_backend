"use client";

import React, { useState, useEffect } from "react";
import {
  Receipt,
  Search,
  Printer,
  Download,
  Plus,
  ArrowRightLeft,
  CheckCircle2,
  WalletCards,
  Banknote,
  X,
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";

interface AgentPaymentsTabProps {
  transactions: any[];
  fundTransfers?: any[];
  todayCashTotal?: number;
  onRecordPayment: (payload: any) => Promise<any>;
  onSubmitHandover?: (payload: any) => Promise<any>;
  onPrintReceipt: (data: any) => void;
}

const fmtAmount = (val: number) => Math.max(0, Math.round(Number(val) || 0)).toLocaleString("en-US");

export const AgentPaymentsTab: React.FC<AgentPaymentsTabProps> = ({
  transactions,
  fundTransfers = [],
  onRecordPayment,
  onSubmitHandover,
  onPrintReceipt,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "cash" | "handover">("ALL");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showHandoverModal, setShowHandoverModal] = useState(false);

  // Logged-in Agent & Directors list
  const [agentName, setAgentName] = useState("سفيان بن عمار");
  const [branchName, setBranchName] = useState("فرع الشلف - الشطية");
  const [directors, setDirectors] = useState<{ id: number; full_name: string }[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const n = localStorage.getItem("user_full_name");
      const b = localStorage.getItem("user_branch_name");
      if (n) setAgentName(n);
      if (b) setBranchName(b);
    }
    const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
    fetch("/api/v1/approvals/directors/all", { headers })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setDirectors(list);
          setReceiverName(list[0].full_name);
        }
      })
      .catch(() => {});
  }, []);

  // Record Payment Modal state (Cash only)
  const [studentName, setStudentName] = useState("");
  const [courseTitle, setCourseTitle] = useState("اللغة الإنجليزية للكبار B1");
  const [amount, setAmount] = useState<number>(3500);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fund Handover Modal state
  const [receiverName, setReceiverName] = useState("أ. كمال بن بوعلي (مدير الفرع)");
  const [handoverAmount, setHandoverAmount] = useState<number>(0);
  const [handoverShift, setHandoverShift] = useState("الفترة الصباحية والمسائية");
  const [handoverMotif, setHandoverMotif] = useState("تسليم الأموال اليومية المحصلة من تسجيلات واشتراكات الطلبة");
  const [isSubmittingHandover, setIsSubmittingHandover] = useState(false);

  // Live KPIs (Real cash balance = total received - pending & confirmed handovers)
  const validTransactions = transactions.filter((t) => (Number(t.amount) || 0) > 0);
  const grossCashTotal = validTransactions.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const getTransferAmount = (ft: any) => Number(ft.handoverAmount ?? ft.handover_amount ?? ft.amount ?? 0) || 0;
  const pendingHandovers = fundTransfers.filter((f) => f.status === "pending");
  const pendingHandoversTotal = pendingHandovers.reduce((acc, curr) => acc + getTransferAmount(curr), 0);
  const confirmedHandovers = fundTransfers.filter((f) => f.status === "confirmed");
  const confirmedHandoversTotal = confirmedHandovers.reduce((acc, curr) => acc + getTransferAmount(curr), 0);

  const availableCashBalance = Math.max(0, grossCashTotal - pendingHandoversTotal - confirmedHandoversTotal);

  // Unified ledger entries (cash payments + fund handovers)
  const unifiedLedger = [
    ...validTransactions.map((tx) => ({
      id: `tx-${tx.id}`,
      raw: tx,
      kind: "payment" as const,
      reference: tx.receipt_number || `REC-${tx.id}`,
      title: `${tx.student_name || "طالب"} (${tx.course_title || "تكوين"})`,
      channelLabel: "نقداً (كاش بالفرع)",
      amount: Number(tx.amount) || 0,
      createdAt: tx.created_at || "",
    })),
    ...fundTransfers.map((ft) => ({
      id: `ft-${ft.id}`,
      raw: ft,
      kind: "handover" as const,
      reference: ft.referenceNum || ft.reference || `TRF-${ft.id}`,
      title: `توريد أموال إلى ${ft.receiverName || ft.receiver_name || "مدير الفرع"}`,
      channelLabel: "تحويل نقدي لمدير الفرع",
      amount: getTransferAmount(ft),
      createdAt: ft.createdAt || ft.created_at || "",
    })),
  ].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  const filteredLedger = unifiedLedger.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.reference.toLowerCase().includes(q) ||
      item.channelLabel.toLowerCase().includes(q);

    const matchFilter =
      selectedFilter === "ALL" ||
      (selectedFilter === "handover" && item.kind === "handover") ||
      (selectedFilter === "cash" && item.kind === "payment");

    return matchSearch && matchFilter;
  });

  const handleRecordNewPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || amount <= 0) {
      alert("يرجى إدخال اسم الطالب ومبلغ صحيح أكبر من الصفر!");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await onRecordPayment({
        branch_id: 1,
        student_name: studentName,
        course_title: courseTitle,
        cashier_name: `${agentName} (عون إداري)`,
        amount,
        payment_method: "cash",
        type: "manual_receipt",
        status: "verified",
        notes: notes || "قبض نقدي مباشر بشباك الصندوق والاستقبال",
      });

      setShowAddModal(false);
      setStudentName("");
      setNotes("");

      onPrintReceipt({
        receiptNumber: res?.receipt_number || `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        studentName,
        courseTitle,
        amount,
        totalFee: amount,
        remainingDebt: 0,
        paymentMethod: "نقداً (كاش بالصندوق)",
        notes: notes || "وصل رسمي صادر عن شباك القبض",
      });
    } catch (err: any) {
      alert(err?.message || "حدث خطأ أثناء تسجيل القبض");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCSV = () => {
    const headers = ["المرجع", "نوع العملية", "البيان / الطرف", "الوسيلة", "المبلغ (دج)", "التاريخ"];
    const rows = filteredLedger.map((item) => [
      item.reference,
      item.kind === "handover" ? "تسليم أموال" : "مقبوضات نقدية",
      item.title,
      item.channelLabel,
      String(item.amount),
      item.createdAt,
    ]);
    downloadCSV(`سجل_المالية_والمدفوعات_${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* 1. الترويسة العلوية */}
      <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#2f003b] text-[#fee083] flex items-center justify-center shrink-0 shadow-sm">
            <WalletCards className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-[#2f003b]">المالية والمدفوعات</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#fee083] text-[#231b00] text-[11px] font-extrabold">
                خزينة الكاش الموحدة
              </span>
            </div>
            <p className="text-xs text-[#4e444e] mt-1">
              مراقبة السيولة النقدية، تسليم الأموال، وسجل المعاملات والوصولات الرسمية A4
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#2f003b] hover:bg-[#4a1257] text-white text-xs font-extrabold flex items-center gap-2 shadow-sm cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4 text-[#fee083]" />
            <span>قبض مبلغ / وصل جديد</span>
          </button>

          {onSubmitHandover && (
            <button
              type="button"
              onClick={() => {
                setHandoverAmount(availableCashBalance);
                setShowHandoverModal(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#ffeffd] hover:bg-[#ffe7ff] text-[#2f003b] border border-[#d1c2cf]/50 text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-all"
            >
              <ArrowRightLeft className="w-4 h-4 text-[#4a1257]" />
              <span>تسليم أموال لمدير الفرع</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-[#715c08] hover:bg-[#5b4905] text-white text-xs font-extrabold flex items-center gap-2 shadow-sm cursor-pointer transition-all"
          >
            <Download className="w-4 h-4" />
            <span>تصدير الكشف المالي</span>
          </button>
        </div>
      </div>

      {/* 2. شبكة بطاقات المؤشرات (2x2 كاش فقط + أموال) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#4e444e]">الرصيد المتاح حالياً بالصندوق (كاش)</p>
            <h3 className="text-2xl font-black text-[#2f003b] mt-1 font-mono tabular-nums">
              {fmtAmount(availableCashBalance)} <span className="text-xs font-sans font-bold text-[#4e444e]">د.ج</span>
            </h3>
            <p className="text-[11px] font-bold text-emerald-600 mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>المتوفر بيد العون بعد خصم الأموال المسلمة</span>
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#ffeffd] text-[#4a1257] flex items-center justify-center shrink-0">
            <Banknote className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#4e444e]">إجمالي المقبوضات النقدية</p>
            <h3 className="text-2xl font-black text-[#2f003b] mt-1 font-mono tabular-nums">
              {fmtAmount(grossCashTotal)} <span className="text-xs font-sans font-bold text-[#4e444e]">د.ج</span>
            </h3>
            <p className="text-[11px] font-bold text-[#80737f] mt-1">
              {validTransactions.length} وصولات قبض نقدية مسجلة
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#ffeffd] text-[#4a1257] flex items-center justify-center shrink-0">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#4e444e]">أموال بانتظار استلام المدير</p>
            <h3 className="text-2xl font-black text-[#2f003b] mt-1 font-mono tabular-nums">
              {fmtAmount(pendingHandoversTotal)} <span className="text-xs font-sans font-bold text-[#4e444e]">د.ج</span>
            </h3>
            <p className="text-[11px] font-bold text-[#80737f] mt-1">
              {pendingHandovers.length} طلبات تسليم أموال قيد المصادقة
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#fee083]/40 text-[#715c08] flex items-center justify-center shrink-0">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#4e444e]">الأموال المسلمة والمعتمدة</p>
            <h3 className="text-2xl font-black text-[#2f003b] mt-1 font-mono tabular-nums">
              {fmtAmount(confirmedHandoversTotal)} <span className="text-xs font-sans font-bold text-[#4e444e]">د.ج</span>
            </h3>
            <p className="text-[11px] font-bold text-[#80737f] mt-1">
              {confirmedHandovers.length} عمليات توريد مؤكدة لمدير الفرع
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#ffeffd] text-[#4a1257] flex items-center justify-center shrink-0">
            <WalletCards className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. قسم طلبات تسليم الأموال النقدية */}
      <div className="bg-white rounded-2xl border border-[#ffe7ff] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#ffe7ff] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-[#2f003b]">طلبات تسليم الأموال النقدية لمدير الفرع</h3>
            <p className="text-xs text-[#4e444e] mt-0.5">
              متابعة تسليمات الأموال النقدية الصادرة عن شباك الاستقبال وحالة اعتمادها
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#fee083]/50 text-[#715c08] text-[11px] font-extrabold self-start sm:self-auto">
            {pendingHandovers.length > 0 ? `${pendingHandovers.length} بانتظار المصادقة` : "لا توجد أموال معلقة"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
              <tr>
                <th className="py-3.5 px-5">المرجع</th>
                <th className="py-3.5 px-4">المسلّم</th>
                <th className="py-3.5 px-4">المبلغ المسلّم</th>
                <th className="py-3.5 px-4">المستلم</th>
                <th className="py-3.5 px-4">التاريخ</th>
                <th className="py-3.5 px-5">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffe7ff]">
              {fundTransfers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#80737f] font-bold">
                    لم يتم تسجيل أي طلبات تسليم أموال بعد.
                  </td>
                </tr>
              ) : (
                fundTransfers.slice(0, 5).map((ft) => (
                  <tr key={ft.id} className="hover:bg-[#fff7fb]">
                    <td className="py-3.5 px-5 font-mono font-bold text-[#2f003b]">
                      #{ft.referenceNum || ft.reference || `TRF-${ft.id}`}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#2f003b]">
                      {ft.senderName || ft.sender_name || agentName}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-extrabold text-[#2f003b] tabular-nums">
                      {fmtAmount(getTransferAmount(ft))} د.ج
                    </td>
                    <td className="py-3.5 px-4 text-[#4e444e]">
                      {ft.receiverName || ft.receiver_name || "مدير الفرع"}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#80737f]">
                      {(ft.createdAt || ft.created_at)
                        ? new Date(ft.createdAt || ft.created_at).toLocaleString("en-GB")
                        : "—"}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                          ft.status === "confirmed"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-[#fee083] text-[#231b00]"
                        }`}
                      >
                        {ft.status === "confirmed" ? "تم الاعتماد" : "بانتظار المصادقة"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. سجل المعاملات والمدفوعات الموحد */}
      <div className="bg-white rounded-2xl border border-[#ffe7ff] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#ffe7ff] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-extrabold text-[#2f003b]">سجل المعاملات والمدفوعات الموحد</h3>
            <p className="text-xs text-[#4e444e] mt-0.5">
              متابعة المقبوضات النقدية وتسليم الأموال بالصندوق (كاش فقط)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "ALL", label: "الكل" },
                { id: "cash", label: "المقبوضات (كاش)" },
                { id: "handover", label: "تسليم الأموال" },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setSelectedFilter(pill.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                  selectedFilter === pill.id
                    ? "bg-[#2f003b] text-white shadow-xs"
                    : "bg-[#ffeffd] text-[#2f003b] hover:bg-[#ffe7ff]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* شريط البحث */}
        <div className="px-5 py-3 bg-[#fff7fb] border-b border-[#ffe7ff]">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#80737f] absolute top-1/2 right-3 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="بحث بالمرجع، اسم الطالب، أو الدورة..."
              className="w-full pr-9 pl-4 py-2 rounded-xl bg-white border border-[#d1c2cf]/50 text-xs outline-none focus:border-[#4a1257]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
              <tr>
                <th className="py-3.5 px-5">المرجع</th>
                <th className="py-3.5 px-4">نوع العملية</th>
                <th className="py-3.5 px-4">البيان / الطرف</th>
                <th className="py-3.5 px-4">المبلغ</th>
                <th className="py-3.5 px-4">الوسيلة</th>
                <th className="py-3.5 px-4">التاريخ</th>
                <th className="py-3.5 px-5 text-center">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffe7ff]">
              {filteredLedger.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#80737f] font-bold">
                    لا توجد معاملات مطابقة للتصفية الحالية.
                  </td>
                </tr>
              ) : (
                filteredLedger.map((item) => {
                  const badge =
                    item.kind === "handover"
                      ? { text: "تسليم أموال", cls: "bg-[#ffeffd] text-[#2f003b]" }
                      : { text: "مقبوضات نقدية", cls: "bg-emerald-100 text-emerald-800" };

                  return (
                    <tr key={item.id} className="hover:bg-[#fff7fb] transition-colors">
                      <td className="py-3.5 px-5 font-mono font-bold text-[#2f003b]">
                        #{item.reference}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${badge.cls}`}>
                          {badge.text}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#2f003b]">{item.title}</td>
                      <td className="py-3.5 px-4 font-mono font-extrabold text-emerald-700 tabular-nums">
                        +{fmtAmount(item.amount)} د.ج
                      </td>
                      <td className="py-3.5 px-4 text-[#4e444e]">{item.channelLabel}</td>
                      <td className="py-3.5 px-4 font-mono text-[#80737f]">
                        {item.createdAt ? new Date(item.createdAt).toLocaleString("en-GB") : "—"}
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        {item.kind === "payment" ? (
                          <button
                            type="button"
                            onClick={() =>
                              onPrintReceipt({
                                receiptNumber: item.reference,
                                studentName: item.raw.student_name,
                                courseTitle: item.raw.course_title,
                                amount: item.amount,
                                totalFee: item.amount,
                                remainingDebt: 0,
                                paymentMethod: item.channelLabel,
                                notes: item.raw.notes || "وصل رسمي صادر عن شباك القبض",
                                date: item.createdAt?.split("T")[0],
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2f003b] hover:bg-[#4a1257] text-[#fee083] text-[11px] font-bold cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>وصل A4</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#80737f]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. نافذة تسجيل قبض نقدي وإصدار وصل جديد */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-[#ffe7ff] shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="bg-[#2f003b] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-[#fee083]" />
                <h3 className="text-sm font-black">تسجيل قبض نقدي (كاش) وإصدار وصل رسمي A4</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordNewPayment} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-extrabold text-[#2f003b] mb-1">اسم الطالب الكامل *</label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="مثال: أمين بن يوسف"
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] focus:bg-white outline-none focus:border-[#4a1257]"
                />
              </div>

              <div>
                <label className="block font-extrabold text-[#2f003b] mb-1">التكوين / المسار *</label>
                <input
                  type="text"
                  required
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] focus:bg-white outline-none focus:border-[#4a1257]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-extrabold text-[#2f003b] mb-1">المبلغ المقبوض (د.ج) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono font-bold text-[#2f003b]"
                  />
                </div>

                <div>
                  <label className="block font-extrabold text-[#2f003b] mb-1">طريقة الدفع</label>
                  <div className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#ffeffd] font-bold text-[#2f003b]">
                    نقداً (كاش بالصندوق فقط)
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-extrabold text-[#2f003b] mb-1">ملاحظات (اختياري)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: قسط الشهر الثاني..."
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#ffe7ff]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#2f003b] hover:bg-[#4a1257] text-[#fee083] font-black shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Printer className="w-4 h-4" />
                  <span>{isSubmitting ? "جارٍ الحفظ..." : "تأكيد القبض وطباعة الوصل"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. نافذة تسليم الأموال لمدير الفرع */}
      {showHandoverModal && onSubmitHandover && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-[#ffe7ff] shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="bg-[#2f003b] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-[#fee083]" />
                <h3 className="text-sm font-black">محضر تسليم الأموال النقدية لمدير الفرع</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHandoverModal(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (handoverAmount <= 0) {
                  alert("يرجى إدخال مبلغ صحيح أكبر من الصفر للتسليم!");
                  return;
                }
                if (availableCashBalance > 0 && handoverAmount > availableCashBalance) {
                  alert(`المبلغ المطلوب يتجاوز الرصيد المتاح بالصندوق (${fmtAmount(availableCashBalance)} د.ج)!`);
                  return;
                }
                try {
                  setIsSubmittingHandover(true);
                  const res = await onSubmitHandover({
                    branch_id: 1,
                    branch_name: branchName,
                    sender_name: agentName,
                    sender_role: "عون إداري واستقبال",
                    receiver_name: receiverName,
                    receiver_role: "مدير الفرع",
                    transfer_type: "handover_to_director",
                    handover_amount: handoverAmount,
                    central_deposit_amount: 0,
                    motif: `${handoverShift} — ${handoverMotif}`,
                    status: "pending",
                  });
                  setShowHandoverModal(false);
                  onPrintReceipt({
                    receiptNumber: res?.reference_num || `TRF-${Date.now().toString().slice(-6)}`,
                    studentName: `توريد أموال إلى ${receiverName}`,
                    courseTitle: handoverMotif,
                    amount: handoverAmount,
                    totalFee: handoverAmount,
                    remainingDebt: 0,
                    paymentMethod: "نقداً (تسليم أموال لمدير الفرع)",
                    notes: `${handoverShift} • المسلّم: ${agentName}`,
                  });
                } catch (err: any) {
                  alert(err?.message || "تعذر إرسال طلب تسليم الأموال");
                } finally {
                  setIsSubmittingHandover(false);
                }
              }}
              className="p-6 space-y-4 text-xs"
            >
              <div className="p-3 rounded-2xl bg-[#ffeffd] border border-[#ffe7ff] flex items-center justify-between">
                <span className="font-bold text-[#4e444e]">الرصيد المتاح حالياً للتسليم:</span>
                <span className="font-mono font-black text-sm text-[#2f003b] tabular-nums">
                  {fmtAmount(availableCashBalance)} د.ج
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-extrabold text-[#2f003b] mb-1">المسلّم (مقفل بحسابك)</label>
                  <input
                    type="text"
                    readOnly
                    value={agentName}
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-gray-100 text-gray-600 font-bold cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block font-extrabold text-[#2f003b] mb-1">المستلم (مدير الفرع) *</label>
                  {directors.length > 0 ? (
                    <select
                      value={receiverName}
                      onChange={(e) => setReceiverName(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-bold text-[#2f003b]"
                    >
                      {directors.map((d) => (
                        <option key={d.id} value={d.full_name}>
                          {d.full_name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      value={receiverName}
                      onChange={(e) => setReceiverName(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-extrabold text-[#2f003b]">المبلغ المسلّم (د.ج) *</label>
                    {availableCashBalance > 0 && (
                      <button
                        type="button"
                        onClick={() => setHandoverAmount(availableCashBalance)}
                        className="text-[10px] font-extrabold text-[#4a1257] hover:underline cursor-pointer"
                      >
                        كامل الرصيد
                      </button>
                    )}
                  </div>
                  <input
                    type="number"
                    required
                    min={1}
                    max={availableCashBalance > 0 ? availableCashBalance : undefined}
                    value={handoverAmount}
                    onChange={(e) => setHandoverAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono font-bold text-[#2f003b]"
                  />
                </div>
                <div>
                  <label className="block font-extrabold text-[#2f003b] mb-1">الفترة / الوردية</label>
                  <input
                    type="text"
                    value={handoverShift}
                    onChange={(e) => setHandoverShift(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-extrabold text-[#2f003b] mb-1">البيان / سبب التوريد</label>
                <input
                  type="text"
                  value={handoverMotif}
                  onChange={(e) => setHandoverMotif(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#ffe7ff]">
                <button
                  type="button"
                  onClick={() => setShowHandoverModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingHandover}
                  className="px-5 py-2 rounded-xl bg-[#2f003b] hover:bg-[#4a1257] text-[#fee083] font-black shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Printer className="w-4 h-4" />
                  <span>{isSubmittingHandover ? "جارٍ الإرسال..." : "تأكيد التسليم وطباعة المحضر"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
