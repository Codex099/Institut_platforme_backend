"use client";

import React, { useState } from "react";
import { 
  History, 
  Search, 
  Download, 
  Receipt, 
  UserPlus, 
  ArrowRightLeft, 
  Clock, 
  Calendar,
  CheckCircle2
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";

interface AgentHistoryTabProps {
  transactions: any[];
  enrollments: any[];
  preRegistrations: any[];
  fundTransfers: any[];
}

export const AgentHistoryTab: React.FC<AgentHistoryTabProps> = ({
  transactions,
  enrollments,
  preRegistrations,
  fundTransfers,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("ALL");

  // Build consolidated events list
  const events: any[] = [];

  // 1. Transactions
  transactions.forEach(t => {
    events.push({
      id: `tx-${t.id}`,
      type: "payment",
      typeLabel: "قبض مالي",
      ref: t.receipt_number,
      title: `قبض مبلغ ${Number(t.amount).toLocaleString("ar-DZ")} دج`,
      description: `${t.student_name} • ${t.course_title}`,
      agent: t.cashier_name || "سفيان بن عمار",
      date: t.created_at || "",
      amount: t.amount,
      status: "مكتمل",
    });
  });

  // 2. Enrollments
  enrollments.forEach(e => {
    events.push({
      id: `enr-${e.id}`,
      type: "enrollment",
      typeLabel: "تسجيل طالب",
      ref: e.matricule,
      title: `تسجيل الطالب ${e.full_name}`,
      description: `${e.track_name} (${e.group_code}) • المستوى: ${e.school_level || "ثانوي"}`,
      agent: "سفيان بن عمار (شباك الاستقبال)",
      date: e.created_at || "",
      amount: e.paid_amount,
      status: "قيد نشط",
    });
  });

  // 3. Pre-registrations
  preRegistrations.forEach(p => {
    events.push({
      id: `pre-${p.id}`,
      type: "pre_reg",
      typeLabel: "حجز أولي",
      ref: p.pre_code,
      title: `حجز مبدئي للطالب ${p.student_name}`,
      description: `${p.track_name} (${p.group_code})`,
      agent: "شباك الحجوزات 48h",
      date: p.created_at || "",
      amount: p.fee_amount,
      status: p.status === "confirmed" ? "تم التأكيد" : "قيد الحجز",
    });
  });

  // 4. Fund Transfers
  fundTransfers.forEach(f => {
    events.push({
      id: `trf-${f.id}`,
      type: "handover",
      typeLabel: "تسليم عهدة",
      ref: f.reference_num,
      title: `تسليم عهدة بمبلغ ${Number(f.handover_amount).toLocaleString("ar-DZ")} دج`,
      description: `من: ${f.sender_name} إلى: ${f.receiver_name}`,
      agent: f.sender_name,
      date: f.created_at || "",
      amount: f.handover_amount,
      status: "مؤكد ومسلّم",
    });
  });

  // Sort events newest first
  events.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const filteredEvents = events.filter(ev => {
    const matchSearch = searchTerm === "" ||
      ev.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.ref?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.agent?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchType = selectedType === "ALL" || ev.type === selectedType;
    return matchSearch && matchType;
  });

  const handleExportCSV = () => {
    const headers = [
      "الرقم المرجعي",
      "نوع العملية",
      "البيان والتفاصيل",
      "الوصف الإضافي",
      "العون المنفذ",
      "المبلغ (دج)",
      "الحالة",
      "التاريخ والتوقيت"
    ];

    const rows = filteredEvents.map(e => [
      e.ref,
      e.typeLabel,
      e.title,
      e.description,
      e.agent,
      e.amount || 0,
      e.status,
      e.date
    ]);

    downloadCSV("سجل_عمليات_وحركات_العون_الإداري", headers, rows);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. الترويسة الرئيسية */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs">
        <div>
          <h2 className="text-lg font-black text-[#2D0C4E] flex items-center gap-2">
            <History className="w-5 h-5 text-purple-700" />
            <span>سجل عمليات وحركات العون الإداري (Consultation de l&apos;historique)</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            سجل رقابي وتدقيقي كامل لكافة العمليات المنفذة من شباك الاستقبال (تسجيل، قبض، حجز، وتسليم عهدة).
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-gray-500" />
          <span>تصدير السجل الكامل Excel</span>
        </button>
      </div>

      {/* 2. شريط البحث والتصفية */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-4 rounded-xl border border-purple-100 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث بالرقم المرجعي، الاسم، أو تفاصيل العملية..."
            className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white"
          />
        </div>

        <div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white font-medium"
          >
            <option value="ALL">جميع أنواع العمليات الإدارية والمالية</option>
            <option value="payment">عمليات القبض المالي والوصولات</option>
            <option value="enrollment">تسجيل الطلاب الجدد</option>
            <option value="pre_reg">الحجوزات الأولية 48h</option>
            <option value="handover">تسليم العهدة لمدير الفرع</option>
          </select>
        </div>
      </div>

      {/* 3. جدول السجل التدقيقي الكامل */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#2D0C4E]/5 text-[#2D0C4E] font-black border-b border-purple-100">
              <tr>
                <th className="p-3.5">الرقم المرجعي</th>
                <th className="p-3.5">نوع العملية</th>
                <th className="p-3.5">البيان والتفاصيل</th>
                <th className="p-3.5">المعني بالأمر / الوصف</th>
                <th className="p-3.5">المبلغ</th>
                <th className="p-3.5">العون المنفذ</th>
                <th className="p-3.5">الحالة</th>
                <th className="p-3.5">التاريخ والتوقيت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">
                    لا توجد عمليات مسجلة مطابقة لمعايير البحث.
                  </td>
                </tr>
              ) : (
                filteredEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-purple-50/40 transition-colors">
                    <td className="p-3.5 font-mono font-black text-purple-900">
                      {ev.ref}
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 ${
                        ev.type === 'payment'
                          ? 'bg-emerald-100 text-emerald-800'
                          : (ev.type === 'enrollment'
                            ? 'bg-purple-100 text-purple-800'
                            : (ev.type === 'handover'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'))
                      }`}>
                        {ev.type === 'payment' && <Receipt className="w-3 h-3" />}
                        {ev.type === 'enrollment' && <UserPlus className="w-3 h-3" />}
                        {ev.type === 'handover' && <ArrowRightLeft className="w-3 h-3" />}
                        {ev.type === 'pre_reg' && <Clock className="w-3 h-3" />}
                        {ev.typeLabel}
                      </span>
                    </td>
                    <td className="p-3.5 font-black text-gray-900">
                      {ev.title}
                    </td>
                    <td className="p-3.5 text-gray-600 max-w-xs truncate">
                      {ev.description}
                    </td>
                    <td className="p-3.5 font-mono font-black text-gray-900">
                      {ev.amount ? `${Number(ev.amount).toLocaleString("ar-DZ")} دج` : "-"}
                    </td>
                    <td className="p-3.5 text-gray-500 text-[11px]">
                      {ev.agent}
                    </td>
                    <td className="p-3.5">
                      <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {ev.status}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono text-gray-500 text-[11px]">
                      {ev.date ? ev.date.slice(0, 16).replace("T", " ") : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
