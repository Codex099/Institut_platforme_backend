"use client";

import React, { useState, useEffect, Suspense, useCallback } from "react";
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

interface TeacherProfileState {
  id: number;
  name: string;
  specialization: string;
  branchName: string;
  email: string;
  branchId: number;
  phone: string;
}

function TeacherPortalContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TeacherTab) || "dashboard";
  const [activeTab, setActiveTab] = useState<TeacherTab>(initialTab);

  const [teacherProfile, setTeacherProfile] = useState<TeacherProfileState>({
    id: 1,
    name: "د. هانز كريستيان شنايدر",
    specialization: "مشرف مسار اللغة الألمانية والترجمة الدبلوماسية المعتمدة",
    branchName: "الشلف- فرع الشطية",
    email: "h.schneider@fasaha.dz",
    branchId: 1,
    phone: "0550112233",
  });

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Sync tab with URL parameter
  useEffect(() => {
    const tabParam = searchParams.get("tab") as TeacherTab;
    if (tabParam && ["dashboard", "attendance", "groups", "justifications", "messages", "payroll", "profile"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Load teacher identity from localStorage and API
  const fetchTeacherContext = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const storedEmail = typeof window !== "undefined" ? localStorage.getItem("user_email") : null;
      const storedName = typeof window !== "undefined" ? localStorage.getItem("user_full_name") : null;
      const storedBranchName = typeof window !== "undefined" ? localStorage.getItem("user_branch_name") : null;

      const url = storedEmail
        ? `/api/v1/teacher-portal/dashboard?teacher_email=${encodeURIComponent(storedEmail)}`
        : "/api/v1/teacher-portal/dashboard";

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.teacher) {
          setTeacherProfile({
            id: data.teacher.id,
            name: storedName || data.teacher.full_name || "د. هانز كريستيان شنايدر",
            specialization: data.teacher.specialties || "مشرف مسار اللغة الألمانية والترجمة الدبلوماسية المعتمدة",
            branchName: storedBranchName || data.teacher.branch_name || "الشلف- فرع الشطية",
            email: data.teacher.email || storedEmail || "h.schneider@fasaha.dz",
            branchId: data.teacher.branch_id || 1,
            phone: data.teacher.phone || "0550112233",
          });
        }
      }
    } catch {
      // Fallback stays as default
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTeacherContext();
  }, [fetchTeacherContext]);

  const handleManualRefresh = () => {
    fetchTeacherContext();
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#FDFBFE] flex flex-col lg:flex-row-reverse text-right" dir="rtl">
      
      {/* 1. القائمة الجانبية للأستاذ على اليمين */}
      <TeacherSidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        teacherName={teacherProfile.name}
        specialization={teacherProfile.specialization}
      />

      {/* 2. منطقة المحتوى الرئيسية */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* الشريط العلوي مع التاريخ اليومي التلقائي وبيانات الأستاذ الحقيقية */}
        <TeacherTopBar 
          teacherName={teacherProfile.name} 
          specialization={teacherProfile.specialization}
          branchName={teacherProfile.branchName}
          onRefresh={handleManualRefresh}
          isRefreshing={isRefreshing}
        />

        {/* جسم الصفحة المتغير حسب التبويب - متناسق ومتمركز في الوسط لجميع الشاشات */}
        <main className="p-4 sm:p-6 lg:p-8 pb-24 sm:pb-8 overflow-y-auto w-full max-w-[1600px] mx-auto">
          {activeTab === "dashboard" && (
            <TeacherDashboardTab 
              onGoToAttendance={() => setActiveTab("attendance")}
              teacherProfile={teacherProfile}
              refreshSignal={refreshTrigger}
              onDataChanged={fetchTeacherContext}
            />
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
