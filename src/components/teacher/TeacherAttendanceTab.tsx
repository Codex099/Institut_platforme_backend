"use client";

import React, { useState } from "react";
import { 
  Lock, 
  Printer, 
  FileSpreadsheet, 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Phone, 
  MessageSquare, 
  Send, 
  Check, 
  Save, 
  Sparkles,
  BookOpen,
  CalendarCheck2,
  TrendingUp,
  AlertTriangle,
  BarChart3,
  Users,
  Plus,
  Trash2,
  Edit2,
  X
} from "lucide-react";
import { INITIAL_STUDENTS, TEACHER_TODAY_SESSIONS, StudentAttendance, SessionSchedule } from "@/lib/portal-data";

export const TeacherAttendanceTab: React.FC = () => {
  const [sessions, setSessions] = useState<SessionSchedule[]>(TEACHER_TODAY_SESSIONS);
  const [selectedSessionId, setSelectedSessionId] = useState<string>(sessions[0]?.id || "");
  const [students, setStudents] = useState<StudentAttendance[]>(INITIAL_STUDENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"ALL" | "present" | "late" | "absent">("ALL");
  const [pedagogicalNotes, setPedagogicalNotes] = useState("");
  const [isLocked, setIsLocked] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  // Modals state
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentPhone, setNewStudentPhone] = useState("");
  
  const [showAddSessionModal, setShowAddSessionModal] = useState(false);
  const [newSessionTitle, setNewSessionTitle] = useState("");
  const [newSessionLevel, setNewSessionLevel] = useState("A1");
  const [newSessionTime, setNewSessionTime] = useState("14:00 إلى 16:00");
  const [newSessionRoom, setNewSessionRoom] = useState("القاعة 01");

  const [editingStudent, setEditingStudent] = useState<StudentAttendance | null>(null);

  // Status toggle
  const handleStatusChange = (id: string, newStatus: "present" | "late" | "absent") => {
    if (isLocked) {
      triggerToast("الكشف معتمد ومقفل! اتصل بالإدارة لتعديل الحضور.");
      return;
    }
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
    );
  };

  // Note change
  const handleNoteChange = (id: string, note: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, note } : s))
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

  // Lock and submit
  const handleLockAndSubmit = () => {
    if (students.length === 0) {
      triggerToast("يرجى إضافة طلبة أولاً قبل اعتماد الكشف.");
      return;
    }
    setIsLocked(true);
    triggerToast("تم تثبيت واعتماد الكشف بنجاح وإرساله للإدارة المركزية!");
  };

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3500);
  };

  // Add / Delete Student
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    const newStd: StudentAttendance = {
      id: `std-${Date.now()}`,
      studentNumber: `STD-0${Math.floor(100 + Math.random() * 900)}`,
      name: newStudentName.trim(),
      avatarLetter: newStudentName.trim().charAt(0),
      phone: newStudentPhone.trim() || "غير مسجل",
      status: "present",
      overallRate: 100,
      attendedCount: 1,
      totalSessions: 1,
      regularityStatus: "regular"
    };

    setStudents(prev => [...prev, newStd]);
    setNewStudentName("");
    setNewStudentPhone("");
    setShowAddStudentModal(false);
    triggerToast(`تمت إضافة الطالب ${newStd.name} بنجاح.`);
  };

  const handleDeleteStudent = (id: string, name: string) => {
    if (isLocked) {
      triggerToast("الكشف مقفل، لا يمكن حذف طلبة حالياً.");
      return;
    }
    if (window.confirm(`هل أنت متأكد من حذف الطالب ${name} من كشف الحضور؟`)) {
      setStudents(prev => prev.filter(s => s.id !== id));
      triggerToast(`تم حذف الطالب ${name} من الكشف.`);
    }
  };

  const handleSaveEditStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setStudents(prev => prev.map(s => s.id === editingStudent.id ? editingStudent : s));
    setEditingStudent(null);
    triggerToast("تم حفظ تعديلات بيانات الطالب بنجاح.");
  };

  // Add / Delete Session
  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionTitle.trim()) return;

    const newSess: SessionSchedule = {
      id: `sess-${Date.now()}`,
      title: newSessionTitle.trim(),
      level: newSessionLevel,
      timeRange: newSessionTime,
      room: newSessionRoom,
      enrolledCount: students.length,
      maxCapacity: 20,
      status: "active",
      attendanceRate: 100
    };

    setSessions(prev => [...prev, newSess]);
    setSelectedSessionId(newSess.id);
    setNewSessionTitle("");
    setShowAddSessionModal(false);
    triggerToast("تمت إضافة الحصة بنجاح.");
  };

  const handleDeleteSession = (id: string, title: string) => {
    if (window.confirm(`هل أنت متأكد من حذف الحصة "${title}"؟`)) {
      setSessions(prev => prev.filter(s => s.id !== id));
      if (selectedSessionId === id) {
        setSelectedSessionId("");
      }
      triggerToast(`تم حذف الحصة ${title}.`);
    }
  };

  // Calculate live stats
  const presentCount = students.filter((s) => s.status === "present").length;
  const lateCount = students.filter((s) => s.status === "late").length;
  const absentCount = students.filter((s) => s.status === "absent").length;
  const totalCount = students.length;
  const attendanceRate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  // Filter students
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.includes(searchQuery.trim()) ||
      s.phone.includes(searchQuery.trim()) ||
      s.studentNumber.toLowerCase().includes(searchQuery.toLowerCase().trim());
    if (!matchesSearch) return false;
    if (activeFilter === "ALL") return true;
    return s.status === activeFilter;
  });

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Toast notification */}
      {showToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{showToast}</span>
        </div>
      )}

      {/* 1. ترويسة الصفحة والأزرار الرسمية */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
              كشف الحضور الرسمي
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
              السنة التدريبية 2025
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
              فرع الجزائر العاصمة
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            كشف الحضور والغياب الأكاديمي
          </h2>
          <p className="text-xs sm:text-sm text-[#705886] font-medium mt-1">
            رصد الحضور المباشر للحصص، الإحصائيات الأسبوعية، وتثبيت الكشوفات مع إمكانية التعديل والحذف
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
            disabled={isLocked || students.length === 0}
            className={`px-5 py-2.5 rounded-full text-xs font-black shadow-md flex items-center gap-2 transition-all cursor-pointer ${
              isLocked
                ? "bg-gray-400 text-white cursor-not-allowed"
                : students.length === 0
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-[#2D0C4E] hover:bg-[#431475] text-white active:scale-95"
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-[#F6CF57]" />
            <span>{isLocked ? "تم تثبيت الكشف (مقفل)" : "تثبيت واعتماد الكشف"}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-full border border-purple-200 bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة الكشف</span>
          </button>
        </div>
      </div>

      {/* 2. بطاقات المؤشرات الأربعة الرئيسية (Dynamic KPIs) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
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
            <span className="text-xs font-bold text-[#2D0C4E]">الحصص المقررة اليوم</span>
            <div className="w-9 h-9 rounded-2xl bg-purple-50 text-[#2D0C4E] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#2D0C4E] font-mono">
            {sessions.length} <span className="text-sm font-bold text-gray-400 font-sans">حصص</span>
          </div>
          <p className="text-[11px] font-bold text-purple-700 mt-1">
            {sessions.length > 0 ? "جاهزة للرصد" : "لا توجد حصص بعد"}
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

        {/* KPI 4: إنذارات الغياب الصادرة */}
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

      {/* 3. تبويبات اختيار الحصة (أفواج وحصص اليوم) */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-purple-100">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5 text-[#2D0C4E]" />
            <h3 className="font-black text-base text-[#2D0C4E]">
              أفواج وحصص اليوم
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowAddSessionModal(true)}
            className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer bg-purple-50 px-3 py-1.5 rounded-xl"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة حصة لليوم</span>
          </button>
        </div>

        {sessions.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-purple-100 rounded-2xl bg-[#FAF5FC]/40 space-y-2">
            <Clock className="w-8 h-8 text-purple-300 mx-auto" />
            <p className="text-xs text-gray-500 font-bold">لا توجد حصص مبرمجة لليوم حالياً (0 حصص)</p>
            <button
              type="button"
              onClick={() => setShowAddSessionModal(true)}
              className="text-xs font-bold text-[#2D0C4E] underline cursor-pointer"
            >
              + إضافة أول حصة لليوم
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {sessions.map((sess) => {
              const isSelected = selectedSessionId === sess.id;
              return (
                <div
                  key={sess.id}
                  onClick={() => setSelectedSessionId(sess.id)}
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
                      {isSelected ? "الحصة النشطة" : sess.level}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[11px] font-bold ${isSelected ? "text-purple-200" : "text-gray-400"}`}>
                        {sess.timeRange}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSession(sess.id, sess.title);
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
                    <span>{students.length} طالباً مسجلاً</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. شريط مؤشرات الحضور التفاعلي المباشر */}
      <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-6 flex-wrap">
          <div>
            <span className="text-[10px] text-gray-400 font-bold block">إجمالي المقيدين</span>
            <span className="text-base font-black text-[#2D0C4E]">{totalCount} طالب</span>
          </div>

          <div className="h-7 w-px bg-purple-100 hidden sm:block" />

          <div>
            <span className="text-[10px] text-gray-400 font-bold block">حاضرون</span>
            <span className="text-base font-black text-emerald-700">{presentCount}</span>
          </div>

          <div className="h-7 w-px bg-purple-100 hidden sm:block" />

          <div>
            <span className="text-[10px] text-gray-400 font-bold block">متأخرون</span>
            <span className="text-base font-black text-amber-700">{lateCount}</span>
          </div>

          <div className="h-7 w-px bg-purple-100 hidden sm:block" />

          <div>
            <span className="text-[10px] text-gray-400 font-bold block">غائبون</span>
            <span className="text-base font-black text-rose-700">{absentCount}</span>
          </div>
        </div>

        {/* شارة نسبة الحضور */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#2D0C4E] text-white">
          <div className="text-right">
            <span className="text-[10px] text-purple-200 font-bold block">نسبة الحضور الكلية</span>
            <span className="text-xs text-[#F6CF57] font-black">{totalCount > 0 ? "رصد آني" : "بانتظار الطلبة"}</span>
          </div>
          <span className="text-2xl font-black font-mono">{attendanceRate}%</span>
        </div>
      </div>

      {/* 5. شريط البحث والفلترة */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-purple-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3.5">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute top-1/2 right-3 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم الطالب أو الهاتف..."
            className="w-full pl-4 pr-9 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-[#2D0C4E] text-right"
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
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            تحديد الكل كـ حاضر
          </button>
        </div>
      </div>

      {/* 6. جدول كشف الحضور التفصيلي */}
      <div className="bg-white rounded-3xl border border-purple-100 shadow-sm overflow-hidden">
        {filteredStudents.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-3">
            <Users className="w-10 h-10 text-purple-300 mx-auto" />
            <h4 className="text-sm font-bold text-gray-600">لا يوجد طلبة مسجلين في كشف هذه الحصة حالياً (0 طلبة)</h4>
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              يمكنك إضافة طلاب يدوياً لتسجيل الحضور، أو استيراد القائمة من الإدارة.
            </p>
            <button
              type="button"
              onClick={() => setShowAddStudentModal(true)}
              className="px-5 py-2 rounded-xl bg-[#2D0C4E] text-[#F6CF57] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm hover:bg-[#431475] transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ إضافة طالب الآن</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#FAF5FC] text-[#553B6E] font-black border-b border-purple-100">
                <tr>
                  <th className="py-3.5 px-4 w-12 text-center">#</th>
                  <th className="py-3.5 px-4">الطالب والمعرّف</th>
                  <th className="py-3.5 px-4">الهاتف</th>
                  <th className="py-3.5 px-4 text-center">حالة الحضور</th>
                  <th className="py-3.5 px-4 min-w-[200px]">الملاحظات البيداغوجية</th>
                  <th className="py-3.5 px-4 text-center">الإجراءات</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-purple-50">
                {filteredStudents.map((std, idx) => (
                  <tr key={std.id} className="hover:bg-purple-50/30 transition-colors">
                    
                    {/* الرقم */}
                    <td className="py-3 px-4 text-center font-bold text-gray-400 font-mono">
                      {String(idx + 1).padStart(2, "0")}
                    </td>

                    {/* الطالب والمعرف */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#2D0C4E] text-[#F6CF57] flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                          {std.avatarLetter}
                        </div>
                        <div>
                          <span className="font-black text-[#2D0C4E] block text-xs sm:text-sm">
                            {std.name}
                          </span>
                          <span className="text-[10px] text-gray-400 font-mono" dir="ltr">
                            {std.studentNumber}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* الهاتف */}
                    <td className="py-3 px-4 font-mono font-bold text-gray-700" dir="ltr">
                      {std.phone}
                    </td>

                    {/* أزرار الحالة */}
                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-center gap-1 p-1 bg-gray-100/80 rounded-xl">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(std.id, "present")}
                          className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                            std.status === "present"
                              ? "bg-emerald-600 text-white shadow-xs"
                              : "text-gray-600 hover:text-emerald-700"
                          }`}
                        >
                          حاضر
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(std.id, "late")}
                          className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                            std.status === "late"
                              ? "bg-amber-500 text-white shadow-xs"
                              : "text-gray-600 hover:text-amber-700"
                          }`}
                        >
                          متأخر
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(std.id, "absent")}
                          className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                            std.status === "absent"
                              ? "bg-rose-600 text-white shadow-xs"
                              : "text-gray-600 hover:text-rose-700"
                          }`}
                        >
                          غائب
                        </button>
                      </div>
                    </td>

                    {/* الملاحظات البيداغوجية */}
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        value={std.note || ""}
                        disabled={isLocked}
                        onChange={(e) => handleNoteChange(std.id, e.target.value)}
                        placeholder="إضافة ملاحظة حول مشاركة الطالب..."
                        className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:ring-1 focus:ring-[#2D0C4E] text-[11px] text-right font-medium"
                      />
                    </td>

                    {/* الإجراءات: تعديل وحذف */}
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingStudent(std)}
                          className="p-1.5 text-gray-400 hover:text-[#2D0C4E] hover:bg-purple-50 rounded-lg transition-colors cursor-pointer"
                          title="تعديل بيانات الطالب"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStudent(std.id, std.name)}
                          className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="حذف الطالب"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 7. الدفتر البيداغوجي وملاحظات الحصة التدريسية */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#2D0C4E]" />
            <h3 className="font-black text-sm sm:text-base text-[#2D0C4E]">
              دفتر النصوص والتقرير البيداغوجي للحصة
            </h3>
          </div>
          <span className="text-xs text-gray-500 font-bold">
            يوثق في سجل المعهد المركزي
          </span>
        </div>

        <textarea
          rows={3}
          value={pedagogicalNotes}
          disabled={isLocked}
          onChange={(e) => setPedagogicalNotes(e.target.value)}
          placeholder="سجل ملخص ما تم تقديمه في هذه الحصة، والواجبات المنزلية المقررة..."
          className="w-full p-3.5 rounded-2xl bg-[#FAF5FC] border border-purple-200/80 text-xs sm:text-sm text-gray-800 font-medium focus:ring-2 focus:ring-[#2D0C4E] leading-relaxed text-right"
        />

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-gray-400 font-medium">
            حفظ تلقائي مرتبط بقاعدة البيانات
          </span>
          <button
            type="button"
            onClick={() => triggerToast("تم حفظ ملخص الدرس في دفتر النصوص بنجاح!")}
            disabled={isLocked}
            className="px-4 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#2D0C4E] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>حفظ الملاحظة البيداغوجية</span>
          </button>
        </div>
      </div>

      {/* Modal: إضافة طالب للكشف */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة طالب إلى كشف الحضور</span>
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
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                />
              </div>

              <div>
                <label className="block mb-1">رقم الهاتف</label>
                <input
                  type="text"
                  placeholder="0550 12 34 56"
                  value={newStudentPhone}
                  onChange={(e) => setNewStudentPhone(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right font-mono"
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
                  إضافة الطالب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: تعديل بيانات الطالب */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-[#8957BD]" />
                <span>تعديل بيانات الطالب</span>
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
                <label className="block mb-1">اسم الطالب</label>
                <input
                  type="text"
                  required
                  value={editingStudent.name}
                  onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                />
              </div>

              <div>
                <label className="block mb-1">رقم الهاتف</label>
                <input
                  type="text"
                  value={editingStudent.phone}
                  onChange={(e) => setEditingStudent({ ...editingStudent, phone: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right font-mono"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block mb-1">ملاحظة بيداغوجية</label>
                <input
                  type="text"
                  value={editingStudent.note || ""}
                  onChange={(e) => setEditingStudent({ ...editingStudent, note: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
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

      {/* Modal: إضافة حصة جديدة لليوم */}
      {showAddSessionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <CalendarCheck2 className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة حصة جديدة لليوم</span>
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
              <div>
                <label className="block mb-1">عنوان الفوج / المادة *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: الألمانية المكثفة B2"
                  value={newSessionTitle}
                  onChange={(e) => setNewSessionTitle(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">المستوى</label>
                  <select
                    value={newSessionLevel}
                    onChange={(e) => setNewSessionLevel(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right cursor-pointer"
                  >
                    <option value="A1">A1 تمهيدي</option>
                    <option value="A2">A2 أساسي</option>
                    <option value="B1">B1 متوسط</option>
                    <option value="B2">B2 متقدم</option>
                    <option value="C1">C1 كفاءة عالية</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-1">القاعة</label>
                  <input
                    type="text"
                    value={newSessionRoom}
                    onChange={(e) => setNewSessionRoom(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1">التوقيت</label>
                <input
                  type="text"
                  value={newSessionTime}
                  onChange={(e) => setNewSessionTime(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right font-mono"
                  dir="ltr"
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
                  إضافة الحصة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
