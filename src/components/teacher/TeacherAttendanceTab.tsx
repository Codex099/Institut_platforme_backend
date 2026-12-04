"use client";

import React, { useState, useEffect, useCallback } from "react";
import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";
import { 
  Lock, 
  Printer, 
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
  const [teacherName, setTeacherName] = useState("د. هانز كريستيان شنايدر");
  const [branchName, setBranchName] = useState("الشلف- فرع الشطية");
  const [branchId, setBranchId] = useState(1);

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

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.teacher) {
          setTeacherName(data.teacher.full_name || "د. هانز كريستيان شنايدر");
          setBranchName(data.teacher.branch_name || "الشلف- فرع الشطية");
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
      const res = await fetch(`/api/v1/teacher-portal/group-students?branch_id=${bId}&group_code=${encodeURIComponent(gCode)}`);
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
        headers: { "Content-Type": "application/json" },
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
        headers: { "Content-Type": "application/json" },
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
          headers: { "Content-Type": "application/json" },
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
        headers: { "Content-Type": "application/json" },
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

  return (
    <div className="space-y-6 text-right w-full" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. ترويسة الصفحة الرسمية مع اسم الفرع الحقيقي */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5 w-full">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
              كشف الحضور الرسمي
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
              إشراف: {teacherName}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
              {branchName}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            كشف الحضور والغياب الأكاديمي الميداني
          </h2>
          <p className="text-xs sm:text-sm text-[#705886] font-medium mt-1">
            رصد الحضور المباشر للحصص، والتثبيت الفوري في قاعدة البيانات المركزية لفرع {branchName}
          </p>
        </div>

        {/* أزرار الإجراءات */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAddStudentModal(true)}
            className="px-4 py-2.5 rounded-full bg-[#F6CF57] hover:bg-[#e4be42] text-[#2D0C4E] text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة طالب للكشف</span>
          </button>

          <button
            type="button"
            onClick={handleLockAndSubmit}
            disabled={isSaving || students.length === 0}
            className={`px-5 py-2.5 rounded-full text-xs font-black shadow-md flex items-center gap-2 transition-all cursor-pointer ${
              isLocked
                ? "bg-emerald-700 hover:bg-emerald-800 text-white"
                : students.length === 0
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-[#2D0C4E] hover:bg-[#431475] text-white active:scale-95"
            }`}
          >
            {isSaving ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#F6CF57]" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#F6CF57]" />
            )}
            <span>
              {isSaving ? "جاري الحفظ..." : isLocked ? "✓ معتمد في قاعدة البيانات (انقر للتحديث)" : "تثبيت واعتماد الكشف"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="px-4 py-2.5 rounded-full border border-purple-200 bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة الكشف</span>
          </button>
        </div>
      </div>

      {/* 2. بطاقات المؤشرات الأربعة الرئيسية (Dynamic KPIs) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        
        {/* KPI 1: نسبة المواظبة الإجمالية */}
        <div className="bg-white rounded-3xl p-5 border border-emerald-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-700">نسبة المواظبة الإجمالية</span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono">
            {attendanceRate}%
          </div>
          <p className="text-[11px] font-bold text-emerald-600 mt-1">
            {totalCount > 0 ? "وفق الطلاب المسجلين" : "0 طلاب في الكشف"}
          </p>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-emerald-500" />
        </div>

        {/* KPI 2: الحصص المنجزة */}
        <div className="bg-white rounded-3xl p-5 border border-purple-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#2D0C4E]">الأفواج والحصص المتاحة</span>
            <div className="w-9 h-9 rounded-2xl bg-purple-50 text-[#2D0C4E] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#2D0C4E] font-mono">
            {sessions.length} <span className="text-sm font-bold text-gray-400 font-sans">أفواج</span>
          </div>
          <p className="text-[11px] font-bold text-purple-700 mt-1">
            {sessions.length > 0 ? "جاهزة للرصد المباشر" : "لا توجد حصص بعد"}
          </p>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-[#2D0C4E]" />
        </div>

        {/* KPI 3: حالات التأخر المسجلة */}
        <div className="bg-white rounded-3xl p-5 border border-amber-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-700">حالات التأخر المسجلة</span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 font-mono">
            {lateCount.toString().padStart(2, "0")} <span className="text-sm font-bold text-gray-400 font-sans">حالات</span>
          </div>
          <p className="text-[11px] font-bold text-gray-500 mt-1">
            مستدرك في الحصة
          </p>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-amber-400" />
        </div>

        {/* KPI 4: حالات الغياب */}
        <div className="bg-white rounded-3xl p-5 border border-rose-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-rose-700">حالات الغياب المسجلة</span>
            <div className="w-9 h-9 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-600 font-mono">
            {absentCount.toString().padStart(2, "0")} <span className="text-sm font-bold text-gray-400 font-sans">طلبة</span>
          </div>
          <p className="text-[11px] font-bold text-rose-700 mt-1">
            قيد تبرير الغياب
          </p>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-rose-500" />
        </div>

      </div>

      {/* 3. تبويبات اختيار الحصة (أفواج وحصص اليوم من SQLite) */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4 w-full">
        <div className="flex items-center justify-between pb-3 border-b border-purple-100">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5 text-[#2D0C4E]" />
            <h3 className="font-black text-base text-[#2D0C4E]">
              أفواج وحصص الأستاذ ({teacherName})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowAddSessionModal(true)}
            className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer bg-purple-50 px-3 py-1.5 rounded-xl"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة حصة للجدول</span>
          </button>
        </div>

        {sessions.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-purple-100 rounded-2xl bg-[#FAF5FC]/40 space-y-2">
            <Clock className="w-8 h-8 text-purple-300 mx-auto" />
            <p className="text-xs text-gray-500 font-bold">لا توجد حصص مبرمجة حالياً في قاعدة البيانات (0 حصص)</p>
            <button
              type="button"
              onClick={() => setShowAddSessionModal(true)}
              className="text-xs font-bold text-[#2D0C4E] underline cursor-pointer"
            >
              + إضافة أول حصة في قاعدة البيانات
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {sessions.map((sess) => {
              const isSelected = selectedSessionCode === sess.groupCode;
              return (
                <div
                  key={sess.id}
                  onClick={() => setSelectedSessionCode(sess.groupCode)}
                  className={`p-4 rounded-3xl border transition-all cursor-pointer relative group ${
                    isSelected
                      ? "bg-[#2D0C4E] text-white shadow-xl border-[#2D0C4E]"
                      : "bg-white border-purple-100 hover:border-purple-200 text-gray-800"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                      isSelected
                        ? "bg-[#F6CF57] text-[#2D0C4E]"
                        : "bg-purple-100 text-purple-800"
                    }`}>
                      {isSelected ? "الفوج النشط" : sess.level}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[11px] font-bold ${isSelected ? "text-purple-200" : "text-gray-400"}`}>
                        {sess.timeRange}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSession(sess.groupCode, sess.title);
                        }}
                        className={`p-1 rounded transition-colors ${
                          isSelected ? "text-purple-300 hover:text-rose-300" : "text-gray-400 hover:text-rose-600"
                        }`}
                        title="حذف الحصة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h5 className="font-black text-sm mb-1">{sess.title}</h5>
                  <div className={`flex items-center justify-between text-xs font-medium ${
                    isSelected ? "text-purple-200" : "text-gray-500"
                  }`}>
                    <span>{sess.room}</span>
                    <span>{sess.enrolledCount} طالباً مسجلاً</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. شريط البحث والفلترة وإجراءات الكشف */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-purple-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3.5 w-full">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute top-1/2 right-3 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم الطالب أو الهاتف..."
            className="w-full pl-4 pr-9 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-[#2D0C4E] text-right outline-none"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveFilter("ALL")}
              className={`px-3 py-1.5 rounded-xl cursor-pointer ${
                activeFilter === "ALL" ? "bg-[#2D0C4E] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              الكل ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter("present")}
              className={`px-3 py-1.5 rounded-xl cursor-pointer ${
                activeFilter === "present" ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700"
              }`}
            >
              حاضر ({presentCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter("late")}
              className={`px-3 py-1.5 rounded-xl cursor-pointer ${
                activeFilter === "late" ? "bg-amber-500 text-white" : "bg-amber-50 text-amber-700"
              }`}
            >
              متأخر ({lateCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter("absent")}
              className={`px-3 py-1.5 rounded-xl cursor-pointer ${
                activeFilter === "absent" ? "bg-rose-600 text-white" : "bg-rose-50 text-rose-700"
              }`}
            >
              غائب ({absentCount})
            </button>
          </div>

          <button
            type="button"
            onClick={handleMarkAllPresent}
            disabled={isLocked || students.length === 0}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-40"
          >
            تحديد الكل كـ حاضر
          </button>
        </div>
      </div>

      {/* 5. جدول / قائمة الطلبة الحية */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-3 w-full">
        {filteredStudents.length === 0 ? (
          <div className="py-12 text-center border-2 border-dashed border-purple-100 rounded-2xl bg-[#FAF5FC]/40 space-y-2">
            <Users className="w-10 h-10 text-purple-300 mx-auto" />
            <p className="text-sm font-bold text-gray-600">لا يوجد طلاب مسجلون في هذا الفوج حالياً</p>
            <button
              type="button"
              onClick={() => setShowAddStudentModal(true)}
              className="text-xs font-bold text-[#2D0C4E] underline cursor-pointer"
            >
              + إضافة طالب جديد إلى الكشف
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredStudents.map((std) => (
              <div
                key={std.id}
                className="p-3.5 rounded-2xl border border-gray-100 hover:border-purple-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs hover:shadow-xs transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] font-black text-xs flex items-center justify-center shrink-0">
                    {std.avatarLetter || std.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-sm text-[#2D0C4E]">{std.name}</h4>
                      <span className="text-[10px] font-mono text-gray-400" dir="ltr">{std.studentNumber}</span>
                    </div>
                    <div className="text-[11px] text-gray-500 flex items-center gap-2 mt-0.5">
                      <span className="font-mono" dir="ltr">{std.phone}</span>
                      {std.note && (
                        <>
                          <span>•</span>
                          <span className="text-purple-700 font-bold">{std.note}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStatusChange(std.id, "present")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        std.status === "present"
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 hover:bg-emerald-50 hover:text-emerald-700"
                      }`}
                    >
                      حاضر
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(std.id, "late")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        std.status === "late"
                          ? "bg-amber-500 text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 hover:bg-amber-50 hover:text-amber-700"
                      }`}
                    >
                      متأخر
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(std.id, "absent")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        std.status === "absent"
                          ? "bg-rose-600 text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 hover:bg-rose-50 hover:text-rose-700"
                      }`}
                    >
                      غائب
                    </button>
                  </div>

                  <div className="h-5 w-px bg-gray-200" />

                  <button
                    type="button"
                    onClick={() => setEditingStudent(std)}
                    className="p-1.5 text-gray-400 hover:text-[#2D0C4E] hover:bg-purple-50 rounded-lg cursor-pointer transition-colors"
                    title="تعديل"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteStudent(std.id, std.enrollment_id, std.name)}
                    className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                    title="حذف الطالب"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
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
          teacherName: teacherName || "د. هانز كريستيان شنايدر",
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
