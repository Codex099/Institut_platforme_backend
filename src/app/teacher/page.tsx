"use client";

import React, { useState, useEffect, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { TeacherSidebar, TeacherTab } from "@/components/teacher/TeacherSidebar";
import { TeacherTopBar } from "@/components/teacher/TeacherTopBar";
import { TeacherDashboardTab } from "@/components/teacher/TeacherDashboardTab";
import { TeacherAttendanceTab } from "@/components/teacher/TeacherAttendanceTab";
import { TeacherGroupsTab } from "@/components/teacher/TeacherGroupsTab";
import { TeacherPayrollTab } from "@/components/teacher/TeacherPayrollTab";
import { TeacherProfileTab } from "@/components/teacher/TeacherProfileTab";
import { PortalAuthGuard } from "@/components/auth/PortalAuthGuard";
import { usePortalLanguage } from "@/lib/usePortalLanguage";

interface TeacherProfileState {
  id: number;
  name: string;
  specialization: string;
  branchName: string;
  email: string;
  branchId: number;
  phone: string;
}

const VALID_TABS: TeacherTab[] = ["dashboard", "attendance", "groups", "payroll", "profile"];

function TeacherPortalContent() {
  const searchParams = useSearchParams();
  const { isEN, dir } = usePortalLanguage();
  const rawTab = searchParams.get("tab") as TeacherTab;
  const initialTab: TeacherTab = VALID_TABS.includes(rawTab) ? rawTab : "dashboard";
  const [activeTab, setActiveTab] = useState<TeacherTab>(initialTab);

  const [teacherProfile, setTeacherProfile] = useState<TeacherProfileState>({
    id: 1,
    name: "أ. محمد قادري",
    specialization: "أستاذ اللغات الحية",
    branchName: "الجزائر العاصمة",
    email: "teacher@fasaha.dz",
    branchId: 1,
    phone: "0550112233",
  });

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  useEffect(() => {
    const tabParam = searchParams.get("tab") as TeacherTab;
    if (tabParam && VALID_TABS.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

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
            name: storedName || data.teacher.full_name || "أ. محمد قادري",
            specialization: data.teacher.specialties || "أستاذ اللغات الحية",
            branchName: storedBranchName || data.teacher.branch_name || "الجزائر العاصمة",
            email: data.teacher.email || storedEmail || "teacher@fasaha.dz",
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
    setRefreshTrigger((prev) => prev + 1);
    showToast("تم تحديث بيانات بوابة الأستاذ بنجاح");
  };

  return (
    <div className={`min-h-screen bg-[#fff7fb] text-[#291230] flex flex-col lg:flex-row ${isEN ? "text-left" : "text-right"}`} dir={dir}>
      {/* Toast Notification (Stitch style) */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 px-5 py-3.5 rounded-2xl bg-[#2f003b] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2.5 border border-[#fee083]/40 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-[#fee083] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. القائمة الجانبية للأستاذ */}
      <TeacherSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        teacherName={teacherProfile.name}
        specialization={teacherProfile.specialization}
        branchName={teacherProfile.branchName}
      />

      {/* 2. منطقة المحتوى الرئيسية */}
      <div className="flex-1 flex flex-col min-w-0">
        <TeacherTopBar
          teacherName={teacherProfile.name}
          specialization={teacherProfile.specialization}
          branchName={teacherProfile.branchName}
          onRefresh={handleManualRefresh}
          isRefreshing={isRefreshing}
          onGoToAttendance={() => setActiveTab("attendance")}
          onGoToProfile={() => setActiveTab("profile")}
          onNotify={showToast}
        />

        <main className="p-4 sm:p-6 lg:p-8 pb-24 sm:pb-10 overflow-y-auto w-full max-w-[1600px] mx-auto">
          {activeTab === "dashboard" && (
            <TeacherDashboardTab
              onGoToAttendance={() => setActiveTab("attendance")}
              teacherProfile={teacherProfile}
              refreshSignal={refreshTrigger}
              onDataChanged={fetchTeacherContext}
            />
          )}

          {activeTab === "attendance" && <TeacherAttendanceTab />}

          {activeTab === "groups" && <TeacherGroupsTab />}

          {activeTab === "payroll" && <TeacherPayrollTab />}

          {activeTab === "profile" && <TeacherProfileTab />}
        </main>
      </div>
    </div>
  );
}

export default function TeacherPortalPage() {
  return (
    <PortalAuthGuard allowedRoles={["teacher", "branch_director", "super_admin"]}>
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#fff7fb] flex items-center justify-center text-[#2f003b] font-bold">
            جاري تحميل بوابة الأستاذ...
          </div>
        }
      >
        <TeacherPortalContent />
      </Suspense>
    </PortalAuthGuard>
  );
}
