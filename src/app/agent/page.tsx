"use client";

import React, { useState, useEffect, useCallback } from "react";
import { AgentSidebar, AgentTab } from "@/components/agent/AgentSidebar";
import { AgentTopBar } from "@/components/agent/AgentTopBar";
import { AgentOverviewTab } from "@/components/agent/tabs/AgentOverviewTab";
import { AgentAdmissionsTab } from "@/components/agent/tabs/AgentAdmissionsTab";
import { AgentPreRegistrationsTab } from "@/components/agent/tabs/AgentPreRegistrationsTab";
import { AgentPaymentsTab } from "@/components/agent/tabs/AgentPaymentsTab";
import { AgentUnpaidTab } from "@/components/agent/tabs/AgentUnpaidTab";
import { AgentGroupsTab } from "@/components/agent/tabs/AgentGroupsTab";
import { UniversalPrintModal, PrintTemplateType } from "@/components/print/UniversalPrintModal";
import { PortalAuthGuard } from "@/components/auth/PortalAuthGuard";
import { usePortalLanguage } from "@/lib/usePortalLanguage";

function AgentPortalContent() {
  const { dir } = usePortalLanguage();
  const [activeTab, setActiveTab] = useState<AgentTab>("overview");
  const [isLoading, setIsLoading] = useState(true);

  // Database Data States
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [preRegistrations, setPreRegistrations] = useState<any[]>([]);
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [fundTransfers, setFundTransfers] = useState<any[]>([]);

  // Print Modal State
  const [printModal, setPrintModal] = useState<{
    isOpen: boolean;
    templateType: PrintTemplateType;
    data: any;
  }>({
    isOpen: false,
    templateType: "student_receipt",
    data: null,
  });

  const [branchId, setBranchId] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("user_branch_id");
      if (stored && !Number.isNaN(Number(stored))) return Number(stored);
    }
    return 1;
  });

  const getAuthHeaders = (withJson = true): Record<string, string> => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("access_token")
        : null;
    const headers: Record<string, string> = {};
    if (withJson) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  // 1. Fetch All Real-Time Data from FastAPI
  const fetchData = useCallback(async () => {
    try {
      const headers = getAuthHeaders(false);
      let activeBranchId = branchId;
      const meRes = await fetch("/api/v1/auth/me", { headers });
      if (meRes.ok) {
        const me = await meRes.json();
        if (me?.branch_id) {
          activeBranchId = Number(me.branch_id);
          if (activeBranchId !== branchId) setBranchId(activeBranchId);
          if (typeof window !== "undefined") {
            localStorage.setItem("user_branch_id", String(activeBranchId));
            if (me.branch_name) localStorage.setItem("user_branch_name", me.branch_name);
            if (me.full_name) localStorage.setItem("user_full_name", me.full_name);
          }
        }
      }

      const [
        enrRes,
        txRes,
        preRes,
        slotsRes,
        transfersRes
      ] = await Promise.all([
        fetch(`/api/v1/branch-portal/enrollments?branch_id=${activeBranchId}`, { headers }).then(r => r.ok ? r.json() : []),
        fetch(`/api/v1/branch-portal/cash-transactions?branch_id=${activeBranchId}`, { headers }).then(r => r.ok ? r.json() : []),
        fetch(`/api/v1/branch-portal/pre-registrations?branch_id=${activeBranchId}`, { headers }).then(r => r.ok ? r.json() : []),
        fetch(`/api/v1/branch-portal/timetable-slots?branch_id=${activeBranchId}`, { headers }).then(r => r.ok ? r.json() : []),
        fetch(`/api/v1/branch-portal/fund-transfers?branch_id=${activeBranchId}`, { headers }).then(r => r.ok ? r.json() : []),
      ]);

      setEnrollments(Array.isArray(enrRes) ? enrRes : []);
      setTransactions(Array.isArray(txRes) ? txRes : []);
      setPreRegistrations(Array.isArray(preRes) ? preRes : []);
      setAvailableSlots(Array.isArray(slotsRes) ? slotsRes : []);
      setFundTransfers(Array.isArray(transfersRes) ? transfersRes : []);
    } catch (err) {
      console.error("Error fetching agent portal data:", err);
    } finally {
      setIsLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Dynamic KPI Stats Computations
  const todayStr = new Date().toISOString().split("T")[0];

  const todayTransactions = transactions.filter(t => (t.created_at || "").startsWith(todayStr));
  const todayCashTotal = todayTransactions.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const totalCashAll = transactions.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const pendingPreRegs = preRegistrations.filter(p => p.status === "pending");
  const pendingPreRegsCount = pendingPreRegs.length;

  const unpaidList = enrollments.filter(e => {
    const fee = Number(e.fee_amount) || 0;
    const paid = Number(e.paid_amount) || 0;
    return paid < fee || e.payment_status !== "paid";
  });
  const unpaidCount = unpaidList.length;
  const unpaidTotal = unpaidList.reduce((acc, curr) => {
    const fee = Number(curr.fee_amount) || 0;
    const paid = Number(curr.paid_amount) || 0;
    return acc + Math.max(0, fee - paid);
  }, 0);

  const stats = {
    totalStudents: enrollments.length,
    todayAdmissionsCount: enrollments.filter(e => (e.created_at || "").startsWith(todayStr)).length,
    todayCashTotal: todayCashTotal > 0 ? todayCashTotal : totalCashAll,
    pendingPreRegsCount,
    unpaidCount,
    unpaidTotal,
  };

  // ==========================================
  // Action Handlers
  // ==========================================

  // 1. Enroll new student
  const handleEnrollStudent = async (payload: any) => {
    const res = await fetch("/api/v1/branch-portal/enrollments", {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "فشل تسجيل الطالب");
    }
    const data = await res.json();
    await fetchData();
    return data;
  };

  // 2. Update enrollment
  const handleUpdateEnrollment = async (id: number, payload: any) => {
    const res = await fetch(`/api/v1/branch-portal/enrollments/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "فشل تعديل بيانات الطالب");
    }
    const data = await res.json();
    await fetchData();
    return data;
  };

  // 3. Delete enrollment
  const handleDeleteEnrollment = async (id: number) => {
    const res = await fetch(`/api/v1/branch-portal/enrollments/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(false),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "فشل حذف اشتراك الطالب");
    }
    await fetchData();
  };

  // 4. Record Cash Payment
  const handleRecordPayment = async (payload: any) => {
    const res = await fetch("/api/v1/branch-portal/cash-transactions", {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "فشل تسجيل القبض المالي");
    }
    const data = await res.json();
    await fetchData();
    return data;
  };

  // 5. Confirm Pre-registration
  const handleConfirmPreRegistration = async (preId: number, payload: any) => {
    const res = await fetch(`/api/v1/branch-portal/pre-registrations/${preId}/confirm`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "فشل تأكيد الحجز");
    }
    const data = await res.json();
    await fetchData();
    return data;
  };

  // 6. Create Pre-registration
  const handleCreatePreRegistration = async (payload: any) => {
    const res = await fetch("/api/v1/branch-portal/pre-registrations", {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "فشل إنشاء الحجز");
    }
    const data = await res.json();
    await fetchData();
    return data;
  };

  // 7. Delete/Cancel Pre-registration
  const handleDeletePreRegistration = async (preId: number) => {
    const res = await fetch(`/api/v1/branch-portal/pre-registrations/${preId}`, {
      method: "DELETE",
      headers: getAuthHeaders(false),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "فشل حذف الحجز");
    }
    await fetchData();
  };

  // 8. Pay Installment
  const handlePayInstallment = async (enrollmentId: number, payload: any) => {
    const res = await fetch(`/api/v1/branch-portal/enrollments/${enrollmentId}/pay-installment`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "فشل تسديد القسط");
    }
    const data = await res.json();
    await fetchData();
    return data;
  };

  // 9. Submit Handover to Branch Director
  const handleSubmitHandover = async (payload: any) => {
    const res = await fetch("/api/v1/branch-portal/fund-transfers", {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "فشل تسليم العهدة");
    }
    const data = await res.json();
    await fetchData();
    return data;
  };

  // ==========================================
  // Universal Print Modal Helpers
  // ==========================================
  const triggerPrintReceipt = (item: any) => {
    setPrintModal({
      isOpen: true,
      templateType: "student_receipt",
      data: {
        receiptNumber: item.receiptNumber || item.receipt_number,
        studentName: item.studentName || item.student_name,
        studentMatricule: item.studentMatricule || "EDU-2026",
        groupName: item.groupName || item.courseTitle || item.course_title,
        amount: item.amount,
        totalFee: item.totalFee || item.amount,
        remainingDebt: item.remainingDebt || 0,
        paymentMethod: item.paymentMethod || "نقداً (كاش بالصندوق)",
        notes: item.notes || "وصل رسمي صادر عن شباك الاستقبال والقبض",
        branchName: "الشلف - فرع الشطية",
        branchCity: "الشلف",
        date: item.date || todayStr,
      },
    });
  };

  const triggerPrintForm = (item: any) => {
    setPrintModal({
      isOpen: true,
      templateType: "registration_form",
      data: {
        studentName: item.studentName,
        matricule: item.matricule,
        phone: item.phone,
        parentPhone: item.parentPhone,
        schoolLevel: item.schoolLevel,
        address: item.address,
        groupName: item.groupName,
        teacherName: item.teacherName,
        feeAmount: item.feeAmount,
        paidAmount: item.paidAmount,
        branchName: "الشلف - فرع الشطية",
        branchCity: "الشلف",
        date: todayStr,
      },
    });
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen lg:h-screen bg-[#FDFBF7] font-sans antialiased text-gray-800" dir={dir}>
      
      {/* 1. السايدبار الجانبي للعون الإداري */}
      <AgentSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingPreRegsCount={pendingPreRegsCount}
        unpaidCount={unpaidCount}
      />

      {/* 2. منطقة المحتوى الرئيسية */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* التوب بار */}
        <AgentTopBar
          onQuickAdmission={() => setActiveTab("admissions_create")}
          onQuickPayment={() => setActiveTab("payments")}
        />

        {/* جسم الصفحة النشطة */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-24 sm:pb-8 space-y-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2D0C4E]" />
            </div>
          ) : (
            <>
              {activeTab === "overview" && (
                <AgentOverviewTab
                  onNavigateTab={setActiveTab}
                  stats={stats}
                  recentTransactions={transactions}
                  recentPreRegs={preRegistrations}
                  onOpenReceipt={triggerPrintReceipt}
                />
              )}

              {activeTab === "admissions_create" && (
                <AgentAdmissionsTab
                  enrollments={enrollments}
                  availableSlots={availableSlots}
                  onEnrollStudent={handleEnrollStudent}
                  onUpdateEnrollment={handleUpdateEnrollment}
                  onDeleteEnrollment={handleDeleteEnrollment}
                  onPrintReceipt={triggerPrintReceipt}
                  onPrintForm={triggerPrintForm}
                />
              )}

              {activeTab === "pre_registrations" && (
                <AgentPreRegistrationsTab
                  preRegistrations={preRegistrations}
                  availableSlots={availableSlots}
                  onConfirmPreRegistration={handleConfirmPreRegistration}
                  onCreatePreRegistration={handleCreatePreRegistration}
                  onDeletePreRegistration={handleDeletePreRegistration}
                  onPrintReceipt={triggerPrintReceipt}
                />
              )}

              {activeTab === "payments" && (
                <AgentPaymentsTab
                  transactions={transactions}
                  fundTransfers={fundTransfers}
                  todayCashTotal={stats.todayCashTotal}
                  onRecordPayment={handleRecordPayment}
                  onSubmitHandover={handleSubmitHandover}
                  onPrintReceipt={triggerPrintReceipt}
                />
              )}

              {activeTab === "unpaid" && (
                <AgentUnpaidTab
                  enrollments={enrollments}
                  onPayInstallment={handlePayInstallment}
                  onPrintReceipt={triggerPrintReceipt}
                />
              )}

              {activeTab === "groups_availability" && (
                <AgentGroupsTab
                  availableSlots={availableSlots}
                  onSelectGroupForAdmission={(groupCode, trackName) => {
                    setActiveTab("admissions_create");
                  }}
                  onRefreshGroups={fetchData}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* 3. النافذة الموحدة للطباعة A4 (Universal Print Modal) */}
      <UniversalPrintModal
        isOpen={printModal.isOpen}
        onClose={() => setPrintModal(prev => ({ ...prev, isOpen: false }))}
        templateType={printModal.templateType}
        data={printModal.data}
      />

    </div>
  );
}

export default function AgentPage() {
  return (
    <PortalAuthGuard allowedRoles={["agent", "administrative_agent", "receptionist", "branch_director", "super_admin"]}>
      <AgentPortalContent />
    </PortalAuthGuard>
  );
}
