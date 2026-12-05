"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BranchSidebar, BranchTab } from "@/components/branch/BranchSidebar";
import { BranchTopBar } from "@/components/branch/BranchTopBar";
import { BranchDashboard } from "@/components/branch/BranchDashboard";
import { BranchAdmissionsTab } from "@/components/branch/BranchAdmissionsTab";
import { BranchTimetableTab } from "@/components/branch/BranchTimetableTab";
import { BranchRoomsTab } from "@/components/branch/BranchRoomsTab";
import { BranchSessionsTab } from "@/components/branch/BranchSessionsTab";
import { BranchSubjectsColorsTab } from "@/components/branch/BranchSubjectsColorsTab";
import { BranchCashTab } from "@/components/branch/BranchCashTab";
import { BranchSettingsTab } from "@/components/branch/BranchSettingsTab";
import { BranchTeacherAccountsTab } from "@/components/branch/BranchTeacherAccountsTab";
import { BranchStudentsEnrollmentsTab } from "@/components/branch/BranchStudentsEnrollmentsTab";
import { BranchAttendanceTab } from "@/components/branch/BranchAttendanceTab";
import { BranchExamsTab } from "@/components/branch/BranchExamsTab";
import { BranchAgentsTab } from "@/components/branch/BranchAgentsTab";
import { AddGroupModal } from "@/components/branch/AddGroupModal";

function BranchPortalContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as BranchTab) || "overview";
  const [activeTab, setActiveTab] = useState<BranchTab>(initialTab);
  const [isNewGroupModalOpen, setIsNewGroupModalOpen] = useState(false);

  useEffect(() => {
    const tabParam = searchParams.get("tab") as BranchTab;
    if (tabParam && ["overview", "rooms", "registrations", "groups", "sessions", "subjects_colors", "students_enrollments", "student_attendance", "exams", "agents", "teachers", "teacher_accounts", "cash", "reports", "settings"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-[#FDFBFE] flex flex-col lg:flex-row-reverse text-right" dir="rtl">
      
      {/* 1. القائمة الجانبية لإدارة الفرع على اليمين */}
      <BranchSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* 2. منطقة المحتوى الرئيسية */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* الشريط العلوي الخاص بالمدير */}
        <BranchTopBar 
          onOpenNewGroup={() => setIsNewGroupModalOpen(true)}
          onOpenReports={() => setActiveTab("cash")}
        />

        {/* جسم الصفحة المتغير حسب التبويب */}
        <main className="p-4 sm:p-6 lg:p-8 pb-24 sm:pb-8 overflow-y-auto w-full max-w-[1600px] mx-auto">
          {activeTab === "overview" && (
            <BranchDashboard />
          )}

          {activeTab === "rooms" && (
            <BranchRoomsTab />
          )}

          {activeTab === "registrations" && (
            <BranchAdmissionsTab />
          )}

          {activeTab === "groups" && (
            <BranchTimetableTab />
          )}

          {activeTab === "sessions" && (
            <BranchSessionsTab />
          )}

          {activeTab === "subjects_colors" && (
            <BranchSubjectsColorsTab />
          )}

          {activeTab === "students_enrollments" && (
            <BranchStudentsEnrollmentsTab />
          )}

          {activeTab === "student_attendance" && (
            <BranchAttendanceTab />
          )}

          {activeTab === "exams" && (
            <BranchExamsTab />
          )}

          {activeTab === "agents" && (
            <BranchAgentsTab />
          )}

          {activeTab === "cash" && (
            <BranchCashTab />
          )}

          {activeTab === "settings" && (
            <BranchSettingsTab />
          )}

          {/* تبويبات الأساتذة وحسابات الدخول */}
          {(activeTab === "teacher_accounts" || activeTab === "teachers") && (
            <BranchTeacherAccountsTab />
          )}

          {activeTab === "reports" && (
            <BranchCashTab />
          )}
        </main>

      </div>

      {/* مودال فتح فوج جديد من الشريط العلوي */}
      <AddGroupModal
        isOpen={isNewGroupModalOpen}
        onClose={() => setIsNewGroupModalOpen(false)}
        onAddSlot={() => {
          setActiveTab("groups");
        }}
      />

    </div>
  );
}

export default function BranchPortalPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FDFBFE] flex items-center justify-center text-[#2D0C4E] font-bold">
        جاري تحميل لوحة إدارة الفرع...
      </div>
    }>
      <BranchPortalContent />
    </Suspense>
  );
}
