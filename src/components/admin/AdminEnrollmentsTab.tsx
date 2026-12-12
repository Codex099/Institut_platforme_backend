"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ClipboardCheck, BookOpen, Search, RefreshCw } from "lucide-react";
import { AdminInscriptionTab } from "./AdminInscriptionTab";
import { BranchItem, authHeaders } from "./types";

interface AdminEnrollmentsTabProps {
  branches: BranchItem[];
  onToast: (msg: string) => void;
}

export const AdminEnrollmentsTab: React.FC<AdminEnrollmentsTabProps> = ({ branches, onToast }) => {
  const [mode, setMode] = useState<"enrollments" | "catalog">("enrollments");
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchEnrollments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/enrollments?page_size=100", { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
        setEnrollments(items);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnrollments();
  }, [fetchEnrollments]);

  const filtered = enrollments.filter((e) => {
    const matchStatus = statusFilter === "ALL" || e.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      String(e.student_name || e.student_id || "").toLowerCase().includes(q) ||
      String(e.group_name || e.group_id || "").toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  return (
    <div className="flex flex-col gap-6 text-right" dir="rtl">
      {/* Mode Switcher */}
      <div className="bg-white rounded-2xl p-4 border border-[#ffe7ff] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("enrollments")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
              mode === "enrollments"
                ? "bg-[#4a1257] text-white shadow-sm"
                : "bg-[#ffeffd] text-[#4e444e] hover:bg-[#fddfff]"
            }`}
          >
            <ClipboardCheck className="w-4 h-4 text-[#fee083]" />
            <span>التسجيلات والاشتراكات ({enrollments.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("catalog")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
              mode === "catalog"
                ? "bg-[#4a1257] text-white shadow-sm"
                : "bg-[#ffeffd] text-[#4e444e] hover:bg-[#fddfff]"
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#fee083]" />
            <span>كتالوج التسجيل الأونلاين ومراجعة الملفات (QR)</span>
          </button>
        </div>

        {mode === "enrollments" && (
          <button
            type="button"
            onClick={fetchEnrollments}
            className="px-3.5 py-2 rounded-xl bg-[#ffe7ff] text-[#2f003b] text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>تحديث</span>
          </button>
        )}
      </div>

      {mode === "catalog" ? (
        <AdminInscriptionTab branches={branches} onToast={onToast} />
      ) : (
        <div className="flex flex-col gap-5">
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm">
              <span className="text-xs font-bold text-[#4e444e]">إجمالي الاشتراكات</span>
              <div className="text-2xl font-extrabold text-[#2f003b] mt-1 font-mono">{enrollments.length}</div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm">
              <span className="text-xs font-bold text-[#4e444e]">الاشتراكات النشطة</span>
              <div className="text-2xl font-extrabold text-emerald-700 mt-1 font-mono">
                {enrollments.filter((e) => e.status === "active" || e.status === "confirmed").length}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm">
              <span className="text-xs font-bold text-[#4e444e]">قيد الانتظار / حجز</span>
              <div className="text-2xl font-extrabold text-amber-600 mt-1 font-mono">
                {enrollments.filter((e) => e.status === "pending" || e.status === "reserved").length}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm">
              <span className="text-xs font-bold text-[#4e444e]">المنتهية / الملغاة</span>
              <div className="text-2xl font-extrabold text-[#ba1a1a] mt-1 font-mono">
                {enrollments.filter((e) => e.status === "cancelled" || e.status === "expired").length}
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-white rounded-2xl p-4 border border-[#ffe7ff] shadow-sm flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-[#80737f] absolute top-1/2 right-3 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث بالطالب أو الفوج..."
                className="w-full pr-9 pl-4 py-2 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/50 text-xs outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-48 px-3 py-2 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/50 text-xs font-bold text-[#2f003b] outline-none"
            >
              <option value="ALL">كل الحالات</option>
              <option value="active">نشط</option>
              <option value="confirmed">مؤكد</option>
              <option value="pending">قيد الانتظار</option>
              <option value="cancelled">ملغى</option>
            </select>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-[#ffe7ff] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
                  <tr>
                    <th className="py-3.5 px-5">#</th>
                    <th className="py-3.5 px-4">الطالب</th>
                    <th className="py-3.5 px-4">الفوج</th>
                    <th className="py-3.5 px-4">المبلغ الإجمالي</th>
                    <th className="py-3.5 px-4">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ffe7ff]">
                  {filtered.map((en) => (
                    <tr key={en.id} className="hover:bg-[#fff7fb]">
                      <td className="py-3.5 px-5 font-mono text-[#80737f]">#{en.id}</td>
                      <td className="py-3.5 px-4 font-bold text-[#2f003b]">
                        {en.student_name || `طالب #${en.student_id}`}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#4a1257]">
                        {en.group_name || `فوج #${en.group_id}`}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">
                        {en.total_amount ? `${Number(en.total_amount).toLocaleString()} دج` : "—"}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-lg bg-[#fee083] text-[#231b00] font-bold">
                          {en.status || "نشط"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-[#80737f]">
                        لا توجد اشتراكات مطابقة حالياً.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

