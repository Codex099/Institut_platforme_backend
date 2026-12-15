"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  ClipboardCheck,
  BookOpen,
  Search,
  RefreshCw,
  Clock,
  CheckCircle2,
  Trash2,
  Phone,
} from "lucide-react";
import { AdminInscriptionTab } from "./AdminInscriptionTab";
import { BranchItem, authHeaders } from "./types";

interface AdminEnrollmentsTabProps {
  branches: BranchItem[];
  onToast: (msg: string) => void;
}

export const AdminEnrollmentsTab: React.FC<AdminEnrollmentsTabProps> = ({ branches, onToast }) => {
  const [mode, setMode] = useState<"enrollments" | "pre_registrations" | "catalog">("enrollments");
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [preRegistrations, setPreRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [branchFilter, setBranchFilter] = useState("ALL");

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [enrRes, preRes] = await Promise.all([
        fetch("/api/v1/enrollments?page_size=100", { headers: authHeaders() }),
        fetch("/api/v1/branch-portal/pre-registrations", { headers: authHeaders() }),
      ]);
      if (enrRes.ok) {
        const data = await enrRes.json();
        const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
        setEnrollments(items);
      }
      if (preRes.ok) {
        const preData = await preRes.json();
        setPreRegistrations(Array.isArray(preData) ? preData : []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleConfirmPreReg = async (pre: any) => {
    try {
      const res = await fetch(`/api/v1/branch-portal/pre-registrations/${pre.id}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          paid_amount: Number(pre.fee_amount) || 0,
          payment_method: "cash",
        }),
      });
      if (res.ok) {
        onToast(`تم تأكيد تسجيل "${pre.student_name}" بنجاح!`);
        fetchAll();
      } else {
        const err = await res.json().catch(() => ({}));
        onToast(err.detail || "تعذر تأكيد التسجيل الأولي");
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    }
  };

  const handleDeletePreReg = async (pre: any) => {
    if (!confirm(`هل تريد حذف التسجيل الأولي "${pre.student_name}"؟`)) return;
    try {
      const res = await fetch(`/api/v1/branch-portal/pre-registrations/${pre.id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (res.ok) {
        onToast("تم حذف التسجيل الأولي بنجاح");
        fetchAll();
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    }
  };

  const filtered = enrollments.filter((e) => {
    const matchStatus = statusFilter === "ALL" || e.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      String(e.student_name || e.student_id || "").toLowerCase().includes(q) ||
      String(e.group_name || e.group_id || "").toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const filteredPre = preRegistrations.filter((p) => {
    const matchStatus = statusFilter === "ALL" || p.status === statusFilter;
    const matchBranch = branchFilter === "ALL" || String(p.branch_id) === branchFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      (p.student_name || "").toLowerCase().includes(q) ||
      (p.pre_code || "").toLowerCase().includes(q) ||
      (p.phone || "").toLowerCase().includes(q) ||
      (p.track_name || "").toLowerCase().includes(q);
    return matchStatus && matchBranch && matchQ;
  });

  const pendingPreCount = preRegistrations.filter((p) => p.status === "pending").length;

  return (
    <div className="flex flex-col gap-6 text-right" dir="rtl">
      {/* Mode Switcher */}
      <div className="bg-white rounded-2xl p-4 border border-[#ffe7ff] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode("enrollments");
              setStatusFilter("ALL");
            }}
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
            onClick={() => {
              setMode("pre_registrations");
              setStatusFilter("ALL");
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
              mode === "pre_registrations"
                ? "bg-[#4a1257] text-white shadow-sm"
                : "bg-[#ffeffd] text-[#4e444e] hover:bg-[#fddfff]"
            }`}
          >
            <Clock className="w-4 h-4 text-[#fee083]" />
            <span>التسجيلات الأولية 48h ({preRegistrations.length})</span>
            {pendingPreCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#fee083] text-[#231b00] text-[10px] font-black">
                {pendingPreCount}
              </span>
            )}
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

        {mode !== "catalog" && (
          <button
            type="button"
            onClick={fetchAll}
            className="px-3.5 py-2 rounded-xl bg-[#ffe7ff] text-[#2f003b] text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>تحديث</span>
          </button>
        )}
      </div>

      {mode === "catalog" ? (
        <AdminInscriptionTab branches={branches} onToast={onToast} />
      ) : mode === "pre_registrations" ? (
        <div className="flex flex-col gap-5">
          {/* Pre-registrations KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm">
              <span className="text-xs font-bold text-[#4e444e]">إجمالي التسجيلات الأولية</span>
              <div className="text-2xl font-extrabold text-[#2f003b] mt-1 font-mono">
                {preRegistrations.length}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm">
              <span className="text-xs font-bold text-[#4e444e]">بانتظار التأكيد (مهلة 48h)</span>
              <div className="text-2xl font-extrabold text-amber-600 mt-1 font-mono">
                {pendingPreCount}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm">
              <span className="text-xs font-bold text-[#4e444e]">تم تأكيدها وتسجيلها</span>
              <div className="text-2xl font-extrabold text-emerald-700 mt-1 font-mono">
                {preRegistrations.filter((p) => p.status === "confirmed").length}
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
                placeholder="بحث بالاسم، الرمز، الهاتف، أو المسار..."
                className="w-full pr-9 pl-4 py-2 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/50 text-xs outline-none"
              />
            </div>

            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="w-full sm:w-52 px-3 py-2 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/50 text-xs font-bold text-[#2f003b] outline-none"
            >
              <option value="ALL">كل الفروع</option>
              {branches.map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-44 px-3 py-2 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/50 text-xs font-bold text-[#2f003b] outline-none"
            >
              <option value="ALL">كل الحالات</option>
              <option value="pending">قيد الانتظار</option>
              <option value="confirmed">مؤكد</option>
            </select>
          </div>

          {/* Pre-Registrations Table */}
          <div className="bg-white rounded-2xl border border-[#ffe7ff] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
                  <tr>
                    <th className="py-3.5 px-4">الرمز</th>
                    <th className="py-3.5 px-4">الطالب والهاتف</th>
                    <th className="py-3.5 px-4">الفرع</th>
                    <th className="py-3.5 px-4">المسار والفوج</th>
                    <th className="py-3.5 px-4">المبلغ</th>
                    <th className="py-3.5 px-4">الحالة</th>
                    <th className="py-3.5 px-4">التاريخ</th>
                    <th className="py-3.5 px-4 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ffe7ff]">
                  {filteredPre.map((p) => {
                    const bName =
                      branches.find((b) => Number(b.id) === Number(p.branch_id))?.name ||
                      `فرع #${p.branch_id || 1}`;
                    return (
                      <tr key={p.id} className="hover:bg-[#fff7fb]">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#4a1257]">
                          {p.pre_code}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#2f003b]">{p.student_name}</div>
                          <div className="text-[11px] text-[#80737f] font-mono flex items-center gap-1 mt-0.5" dir="ltr">
                            <Phone className="w-3 h-3" />
                            <span>{p.phone || "—"}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#4e444e]">{bName}</td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#2f003b]">{p.track_name}</div>
                          <div className="text-[11px] text-[#4a1257] font-mono">{p.group_code}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-extrabold text-emerald-700">
                          {Number(p.fee_amount || 0).toLocaleString()} دج
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                              p.status === "confirmed"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-[#fee083] text-[#231b00]"
                            }`}
                          >
                            {p.status === "confirmed" ? "مؤكد" : "قيد الانتظار"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[#4e444e]">
                          {p.created_at ? p.created_at.split("T")[0].split(" ")[0] : "—"}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            {p.status !== "confirmed" && (
                              <button
                                type="button"
                                onClick={() => handleConfirmPreReg(p)}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>تأكيد</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeletePreReg(p)}
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                              title="حذف"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredPre.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-[#80737f]">
                        لا توجد تسجيلات أولية مطابقة حالياً.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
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
