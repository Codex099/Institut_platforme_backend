"use client";

import React, { useState } from "react";
import { 
  GraduationCap, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Save, 
  Sparkles, 
  MapPin, 
  Calendar,
  Check,
  Phone,
  ArrowLeft,
  CalendarCheck2,
  TrendingUp,
  AlertTriangle,
  PlayCircle,
  FileText,
  UserCheck,
  XCircle,
  Bell,
  Plus,
  Trash2,
  Edit2,
  X
} from "lucide-react";

interface LiveStudent {
  id: string;
  name: string;
  studentNumber: string;
  avatarLetter: string;
  phone: string;
  status: "present" | "late" | "absent";
  lateMinutes?: number;
  excuseReason?: string;
  note?: string;
}

interface WeeklySlot {
  id: string;
  day: string;
  timeRange: string;
  groupName: string;
  room: string;
  notes: string;
}

interface AssignedGroup {
  id: string;
  code: string;
  name: string;
  studentsCount: number;
  schedule: string;
  color: string;
}

interface TeacherDashboardTabProps {
  onGoToAttendance: () => void;
}

export const TeacherDashboardTab: React.FC<TeacherDashboardTabProps> = ({ onGoToAttendance }) => {
  // Clean Zero States
  const [students, setStudents] = useState<LiveStudent[]>([]);
  const [weeklySlots, setWeeklySlots] = useState<WeeklySlot[]>([]);
  const [assignedGroups, setAssignedGroups] = useState<AssignedGroup[]>([]);
  const [isAttendanceLocked, setIsAttendanceLocked] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentPhone, setNewStudentPhone] = useState("");
  const [newStudentNote, setNewStudentNote] = useState("");

  const [editingStudent, setEditingStudent] = useState<LiveStudent | null>(null);

  const [showAddSlotModal, setShowAddSlotModal] = useState(false);
  const [newSlotDay, setNewSlotDay] = useState("الأحد");
  const [newSlotTime, setNewSlotTime] = useState("10:00 - 12:00");
  const [newSlotGroup, setNewSlotGroup] = useState("");
  const [newSlotRoom, setNewSlotRoom] = useState("القاعة 01");
  const [newSlotNote, setNewSlotNote] = useState("");

  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [newGroupCode, setNewGroupCode] = useState("");
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupSchedule, setNewGroupSchedule] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Student Attendance Actions
  const handleStatusToggle = (id: string, newStatus: "present" | "late" | "absent") => {
    if (isAttendanceLocked) {
      showToast("الكشف معتمد رسمياً ومقفل.");
      return;
    }
    setStudents(prev => prev.map(s => s.id === id ? { ...s, status: newStatus } : s));
  };

  const handleMarkAllPresent = () => {
    if (isAttendanceLocked) return;
    if (students.length === 0) {
      showToast("لا يوجد طلبة في الكشف حالياً!");
      return;
    }
    setStudents(prev => prev.map(s => ({ ...s, status: "present" })));
    showToast("تم تحديد كافة الطلبة كـ حاضرين بنجاح.");
  };

  const handleLockAndSubmit = () => {
    if (students.length === 0) {
      showToast("يرجى إضافة طلبة أولاً لاعتماد كشف الحضور.");
      return;
    }
    setIsAttendanceLocked(true);
    showToast("تم اعتماد كشف الحضور وإرسال إشعار مباشر للإدارة والمنصة المركزية!");
  };

  // Add / Edit / Delete Student
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    const stdId = `std-${Date.now().toString().slice(-4)}`;
    const stdNumber = `FAS-2025-${Math.floor(100 + Math.random() * 900)}`;
    const avatar = newStudentName.trim().charAt(0);

    const newStd: LiveStudent = {
      id: stdId,
      name: newStudentName.trim(),
      studentNumber: stdNumber,
      avatarLetter: avatar,
      phone: newStudentPhone.trim() || "غير مسجل",
      status: "present",
      note: newStudentNote.trim() || undefined
    };

    setStudents(prev => [...prev, newStd]);
    setNewStudentName("");
    setNewStudentPhone("");
    setNewStudentNote("");
    setShowAddStudentModal(false);
    showToast(`تمت إضافة الطالب ${newStd.name} إلى كشف الحضور بنجاح.`);
  };

  const handleSaveEditStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    setStudents(prev => prev.map(s => s.id === editingStudent.id ? editingStudent : s));
    setEditingStudent(null);
    showToast("تم حفظ تعديلات بيانات الطالب بنجاح.");
  };

  const handleDeleteStudent = (id: string, name: string) => {
    if (isAttendanceLocked) {
      showToast("الكشف مقفل، لا يمكن حذف طالب حالياً.");
      return;
    }
    if (window.confirm(`هل أنت متأكد من حذف الطالب ${name} من كشف الحضور؟`)) {
      setStudents(prev => prev.filter(s => s.id !== id));
      showToast(`تم حذف الطالب ${name} من الكشف.`);
    }
  };

  // Add / Delete Weekly Slot
  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotGroup.trim()) return;

    const slot: WeeklySlot = {
      id: `slot-${Date.now()}`,
      day: newSlotDay,
      timeRange: newSlotTime,
      groupName: newSlotGroup.trim(),
      room: newSlotRoom,
      notes: newSlotNote.trim() || "حصة تدريسية مقررة"
    };

    setWeeklySlots(prev => [...prev, slot]);
    setNewSlotGroup("");
    setNewSlotNote("");
    setShowAddSlotModal(false);
    showToast("تمت إضافة الحصة إلى الجدول الأسبوعي بنجاح.");
  };

  const handleDeleteSlot = (id: string) => {
    if (window.confirm("هل أنت متأكد من حذف هذه الحصة من الجدول الأسبوعي؟")) {
      setWeeklySlots(prev => prev.filter(s => s.id !== id));
      showToast("تم حذف الحصة من الجدول الأسبوعي.");
    }
  };

  // Add / Delete Assigned Group
  const handleAddGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    const grp: AssignedGroup = {
      id: `grp-${Date.now()}`,
      code: newGroupCode.trim() || `GRP-${Math.floor(10 + Math.random() * 90)}`,
      name: newGroupName.trim(),
      studentsCount: 0,
      schedule: newGroupSchedule.trim() || "غير محدد",
      color: "bg-purple-700"
    };

    setAssignedGroups(prev => [...prev, grp]);
    setNewGroupCode("");
    setNewGroupName("");
    setNewGroupSchedule("");
    setShowAddGroupModal(false);
    showToast("تمت إضافة الفوج المسند بنجاح.");
  };

  const handleDeleteGroup = (id: string, name: string) => {
    if (window.confirm(`هل أنت متأكد من حذف الفوج "${name}"؟`)) {
      setAssignedGroups(prev => prev.filter(g => g.id !== id));
      showToast(`تم حذف الفوج ${name}.`);
    }
  };

  // Stats calculation
  const presentCount = students.filter(s => s.status === "present").length;
  const lateCount = students.filter(s => s.status === "late").length;
  const absentCount = students.filter(s => s.status === "absent").length;
  const totalCount = students.length;
  const attendanceRate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. لافتة الترحيب العلوية والحصة النشطة */}
      <div className="bg-[#2D0C4E] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-[#F6CF57] text-[#2D0C4E] text-xs font-black shadow-xs">
                بوابة الأستاذ • لوحة القيادة والمتابعة اللحظية
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-bold">
                حساب نشط ومعتمد
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              أهلاً بك د. هانز شنايدر 👋
            </h1>
            <p className="text-xs sm:text-sm text-purple-200 mt-1 font-medium">
              مشرف مسار اللغة الألمانية والترجمة الدبلوماسية المعتمدة [فرع سيدي يحيى / الجزائر العاصمة]
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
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
              onClick={onGoToAttendance}
              className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <PlayCircle className="w-4 h-4 text-[#F6CF57]" />
              <span>كشف الحضور الكامل</span>
            </button>
          </div>
        </div>

        {/* شريط الحصة الجارية الآن */}
        <div className="bg-white/10 rounded-2xl p-4 border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className={`w-3 h-3 rounded-full ${students.length > 0 ? "bg-emerald-400 animate-pulse" : "bg-gray-400"}`} />
            <span className="font-bold text-white">
              {students.length > 0 ? (
                <>الحصة الجارية الآن: <strong className="text-[#F6CF57] font-black">جلسة رصد الحضور الميداني المباشر</strong></>
              ) : (
                <>لا توجد حصة جارية حالياً • يمكنك إضافة طلبة وبدء رصد الحضور فوراً</>
              )}
            </span>
          </div>
          <div className="flex items-center gap-4 text-purple-200 font-bold">
            <span>القاعة 04 (مجمع سيدي يحيى)</span>
            <span>•</span>
            <span className="font-mono text-white">{totalCount} طلبة في الكشف</span>
          </div>
        </div>
      </div>

      {/* 2. بطاقات المؤشرات الأربعة الرئيسية (Dynamic KPIs) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* الأفواج المسندة للتدريس */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500">الأفواج المسندة للتدريس</span>
            <div className="w-9 h-9 rounded-2xl bg-purple-50 text-[#2D0C4E] flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#2D0C4E] font-mono">
            {assignedGroups.length} <span className="text-xs font-bold text-purple-700 font-sans">أفواج نشطة</span>
          </div>
          <p className="text-[11px] font-bold text-gray-400 mt-1">
            موزعة على الأسبوع
          </p>
        </div>

        {/* نسبة الحضور العامة */}
        <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-700">نسبة الحضور اللحظية</span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono">
            {attendanceRate}%
          </div>
          <p className="text-[11px] font-bold text-emerald-600 mt-1">
            {totalCount > 0 ? "محسوبة وفق الكشف الجاري" : "بانتظار تسجيل الطلبة"}
          </p>
        </div>

        {/* تأخرات مسجلة اليوم */}
        <div className="bg-white rounded-3xl p-5 border border-amber-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-700">تأخرات مسجلة اليوم</span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 font-mono">
            {lateCount.toString().padStart(2, "0")} <span className="text-xs font-bold text-amber-800 font-sans">طلاب</span>
          </div>
          <p className="text-[11px] font-bold text-gray-500 mt-1">
            مستدرك في الحصة
          </p>
        </div>

        {/* حالات غياب قيد المعالجة */}
        <div className="bg-white rounded-3xl p-5 border border-rose-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-rose-700">حالات غياب قيد المعالجة</span>
            <div className="w-9 h-9 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-600 font-mono">
            {absentCount.toString().padStart(2, "0")} <span className="text-xs font-bold text-rose-800 font-sans">طلبات</span>
          </div>
          <p className="text-[11px] font-bold text-rose-700 mt-1">
            شهادات وتبريرات
          </p>
        </div>

      </div>

      {/* 3. وحدة أخذ الحضور والغياب اللحظي (Live Roll Call) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-purple-100 gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CalendarCheck2 className="w-5 h-5 text-[#2D0C4E]" />
              <h3 className="font-black text-base text-[#2D0C4E]">
                وحدة أخذ الحضور والغياب اللحظي (Live Roll Call)
              </h3>
            </div>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              رصد الحضور الميداني للحصة الجارية الآن مع التثبيت الفوري وإمكانية التعديل والحذف
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowAddStudentModal(true)}
              className="px-3.5 py-1.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة طالب للكشف</span>
            </button>
            <button
              type="button"
              onClick={handleMarkAllPresent}
              disabled={isAttendanceLocked || students.length === 0}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-40"
            >
              تحديد كافة الطلبة كـ حاضر
            </button>
          </div>
        </div>

        {/* شريط الإحصاء اللحظي للحصة */}
        <div className="grid grid-cols-4 gap-2 bg-[#FAF5FC] p-3 rounded-2xl border border-purple-100/80 text-center text-xs">
          <div>
            <span className="text-[10px] text-gray-400 font-bold block">إجمالي المقيدين</span>
            <span className="text-sm font-black text-[#2D0C4E] font-mono">{totalCount}</span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-bold block">حاضر</span>
            <span className="text-sm font-black text-emerald-700 font-mono">
              {presentCount} ({totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0}%)
            </span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-bold block">متأخر</span>
            <span className="text-sm font-black text-amber-700 font-mono">
              {lateCount} ({totalCount > 0 ? Math.round((lateCount / totalCount) * 100) : 0}%)
            </span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-bold block">غائب بعذر</span>
            <span className="text-sm font-black text-rose-700 font-mono">
              {absentCount} ({totalCount > 0 ? Math.round((absentCount / totalCount) * 100) : 0}%)
            </span>
          </div>
        </div>

        {/* قائمة الطلبة الحية */}
        {students.length === 0 ? (
          <div className="py-12 px-4 rounded-2xl border-2 border-dashed border-purple-100 bg-[#FAF5FC]/40 text-center space-y-3">
            <Users className="w-10 h-10 text-purple-300 mx-auto" />
            <h4 className="text-sm font-bold text-gray-600">لا يوجد طلبة مسجلين في كشف هذه الحصة حالياً</h4>
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              يمكنك إضافة الطلبة فورياً للبدء برصد الحضور والغياب واعتماد الكشف مباشرة لدى الإدارة المركزية.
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
          <div className="space-y-2.5 pt-1">
            {students.map((std) => (
              <div
                key={std.id}
                className="p-3.5 rounded-2xl border border-purple-50 hover:border-purple-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs hover:shadow-xs transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] font-black text-xs flex items-center justify-center shadow-xs">
                    {std.avatarLetter}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-sm text-[#2D0C4E]">
                        {std.name}
                      </h4>
                      <span className="text-[10px] font-mono text-gray-400" dir="ltr">
                        {std.studentNumber}
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-500 flex items-center gap-2">
                      <span className="font-mono" dir="ltr">{std.phone}</span>
                      {std.note && (
                        <>
                          <span>•</span>
                          <span className="text-purple-700 font-bold">{std.note}</span>
                        </>
                      )}
                      {std.excuseReason && (
                        <>
                          <span>•</span>
                          <span className="text-rose-700 font-bold">{std.excuseReason}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* أزرار الحالة وإجراءات التعديل والحذف */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStatusToggle(std.id, "present")}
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
                      onClick={() => handleStatusToggle(std.id, "late")}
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
                      onClick={() => handleStatusToggle(std.id, "absent")}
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

                  {/* تعديل */}
                  <button
                    type="button"
                    onClick={() => setEditingStudent(std)}
                    className="p-1.5 text-gray-400 hover:text-[#2D0C4E] hover:bg-purple-50 rounded-lg transition-colors cursor-pointer"
                    title="تعديل بيانات الطالب والملاحظة"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {/* حذف */}
                  <button
                    type="button"
                    onClick={() => handleDeleteStudent(std.id, std.name)}
                    className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="حذف الطالب من الكشف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* زر اعتماد الكشف الكبير في الأسفل */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleLockAndSubmit}
            disabled={isAttendanceLocked || students.length === 0}
            className={`w-full py-3 rounded-2xl text-xs sm:text-sm font-black shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isAttendanceLocked
                ? "bg-emerald-700 text-white cursor-not-allowed"
                : students.length === 0
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] active:scale-98"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
            <span>
              {isAttendanceLocked 
                ? "✓ تم اعتماد وتثبيت الكشف وإشعار الإدارة" 
                : "اعتماد كشف الحضور وإرسال إشعار مباشر للإدارة"}
            </span>
          </button>
        </div>
      </div>

      {/* 4. الجدول الأسبوعي والأفواج المسندة */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* جدول الحصص والمحاضرات الأسبوعي */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-purple-100">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-5 h-5 text-[#2D0C4E]" />
              <h3 className="font-black text-base text-[#2D0C4E]">
                جدول الحصص والمحاضرات الأسبوعي
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAddSlotModal(true)}
              className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer bg-purple-50 px-3 py-1 rounded-xl"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة حصة</span>
            </button>
          </div>

          {weeklySlots.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-purple-100 rounded-2xl bg-[#FAF5FC]/40 space-y-2">
              <Calendar className="w-8 h-8 text-purple-300 mx-auto" />
              <p className="text-xs text-gray-500 font-bold">لا توجد حصص مبرمجة في الجدول الأسبوعي حالياً</p>
              <button
                type="button"
                onClick={() => setShowAddSlotModal(true)}
                className="text-xs font-bold text-[#2D0C4E] underline cursor-pointer"
              >
                + إضافة أول حصة أسبوعية
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-1 text-xs">
              {weeklySlots.map((slot) => (
                <div key={slot.id} className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-1 relative group hover:border-purple-200 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-gray-800">{slot.day}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-purple-900">{slot.timeRange}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteSlot(slot.id)}
                        className="text-gray-400 hover:text-rose-600 p-1 rounded transition-colors cursor-pointer"
                        title="حذف الحصة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h4 className="font-black text-sm text-[#2D0C4E]">{slot.groupName}</h4>
                  <p className="text-[11px] text-gray-600">{slot.room} • {slot.notes}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* الأفواج المسندة للتدريس */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-purple-100">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#2D0C4E]" />
              <h3 className="font-black text-base text-[#2D0C4E]">
                الأفواج المسندة للتدريس
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAddGroupModal(true)}
              className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer bg-purple-50 px-3 py-1 rounded-xl"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة فوج</span>
            </button>
          </div>

          {assignedGroups.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-purple-100 rounded-2xl bg-[#FAF5FC]/40 space-y-2">
              <GraduationCap className="w-8 h-8 text-purple-300 mx-auto" />
              <p className="text-xs text-gray-500 font-bold">لا توجد أفواج مسندة لهذا الأستاذ حالياً (0 أفواج)</p>
              <button
                type="button"
                onClick={() => setShowAddGroupModal(true)}
                className="text-xs font-bold text-[#2D0C4E] underline cursor-pointer"
              >
                + إضافة فوج جديد
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              {assignedGroups.map((grp) => (
                <div key={grp.id} className="p-3.5 rounded-2xl border border-purple-200 bg-purple-50/40 space-y-1 relative group hover:border-purple-300 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md bg-[#2D0C4E] text-[#F6CF57] font-mono text-[10px] font-black">
                      {grp.code}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-gray-700">{grp.studentsCount} طالباً</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteGroup(grp.id, grp.name)}
                        className="text-gray-400 hover:text-rose-600 p-1 rounded transition-colors cursor-pointer"
                        title="حذف الفوج"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h4 className="font-black text-xs text-[#2D0C4E]">{grp.name}</h4>
                  <p className="text-[11px] text-gray-500">{grp.schedule}</p>
                </div>
              ))}
            </div>
          )}

          {/* التنبيهات الإدارية */}
          <div className="pt-2 border-t border-purple-100 space-y-2">
            <span className="text-xs font-black text-gray-700 flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-amber-500" />
              <span>التنبيهات الإدارية والبيداغوجية العاجلة:</span>
            </span>
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-relaxed font-medium">
              المنصة مربوطة مع قاعدة البيانات المركزية. أي تعديل أو حضور يتم تسجيله وتحديثه لحظياً في حساب الإدارة.
            </div>
          </div>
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

              <div>
                <label className="block mb-1">ملاحظة بيداغوجية أولية</label>
                <input
                  type="text"
                  placeholder="مثال: مشاركة متميزة في التمارين"
                  value={newStudentNote}
                  onChange={(e) => setNewStudentNote(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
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

      {/* Modal: تعديل بيانات طالب في الكشف */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95">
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
                <label className="block mb-1">الملاحظة البيداغوجية</label>
                <input
                  type="text"
                  value={editingStudent.note || ""}
                  onChange={(e) => setEditingStudent({ ...editingStudent, note: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                  placeholder="ملاحظات الأستاذ حول مشاركة الطالب"
                />
              </div>

              <div>
                <label className="block mb-1">مبرر الغياب / التأخر (إن وجد)</label>
                <input
                  type="text"
                  value={editingStudent.excuseReason || ""}
                  onChange={(e) => setEditingStudent({ ...editingStudent, excuseReason: e.target.value })}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                  placeholder="مثال: شهادة طبية معتمدة"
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

      {/* Modal: إضافة حصة للجدول الأسبوعي */}
      {showAddSlotModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة حصة للجدول الأسبوعي</span>
              </h3>
              <button 
                type="button"
                onClick={() => setShowAddSlotModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSlot} className="space-y-4 text-xs font-bold text-gray-700">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">اليوم *</label>
                  <select
                    value={newSlotDay}
                    onChange={(e) => setNewSlotDay(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right cursor-pointer"
                  >
                    <option value="السبت">السبت</option>
                    <option value="الأحد">الأحد</option>
                    <option value="الإثنين">الإثنين</option>
                    <option value="الثلاثاء">الثلاثاء</option>
                    <option value="الأربعاء">الأربعاء</option>
                    <option value="الخميس">الخميس</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1">التوقيت *</label>
                  <input
                    type="text"
                    value={newSlotTime}
                    onChange={(e) => setNewSlotTime(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right font-mono"
                    dir="ltr"
                    placeholder="10:00 - 12:00"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1">عنوان الفوج / المادة *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: فوج الألمانية للمبتدئين A1"
                  value={newSlotGroup}
                  onChange={(e) => setNewSlotGroup(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                />
              </div>

              <div>
                <label className="block mb-1">القاعة *</label>
                <input
                  type="text"
                  value={newSlotRoom}
                  onChange={(e) => setNewSlotRoom(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                  placeholder="القاعة 01"
                />
              </div>

              <div>
                <label className="block mb-1">ملاحظة أو محور الدرس</label>
                <input
                  type="text"
                  value={newSlotNote}
                  onChange={(e) => setNewSlotNote(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                  placeholder="حوار القواعد والتحدث"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddSlotModal(false)}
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

      {/* Modal: إضافة فوج مسند */}
      {showAddGroupModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة فوج مسند للتدريس</span>
              </h3>
              <button 
                type="button"
                onClick={() => setShowAddGroupModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddGroup} className="space-y-4 text-xs font-bold text-gray-700">
              <div>
                <label className="block mb-1">رمز الفوج (Code)</label>
                <input
                  type="text"
                  placeholder="GER-B2-01"
                  value={newGroupCode}
                  onChange={(e) => setNewGroupCode(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right font-mono"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block mb-1">اسم الفوج التدريسي *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: فوج الألمانية المكثفة B2"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                />
              </div>

              <div>
                <label className="block mb-1">التوقيت ومكان التدريس</label>
                <input
                  type="text"
                  placeholder="مثال: الأحد والثلاثاء 10:00 - 12:00 (القاعة 04)"
                  value={newGroupSchedule}
                  onChange={(e) => setNewGroupSchedule(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddGroupModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black transition-all cursor-pointer shadow-md"
                >
                  إضافة الفوج
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
