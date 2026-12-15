"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { BranchSidebar, BranchTab } from "@/components/branch/BranchSidebar";
import { BranchTopBar } from "@/components/branch/BranchTopBar";
import { BranchDashboard } from "@/components/branch/BranchDashboard";
import { BranchCashTab } from "@/components/branch/BranchCashTab";
import { BranchSettingsTab } from "@/components/branch/BranchSettingsTab";
import { AddGroupModal } from "@/components/branch/AddGroupModal";
import { AdminStudentsTab } from "@/components/admin/AdminStudentsTab";
import { AdminSubjectsPricingTab } from "@/components/admin/AdminSubjectsPricingTab";
import { AdminTimetablesTab } from "@/components/admin/AdminTimetablesTab";
import { AdminWorkersTab } from "@/components/admin/AdminWorkersTab";
import { DirectorAccount } from "@/components/admin/types";
import { useBranchContext } from "@/lib/useBranchContext";
import { PortalAuthGuard } from "@/components/auth/PortalAuthGuard";
import { usePortalLanguage } from "@/lib/usePortalLanguage";

function BranchPortalContent() {
  const searchParams = useSearchParams();
  const { isEN, dir } = usePortalLanguage();
  const { branch, branchId } = useBranchContext();
  const initialTab = (searchParams.get("tab") as BranchTab) || "overview";
  const [activeTab, setActiveTab] = useState<BranchTab>(initialTab);
  const [isNewGroupModalOpen, setIsNewGroupModalOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [branchTeachers, setBranchTeachers] = useState<any[]>([]);
  const [branchAgents, setBranchAgents] = useState<DirectorAccount[]>([]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    const tabParam = searchParams.get("tab") as BranchTab;
    const valid: BranchTab[] = ["overview", "students", "subjects", "timetables", "workers", "finance", "settings"];
    if (tabParam && valid.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const fetchBranchWorkers = useCallback(async () => {
    if (!branchId) return;
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token") || localStorage.getItem("access_token")
          : null;
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      const [tRes, aRes] = await Promise.all([
        fetch(`/api/v1/teachers/accounts/all?branch_id=${branchId}`, { headers }),
        fetch(`/api/v1/branch-portal/agents?branch_id=${branchId}`, { headers }),
      ]);
      if (tRes.ok) {
        const tData = await tRes.json();
        if (Array.isArray(tData)) setBranchTeachers(tData);
      }
      if (aRes.ok) {
        const aData = await aRes.json();
        if (Array.isArray(aData)) {
          setBranchAgents(
            aData.map((a: any) => ({
              id: a.id,
              full_name: a.full_name,
              username: a.email?.split("@")[0] || "",
              email: a.email || "",
              phone: a.phone || "",
              role: "agent",
              branch_id: a.branch_id || branchId,
              branch_name: branch?.name || "الفرع المعتمد",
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
    } catch {
      // ignore
    }
  }, [branchId, branch?.name]);

  useEffect(() => {
    fetchBranchWorkers();
  }, [fetchBranchWorkers]);

  const branchList = branch
    ? [{ id: branch.id, name: branch.name, city: branch.city }]
    : [{ id: branchId || 1, name: "الفرع المعتمد", city: "الجزائر" }];

  return (
    <div className={`min-h-screen bg-[#fff7fb] text-[#291230] flex flex-col lg:flex-row ${isEN ? "text-left" : "text-right"}`} dir={dir}>
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 px-5 py-3.5 rounded-2xl bg-[#2f003b] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2.5 border border-[#fee083]/40">
          <CheckCircle2 className="w-5 h-5 text-[#fee083] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. القائمة الجانبية الموحدة (7 صفحات) */}
      <BranchSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* 2. منطقة المحتوى الرئيسية */}
      <div className="flex-1 flex flex-col min-w-0">
        <BranchTopBar
          onOpenNewGroup={() => setIsNewGroupModalOpen(true)}
          onOpenReports={() => setActiveTab("finance")}
        />

        <main className="p-4 sm:p-6 lg:p-8 pb-24 sm:pb-10 w-full max-w-[1600px] mx-auto space-y-6">
          {activeTab === "overview" && <BranchDashboard />}

          {/* التلاميذ والاشتراكات (موروثة من المدير العام ومحصورة بالفرع) */}
          {activeTab === "students" && (
            <AdminStudentsTab
              branches={branchList}
              lockedBranchId={branchId || 1}
              onToast={showToast}
            />
          )}

          {/* المواد الدراسية (موروثة حسب PRD) */}
          {activeTab === "subjects" && (
            <AdminSubjectsPricingTab
              mode="subjects"
              offers={[]}
              onRefreshOffers={() => {}}
              onOpenReceiptPreview={() => {}}
              onNavigateSettings={() => setActiveTab("settings")}
              onToast={showToast}
            />
          )}

          {/* الجداول والأفواج */}
          {activeTab === "timetables" && (
            <AdminTimetablesTab branches={branchList} teachers={branchTeachers} />
          )}

          {/* فريق العمل بالفرع (موروثة من صفحة إدارة العمال لدى المدير العام ومحصورة بالفرع) */}
          {activeTab === "workers" && (
            <AdminWorkersTab
              directors={branchAgents}
              teachers={branchTeachers}
              branches={branchList}
              lockedBranchId={branchId || 1}
              onRefreshAll={fetchBranchWorkers}
              onToast={showToast}
            />
          )}

          {/* المالية وخزينة الفرع */}
          {activeTab === "finance" && <BranchCashTab />}

          {/* إعدادات الفرع */}
          {activeTab === "settings" && <BranchSettingsTab />}
        </main>
      </div>

      <AddGroupModal
        isOpen={isNewGroupModalOpen}
        onClose={() => setIsNewGroupModalOpen(false)}
        onAddSlot={() => {
          setActiveTab("timetables");
        }}
      />
    </div>
  );
}

export default function BranchPortalPage() {
  return (
    <PortalAuthGuard allowedRoles={["branch_director", "director", "supervisor", "branch_supervisor", "super_admin"]}>
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#fff7fb] flex items-center justify-center text-[#2f003b] font-bold">
            جاري تحميل بوابة مدير الفرع...
          </div>
        }
      >
        <BranchPortalContent />
      </Suspense>
    </PortalAuthGuard>
  );
}
