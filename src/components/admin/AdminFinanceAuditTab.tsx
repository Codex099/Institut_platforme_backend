"use client";

import React, { useState } from "react";
import {
  WalletCards,
  TrendingUp,
  AlertCircle,
  Sparkles,
  Download,
  Printer,
  ShieldCheck,
  Search,
  RefreshCw,
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";
import { CentralOverview, TransferRecord, AuditLogItem } from "./types";

interface AdminFinanceAuditTabProps {
  mode: "finance" | "audit";
  centralOverview: CentralOverview | null;
  transfers: TransferRecord[];
  auditLogs: AuditLogItem[];
  onRefreshAudit: () => void;
  onUpdateTransferStatus: (id: number, status: "confirmed" | "contested") => void;
  onPrintTransfer: (t: TransferRecord) => void;
  onToast: (msg: string) => void;
}

export const AdminFinanceAuditTab: React.FC<AdminFinanceAuditTabProps> = ({
  mode,
  centralOverview,
  transfers,
  auditLogs,
  onRefreshAudit,
  onUpdateTransferStatus,
  onPrintTransfer,
  onToast,
}) => {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [auditSearch, setAuditSearch] = useState("");

  const filteredTransfers = transfers.filter((t) => {
    const matchStatus = statusFilter === "ALL" || t.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      (t.branch_name || "").toLowerCase().includes(q) ||
      (t.sender_name || "").toLowerCase().includes(q) ||
      (t.reference || "").toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const handleExportTransfers = () => {
    const headers = ["المرجع", "الفرع", "المرسل", "المستلم", "المبلغ (دج)", "الطريقة", "الحالة", "التاريخ"];
    const rows = filteredTransfers.map((t) => [
      t.reference || `#${t.id}`,
      t.branch_name || "",
      t.sender_name || "",
      t.receiver_name || "المدير العام",
      String(t.amount),
      t.payment_method || "نقدي",
      t.status,
      t.created_at,
    ]);
    downloadCSV(`central_transfers_${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
    onToast("تم تصدير الكشف المالي بنجاح");
  };

  if (mode === "audit") {
    const filteredLogs = auditLogs.filter((l) => {
      const q = auditSearch.trim().toLowerCase();
      return (
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.entity.toLowerCase().includes(q) ||
        (l.user_name || "").toLowerCase().includes(q)
      );
    });

    return (
      <div className="flex flex-col gap-6 text-right" dir="rtl">
        <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#2f003b] flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-[#4a1257]" />
              <span>سجل العمليات والأمان الموثق (Audit Logs)</span>
            </h2>
            <p className="text-xs text-[#4e444e] mt-1">
              رصد لحظي ومباشر من قاعدة البيانات لكافة العمليات الحساسة والحركات المالية والإدارية
            </p>
          </div>
          <button
            type="button"
            onClick={onRefreshAudit}
            className="px-4 py-2.5 rounded-xl bg-[#ffe7ff] hover:bg-[#fddfff] text-[#2f003b] text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>تحديث السجل</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#ffe7ff] shadow-sm">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#80737f] absolute top-1/2 right-3 -translate-y-1/2" />
            <input
              type="text"
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              placeholder="بحث بالإجراء، الكيان، أو المستخدم..."
              className="w-full pr-9 pl-4 py-2 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/50 text-xs outline-none"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#ffe7ff] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
                <tr>
                  <th className="py-3.5 px-5">#</th>
                  <th className="py-3.5 px-4">الإجراء</th>
                  <th className="py-3.5 px-4">الكيان</th>
                  <th className="py-3.5 px-4">المستخدم</th>
                  <th className="py-3.5 px-4">IP</th>
                  <th className="py-3.5 px-5">التاريخ والوقت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ffe7ff]">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#fff7fb]">
                    <td className="py-3.5 px-5 font-mono text-[#80737f]">#{log.id}</td>
                    <td className="py-3.5 px-4 font-bold text-[#2f003b]">{log.action}</td>
                    <td className="py-3.5 px-4 font-mono text-[#4a1257]">
                      {log.entity} {log.entity_id ? `#${log.entity_id}` : ""}
                    </td>
                    <td className="py-3.5 px-4">{log.user_name || "النظام"}</td>
                    <td className="py-3.5 px-4 font-mono text-[#80737f]">{log.ip_address || "127.0.0.1"}</td>
                    <td className="py-3.5 px-5 font-mono text-[#4e444e]">
                      {new Date(log.created_at).toLocaleString("ar-DZ")}
                    </td>
                  </tr>
                ))}
                {filteredLogs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#80737f]">
                      لا توجد سجلات تدقيق مطابقة حالياً (تأكد من تسجيل الدخول بصلاحية المدير العام).
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 text-right" dir="rtl">
      {/* Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-[#4e444e] font-bold mb-1">إجمالي المقبوضات المركزية</div>
            <div className="text-xl font-extrabold font-mono text-emerald-700">
              {Number(centralOverview?.total_revenue || 0).toLocaleString("ar-DZ")} دج
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <WalletCards className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-[#4e444e] font-bold mb-1">الحوالات المودعة</div>
            <div className="text-xl font-extrabold font-mono text-[#2f003b]">
              {Number(centralOverview?.total_transfers_amount || 0).toLocaleString("ar-DZ")} دج
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#ffe7ff] text-[#4a1257] flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-[#4e444e] font-bold mb-1">الديون والمستحقات</div>
            <div className="text-xl font-extrabold font-mono text-[#ba1a1a]">
              {Number(centralOverview?.total_debts || 0).toLocaleString("ar-DZ")} دج
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-[#4e444e] font-bold mb-1">إيرادات اليوم الصافية</div>
            <div className="text-xl font-extrabold font-mono text-[#715c08]">
              {Number(centralOverview?.today_revenue || 0).toLocaleString("ar-DZ")} دج
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#fee083]/40 text-[#715c08] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Central Fund Transfers */}
      <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#ffe7ff]">
          <div>
            <h3 className="text-lg font-extrabold text-[#2f003b]">
              إدارة وتأكيد تسليم العهد النقدية والتحويلات المركزية
            </h3>
            <p className="text-xs text-[#4e444e] mt-0.5">
              متابعة محاضر تسليم الأموال بين مديري الفروع والمدير العام، وتوليد الوصولات الرسمية
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportTransfers}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
          >
            <Download className="w-4 h-4 text-[#fee083]" />
            <span>تصدير الكشف المالي (CSV)</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { id: "ALL", label: "الكل" },
              { id: "pending", label: "قيد الانتظار" },
              { id: "confirmed", label: "مؤكدة" },
              { id: "contested", label: "محل اعتراض" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  statusFilter === f.id
                    ? "bg-[#4a1257] text-white"
                    : "bg-[#ffeffd] text-[#4e444e] hover:bg-[#fddfff]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#80737f] absolute top-1/2 right-3 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالفرع، المرسل، أو المرجع..."
              className="w-full pr-9 pl-4 py-2 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/50 text-xs outline-none"
            />
          </div>
        </div>

        {/* Transfers Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
              <tr>
                <th className="py-3 px-4">المرجع</th>
                <th className="py-3 px-4">الفرع</th>
                <th className="py-3 px-4">المرسل</th>
                <th className="py-3 px-4">المبلغ</th>
                <th className="py-3 px-4">الحالة</th>
                <th className="py-3 px-4">التاريخ</th>
                <th className="py-3 px-4 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffe7ff]">
              {filteredTransfers.map((t) => (
                <tr key={t.id} className="hover:bg-[#fff7fb]">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#4a1257]">
                    {t.reference || `#${t.id}`}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-[#2f003b]">{t.branch_name || "—"}</td>
                  <td className="py-3.5 px-4">{t.sender_name || "مدير الفرع"}</td>
                  <td className="py-3.5 px-4 font-mono font-extrabold text-emerald-700">
                    {Number(t.amount || 0).toLocaleString("ar-DZ")} دج
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                        t.status === "confirmed"
                          ? "bg-emerald-100 text-emerald-800"
                          : t.status === "contested"
                          ? "bg-[#ffdad6] text-[#ba1a1a]"
                          : "bg-[#fee083] text-[#231b00]"
                      }`}
                    >
                      {t.status === "confirmed"
                        ? "مؤكد"
                        : t.status === "contested"
                        ? "معترض عليه"
                        : "قيد الانتظار"}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#4e444e]">
                    {t.created_at ? t.created_at.split("T")[0] : "—"}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onPrintTransfer(t)}
                        className="p-1.5 rounded-lg bg-[#ffe7ff] text-[#2f003b] hover:bg-[#fddfff] cursor-pointer"
                        title="طباعة وصل استلام رسمي A4"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                      {t.status !== "confirmed" && (
                        <button
                          type="button"
                          onClick={() => onUpdateTransferStatus(t.id, "confirmed")}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                        >
                          تأكيد
                        </button>
                      )}
                      {t.status !== "contested" && (
                        <button
                          type="button"
                          onClick={() => onUpdateTransferStatus(t.id, "contested")}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-[11px] cursor-pointer"
                        >
                          اعتراض
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTransfers.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#80737f]">
                    لا توجد سجلات تحويلات مطابقة.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

