"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { StudentSidebar, StudentTab } from "@/components/student/StudentSidebar";
import { StudentTopBar } from "@/components/student/StudentTopBar";
import { StudentCoursesTab } from "@/components/student/StudentCoursesTab";
import { StudentAttendanceTab } from "@/components/student/StudentAttendanceTab";
import { StudentPaymentsTab } from "@/components/student/StudentPaymentsTab";
import { StudentSettingsTab } from "@/components/student/StudentSettingsTab";
import { PortalAuthGuard } from "@/components/auth/PortalAuthGuard";
import { usePortalLanguage } from "@/lib/usePortalLanguage";

function StudentPortalContent() {
  const router = useRouter();
  const { isEN, dir } = usePortalLanguage();
  const [activeTab, setActiveTab] = useState<StudentTab>("courses");
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [userData, setUserData] = useState<any>(null);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [installments, setInstallments] = useState<any[]>([]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  const fetchStudentData = useCallback(async () => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("access_token")
        : null;
    if (!token) {
      setLoading(false);
      return;
    }

    setIsRefreshing(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [meRes, regRes, enrRes, attRes, payRes, instRes] = await Promise.all([
        fetch("/api/v1/auth/me", { headers }),
        fetch("/api/v1/inscription/my-registrations", { headers }),
        fetch("/api/v1/enrollments", { headers }),
        fetch("/api/v1/attendance", { headers }),
        fetch("/api/v1/payments", { headers }),
        fetch("/api/v1/installments", { headers }),
      ]);

      if (meRes.ok) setUserData(await meRes.json());
      if (regRes.ok) {
        const d = await regRes.json();
        if (Array.isArray(d)) setRegistrations(d);
      }
      if (enrRes.ok) {
        const d = await enrRes.json();
        setEnrollments(Array.isArray(d?.items) ? d.items : Array.isArray(d) ? d : []);
      }
      if (attRes.ok) {
        const d = await attRes.json();
        setAttendanceRecords(Array.isArray(d?.items) ? d.items : Array.isArray(d) ? d : []);
      }
      if (payRes.ok) {
        const d = await payRes.json();
        setPayments(Array.isArray(d?.items) ? d.items : Array.isArray(d) ? d : []);
      }
      if (instRes.ok) {
        const d = await instRes.json();
        setInstallments(Array.isArray(d?.items) ? d.items : Array.isArray(d) ? d : []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);

  const handleLogout = () => {
    if (confirm("هل ترغب في تسجيل الخروج من بوابة الطالب؟")) {
      localStorage.removeItem("token");
      localStorage.removeItem("access_token");
      localStorage.removeItem("user_full_name");
      localStorage.removeItem("user_role");
      localStorage.removeItem("user_role_raw");
      router.push("/login");
    }
  };

  const studentName = userData?.full_name || "الطالب";
  const studentCode =
    registrations[0]?.receipt_number || (userData?.id ? `DF-2025-${String(userData.id).padStart(4, "0")}` : "DF-2025");
  const branchName = registrations[0]?.branch?.name || "معهد الفصاحة الدولي";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fff7fb] flex items-center justify-center text-[#2f003b] font-bold">
        جاري تحميل بوابة الطالب...
      </div>
    );
  }

  if (!userData) {
    return (
      <div className={`min-h-screen bg-[#fff7fb] flex items-center justify-center p-6 ${isEN ? "text-left" : "text-right"}`} dir={dir}>
        <div className="bg-white rounded-3xl p-8 border border-[#ffe7ff] shadow-sm max-w-md w-full text-center space-y-4">
          <h2 className="text-lg font-extrabold text-[#2f003b]">فضاء الطالب الأكاديمي</h2>
          <p className="text-xs font-bold text-[#4e444e]">
            يرجى تسجيل الدخول بحساب الطالب للاطلاع على أفواجك، سجل حضورك، مدفوعاتك، ووثائقك.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#4a1257] text-[#fee083] font-extrabold text-xs"
          >
            تسجيل الدخول
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[#fff7fb] text-[#291230] flex flex-col lg:flex-row ${isEN ? "text-left" : "text-right"}`} dir={dir}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 px-5 py-3.5 rounded-2xl bg-[#2f003b] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2.5 border border-[#fee083]/40 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-[#fee083] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sidebar (4 Tabs Only) */}
      <StudentSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        studentName={studentName}
        studentCode={studentCode}
        branchName={branchName}
        onLogout={handleLogout}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <StudentTopBar
          studentName={studentName}
          branchName={branchName}
          onRefresh={() => {
            fetchStudentData();
            showToast("تم تحديث بياناتك بنجاح");
          }}
          isRefreshing={isRefreshing}
          onGoToSettings={() => setActiveTab("settings")}
          onNotify={showToast}
          onLogout={handleLogout}
        />

        <main className="p-4 sm:p-6 lg:p-8 pb-24 sm:pb-10 w-full max-w-[1600px] mx-auto">
          {activeTab === "courses" && (
            <StudentCoursesTab
              userData={userData}
              registrations={registrations}
              enrollments={enrollments}
              studentCode={studentCode}
              branchName={branchName}
            />
          )}

          {activeTab === "attendance" && (
            <StudentAttendanceTab
              attendanceRecords={attendanceRecords}
              onToast={showToast}
            />
          )}

          {activeTab === "payments" && (
            <StudentPaymentsTab
              registrations={registrations}
              payments={payments}
              installments={installments}
            />
          )}

          {activeTab === "settings" && (
            <StudentSettingsTab
              userData={userData}
              registrations={registrations}
              studentCode={studentCode}
              branchName={branchName}
              onToast={showToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default function StudentDashboardPage() {
  return (
    <PortalAuthGuard allowedRoles={["student", "super_admin"]}>
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#fff7fb] flex items-center justify-center text-[#2f003b] font-bold">
            جاري تحميل بوابة الطالب...
          </div>
        }
      >
        <StudentPortalContent />
      </Suspense>
    </PortalAuthGuard>
  );
}
