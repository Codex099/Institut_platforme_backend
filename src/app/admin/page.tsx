"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { CheckCircle2, Receipt, X } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { AdminOverviewTab } from "@/components/admin/AdminOverviewTab";
import { AdminBranchesTab } from "@/components/admin/AdminBranchesTab";
import { AdminStudentsTab } from "@/components/admin/AdminStudentsTab";
import { AdminEnrollmentsTab } from "@/components/admin/AdminEnrollmentsTab";
import { AdminSubjectsPricingTab } from "@/components/admin/AdminSubjectsPricingTab";
import { AdminFinanceAuditTab } from "@/components/admin/AdminFinanceAuditTab";
import { AdminTimetablesTab } from "@/components/admin/AdminTimetablesTab";
import { AdminWorkersTab } from "@/components/admin/AdminWorkersTab";
import { AdminWorkersSettingsTab } from "@/components/admin/AdminWorkersSettingsTab";
import { UniversalPrintModal, PrintTemplateType } from "@/components/print/UniversalPrintModal";
import { PortalAuthGuard } from "@/components/auth/PortalAuthGuard";
import { Lang, getStoredLanguage } from "@/lib/i18n";
import {
  AdminTab,
  BranchItem,
  DirectorAccount,
  TeacherAccount,
  ApprovalRequest,
  TransferRecord,
  PublicOfferItem,
  TestimonialItem,
  AuditLogItem,
  CentralOverview,
  authHeaders,
} from "@/components/admin/types";

