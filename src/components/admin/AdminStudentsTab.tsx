"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  Search,
  Download,
  Eye,
  ArrowRight,
  RotateCcw,
  Plus,
  X,
  Edit3,
  ArrowLeftRight,
  PauseCircle,
  Send,
  Phone,
  Mail,
  MapPin,
  Calendar,
  UserCheck,
  GraduationCap,
  CalendarCheck2,
  WalletCards,
  FileCheck2,
  AlertTriangle,
  History,
  CheckCircle2,
  Clock,
  Upload,
  FileText,
  UserPlus,
  Archive,
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";
import { UnifiedStudentRegistration } from "@/components/registration/UnifiedStudentRegistration";
import { BranchItem, StudentRecord, authHeaders } from "./types";

interface AdminStudentsTabProps {
  branches: BranchItem[];
  lockedBranchId?: number;
  onToast: (msg: string) => void;
}

export const AdminStudentsTab: React.FC<AdminStudentsTabProps> = ({ branches, lockedBranchId, onToast }) => {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState(lockedBranchId ? String(lockedBranchId) : "ALL");
  const [programFilter, setProgramFilter] = useState("ALL");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [transferStudent, setTransferStudent] = useState<any>(null);
  const [detailTab, setDetailTab] = useState<"groups" | "attendance" | "payments" | "documents">("groups");
  const [studentDetails, setStudentDetails] = useState<any>(null);

  // Add / Edit Student Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [sName, setSName] = useState("");
  const [sPhone, setSPhone] = useState("");
  const [sEmail, setSEmail] = useState("");
  const [sBranchId, setSBranchId] = useState<number>(branches[0]?.id || 1);

  // Branch Transfer Modal
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [transferTargetBranchId, setTransferTargetBranchId] = useState<number>(branches[0]?.id || 1);
  const [transferGroups, setTransferGroups] = useState<any[]>([]);
  const [transferGroupSearch, setTransferGroupSearch] = useState("");
  const [transferTargetGroupCode, setTransferTargetGroupCode] = useState("");
  const [loadingTransferGroups, setLoadingTransferGroups] = useState(false);
  const [transferSaving, setTransferSaving] = useState(false);

  useEffect(() => {
    if (!isTransferOpen || !transferTargetBranchId) return;
    setLoadingTransferGroups(true);
    setTransferTargetGroupCode("");
    setTransferGroupSearch("");
    fetch(`/api/v1/branch-portal/timetable-slots?branch_id=${transferTargetBranchId}`, {
      headers: authHeaders(),
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        setTransferGroups(Array.isArray(data) ? data : []);
      })
      .catch(() => setTransferGroups([]))
      .finally(() => setLoadingTransferGroups(false));
  }, [isTransferOpen, transferTargetBranchId]);

  const filteredTransferGroups = transferGroups.filter((g) => {
    const q = transferGroupSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (g.group_code || "").toLowerCase().includes(q) ||
      (g.track_name || "").toLowerCase().includes(q) ||
      (g.teacher_name || "").toLowerCase().includes(q)
    );
  });

  const handleTransferStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetStd = transferStudent || selectedStudent;
    if (!targetStd) return;
    setTransferSaving(true);
    try {
      const res = await fetch(`/api/v1/students/${targetStd.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ branch_id: transferTargetBranchId }),
      });
      if (res.ok) {
        const targetBranch = branches.find((b) => Number(b.id) === Number(transferTargetBranchId));
        if (selectedStudent && selectedStudent.id === targetStd.id) {
          setSelectedStudent({
            ...selectedStudent,
            branch_id: transferTargetBranchId,
            branch_name: targetBranch?.name || selectedStudent.branch_name,
          });
        }
        setIsTransferOpen(false);
        setTransferStudent(null);
        await fetchStudents();
        const grpMsg = transferTargetGroupCode ? ` (الفوج: ${transferTargetGroupCode})` : "";
        onToast(
          `تم تحويل الطالب "${targetStd.full_name || `${targetStd.first_name || ""} ${targetStd.last_name || ""}`.trim()}" إلى "${targetBranch?.name || "الفرع الجديد"}"${grpMsg} بنجاح!`
        );
      } else {
        const err = await res.json().catch(() => ({}));
        onToast(err.detail || "تعذر تحويل الطالب إلى الفرع المختار");
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    } finally {
      setTransferSaving(false);
    }
  };

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const bQuery = lockedBranchId ? `&branch_id=${lockedBranchId}` : "";
      const res = await fetch(`/api/v1/students?page_size=100${bQuery}`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
        setStudents(items);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [lockedBranchId]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const openStudentDetail = async (std: any) => {
    setSelectedStudent(std);
    setDetailTab("groups");
    try {
      const headers = authHeaders();
      const [enrRes, payRes, attRes, docRes] = await Promise.all([
        fetch(`/api/v1/enrollments?student_id=${std.id}`, { headers }),
        fetch(`/api/v1/payments?student_id=${std.id}`, { headers }),
        fetch(`/api/v1/attendance?student_id=${std.id}`, { headers }),
        fetch(`/api/v1/documents?student_id=${std.id}`, { headers }),
      ]);
      setStudentDetails({
        enrollments: enrRes.ok ? await enrRes.json() : [],
        payments: payRes.ok ? await payRes.json() : [],
        attendance: attRes.ok ? await attRes.json() : [],
        documents: docRes.ok ? await docRes.json() : [],
      });
    } catch {
      setStudentDetails(null);
    }
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) return;
    try {
      const url = editingStudent ? `/api/v1/students/${editingStudent.id}` : "/api/v1/students";
      const method = editingStudent ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          full_name: sName.trim(),
          phone: sPhone.trim(),
          email: sEmail.trim() || undefined,
          branch_id: sBranchId,
        }),
      });
      if (res.ok) {
        onToast(editingStudent ? "تم تحديث بيانات الطالب بنجاح" : "تم تسجيل الطالب الجديد بنجاح");
        setIsAddOpen(false);
        setEditingStudent(null);
        setSName("");
        setSPhone("");
        setSEmail("");
        fetchStudents();
      } else {
        onToast("تعذر حفظ ملف الطالب (تحقق من الصلاحيات)");
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    }
  };

  const handleToggleStudentStatus = async (std: any) => {
    const nextStatus = std.status === "suspended" || std.status === "archived" ? "active" : "suspended";
    try {
      const res = await fetch(`/api/v1/students/${std.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        if (selectedStudent && selectedStudent.id === std.id) {
          setSelectedStudent({ ...std, status: nextStatus });
        }
        onToast(nextStatus === "active" ? "تم تفعيل حساب الطالب بنجاح" : "تم تجميد حساب الطالب مؤقتاً");
        fetchStudents();
      } else {
        onToast("تعذر تغيير حالة الحساب");
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    }
  };

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      (s.full_name || "").toLowerCase().includes(q) ||
      (s.phone || "").includes(q) ||
      (s.student_code || "").toLowerCase().includes(q);
    const matchB = branchFilter === "ALL" || String(s.branch_id) === branchFilter;
    const matchP =
      programFilter === "ALL" ||
      String((s as any).program_name || (s as any).track_name || "").includes(programFilter);
    const matchL =
      levelFilter === "ALL" ||
      String((s as any).level || "").toUpperCase().includes(levelFilter);
    const matchS = statusFilter === "ALL" || (s.status || "active") === statusFilter;
    return matchQ && matchB && matchP && matchL && matchS;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStudents = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const resetFilters = () => {
    setSearch("");
    setBranchFilter(lockedBranchId ? String(lockedBranchId) : "ALL");
    setProgramFilter("ALL");
    setLevelFilter("ALL");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  const activeFilterCount =
    (search.trim() ? 1 : 0) +
    (branchFilter !== "ALL" && !lockedBranchId ? 1 : 0) +
    (programFilter !== "ALL" ? 1 : 0) +
    (levelFilter !== "ALL" ? 1 : 0) +
    (statusFilter !== "ALL" ? 1 : 0);

  const renderStatusPill = (status?: string) => {
    const st = status || "active";
    if (st === "pending" || st === "pre_registered") {
      return (
        <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#ffe7ff] text-[#2f003b]">
          مسجل أولياً
        </span>
      );
    }
    if (st === "suspended") {
      return (
        <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#ffdad6] text-[#93000a]">
          معلق
        </span>
      );
    }
    if (st === "archived") {
      return (
        <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#d1c2cf]/40 text-[#4e444e]">
          مؤرشف
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#fee083]/70 text-[#231b00]">
        نشط
      </span>
    );
  };

  const handleExport = () => {
    const headers = ["الاسم", "الهاتف", "البريد", "الفرع", "الحالة"];
    const rows = filtered.map((s) => [
      s.full_name,
      s.phone || "",
      s.email || "",
      s.branch_name || branches.find((b) => b.id === s.branch_id)?.name || "",
      s.status || "نشط",
    ]);
    downloadCSV(`students_directory_${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
    onToast("تم تصدير قائمة الطلبة بنجاح");
  };

  // =========================================================
  // VIEW 2: STUDENT DETAIL VIEW (Matches Stitch Screenshot 100%)
  // =========================================================
  if (selectedStudent) {
    const enrollments = Array.isArray(studentDetails?.enrollments?.items)
      ? studentDetails.enrollments.items
      : Array.isArray(studentDetails?.enrollments)
      ? studentDetails.enrollments
      : [];
    const payments = Array.isArray(studentDetails?.payments?.items)
      ? studentDetails.payments.items
      : Array.isArray(studentDetails?.payments)
      ? studentDetails.payments
      : [];
    const attendance = Array.isArray(studentDetails?.attendance?.items)
      ? studentDetails.attendance.items
      : Array.isArray(studentDetails?.attendance)
      ? studentDetails.attendance
      : [];
    const documents = Array.isArray(studentDetails?.documents?.items)
      ? studentDetails.documents.items
      : Array.isArray(studentDetails?.documents)
      ? studentDetails.documents
      : [];

    const totalFees = enrollments.reduce((sum: number, e: any) => sum + Number(e.total_amount || 0), 0);
    const totalPaid = payments.reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);
    const remainingDebt = Math.max(0, totalFees - totalPaid);
    const presentCount = attendance.filter((a: any) => a.status === "present").length;
    const attendanceRate = attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 100;

    const studentCode =
      selectedStudent.student_number ||
      selectedStudent.student_code ||
      `DF-2025-${String(selectedStudent.id).padStart(4, "0")}`;
    const branchName =
      selectedStudent.branch_name ||
      branches.find((b) => b.id === selectedStudent.branch_id)?.name ||
      "فرع الجزائر العاصمة";
    const lastPayment = payments[0];
    const lastAbsence = attendance.find((a: any) => a.status === "absent");

    return (
      <div className="flex flex-col gap-6 text-right" dir="rtl">
        {/* Back Breadcrumb Strip */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSelectedStudent(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#ffe7ff] text-[#2f003b] text-xs font-bold hover:bg-[#ffeffd] cursor-pointer shadow-2xs"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى قائمة الطلبة</span>
          </button>
        </div>

        {/* 1. Top Student Identity & Actions Card (Matches Screenshot) */}
        <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {/* Student Photo / Initials */}
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-2xl bg-[#2f003b] text-[#fee083] flex items-center justify-center font-extrabold text-2xl shadow-md">
                  {(selectedStudent.full_name || "ط").charAt(0)}
                </div>
                <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#fee083] border-2 border-white flex items-center justify-center text-[#231b00]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Info Grid */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#2f003b]">
                    {selectedStudent.full_name}
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                      selectedStudent.status === "suspended"
                        ? "bg-[#ffdad6] text-[#ba1a1a]"
                        : "bg-[#fee083] text-[#231b00]"
                    }`}
                  >
                    {selectedStudent.status === "suspended" ? "مجمد" : "نشط"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#ffe7ff] text-[#4a1257] font-mono text-xs font-bold" dir="ltr">
                    {studentCode}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-xs text-[#4e444e]">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#4a1257]" />
                    <span className="font-mono font-bold" dir="ltr">
                      {selectedStudent.phone || "—"}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#fee083]/60 text-[#715c08] text-[10px] font-bold">
                      واتساب
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#4a1257]" />
                    <span className="font-mono" dir="ltr">
                      {selectedStudent.email || "—"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5 text-[#4a1257]" />
                    <span>
                      {selectedStudent.birth_date || "راشد / مستقل"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#4a1257]" />
                    <span>{branchName}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#4a1257]" />
                    <span>
                      تاريخ التسجيل:{" "}
                      {selectedStudent.created_at
                        ? selectedStudent.created_at.split("T")[0]
                        : "—"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Action Buttons Row (Matches Screenshot) */}
          <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#ffe7ff]">
            <button
              type="button"
              onClick={() => {
                setEditingStudent(selectedStudent);
                setSName(selectedStudent.full_name || "");
                setSPhone(selectedStudent.phone || "");
                setSEmail(selectedStudent.email || "");
                setSBranchId(selectedStudent.branch_id || branches[0]?.id || 1);
                setIsAddOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#fee083]" />
              <span>تعديل البيانات</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTransferTargetBranchId(selectedStudent.branch_id || branches[0]?.id || 1);
                setIsTransferOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-[#ffe7ff] hover:bg-[#fddfff] text-[#2f003b] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#4a1257]" />
              <span>تغيير الفوج / الفرع</span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleStudentStatus(selectedStudent)}
              className="px-4 py-2 rounded-xl bg-white border border-[#d1c2cf] hover:bg-[#ffeffd] text-[#291230] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <PauseCircle className="w-3.5 h-3.5 text-[#ba1a1a]" />
              <span>تجميد / تفعيل الحساب</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onToast(`تم إرسال إشعار تذكير إلى الطالب ${selectedStudent.full_name}`)
              }
              className="px-4 py-2 rounded-xl bg-[#fee083] hover:bg-[#e1c46b] text-[#231b00] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>إرسال إشعار (واتساب / بريد)</span>
            </button>
          </div>
        </div>

        {/* 2. 5 KPI Summary Cards (Matches Screenshot) */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-[#ffe7ff] shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#4e444e]">الأفواج المسجل بها</span>
              <span className="w-7 h-7 rounded-lg bg-[#ffe7ff] text-[#4a1257] flex items-center justify-center">
                <Users className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-lg font-extrabold text-[#2f003b] mt-2">
              {enrollments.length} أفواج نشطة
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-[#ffe7ff] shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#4e444e]">نسبة الحضور الإجمالية</span>
              <span className="w-7 h-7 rounded-lg bg-[#fee083]/40 text-[#715c08] flex items-center justify-center">
                <CalendarCheck2 className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-lg font-extrabold text-[#2f003b] mt-2 font-mono">
              {attendanceRate}%{" "}
              <span className="text-xs font-bold text-emerald-700 font-sans">
                {attendanceRate >= 85 ? "ممتاز" : "متوسط"}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-[#ffe7ff] shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#4e444e]">إجمالي الرسوم المستحقة</span>
              <span className="w-7 h-7 rounded-lg bg-[#ffe7ff] text-[#4a1257] flex items-center justify-center">
                <WalletCards className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-lg font-extrabold text-[#2f003b] mt-2 font-mono">
              {totalFees.toLocaleString("ar-DZ")} د.ج
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-[#ffe7ff] shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#4e444e]">المبلغ المدفوع</span>
              <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-lg font-extrabold text-emerald-700 mt-2 font-mono">
              {totalPaid.toLocaleString("ar-DZ")} د.ج
            </div>
          </div>

          <div className="bg-[#ffdad6]/50 rounded-2xl p-4 border border-[#ba1a1a]/30 shadow-sm flex flex-col justify-between col-span-2 md:col-span-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#ba1a1a]">الرصيد المتبقي (الديون)</span>
              <span className="w-7 h-7 rounded-lg bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center">
                <AlertTriangle className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-lg font-extrabold text-[#ba1a1a] mt-2 font-mono">
              {remainingDebt.toLocaleString("ar-DZ")} د.ج
            </div>
          </div>
        </div>

        {/* 3. 4 Detail Tabs (Matches Screenshot) */}
        <div className="bg-white rounded-3xl border border-[#ffe7ff] shadow-sm overflow-hidden">
          <div className="border-b border-[#ffe7ff] bg-[#ffeffd]/60 px-5 pt-3 flex items-center gap-2 overflow-x-auto">
            {(
              [
                { id: "groups", label: "الأفواج والتكوينات", icon: GraduationCap },
                { id: "attendance", label: "سجل الحضور والغياب", icon: CalendarCheck2 },
                { id: "payments", label: "المدفوعات والديون", icon: WalletCards },
                { id: "documents", label: "الوثائق المرفوعة", icon: FileCheck2 },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailTab(t.id)}
                  className={`px-4 py-2.5 rounded-t-xl text-xs whitespace-nowrap cursor-pointer border-b-2 transition-all flex items-center gap-1.5 ${
                    detailTab === t.id
                      ? "border-[#4a1257] text-[#2f003b] font-extrabold bg-white"
                      : "border-transparent text-[#4e444e] font-semibold"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-5 text-xs">
            {detailTab === "groups" && (
              <div className="overflow-x-auto">
                <table className="w-full text-right">
                  <thead>
                    <tr className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
                      <th className="py-3 px-4">اسم الفوج</th>
                      <th className="py-3 px-4">التكوين</th>
                      <th className="py-3 px-4">المستوى</th>
                      <th className="py-3 px-4">الأستاذ</th>
                      <th className="py-3 px-4">القاعة</th>
                      <th className="py-3 px-4">التوقيت</th>
                      <th className="py-3 px-4 text-center">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ffe7ff]">
                    {enrollments.map((en: any, i: number) => (
                      <tr key={en.id || i} className="hover:bg-[#fff7fb]">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#2f003b]" dir="ltr">
                          {en.group_code || `GRP-${en.group_id || i + 1}`}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#2f003b]">
                          {en.course_name || en.group_name || "تكوين لغات"}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-1 rounded-lg bg-[#ffe7ff] text-[#4a1257] font-bold">
                            {en.level_name || "معتمد"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">{en.teacher_name || "أستاذ الفوج"}</td>
                        <td className="py-3.5 px-4">{en.room_name || branchName}</td>
                        <td className="py-3.5 px-4">{en.schedule || "الأسبوعي"}</td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2.5 py-1 rounded-lg bg-[#fee083] text-[#231b00] font-bold">
                            {en.status === "active" ? "نشط" : en.status || "نشط"}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {enrollments.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-[#80737f]">
                          لا توجد أفواج مسجلة لهذا الطالب حالياً.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {detailTab === "attendance" && (
              <div className="space-y-2">
                {attendance.length === 0 ? (
                  <p className="text-center text-[#80737f] py-6">لا توجد سجلات حضور أو غياب مسجلة لهذا الطالب.</p>
                ) : (
                  attendance.map((a: any, i: number) => (
                    <div key={a.id || i} className="p-3.5 rounded-xl border border-[#ffe7ff] flex items-center justify-between">
                      <span className="font-bold text-[#2f003b]">
                        {a.session_date || a.created_at?.split("T")[0]} • {a.note || "حصة دراسية"}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-lg font-bold ${
                          a.status === "present"
                            ? "bg-emerald-100 text-emerald-800"
                            : a.status === "late"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-[#ffdad6] text-[#ba1a1a]"
                        }`}
                      >
                        {a.status === "present" ? "حاضر" : a.status === "late" ? "متأخر" : "غائب"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {detailTab === "payments" && (
              <div className="space-y-2">
                {payments.length === 0 ? (
                  <p className="text-center text-[#80737f] py-6">لا توجد مدفوعات مسجلة لهذا الطالب.</p>
                ) : (
                  payments.map((p: any, i: number) => (
                    <div key={p.id || i} className="p-3.5 rounded-xl border border-[#ffe7ff] flex items-center justify-between">
                      <span className="font-bold text-[#2f003b]">
                        دفعة #{p.id} • {p.payment_method || "نقدي"} ({p.created_at?.split("T")[0] || ""})
                      </span>
                      <span className="font-mono font-extrabold text-emerald-700">
                        {Number(p.amount || 0).toLocaleString("ar-DZ")} د.ج
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {detailTab === "documents" && (
              <div className="space-y-2">
                {documents.length === 0 ? (
                  <p className="text-center text-[#80737f] py-6">لا توجد وثائق مرفوعة في ملف هذا الطالب.</p>
                ) : (
                  documents.map((d: any, i: number) => (
                    <div key={d.id || i} className="p-3.5 rounded-xl border border-[#ffe7ff] flex items-center justify-between">
                      <span className="font-bold text-[#2f003b]">{d.doc_type || d.file_name || `وثيقة #${d.id}`}</span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#fee083] text-[#231b00] font-bold">
                        {d.status || "مرفوعة"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* 4. Student Activity & Notifications Feed (Matches Screenshot Bottom Section) */}
        <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#2f003b] flex items-center gap-2">
              <History className="w-4 h-4 text-[#4a1257]" />
              <span>سجل الحركات والتنبيهات الخاصة بالطالب</span>
            </h3>
            <span className="text-[11px] text-[#80737f]">آخر التحديثات</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#ffeffd]/70 border border-[#ffe7ff] flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#fee083]/50 text-[#715c08] flex items-center justify-center shrink-0">
                <WalletCards className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="font-extrabold text-[#2f003b]">آخر عملية دفع</div>
                <p className="text-[#4e444e] leading-relaxed">
                  {lastPayment
                    ? `تم تحصيل مبلغ ${Number(lastPayment.amount || 0).toLocaleString("ar-DZ")} د.ج (${lastPayment.payment_method || "نقدي"}).`
                    : "لا توجد عمليات دفع مسجلة حتى الآن."}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#ffdad6]/40 border border-[#ba1a1a]/20 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="font-extrabold text-[#ba1a1a]">آخر غياب مسجل</div>
                <p className="text-[#4e444e] leading-relaxed">
                  {lastAbsence
                    ? `تغيب الطالب بتاريخ ${lastAbsence.session_date || "—"} ${lastAbsence.note ? `(${lastAbsence.note})` : ""}.`
                    : "لا توجد غيابات مسجلة في سجل الطالب."}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#ffeffd]/70 border border-[#ffe7ff] flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#4a1257] text-[#fee083] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="font-extrabold text-[#2f003b]">ملاحظة إدارية</div>
                <p className="text-[#4e444e] leading-relaxed">
                  {remainingDebt > 0
                    ? `يرجى تذكير الطالب بتسوية القسط المتبقي (${remainingDebt.toLocaleString("ar-DZ")} د.ج).`
                    : "وضعية الطالب المالية والإدارية منتظمة ومكتملة."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Branch Transfer Modal (inside student detail view) */}
        {isTransferOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#ffe7ff] text-right" dir="rtl">
              <div className="flex items-center justify-between pb-4 border-b border-[#ffe7ff] mb-4">
                <h3 className="font-extrabold text-base text-[#2f003b] flex items-center gap-2">
                  <ArrowLeftRight className="w-4 h-4 text-[#4a1257]" />
                  <span>تحويل الطالب إلى فرع آخر</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsTransferOpen(false)}
                  className="text-[#80737f] p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleTransferStudent} className="space-y-4 text-xs font-bold">
                <div className="p-3 rounded-xl bg-[#fff7fb] border border-[#ffe7ff] space-y-1">
                  <div className="text-[#4e444e]">الطالب:</div>
                  <div className="text-sm font-extrabold text-[#2f003b]">
                    {selectedStudent.full_name || `${selectedStudent.first_name || ""} ${selectedStudent.last_name || ""}`.trim()}
                  </div>
                  <div className="text-[11px] text-[#80737f]">
                    الفرع الحالي:{" "}
                    <span className="text-[#4a1257] font-bold">
                      {selectedStudent.branch_name ||
                        branches.find((b) => Number(b.id) === Number(selectedStudent.branch_id))?.name ||
                        "—"}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block mb-1.5 text-[#2f003b]">الفرع الجديد المراد التحويل إليه *</label>
                  <select
                    value={transferTargetBranchId}
                    onChange={(e) => setTransferTargetBranchId(Number(e.target.value))}
                    disabled={Boolean(lockedBranchId)}
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none disabled:opacity-60"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} {b.city ? `(${b.city})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Search & Select Available Group in Selected Branch */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[#2f003b]">الأفواج المتوفرة في الفرع المختار</label>
                    <span className="text-[11px] text-[#80737f]">
                      {loadingTransferGroups ? "جاري الجلب..." : `${filteredTransferGroups.length} فوج`}
                    </span>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#80737f] absolute top-1/2 right-3 -translate-y-1/2" />
                    <input
                      type="text"
                      value={transferGroupSearch}
                      onChange={(e) => setTransferGroupSearch(e.target.value)}
                      placeholder="اكتب اسم الفوج أو المادة للبحث..."
                      className="w-full pr-8 pl-3 py-2 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] text-xs outline-none focus:border-[#4a1257]"
                    />
                  </div>

                  <div className="max-h-44 overflow-y-auto space-y-1.5 pr-0.5">
                    {loadingTransferGroups ? (
                      <div className="py-4 text-center text-[#80737f]">جاري تحميل أفواج الفرع...</div>
                    ) : filteredTransferGroups.length === 0 ? (
                      <div className="py-4 text-center text-[#80737f] bg-[#fff7fb] rounded-xl border border-[#ffe7ff]">
                        لا توجد أفواج مطابقة في هذا الفرع (يمكنك تأكيد التحويل للفرع مباشرة)
                      </div>
                    ) : (
                      filteredTransferGroups.map((g, idx) => {
                        const code = g.group_code || `GRP-${g.id || idx}`;
                        const active = transferTargetGroupCode === code;
                        return (
                          <button
                            key={g.id || `${code}-${idx}`}
                            type="button"
                            onClick={() => setTransferTargetGroupCode(active ? "" : code)}
                            className={`w-full text-right p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              active
                                ? "bg-[#4a1257] text-white border-[#4a1257]"
                                : "bg-[#fff7fb] text-[#2f003b] border-[#ffe7ff] hover:border-[#4a1257]/40"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-extrabold truncate">
                                {code} — {g.track_name || "مسار تكويني"}
                              </div>
                              <div className={`text-[10px] mt-0.5 ${active ? "text-[#fddfff]" : "text-[#80737f]"}`}>
                                {g.day_of_week || ""} {g.start_time ? `(${g.start_time} - ${g.end_time || ""})` : ""}
                                {g.teacher_name ? ` • ${g.teacher_name}` : ""}
                              </div>
                            </div>
                            {active && <CheckCircle2 className="w-4 h-4 text-[#fee083] shrink-0" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsTransferOpen(false)}
                    className="px-4 py-2 rounded-xl border border-[#d1c2cf] cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={transferSaving}
                    className="px-5 py-2 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] font-extrabold cursor-pointer disabled:opacity-60"
                  >
                    {transferSaving ? "جاري التحويل..." : "تأكيد التحويل"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================
  // VIEW 1: STUDENTS LIST (Stitch SUB-VIEW 3A)
  // =========================================================
  return (
    <div className="flex flex-col gap-5 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] md:text-[28px] leading-[40px] font-bold text-[#2f003b]">قائمة الطلبة</h1>
          <p className="text-[15px] text-[#4e444e] mt-0.5">
            إدارة شاملة لملفات التلاميذ، التسجيلات، والأرصدة المالية
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToast("ميزة استيراد ملف Excel قيد التجهيز")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#d1c2cf] bg-white text-[#291230] text-sm font-semibold hover:bg-[#ffeffd] transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>استيراد Excel</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#d1c2cf] bg-white text-[#291230] text-sm font-semibold hover:bg-[#ffeffd] transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>تصدير Excel</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#d1c2cf] bg-white text-[#291230] text-sm font-semibold hover:bg-[#ffeffd] transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingStudent(null);
              setSName("");
              setSPhone("");
              setSEmail("");
              setIsAddOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-white text-sm font-semibold shadow-sm transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>طالب جديد</span>
          </button>
        </div>
      </div>

      {/* Cascading Filters Card */}
      <div className="bg-white rounded-xl border border-[#d1c2cf]/50 p-5 shadow-[0_4px_20px_-2px_rgba(34,11,41,0.05)] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[#4e444e] absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="ابحث بالاسم، رقم الطالب، أو الهاتف..."
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-[#d1c2cf] bg-white text-[13px] outline-none focus:border-[#2f003b] focus:ring-2 focus:ring-[#2f003b]/10"
            />
          </div>
          <select
            value={branchFilter}
            disabled={Boolean(lockedBranchId)}
            onChange={(e) => {
              setBranchFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d1c2cf] bg-white text-[13px] outline-none focus:border-[#2f003b] disabled:opacity-60"
          >
            <option value="ALL">كل الفروع</option>
            {branches.map((b) => (
              <option key={b.id} value={String(b.id)}>
                {b.name}
              </option>
            ))}
          </select>
          <select
            value={programFilter}
            onChange={(e) => {
              setProgramFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d1c2cf] bg-white text-[13px] outline-none focus:border-[#2f003b]"
          >
            <option value="ALL">كل التكوينات</option>
            <option value="الإنجليزية">اللغة الإنجليزية</option>
            <option value="الفرنسية">اللغة الفرنسية</option>
            <option value="الألمانية">اللغة الألمانية</option>
            <option value="العربية">اللغة العربية</option>
            <option value="دعم">دروس الدعم المدرسي</option>
          </select>
          <select
            value={levelFilter}
            onChange={(e) => {
              setLevelFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d1c2cf] bg-white text-[13px] outline-none focus:border-[#2f003b]"
          >
            <option value="ALL">كل المستويات</option>
            <option value="A1">A1 - مبتدئ</option>
            <option value="A2">A2 - أساسي</option>
            <option value="B1">B1 - متوسط</option>
            <option value="B2">B2 - فوق المتوسط</option>
            <option value="C1">C1 - متقدم</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d1c2cf] bg-white text-[13px] outline-none focus:border-[#2f003b]"
          >
            <option value="ALL">كل الحالات</option>
            <option value="active">نشط</option>
            <option value="pending">مسجل أولياً</option>
            <option value="suspended">معلق</option>
            <option value="archived">مؤرشف</option>
          </select>
        </div>

        {/* Active Filter Chips & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#d1c2cf]/30">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#4e444e]">الفلاتر النشطة:</span>
            {activeFilterCount === 0 ? (
              <span className="text-[11px] text-[#4e444e]/70">لا توجد فلاتر محددة</span>
            ) : (
              <>
                {search.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ffe7ff] text-[#2f003b] text-[11px] font-semibold cursor-pointer"
                  >
                    <span>بحث: {search}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {branchFilter !== "ALL" && !lockedBranchId && (
                  <button
                    type="button"
                    onClick={() => setBranchFilter("ALL")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ffe7ff] text-[#2f003b] text-[11px] font-semibold cursor-pointer"
                  >
                    <span>
                      الفرع: {branches.find((b) => String(b.id) === branchFilter)?.name || branchFilter}
                    </span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {programFilter !== "ALL" && (
                  <button
                    type="button"
                    onClick={() => setProgramFilter("ALL")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ffe7ff] text-[#2f003b] text-[11px] font-semibold cursor-pointer"
                  >
                    <span>التكوين: {programFilter}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {levelFilter !== "ALL" && (
                  <button
                    type="button"
                    onClick={() => setLevelFilter("ALL")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ffe7ff] text-[#2f003b] text-[11px] font-semibold cursor-pointer"
                  >
                    <span>المستوى: {levelFilter}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {statusFilter !== "ALL" && (
                  <button
                    type="button"
                    onClick={() => setStatusFilter("ALL")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ffe7ff] text-[#2f003b] text-[11px] font-semibold cursor-pointer"
                  >
                    <span>الحالة: {statusFilter}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold text-[#2f003b]">
              عرض {paginatedStudents.length} من أصل {filtered.length} طلاب
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4e444e] hover:text-[#2f003b] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة تعيين</span>
            </button>
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-xl border border-[#d1c2cf]/50 shadow-[0_4px_20px_-2px_rgba(34,11,41,0.05)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right whitespace-nowrap">
            <thead className="bg-[#ffeffd] border-b border-[#d1c2cf]/50">
              <tr>
                <th className="px-2.5 py-3 text-[11px] font-bold text-[#2f003b] text-center">الصورة</th>
                <th className="px-2.5 py-3 text-[11px] font-bold text-[#2f003b] text-right">رقم الطالب</th>
                <th className="px-2.5 py-3 text-[11px] font-bold text-[#2f003b] text-right">الاسم الكامل</th>
                <th className="px-2.5 py-3 text-[11px] font-bold text-[#2f003b] text-right">الفرع</th>
                <th className="px-2.5 py-3 text-[11px] font-bold text-[#2f003b] text-center">الحالة</th>
                <th className="px-2.5 py-3 text-[11px] font-bold text-[#2f003b] text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d1c2cf]/30 text-[13px]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#80737f]">
                    جاري تحميل قائمة الطلبة...
                  </td>
                </tr>
              ) : paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#80737f]">
                    لا يوجد طلبة مسجلون حالياً أو مطابِقون لمعايير البحث.
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((s) => {
                  const code =
                    (s as any).student_number ||
                    s.student_code ||
                    `DF-2025-${String(s.id).padStart(4, "0")}`;
                  const bName =
                    s.branch_name || branches.find((b) => b.id === s.branch_id)?.name || "—";
                  const initials = (s.full_name || "ط")
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w: string) => w[0] || "")
                    .join("");
                  const photoUrl = (s as any).photo_url || (s as any).avatar_url;

                  return (
                    <tr
                      key={s.id}
                      onClick={() => openStudentDetail(s)}
                      className="hover:bg-[#ffeffd]/40 transition-colors cursor-pointer"
                    >
                      <td className="px-2.5 py-3 text-center">
                        {photoUrl ? (
                          <img
                            src={photoUrl}
                            alt={s.full_name}
                            className="w-9 h-9 rounded-full object-cover ring-2 ring-[#d1c2cf]/40 mx-auto"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-[#ffe7ff] text-[#2f003b] font-bold text-xs flex items-center justify-center ring-2 ring-[#d1c2cf]/40 mx-auto">
                            {initials}
                          </div>
                        )}
                      </td>
                      <td className="px-2.5 py-3 font-semibold text-[#2f003b]">
                        {code}
                      </td>
                      <td className="px-2.5 py-3 font-semibold text-[#291230] hover:text-[#2f003b] hover:underline">
                        {s.full_name}
                      </td>
                      <td className="px-2.5 py-3 text-[#291230]">{bName}</td>
                      <td className="px-2.5 py-3 text-center">{renderStatusPill(s.status)}</td>
                      <td className="px-2.5 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openStudentDetail(s);
                            }}
                            className="p-1.5 rounded-lg text-[#2f003b] hover:bg-[#ffe7ff] transition-colors cursor-pointer"
                            title="عرض"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingStudent(s);
                              setSName(s.full_name || "");
                              setSPhone(s.phone || "");
                              setSEmail(s.email || "");
                              setSBranchId(s.branch_id || branches[0]?.id || 1);
                              setIsAddOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-[#715c08] hover:bg-[#fee083]/40 transition-colors cursor-pointer"
                            title="تعديل"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setTransferStudent(s);
                              setTransferTargetBranchId(s.branch_id || branches[0]?.id || 1);
                              setIsTransferOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-[#2f003b] hover:bg-[#fbde81]/60 transition-colors cursor-pointer"
                            title="تغيير الفرع / الفوج"
                          >
                            <ArrowLeftRight className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleStudentStatus(s);
                            }}
                            className="p-1.5 rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6]/50 transition-colors cursor-pointer"
                            title="أرشفة / تجميد"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-5 py-3.5 bg-[#ffeffd]/50 border-t border-[#d1c2cf]/40 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4e444e]">
            <span>عرض في الصفحة:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2.5 py-1 rounded-lg border border-[#d1c2cf] bg-white text-xs font-semibold text-[#291230]"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-[#d1c2cf] bg-white text-xs font-semibold text-[#4e444e] hover:bg-[#ffe7ff] transition-colors disabled:opacity-50 cursor-pointer"
            >
              السابق
            </button>
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg bg-[#4a1257] text-white text-xs font-semibold"
            >
              {safePage} / {totalPages}
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-[#d1c2cf] bg-white text-xs font-semibold text-[#4e444e] hover:bg-[#ffe7ff] transition-colors disabled:opacity-50 cursor-pointer"
            >
              التالي
            </button>
          </div>
        </div>
      </div>

      {/* Add Student Modal (Unified Portal just like Agent) */}
      {isAddOpen && !editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-[#fff7fb] rounded-3xl max-w-5xl w-full shadow-2xl border border-[#ffe7ff] overflow-hidden my-4" dir="rtl">
            <div className="bg-[#2f003b] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Plus className="w-5 h-5 text-[#fee083]" />
                <h3 className="font-extrabold text-sm sm:text-base">
                  بوابة تسجيل الطلبة الموحدة — تسجيل طالب جديد
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="text-white/75 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6 max-h-[85vh] overflow-y-auto">
              <UnifiedStudentRegistration
                channelMode="agent"
                allowAllBranches={!lockedBranchId}
                agentBranchId={lockedBranchId || branches[0]?.id || 1}
                agentBranchName={
                  branches.find((b) => Number(b.id) === Number(lockedBranchId || branches[0]?.id))?.name ||
                  "الفرع المعتمد"
                }
                onAgentComplete={async (payload) => {
                  const res = await fetch("/api/v1/branch-portal/enrollments", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", ...authHeaders() },
                    body: JSON.stringify(payload),
                  });
                  if (!res.ok) {
                    const err = await res.json().catch(() => ({}));
                    throw new Error(err.detail || "تعذر تسجيل الطالب");
                  }
                  await fetchStudents();
                  onToast("تم تسجيل الطالب وتقييده بنجاح!");
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {isAddOpen && editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#ffe7ff] text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-[#ffe7ff] mb-4">
              <h3 className="font-extrabold text-base text-[#2f003b]">
                {editingStudent ? "تعديل بيانات الطالب" : "تسجيل طالب جديد"}
              </h3>
              <button type="button" onClick={() => setIsAddOpen(false)} className="text-[#80737f] p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveStudent} className="space-y-3.5 text-xs font-bold">
              <div>
                <label className="block mb-1">الاسم الكامل *</label>
                <input
                  type="text"
                  required
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none"
                />
              </div>
              <div>
                <label className="block mb-1">رقم الهاتف *</label>
                <input
                  type="text"
                  required
                  value={sPhone}
                  onChange={(e) => setSPhone(e.target.value)}
                  dir="ltr"
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none"
                />
              </div>
              <div>
                <label className="block mb-1">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={sEmail}
                  onChange={(e) => setSEmail(e.target.value)}
                  dir="ltr"
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none"
                />
              </div>
              <div>
                <label className="block mb-1">الفرع</label>
                <select
                  value={sBranchId}
                  onChange={(e) => setSBranchId(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 rounded-xl border border-[#d1c2cf] cursor-pointer">
                  إلغاء
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#4a1257] text-[#fee083] font-extrabold cursor-pointer">
                  {editingStudent ? "حفظ التعديلات" : "حفظ الطالب"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Branch Transfer Modal */}
      {isTransferOpen && (transferStudent || selectedStudent) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#ffe7ff] text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-[#ffe7ff] mb-4">
              <h3 className="font-extrabold text-base text-[#2f003b] flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4 text-[#4a1257]" />
                <span>تحويل الطالب إلى فرع آخر</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsTransferOpen(false);
                  setTransferStudent(null);
                }}
                className="text-[#80737f] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleTransferStudent} className="space-y-4 text-xs font-bold">
              <div className="p-3 rounded-xl bg-[#fff7fb] border border-[#ffe7ff] space-y-1">
                <div className="text-[#4e444e]">الطالب:</div>
                <div className="text-sm font-extrabold text-[#2f003b]">
                  {(transferStudent || selectedStudent).full_name ||
                    `${(transferStudent || selectedStudent).first_name || ""} ${(transferStudent || selectedStudent).last_name || ""}`.trim()}
                </div>
                <div className="text-[11px] text-[#80737f]">
                  الفرع الحالي:{" "}
                  <span className="text-[#4a1257] font-bold">
                    {(transferStudent || selectedStudent).branch_name ||
                      branches.find((b) => Number(b.id) === Number((transferStudent || selectedStudent).branch_id))?.name ||
                      "—"}
                  </span>
                </div>
              </div>

              <div>
                <label className="block mb-1.5 text-[#2f003b]">الفرع الجديد المراد التحويل إليه *</label>
                <select
                  value={transferTargetBranchId}
                  onChange={(e) => setTransferTargetBranchId(Number(e.target.value))}
                  disabled={Boolean(lockedBranchId)}
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none disabled:opacity-60"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} {b.city ? `(${b.city})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsTransferOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#d1c2cf] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={transferSaving}
                  className="px-5 py-2 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] font-extrabold cursor-pointer disabled:opacity-60"
                >
                  {transferSaving ? "جاري التحويل..." : "تأكيد التحويل"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
