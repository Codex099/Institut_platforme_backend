"use client";

import React, { useState, useEffect, useCallback } from "react";
import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";
import { downloadCSV } from "@/lib/exportExcel";
import {
  Lock,
  Printer,
  Download,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Phone,
  Check,
  Sparkles,
  CalendarCheck2,
  TrendingUp,
  AlertTriangle,
  Users,
  Plus,
  Trash2,
  Edit2,
  X,
  RefreshCw,
  Calendar
} from "lucide-react";

interface LiveStudentItem {
  id: string;
  enrollment_id?: number;
  studentNumber: string;
  name: string;
  avatarLetter: string;
  phone: string;
  status: "present" | "late" | "absent";
  note?: string;
  attendanceRate: number;
  paymentStatus: string;
  trackName: string;
}

interface ActiveSessionItem {
  id: string;
  groupCode: string;
  title: string;
  level: string;
  timeRange: string;
  room: string;
  enrolledCount: number;
}

export const TeacherAttendanceTab: React.FC = () => {
  const [sessions, setSessions] = useState<ActiveSessionItem[]>([]);
  const [selectedSessionCode, setSelectedSessionCode] = useState<string>("");
  const [students, setStudents] = useState<LiveStudentItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"ALL" | "present" | "late" | "absent">("ALL");
  const [isLocked, setIsLocked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Teacher context
  const [teacherName, setTeacherName] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("user_name") || "" : ""
  );
  const [branchName, setBranchName] = useState("");
  const [branchId, setBranchId] = useState(1);

  const getAuthHeaders = (withJson = true): Record<string, string> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
    const headers: Record<string, string> = {};
    if (withJson) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  // Modals state
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentPhone, setNewStudentPhone] = useState("");

  const [showAddSessionModal, setShowAddSessionModal] = useState(false);
  const [newSessionGroupCode, setNewSessionGroupCode] = useState("");
  const [newSessionTitle, setNewSessionTitle] = useState("");
  const [newSessionDay, setNewSessionDay] = useState("الأحد");
  const [newSessionStartTime, setNewSessionStartTime] = useState("14:00");
  const [newSessionEndTime, setNewSessionEndTime] = useState("16:00");
  const [newSessionRoom, setNewSessionRoom] = useState("القاعة 01");

  const [editingStudent, setEditingStudent] = useState<LiveStudentItem | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // 1. Fetch Teacher Info & Sessions from SQLite
  const loadSessionsData = useCallback(async () => {
    try {
      setIsLoading(true);
      const storedEmail = typeof window !== "undefined" ? localStorage.getItem("user_email") : null;
      const url = storedEmail
        ? `/api/v1/teacher-portal/dashboard?teacher_email=${encodeURIComponent(storedEmail)}`
        : "/api/v1/teacher-portal/dashboard";

      const res = await fetch(url, { headers: getAuthHeaders(false) });
      if (res.ok) {
        const data = await res.json();
        if (data.teacher) {
          setTeacherName(data.teacher.full_name || "");
          setBranchName(data.teacher.branch_name || "");
          setBranchId(data.teacher.branch_id || 1);
        }

        const groupsList = data.groups || [];
        const slotsList = data.weekly_slots || [];

        // Build active sessions from real groups and timetable slots
        const builtSessions: ActiveSessionItem[] = [];

        if (groupsList.length > 0) {
          for (const g of groupsList) {
            builtSessions.push({
              id: `sess-${g.code}`,
              groupCode: g.code,
              title: g.name,
              level: g.code.includes("-") ? g.code.split("-")[1] : "B1",
              timeRange: g.schedule || "10:00 - 12:00",
              room: g.room || "القاعة 01",
              enrolledCount: g.studentsCount || 0,
            });
          }
        } else if (slotsList.length > 0) {
          for (const s of slotsList) {
            builtSessions.push({
              id: `sess-${s.groupCode}`,
              groupCode: s.groupCode,
              title: s.groupName,
              level: "B1",
              timeRange: s.timeRange,
              room: s.room,
              enrolledCount: s.enrolledCount || 0,
            });
          }
        }

        setSessions(builtSessions);

        if (builtSessions.length > 0) {
          setSelectedSessionCode(prev => {
            const exists = builtSessions.some(b => b.groupCode === prev);
            return exists ? prev : builtSessions[0].groupCode;
          });
        }
      }
    } catch {
      triggerToast("تعذر جلب بيانات الحصص من قاعدة البيانات.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 2. Fetch Live Students for Selected Group
  const loadStudentsForGroup = useCallback(async (gCode: string, bId: number) => {
    if (!gCode) {
      setStudents([]);
      setIsLocked(false);
      return;
    }
    try {
      const res = await fetch(`/api/v1/teacher-portal/group-students?branch_id=${bId}&group_code=${encodeURIComponent(gCode)}`, {
        headers: getAuthHeaders(false),
      });
      if (res.ok) {
        const data = await res.json();
        setStudents(data.students || []);
        setIsLocked(Boolean(data.is_locked));
      }
    } catch {
      // Fail gracefully
    }
  }, []);

  useEffect(() => {
    loadSessionsData();
  }, [loadSessionsData]);

  useEffect(() => {
    if (selectedSessionCode) {
      loadStudentsForGroup(selectedSessionCode, branchId);
    }
  }, [selectedSessionCode, branchId, loadStudentsForGroup]);

  // Status toggle
  const handleStatusChange = (id: string, newStatus: "present" | "late" | "absent") => {
    if (isLocked) {
      triggerToast("الكشف معتمد ومقفل! اتصل بالإدارة أو انقر على 'تعديل الكشف'.");
      return;
    }
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
    );
  };

  // Mark all present
  const handleMarkAllPresent = () => {
    if (isLocked) return;
    if (students.length === 0) {
      triggerToast("لا يوجد طلبة في الكشف لتحديدهم كحاضرين!");
      return;
    }
    setStudents((prev) => prev.map((s) => ({ ...s, status: "present" })));
    triggerToast("تم تحديد جميع الطلبة كحاضرين بنجاح.");
  };

  // Lock and submit to SQLite
  const handleLockAndSubmit = async () => {
    if (students.length === 0) {
      triggerToast("يرجى إضافة طلبة أولاً قبل اعتماد الكشف.");
      return;
    }
    if (!selectedSessionCode) {
      triggerToast("يرجى اختيار الفوج الدراسي أولاً.");
      return;
    }

    try {
      setIsSaving(true);
      const todayStr = new Date().toISOString().split("T")[0];
      const payload = {
        branch_id: branchId,
        group_code: selectedSessionCode,
        session_date: todayStr,
        session_number: 1,
        theme_notes: `حصة الحضور الميداني للفوج ${selectedSessionCode}`,
        records: students.map(s => ({
          enrollment_id: s.enrollment_id,
          student_name: s.name,
          student_matricule: s.studentNumber,
          status: s.status,
          remarks: s.note || "",
        })),
      };

      const res = await fetch("/api/v1/teacher-portal/attendance/save", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsLocked(true);
        triggerToast("✓ تم تثبيت واعتماد كشف الحضور بنجاح وإرساله لحظياً لحساب مدير الفرع!");
        loadSessionsData();
      } else {
        const err = await res.json();
        triggerToast(err.detail || "تعذر حفظ الكشف في قاعدة البيانات");
      }
    } catch {
      triggerToast("خطأ في الاتصال بالخادم لحفظ الكشف");
    } finally {
      setIsSaving(false);
    }
  };

  // Add Student to Group in SQLite
  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    const gCode = selectedSessionCode || "GRP-01";

    try {
      const res = await fetch("/api/v1/teacher-portal/students/quick-add", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          branch_id: branchId,
          group_code: gCode,
          full_name: newStudentName.trim(),
          student_phone: newStudentPhone.trim(),
          teacher_name: teacherName,
        }),
      });

      if (res.ok) {
        triggerToast(`تمت إضافة الطالب ${newStudentName} إلى قاعدة البيانات بنجاح.`);
        setNewStudentName("");
        setNewStudentPhone("");
        setShowAddStudentModal(false);
        loadStudentsForGroup(gCode, branchId);
        loadSessionsData();
      } else {
        triggerToast("تعذر إضافة الطالب");
      }
    } catch {
      triggerToast("خطأ في الاتصال بالخادم");
    }
  };

  // Delete Student
  const handleDeleteStudent = async (id: string, enrollmentId: number | undefined, name: string) => {
    if (isLocked) {
      triggerToast("الكشف مقفل، لا يمكن حذف طلبة حالياً.");
      return;
    }
    if (!window.confirm(`هل أنت متأكد من حذف الطالب ${name} من كشف الحضور والفوج؟`)) {
      return;
    }

    if (enrollmentId) {
      try {
        const res = await fetch(`/api/v1/teacher-portal/students/${enrollmentId}`, {
          method: "DELETE",
          headers: getAuthHeaders(false),
        });
        if (res.ok) {
          triggerToast(`تم حذف الطالب ${name} من قاعدة البيانات.`);
          setStudents(prev => prev.filter(s => s.id !== id));
          loadSessionsData();
          return;
        }
      } catch {
        // Fallback
      }
    }

    setStudents(prev => prev.filter(s => s.id !== id));
    triggerToast(`تم حذف الطالب ${name} من الكشف.`);
  };

  // Save Edit Student
  const handleSaveEditStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    if (editingStudent.enrollment_id) {
      try {
        const res = await fetch(`/api/v1/teacher-portal/students/${editingStudent.enrollment_id}`, {
          method: "PUT",
          headers: getAuthHeaders(true),
          body: JSON.stringify({
            full_name: editingStudent.name.trim(),
            student_phone: editingStudent.phone.trim(),
            note: editingStudent.note || "",
          }),
        });

        if (res.ok) {
          triggerToast("تم حفظ تعديلات بيانات الطالب بنجاح.");
          setStudents(prev => prev.map(s => s.id === editingStudent.id ? editingStudent : s));
          setEditingStudent(null);
          return;
        }
      } catch {
        // Fallback
      }
    }

    setStudents(prev => prev.map(s => s.id === editingStudent.id ? editingStudent : s));
    setEditingStudent(null);
    triggerToast("تم تحديث بيانات الطالب محلياً.");
  };

  // Add Session to SQLite Timetable Slots
  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionGroupCode.trim()) {
      triggerToast("يرجى إدخال رمز الفوج.");
      return;
    }

    const cleanCode = newSessionGroupCode.trim().toUpperCase();

    try {
      const res = await fetch("/api/v1/teacher-portal/timetable-slots", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          branch_id: branchId,
          day: newSessionDay,
          group_code: cleanCode,
          subject_name: newSessionTitle.trim() || `مقرر ${cleanCode}`,
          room_name: newSessionRoom.trim() || "القاعة 01",
          start_time: newSessionStartTime,
          end_time: newSessionEndTime,
          teacher_name: teacherName,
        }),
      });

      if (res.ok) {
        triggerToast("تمت إضافة الحصة إلى الجدول الأسبوعي وقاعدة البيانات بنجاح.");
        setShowAddSessionModal(false);
        setNewSessionGroupCode("");
        setNewSessionTitle("");
        loadSessionsData();
        setSelectedSessionCode(cleanCode);
      } else {
        triggerToast("تعذر إضافة الحصة");
      }
    } catch {
      triggerToast("خطأ في الاتصال بالخادم");
    }
  };

  // Delete Session
  const handleDeleteSession = async (sessGroupCode: string, sessTitle: string) => {
    if (!window.confirm(`هل أنت متأكد من حذف الحصة/الفوج "${sessTitle}"؟`)) {
      return;
    }

    setSessions(prev => prev.filter(s => s.groupCode !== sessGroupCode));
    triggerToast(`تم إزالة الحصة "${sessTitle}".`);
  };

  // Filtering
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.includes(searchQuery.trim()) ||
      s.phone.includes(searchQuery.trim()) ||
      s.studentNumber.toLowerCase().includes(searchQuery.toLowerCase().trim());
    if (!matchesSearch) return false;
    if (activeFilter === "ALL") return true;
    return s.status === activeFilter;
  });

  // Calculations
  const presentCount = students.filter((s) => s.status === "present").length;
  const lateCount = students.filter((s) => s.status === "late").length;
  const absentCount = students.filter((s) => s.status === "absent").length;
  const totalCount = students.length;
  const attendanceRate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 100;

  const handleExportCSV = () => {
    if (filteredStudents.length === 0) {
      triggerToast("لا يوجد طلبة لتصديرهم");
      return;
    }
    const headers = ["الرقم", "اسم الطالب", "رقم الهاتف", "الحالة", "الملاحظات"];
    const rows = filteredStudents.map((s) => [
      s.studentNumber,
      s.name,
      s.phone,
      s.status === "present" ? "حاضر" : s.status === "late" ? "متأخر" : "غائب",
      s.note || "",
    ]);
    downloadCSV(`attendance_${selectedSessionCode || "group"}.csv`, headers, rows);
    triggerToast("تم تصدير جدول الحضور بنجاح (CSV / Excel)");
  };

  return (
    <div className="space-y-6 text-right w-full" dir="rtl">

      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 px-5 py-3.5 rounded-2xl bg-[#2f003b] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#fee083]/40 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-[#fee083]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Top Control Bar (Stitch view-attendance) */}
      <div className="p-6 rounded-3xl bg-white border border-[#d1c2cf]/30 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 w-full">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-extrabold text-[#2f003b]">
              تسجيل ورصد الحضور والغياب اليومي
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#fee083] text-[#231b00] text-[11px] font-bold">
              {branchName}
            </span>
          </div>
          <p className="text-xs text-[#4e444e]">
            رصد دقيق لانضباط المتدربين مع توثيق حالات التأخر والغياب والتثبيت الفوري في قاعدة البيانات.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#ffe7ff] text-[#2f003b] text-xs font-bold hover:bg-[#fddfff] transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة الكشف</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-[#ffe7ff] text-[#2f003b] text-xs font-bold hover:bg-[#fddfff] transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>تصدير Excel</span>
          </button>

          <button
            type="button"
            onClick={handleLockAndSubmit}
            disabled={isSaving || students.length === 0}
            className={`px-5 py-2 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${isLocked
                ? "bg-emerald-700 hover:bg-emerald-800 text-white"
                : students.length === 0
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-[#2f003b] hover:bg-[#4a1257] text-white"
              }`}
          >
            {isSaving ? (
              <RefreshCw className="w-4 h-4 animate-spin text-[#fee083]" />
            ) : (
              <Lock className="w-4 h-4 text-[#fee083]" />
            )}
            <span>
              {isSaving ? "جاري الحفظ..." : isLocked ? "✓ معتمد (انقر للتحديث)" : "تثبيت واعتماد الكشف"}
            </span>
          </button>
        </div>
      </div>

      {/* 2. Cohort Switcher Strip */}
      <div className="flex items-center gap-3 overflow-x-auto pb-1">
        {sessions.map((sess) => {
          const isSelected = selectedSessionCode === sess.groupCode;
          return (
            <div
              key={sess.id}
              onClick={() => setSelectedSessionCode(sess.groupCode)}
              className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 whitespace-nowrap cursor-pointer transition-all shrink-0 ${isSelected
                  ? "bg-[#2f003b] text-white shadow-sm"
                  : "bg-white border border-[#d1c2cf]/40 text-[#4e444e] hover:bg-[#ffe7ff]"
                }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${isSelected ? "bg-[#fee083] animate-pulse" : "bg-[#80737f]"
                  }`}
              />
              <span>
                {sess.title} ({sess.enrolledCount}) • {sess.timeRange}
              </span>
            </div>
          );
        })}
      </div>

      {/* 3. Attendance Stats Counters (5 Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#d1c2cf]/30 flex flex-col justify-between">
          <span className="text-xs text-[#4e444e] font-semibold">إجمالي الفوج</span>
          <span className="text-2xl font-bold text-[#2f003b] mt-2 font-mono">{totalCount}</span>
          <span className="text-[11px] text-[#715c08] font-semibold">طالب مسجل</span>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col justify-between">
          <span className="text-xs text-emerald-800 font-semibold">الحاضرون</span>
          <span className="text-2xl font-bold text-emerald-900 mt-2 font-mono">{presentCount}</span>
          <span className="text-[11px] text-emerald-700 font-bold">مكتملو النصاب</span>
        </div>
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col justify-between">
          <span className="text-xs text-amber-800 font-semibold">المتأخرون</span>
          <span className="text-2xl font-bold text-amber-900 mt-2 font-mono">{lateCount}</span>
          <span className="text-[11px] text-amber-700 font-semibold">حالات تأخر</span>
        </div>
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col justify-between">
          <span className="text-xs text-rose-800 font-semibold">الغائبون</span>
          <span className="text-2xl font-bold text-rose-900 mt-2 font-mono">{absentCount}</span>
          <span className="text-[11px] text-rose-700 font-semibold">حالات غياب</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[#d1c2cf]/30 flex flex-col justify-between col-span-2 md:col-span-1">
          <span className="text-xs text-[#4e444e] font-semibold">نسبة الحضور</span>
          <span className="text-2xl font-bold text-[#2f003b] mt-2 font-mono">{attendanceRate}%</span>
          <span className="text-[11px] text-emerald-700 font-bold">
            {attendanceRate >= 80 ? "نسبة ممتازة ✓" : "قيد المتابعة"}
          </span>
        </div>
      </div>

      {/* 4. Interactive Attendance Table (Stitch view-attendance) */}
      <div className="rounded-3xl bg-white border border-[#d1c2cf]/30 shadow-sm overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-5 bg-[#ffeffd] border-b border-[#d1c2cf]/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-[#4e444e]">تصفية العرض:</span>
            <button
              type="button"
              onClick={() => setActiveFilter("ALL")}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${activeFilter === "ALL"
                  ? "bg-[#2f003b] text-white"
                  : "bg-[#ffe7ff] text-[#4e444e] hover:bg-[#fddfff]"
                }`}
            >
              الكل ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter("present")}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${activeFilter === "present"
                  ? "bg-emerald-600 text-white"
                  : "bg-[#ffe7ff] text-[#4e444e] hover:bg-emerald-50"
                }`}
            >
              الحاضرون ({presentCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter("late")}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${activeFilter === "late"
                  ? "bg-amber-500 text-white"
                  : "bg-[#ffe7ff] text-[#4e444e] hover:bg-amber-50"
                }`}
            >
              المتأخرون ({lateCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter("absent")}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${activeFilter === "absent"
                  ? "bg-[#ba1a1a] text-white"
                  : "bg-[#ffe7ff] text-[#4e444e] hover:bg-[#ffdad6]"
                }`}
            >
              الغياب ({absentCount})
            </button>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <button
              type="button"
              onClick={handleMarkAllPresent}
              disabled={isLocked || students.length === 0}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-40 whitespace-nowrap"
            >
              تحديد الكل كحاضر
            </button>
            <div className="relative flex-1 md:w-64">
              <Search className="w-3.5 h-3.5 text-[#80737f] absolute top-1/2 right-3 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث باسم الطالب..."
                className="w-full pl-3 pr-8 py-1.5 rounded-xl bg-white border border-[#d1c2cf]/40 text-xs text-[#291230] outline-none focus:border-[#2f003b]"
              />
            </div>
          </div>
        </div>

        {/* Table Content */}
        {filteredStudents.length === 0 ? (
          <div className="py-12 text-center space-y-2.5">
            <Users className="w-10 h-10 text-[#80737f] mx-auto" />
            <p className="text-sm font-bold text-[#4e444e]">لا يوجد طلاب مسجلون في هذا الفوج حالياً</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-[#ffe7ff] text-[#4e444e] font-bold border-b border-[#d1c2cf]/30">
                  <th className="p-3.5 pr-6">#</th>
                  <th className="p-3.5">اسم ولقب الطالب</th>
                  <th className="p-3.5">رقم الهاتف</th>
                  <th className="p-3.5 text-center">أزرار الرصد عالي التباين</th>
                  <th className="p-3.5 pl-6">الملاحظات البيداغوجية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ffe7ff]">
                {filteredStudents.map((std, idx) => (
                  <tr key={std.id} className="hover:bg-[#fff7fb] transition-colors">
                    <td className="p-3.5 pr-6 font-bold text-[#80737f] font-mono">
                      {String(idx + 1).padStart(2, "0")}
                    </td>
                    <td className="p-3.5">
                      <div className="flex flex-col">
                        <span className="font-bold text-[#2f003b] text-sm">{std.name}</span>
                        <span className="text-[11px] text-[#4e444e] font-mono" dir="ltr">
                          {std.studentNumber}
                        </span>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-[#4e444e]" dir="ltr">
                      {std.phone}
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="inline-flex items-center gap-1 bg-[#ffeffd] p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(std.id, "present")}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${std.status === "present"
                              ? "bg-emerald-600 text-white shadow-sm"
                              : "bg-[#ffe7ff] text-[#4e444e] hover:bg-emerald-50"
                            }`}
                        >
                          حاضر
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(std.id, "late")}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${std.status === "late"
                              ? "bg-amber-500 text-white shadow-sm"
                              : "bg-[#ffe7ff] text-[#4e444e] hover:bg-amber-50"
                            }`}
                        >
                          متأخر
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(std.id, "absent")}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${std.status === "absent"
                              ? "bg-[#ba1a1a] text-white shadow-sm"
                              : "bg-[#ffe7ff] text-[#4e444e] hover:bg-[#ffdad6]"
                            }`}
                        >
                          غائب
                        </button>
                      </div>
                    </td>
                    <td className="p-3.5 pl-6 text-[#4e444e]">
                      {std.note || <span className="text-[#80737f]">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: إضافة طالب للكشف */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95 text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة طالب إلى كشف الفوج ({selectedSessionCode})</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddStudentModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="space-y-4 text-xs font-bold text-gray-700">
              <div>
                <label className="block mb-1">اسم ولقب الطالب *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: يونس بن مسعود"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-none text-right"
                />
              </div>

              <div>
                <label className="block mb-1">رقم الهاتف</label>
                <input
                  type="text"
                  placeholder="0550 12 34 56"
                  value={newStudentPhone}
                  onChange={(e) => setNewStudentPhone(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-none text-right font-mono"
                  dir="ltr"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black transition-all cursor-pointer shadow-md"
                >
                  حفظ وإضافة الطالب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: تعديل بيانات طالب */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95 text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-[#8957BD]" />
                <span>تعديل بيانات الطالب والملاحظة</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditStudent} className="space-y-4 text-xs font-bold text-gray-700">
              <div>
                <label className="block mb-1">اسم الطالب *</label>
                <input
                  type="text"
                  required
                  value={editingStudent.name}
                  onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-none text-right"
                />
              </div>

              <div>
                <label className="block mb-1">رقم الهاتف</label>
                <input
                  type="text"
                  value={editingStudent.phone}
                  onChange={(e) => setEditingStudent({ ...editingStudent, phone: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-none text-right font-mono"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block mb-1">الملاحظة البيداغوجية</label>
                <input
                  type="text"
                  value={editingStudent.note || ""}
                  onChange={(e) => setEditingStudent({ ...editingStudent, note: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-none text-right"
                  placeholder="ملاحظات الحضور والمشاركة"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black transition-all cursor-pointer shadow-md"
                >
                  حفظ التعديلات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: إضافة حصة جديدة في قاعدة البيانات */}
      {showAddSessionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95 text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة حصة جديدة للجدول (SQLite)</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddSessionModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSession} className="space-y-4 text-xs font-bold text-gray-700">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">اليوم *</label>
                  <select
                    value={newSessionDay}
                    onChange={(e) => setNewSessionDay(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right cursor-pointer"
                  >
                    <option value="السبت">السبت</option>
                    <option value="الأحد">الأحد</option>
                    <option value="الإثنين">الإثنين</option>
                    <option value="الثلاثاء">الثلاثاء</option>
                    <option value="الأربعاء">الأربعاء</option>
                    <option value="الخميس">الخميس</option>
                    <option value="الجمعة">الجمعة</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1">رمز الفوج *</label>
                  <input
                    type="text"
                    required
                    placeholder="GER-B1-02"
                    value={newSessionGroupCode}
                    onChange={(e) => setNewSessionGroupCode(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right font-mono"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1">عنوان المادة / الحصة</label>
                <input
                  type="text"
                  placeholder="مثال: لغة ألمانية طبية مكثفة"
                  value={newSessionTitle}
                  onChange={(e) => setNewSessionTitle(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-none text-right"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">وقت البداية *</label>
                  <input
                    type="time"
                    required
                    value={newSessionStartTime}
                    onChange={(e) => setNewSessionStartTime(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right font-mono"
                  />
                </div>
                <div>
                  <label className="block mb-1">وقت النهاية *</label>
                  <input
                    type="time"
                    required
                    value={newSessionEndTime}
                    onChange={(e) => setNewSessionEndTime(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1">القاعة *</label>
                <input
                  type="text"
                  value={newSessionRoom}
                  onChange={(e) => setNewSessionRoom(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-none text-right"
                  placeholder="القاعة 01"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddSessionModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black transition-all cursor-pointer shadow-md"
                >
                  حفظ الحصة في الجدول
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="attendance"
        data={{
          branchName: branchName || "فرع الشلف - الشطية",
          branchCity: "الشلف",
          date: new Date().toISOString().split("T")[0],
          groupCode: selectedSessionCode || (sessions[0]?.groupCode) || "Fouj",
          subjectName: sessions.find(s => s.groupCode === selectedSessionCode)?.title || "اللغة الألمانية / الإنجليزية",
          teacherName: teacherName || "",
          roomName: sessions.find(s => s.groupCode === selectedSessionCode)?.room || "القاعة 01",
          timeRange: sessions.find(s => s.groupCode === selectedSessionCode)?.timeRange || "10:00 - 12:00",
          sessionNumber: 1,
          themeNotes: `حصة المتابعة الميدانية للفوج ${selectedSessionCode || ""}`,
          students: students.map((s, idx) => ({
            order: idx + 1,
            matricule: s.studentNumber,
            name: s.name,
            phone: s.phone || "—",
            status: s.status,
            notes: s.note || "",
          })),
          supervisorName: teacherName,
        }}
      />

    </div>
  );
};