function AdminPortalContent() {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  // Core Data States
  const [adminName, setAdminName] = useState(() =>
    typeof window !== "undefined"
      ? localStorage.getItem("user_full_name") || localStorage.getItem("user_name") || ""
      : ""
  );
  const [dashboardLang, setDashboardLang] = useState<"ar" | "en">(() =>
    getStoredLanguage() === "en" ? "en" : "ar"
  );
  const [centralOverview, setCentralOverview] = useState<CentralOverview | null>(null);
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<BranchItem | null>(null);
  const [directors, setDirectors] = useState<DirectorAccount[]>([]);
  const [agents, setAgents] = useState<DirectorAccount[]>([]);
  const [teachers, setTeachers] = useState<TeacherAccount[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [transfers, setTransfers] = useState<TransferRecord[]>([]);
  const [offers, setOffers] = useState<PublicOfferItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [siteContent, setSiteContent] = useState<any>({});

  // Modals
  const [isReceiptPreviewOpen, setIsReceiptPreviewOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printData, setPrintData] = useState<any>(null);
  const [printTemplate] = useState<PrintTemplateType>("cash_closing");

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  const fetchAuditLogs = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/audit-logs?page_size=30", { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(Array.isArray(data?.items) ? data.items : []);
      }
    } catch {
      // ignore if unauthenticated
    }
  }, []);

  const fetchAllData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const headers = authHeaders();
      const [
        ovRes,
        brRes,
        dirRes,
        tchRes,
        appRes,
        trRes,
        offRes,
        cmsRes,
        testRes,
        setRes,
        agRes,
        meRes,
      ] = await Promise.all([
        fetch("/api/v1/approvals/central-overview", { headers }),
        fetch("/api/v1/approvals/branches/all", { headers }),
        fetch("/api/v1/approvals/directors/accounts", { headers }),
        fetch("/api/v1/teachers/accounts/all", { headers }),
        fetch("/api/v1/approvals", { headers }),
        fetch("/api/v1/approvals/central-transfers", { headers }),
        fetch("/api/v1/public/offers/all", { headers }),
        fetch("/api/v1/public/site-content"),
        fetch("/api/v1/approvals/testimonials", { headers }),
        fetch("/api/v1/approvals/settings", { headers }),
        fetch("/api/v1/branch-portal/agents", { headers }),
        fetch("/api/v1/auth/me", { headers }),
      ]);

      if (ovRes.status === 401 || brRes.status === 401) {
        setSessionExpired(true);
      } else {
        setSessionExpired(false);
      }

      if (ovRes.ok) setCentralOverview(await ovRes.json());
      if (brRes.ok) setBranches(await brRes.json());
      if (dirRes.ok) setDirectors(await dirRes.json());
      if (agRes.ok) {
        const agData = await agRes.json();
        if (Array.isArray(agData)) {
          setAgents(
            agData.map((a: any) => ({
              id: a.id,
              full_name: a.full_name,
              username: a.email?.split("@")[0] || "",
              email: a.email || "",
              phone: a.phone || "",
              role: "agent",
              branch_id: a.branch_id || 1,
              branch_name: "",
              is_active: a.is_active !== false,
              privileges: {
                can_manage_teacher_passwords: false,
                can_edit_create_groups: true,
                can_delete_groups: false,
                can_manage_vault: false,
                can_close_daily_ledger: false,
                can_grant_discounts: false,
                can_delete_students: false,
                can_refund_fees: false,
              },
            }))
          );
        }
      }
      if (tchRes.ok) setTeachers(await tchRes.json());
      if (appRes.ok) setApprovals(await appRes.json());
      if (trRes.ok) setTransfers(await trRes.json());
      if (offRes.ok) setOffers(await offRes.json());
      if (cmsRes.ok) setSiteContent(await cmsRes.json());
      if (testRes.ok) setTestimonials(await testRes.json());
      let hasAuthName = false;
      if (meRes.ok) {
        const me = await meRes.json();
        if (me?.full_name) {
          setAdminName(me.full_name);
          hasAuthName = true;
        }
      }
      if (setRes.ok) {
        const s = await setRes.json();
        if (!hasAuthName && s?.admin_name) setAdminName(s.admin_name);
        if (typeof window !== "undefined" && !localStorage.getItem("user_selected_lang")) {
          if (s?.dashboard_lang === "ar" || s?.dashboard_lang === "en") {
            setDashboardLang(s.dashboard_lang);
          }
        }
      }
      fetchAuditLogs();
    } catch {
      // ignore
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchAuditLogs]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    const handleLangChanged = (e: Event) => {
      const detail = (e as CustomEvent<Lang>).detail;
      if (detail === "ar" || detail === "en") {
        setDashboardLang(detail);
      }
    };
    window.addEventListener("site_lang_changed", handleLangChanged);
    return () => window.removeEventListener("site_lang_changed", handleLangChanged);
  }, []);

  const handleUpdateTransferStatus = async (transferId: number, status: "confirmed" | "contested") => {
    try {
      const res = await fetch(
        `/api/v1/approvals/central-transfers/${transferId}/status?status=${status}`,
        { method: "PUT", headers: authHeaders() }
      );
      if (res.ok) {
        showToast(status === "confirmed" ? "تم اعتماد واستلام العهدة بنجاح" : "تم تسجيل اعتراض للمراجعة");
        fetchAllData();
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم");
    }
  };

  const handlePrintTransfer = (t: TransferRecord) => {
    setPrintData({
      reference: t.reference || `TRF-${t.id}`,
      date: t.created_at?.split("T")[0] || new Date().toISOString().split("T")[0],
      branchName: t.branch_name || "فرع المعهد",
      sender: `${t.sender_name || "مدير الفرع"} (${t.sender_role || "المرسل"})`,
      receiver: `${t.receiver_name || adminName} (المدير العام)`,
      amount: t.amount,
      status: t.status,
      notes: t.notes || "",
    });
    setIsPrintModalOpen(true);
  };

  const pendingApprovalsCount = approvals.filter((a) => a.status === "pending").length;
  const pendingTransfersCount = transfers.filter((t) => t.status === "pending").length;

  return (
    <div
      className={`min-h-screen bg-[#fff7fb] text-[#291230] flex flex-col lg:flex-row ${
        dashboardLang === "en" ? "text-left" : "text-right"
      }`}
      dir={dashboardLang === "en" ? "ltr" : "rtl"}
    >
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 px-5 py-3.5 rounded-2xl bg-[#2f003b] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2.5 border border-[#fee083]/40 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-[#fee083] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab !== "branches") setSelectedBranch(null);
        }}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        onOpenReceiptPreview={() => setIsReceiptPreviewOpen(true)}
        isEN={dashboardLang === "en"}
        counts={{
          branches: branches.length,
          students: centralOverview?.total_students || 0,
          enrollments: centralOverview?.active_groups || 0,
          subjects: offers.length,
          pricing: offers.length,
          pendingTransfers: pendingTransfersCount,
          workers: directors.length + teachers.length,
          pendingApprovals: pendingApprovalsCount,
        }}
      />

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopBar
          adminName={adminName}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => setIsSidebarCollapsed(false)}
          onRefresh={() => {
            fetchAllData();
            showToast("تم تحديث جميع البيانات من الخادم");
          }}
          isRefreshing={isRefreshing}
          onNotify={showToast}
          onGoToSettings={() => setActiveTab("settings")}
          pendingCount={pendingApprovalsCount + pendingTransfersCount}
        />

        <main className="p-4 sm:p-6 lg:p-8 pb-24 sm:pb-10 w-full max-w-[1600px] mx-auto">
          {sessionExpired && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm font-bold">
              <span>
                انتهت صلاحية جلسة الدخول أو لم يتم تسجيل الدخول بحساب المدير العام — يرجى تسجيل الدخول لإظهار البيانات.
              </span>
              <a
                href="/login"
                className="px-4 py-2 rounded-xl bg-[#2f003b] text-[#fee083] font-extrabold text-xs shrink-0 text-center"
              >
                تسجيل الدخول الآن
              </a>
            </div>
          )}
          {activeTab === "overview" && (
            <AdminOverviewTab
              adminName={adminName}
              centralOverview={centralOverview}
              branches={branches}
              teachersCount={teachers.length}
              transfers={transfers}
              auditLogs={auditLogs}
              onNavigateTab={setActiveTab}
              onSelectBranchDetail={(b) => {
                setSelectedBranch(b);
                setActiveTab("branches");
              }}
              onUpdateTransferStatus={handleUpdateTransferStatus}
              onToast={showToast}
            />
          )}

          {activeTab === "branches" && (
            <AdminBranchesTab
              branches={branches}
              directors={directors}
              selectedBranch={selectedBranch}
              onSelectBranch={setSelectedBranch}
              onRefresh={fetchAllData}
              onToast={showToast}
            />
          )}

          {activeTab === "students" && (
            <AdminStudentsTab branches={branches} onToast={showToast} />
          )}

          {activeTab === "enrollments" && (
            <AdminEnrollmentsTab branches={branches} onToast={showToast} />
          )}

          {(activeTab === "subjects" || activeTab === "pricing") && (
            <AdminSubjectsPricingTab
              mode={activeTab}
              offers={offers}
              onRefreshOffers={fetchAllData}
              onOpenReceiptPreview={() => setIsReceiptPreviewOpen(true)}
              onNavigateSettings={() => setActiveTab("settings")}
              onToast={showToast}
            />
          )}

          {activeTab === "finance" && (
            <AdminFinanceAuditTab
              mode="finance"
              centralOverview={centralOverview}
              transfers={transfers}
              auditLogs={auditLogs}
              onRefreshAudit={fetchAuditLogs}
              onUpdateTransferStatus={handleUpdateTransferStatus}
              onPrintTransfer={handlePrintTransfer}
              onToast={showToast}
            />
          )}

          {activeTab === "timetables" && (
            <AdminTimetablesTab branches={branches} teachers={teachers} />
          )}

          {activeTab === "workers" && (
            <AdminWorkersTab
              directors={[...directors, ...agents]}
              teachers={teachers}
              branches={branches}
              onRefreshAll={fetchAllData}
              onToast={showToast}
            />
          )}

          {(activeTab === "approvals" ||
            activeTab === "cms" ||
            activeTab === "settings") && (
            <AdminWorkersSettingsTab
              mode={activeTab}
              directors={directors}
              branches={branches}
              approvals={approvals}
              siteContent={siteContent}
              setSiteContent={setSiteContent}
              testimonials={testimonials}
              adminName={adminName}
              setAdminName={setAdminName}
              dashboardLang={dashboardLang}
              setDashboardLang={setDashboardLang}
              onRefreshAll={fetchAllData}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Receipt Simulation Preview Modal (Stitch modal-receipt-preview) */}
      {isReceiptPreviewOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#ffe7ff] text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-[#ffe7ff] mb-4">
              <h3 className="font-extrabold text-base text-[#2f003b] flex items-center gap-2">
                <Receipt className="w-5 h-5 text-[#715c08]" />
                <span>محاكاة تعميم التسعيرة على وصل الطالب</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsReceiptPreviewOpen(false)}
                className="p-1 text-[#80737f] hover:text-[#2f003b] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#fff7fb] border border-[#d1c2cf]/50 overflow-hidden shadow-inner text-xs">
              <div className="h-1 w-full bg-gradient-to-r from-[#2f003b] via-[#D9BD64] to-[#2f003b]" />
              <div className="p-5 space-y-3">
                <div className="flex flex-col items-center text-center border-b border-dashed border-[#d1c2cf] pb-3 gap-1.5">
                  <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#D9BD64] shadow-2xs">
                    <img src="/logo.jpg" alt="المعهد الدولي لتعليم اللغات" className="w-full h-full object-cover" />
                  </div>
                  <div className="font-extrabold text-sm text-[#2f003b]">المعهد الدولي لتعليم اللغات</div>
                  <div className="text-[11px] text-[#715c08] font-bold">وصل دفع وتسجيل إلكتروني موحد</div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#4e444e]">العرض / البرنامج:</span>
                  <span className="font-bold text-[#2f003b]">{offers[0]?.title || "دورة اللغة الإنجليزية"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#4e444e]">التسعيرة المعممة:</span>
                  <span className="font-mono font-extrabold text-emerald-700 text-sm">
                    {Number(offers[0]?.price || 12000).toLocaleString("ar-DZ")} دج
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#4e444e]">نطاق التعميم:</span>
                  <span className="font-bold text-[#4a1257]">جميع الفروع ({branches.length})</span>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsReceiptPreviewOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#d1c2cf] text-xs font-bold cursor-pointer"
              >
                إغلاق
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsReceiptPreviewOpen(false);
                  showToast("تم تعميم التسعيرة الموحدة على جميع نقاط الدفع والفروع!");
                }}
                className="px-5 py-2 rounded-xl bg-[#4a1257] text-[#fee083] text-xs font-extrabold cursor-pointer"
              >
                تعميم على كل الفروع
              </button>
            </div>
          </div>
        </div>
      )}

      {/* A4 Print Modal */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType={printTemplate}
        data={printData}
      />
    </div>
  );
}

export default function AdminPortalPage() {
  return (
    <PortalAuthGuard allowedRoles={["super_admin"]}>
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#fff7fb] flex items-center justify-center text-[#2f003b] font-bold">
            جاري تحميل بوابة المدير العام...
          </div>
        }
      >
        <AdminPortalContent />
      </Suspense>
    </PortalAuthGuard>
  );
}
