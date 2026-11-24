"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { TeacherSidebar, TeacherTab } from "@/components/teacher/TeacherSidebar";
import { TeacherTopBar } from "@/components/teacher/TeacherTopBar";
import { TeacherDashboardTab } from "@/components/teacher/TeacherDashboardTab";
import { TeacherAttendanceTab } from "@/components/teacher/TeacherAttendanceTab";
import { TeacherGroupsTab } from "@/components/teacher/TeacherGroupsTab";
import { TeacherJustificationsTab } from "@/components/teacher/TeacherJustificationsTab";
import { TeacherMessagesTab } from "@/components/teacher/TeacherMessagesTab";
import { TeacherPayrollTab } from "@/components/teacher/TeacherPayrollTab";
import { TeacherProfileTab } from "@/components/teacher/TeacherProfileTab";

function TeacherPortalContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TeacherTab) || "dashboard";
  const [activeTab, setActiveTab] = useState<TeacherTab>(initialTab);

  useEffect(() => {
    const tabParam = searchParams.get("tab") as TeacherTab;
    if (tabParam && ["dashboard", "attendance", "groups", "justifications", "messages", "payroll", "profile"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-[#FDFBFE] flex flex-row-reverse text-right" dir="rtl">
      
      {/* 1. القائمة الجانبية على اليمين */}
      <TeacherSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* 2. منطقة المحتوى الرئيسية */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* الشريط العلوي */}
        <TeacherTopBar 
          teacherName="د. هانز كريستيان شنايدر" 
          specialization="مشرف مسار اللغة الألمانية والترجمة الدبلوماسية المعتمدة - فرع سيدي يحيى" 
        />

        {/* جسم الصفحة المتغير حسب التبويب */}
        <main className="p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
          {activeTab === "dashboard" && (
            <TeacherDashboardTab onGoToAttendance={() => setActiveTab("attendance")} />
          )}

          {activeTab === "attendance" && (
            <TeacherAttendanceTab />
          )}

          {activeTab === "groups" && (
            <TeacherGroupsTab />
          )}

          {activeTab === "justifications" && (
            <TeacherJustificationsTab />
          )}

          {activeTab === "messages" && (
            <TeacherMessagesTab />
          )}

          {activeTab === "payroll" && (
            <TeacherPayrollTab />
          )}

          {activeTab === "profile" && (
            <TeacherProfileTab />
          )}
        </main>

      </div>

    </div>
  );
}

export default function TeacherPortalPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FDFBFE] flex items-center justify-center text-[#2D0C4E] font-bold">
        جاري تحميل بوابة الأستاذ...
      </div>
    }>
      <TeacherPortalContent />
    </Suspense>
  );
}
