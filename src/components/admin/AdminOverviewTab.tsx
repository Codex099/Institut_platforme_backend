"use client";

import React from "react";
import {
  TrendingUp,
  WalletCards,
  GraduationCap,
  Users,
  Building2,
  ClipboardCheck,
  Download,
  ShieldCheck,
  AlertCircle,
  Layers,
  ArrowUpLeft,
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";
import {
  AdminTab,
  BranchItem,
  CentralOverview,
  TransferRecord,
  AuditLogItem,
} from "./types";

interface AdminOverviewTabProps {
  adminName: string;
  centralOverview: CentralOverview | null;
  branches: BranchItem[];
  teachersCount: number;
  transfers: TransferRecord[];
  auditLogs: AuditLogItem[];
  onNavigateTab: (tab: AdminTab) => void;
  onSelectBranchDetail: (branch: BranchItem) => void;
  onUpdateTransferStatus: (id: number, status: "confirmed" | "contested") => void;
  onToast: (msg: string) => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  adminName,
  centralOverview,
  branches,
  teachersCount,
  transfers,
  auditLogs,
  onNavigateTab,
  onSelectBranchDetail,
  onUpdateTransferStatus,
  onToast,
}) => {
  const totalRevenue = Number(centralOverview?.total_revenue || 0);
  const todayRevenue = Number(centralOverview?.today_revenue || 0);
  const totalStudents = Number(centralOverview?.total_students || 0);
  const activeGroups = Number(centralOverview?.active_groups || 0);
  const totalDebts = Number(centralOverview?.total_debts || 0);
  const pendingPreinscriptions = Number(centralOverview?.pending_preinscriptions || 0);
  const transfersAmount = Number(centralOverview?.total_transfers_amount || 0);
  const transfersCount = Number(centralOverview?.total_transfers_count || 0);

  const pendingTransfers = transfers.filter((t) => t.status === "pending");

  const handleExportOverviewCSV = () => {
    const headers = ["الفرع", "المدينة", "المدير المشرف", "الطلبة", "الأفواج", "الأساتذة", "الأعوان", "الإيرادات"];
    const rows = branches.map((b) => [
      b.name,
      b.city || "",
      b.director || "غير معين",
      String(b.students_count || 0),
      String(b.groups_count || 0),
      String(b.teachers_count || 0),
      String(b.agents_count || 0),
      b.vault || "0 دج",
    ]);
    downloadCSV(`central_overview_${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
    onToast("تم تصدير التقرير الختامي المجمع للفروع بنجاح");
  };

  return (
    <div className="flex flex-col gap-6 text-right" dir="rtl">
      {/* 1. Welcoming Header & Executive Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-[#ffe7ff]">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#715c08]/15 text-[#715c08] text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-[#715c08] animate-pulse" />
              نظام الإدارة الموحد - المستوى السيادي
            </span>
            <span className="text-[#d1c2cf]">•</span>
            <span className="text-[#4e444e] text-xs font-medium">
              متابعة حية لجميع الفروع والمراكز
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#2f003b] tracking-tight">
            مرحباً بك {adminName} (المدير العام والتنفيذي)
          </h1>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => onNavigateTab("finance")}
            className="inline-flex items-center gap-2 bg-[#4a1257] text-white hover:bg-[#2f003b] font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow-sm cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 text-[#fee083]" />
            <span>متابعة وتأكيد العهد النقدية</span>
          </button>
          <button
            type="button"
            onClick={handleExportOverviewCSV}
            className="inline-flex items-center gap-2 bg-[#715c08] text-white hover:bg-[#564500] font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>إصدار تقرير ختامي مجمع</span>
          </button>
        </div>
      </div>

      {/* 2. Top 4 Executive Stat Cards (Stitch view-overview) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm flex flex-col justify-between border border-[#ffe7ff] relative overflow-hidden">
          <div className="absolute top-0 right-0 left-0 h-1 bg-[#2f003b]" />
          <div className="flex items-center justify-between text-[#4e444e] mb-2">
            <span className="text-xs font-bold">إجمالي الإيرادات المجمعة</span>
            <span className="w-8 h-8 rounded-xl bg-[#2f003b]/10 flex items-center justify-center text-[#2f003b]">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#2f003b] font-mono">
              {totalRevenue.toLocaleString("ar-DZ")}
            </span>
            <span className="text-xs font-bold text-[#715c08]">دج</span>
          </div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#ffe7ff] text-xs text-[#80737f]">
            <span>تحصيل اليوم</span>
            <span className="text-[#715c08] font-bold font-mono">
              {todayRevenue.toLocaleString("ar-DZ")} دج
            </span>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab("finance")}
          className="bg-white p-5 rounded-2xl shadow-sm flex flex-col justify-between border border-[#ffe7ff] relative overflow-hidden cursor-pointer hover:border-[#4a1257]/30 transition-all"
        >
          <div className="absolute top-0 right-0 left-0 h-1 bg-[#715c08]" />
          <div className="flex items-center justify-between text-[#4e444e] mb-2">
            <span className="text-xs font-bold">العهد والتحويلات المعتمدة</span>
            <span className="w-8 h-8 rounded-xl bg-[#715c08]/15 flex items-center justify-center text-[#715c08]">
              <WalletCards className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#2f003b] font-mono">
              {transfersAmount.toLocaleString("ar-DZ")}
            </span>
            <span className="text-xs font-bold text-[#715c08]">دج</span>
          </div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#ffe7ff] text-xs text-[#80737f]">
            <span>إجمالي المحاضر</span>
            <span className="text-[#2f003b] font-bold">{transfersCount} محضر</span>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab("students")}
          className="bg-white p-5 rounded-2xl shadow-sm flex flex-col justify-between border border-[#ffe7ff] relative overflow-hidden cursor-pointer hover:border-[#4a1257]/30 transition-all"
        >
          <div className="absolute top-0 right-0 left-0 h-1 bg-[#4a1257]" />
          <div className="flex items-center justify-between text-[#4e444e] mb-2">
            <span className="text-xs font-bold">إجمالي الطلبة المسجلين</span>
            <span className="w-8 h-8 rounded-xl bg-[#ffe7ff] flex items-center justify-center text-[#2f003b]">
              <GraduationCap className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#2f003b] font-mono">
              {totalStudents}
            </span>
            <span className="text-xs font-bold text-emerald-700">
              +{centralOverview?.new_inscriptions_today || 0} اليوم
            </span>
          </div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#ffe7ff] text-xs text-[#80737f]">
            <span>الأفواج النشطة</span>
            <span className="text-[#2f003b] font-bold">{activeGroups} فوجاً</span>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab("workers")}
          className="bg-white p-5 rounded-2xl shadow-sm flex flex-col justify-between border border-[#ffe7ff] relative overflow-hidden cursor-pointer hover:border-[#4a1257]/30 transition-all"
        >
          <div className="absolute top-0 right-0 left-0 h-1 bg-[#fee083]" />
          <div className="flex items-center justify-between text-[#4e444e] mb-2">
            <span className="text-xs font-bold">الكادر الأكاديمي والإداري</span>
            <span className="w-8 h-8 rounded-xl bg-[#715c08]/15 flex items-center justify-center text-[#715c08]">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#2f003b] font-mono">
              {centralOverview ? centralOverview.total_teachers + centralOverview.total_agents : teachersCount}
            </span>
            <span className="text-xs font-semibold text-[#80737f]">إطار ومؤطر</span>
          </div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#ffe7ff] text-xs text-[#80737f]">
            <span>{centralOverview?.total_teachers || teachersCount} أستاذ</span>
            <span className="text-[#715c08] font-bold">
              {centralOverview?.total_agents || 0} عون استقبال
            </span>
          </div>
        </div>
      </div>

      {/* 3. Secondary Operational Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => onNavigateTab("branches")}
          className="bg-[#ffeffd] border border-[#ffe7ff] p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-[#fddfff]/60 transition-colors"
        >
          <div>
            <span className="text-xs font-bold text-[#4e444e] block">الفروع المعتمدة والنشطة</span>
            <span className="text-xl font-extrabold text-[#2f003b] font-mono">{branches.length} فروع</span>
          </div>
          <Building2 className="w-7 h-7 text-[#4a1257]" />
        </div>

        <div
          onClick={() => onNavigateTab("enrollments")}
          className="bg-[#ffeffd] border border-[#ffe7ff] p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-[#fddfff]/60 transition-colors"
        >
          <div>
            <span className="text-xs font-bold text-[#4e444e] block">حجوزات 48 ساعة المعلقة</span>
            <span className="text-xl font-extrabold text-amber-700 font-mono">
              {pendingPreinscriptions} حجز
            </span>
          </div>
          <Layers className="w-7 h-7 text-[#715c08]" />
        </div>

        <div
          onClick={() => onNavigateTab("finance")}
          className="bg-[#ffeffd] border border-[#ffe7ff] p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-[#fddfff]/60 transition-colors"
        >
          <div>
            <span className="text-xs font-bold text-[#4e444e] block">الديون والاشتراكات المعلقة</span>
            <span className="text-xl font-extrabold text-[#ba1a1a] font-mono">
              {totalDebts.toLocaleString("ar-DZ")} دج
            </span>
          </div>
          <AlertCircle className="w-7 h-7 text-[#ba1a1a]" />
        </div>
      </div>

      {/* 4. Branch Performance Comparison Matrix */}
      <div className="bg-white rounded-2xl border border-[#ffe7ff] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#ffe7ff] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#2f003b]">
              مقارنة أداء الفروع الأكاديمية ({branches.length} فروع)
            </h2>
            <p className="text-xs text-[#80737f] mt-0.5">
              انقر على أي فرع لفتح ملفه التفصيلي الشامل (الطلبة، الأساتذة، الأعوان، الأفواج، المالية)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("branches")}
            className="px-3.5 py-2 rounded-xl bg-[#ffe7ff] text-[#2f003b] text-xs font-bold hover:bg-[#fddfff] transition-colors cursor-pointer self-start sm:self-auto"
          >
            إدارة الفروع ←
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
              <tr>
                <th className="py-3.5 px-5">الفرع والمدينة</th>
                <th className="py-3.5 px-4">المدير المشرف</th>
                <th className="py-3.5 px-4">الطلبة</th>
                <th className="py-3.5 px-4">الأفواج</th>
                <th className="py-3.5 px-4">الطاقم</th>
                <th className="py-3.5 px-4">إجمالي الإيراد</th>
                <th className="py-3.5 px-5 text-center">التفاصيل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffe7ff]">
              {branches.map((b) => (
                <tr
                  key={b.id}
                  onClick={() => onSelectBranchDetail(b)}
                  className="hover:bg-[#fff7fb] transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-5">
                    <div className="font-bold text-[#2f003b]">{b.name}</div>
                    <div className="text-[11px] text-[#80737f]">{b.city || b.address}</div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[#4a1257]">
                    {b.director || "لم يحدد بعد"}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-[#2f003b]">
                    {b.students_count || 0}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-[#4a1257]">
                    {b.groups_count || 0}
                  </td>
                  <td className="py-3.5 px-4 text-[#4e444e]">
                    {b.teachers_count || 0} أستاذ • {b.agents_count || 0} عون
                  </td>
                  <td className="py-3.5 px-4 font-mono font-extrabold text-emerald-700">
                    {b.vault || "0.00 دج"}
                  </td>
                  <td className="py-3.5 px-5 text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ffe7ff] text-[#2f003b] font-bold text-[11px]">
                      <span>عرض</span>
                      <ArrowUpLeft className="w-3 h-3" />
                    </span>
                  </td>
                </tr>
              ))}
              {branches.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#80737f]">
                    لا توجد فروع مسجلة حالياً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Bottom Split: Pending Cash Handovers & Live Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cash Liquidity & Handovers */}
        <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#ffe7ff]">
            <h3 className="text-sm font-extrabold text-[#2f003b]">
              طلبات تسليم العهد النقدية المعلقة ({pendingTransfers.length})
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab("finance")}
              className="text-xs font-bold text-[#4a1257] hover:underline cursor-pointer"
            >
              الخزينة الكاملة ←
            </button>
          </div>

          {pendingTransfers.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#80737f]">
              لا توجد طلبات تسليم عهد معلقة حالياً.
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingTransfers.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 rounded-xl bg-[#ffeffd]/60 border border-[#ffe7ff] flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#2f003b]">
                      {t.branch_name || "فرع"} • {t.sender_name || "مدير الفرع"}
                    </div>
                    <div className="text-[11px] text-[#715c08] font-mono font-bold mt-0.5">
                      {Number(t.amount).toLocaleString("ar-DZ")} دج
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateTransferStatus(t.id, "confirmed")}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] cursor-pointer hover:bg-emerald-700"
                    >
                      اعتماد
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateTransferStatus(t.id, "contested")}
                      className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-bold text-[11px] cursor-pointer hover:bg-amber-200"
                    >
                      مراجعة
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Audit Trail Preview */}
        <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#ffe7ff]">
            <h3 className="text-sm font-extrabold text-[#2f003b] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#4a1257]" />
              <span>آخر الحركات بالنظام</span>
            </h3>
          </div>

          {auditLogs.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#80737f]">
              لا توجد حركات مسجلة في سجل التدقيق بعد أو يتطلب تسجيل الدخول بصلاحية المدير العام.
            </div>
          ) : (
            <div className="space-y-2.5">
              {auditLogs.slice(0, 4).map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl border border-[#ffe7ff] bg-[#fff7fb] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#2f003b] truncate">
                      {log.action} • {log.entity}
                      {log.entity_id ? ` #${log.entity_id}` : ""}
                    </div>
                    <div className="text-[11px] text-[#80737f] truncate">
                      {log.user_name || "النظام"} • {log.ip_address || "127.0.0.1"}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-[#4e444e] shrink-0">
                    {new Date(log.created_at).toLocaleTimeString("ar-DZ", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

