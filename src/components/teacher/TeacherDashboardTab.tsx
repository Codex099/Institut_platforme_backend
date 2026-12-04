"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  GraduationCap, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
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
  X,
  RefreshCw,
  FolderPlus,
  Layers,
  ChevronDown
} from "lucide-react";

interface LiveStudent {
  id: string;
  enrollment_id?: number;
  name: string;
  studentNumber: string;
  avatarLetter: string;
  phone: string;
  status: "present" | "late" | "absent";
  note?: string;
  excuseReason?: string;
}

interface WeeklySlot {
  id: string;
  slot_db_id?: number;
  day: string;
  timeRange: string;
  startTime?: string;
  endTime?: string;
  groupName: string;
  groupCode: string;
  subjectName?: string;
  room: string;
  notes: string;
}

interface AssignedGroup {
  id: string;
  code: string;
  name: string;
  subject?: string;
  room?: string;
  studentsCount: number;
  schedule: string;
  color: string;
}

interface TeacherProfileProp {
  id: number;
  name: string;
  specialization: string;
  branchName: string;
  email: string;
  branchId: number;
  phone: string;
}

interface TeacherDashboardTabProps {
  onGoToAttendance: () => void;
  teacherProfile?: TeacherProfileProp;
  refreshSignal?: number;
  onDataChanged?: () => void;
}

export const TeacherDashboardTab: React.FC<TeacherDashboardTabProps> = ({ 
  onGoToAttendance,
  teacherProfile,
  refreshSignal = 0,
  onDataChanged,
}) => {
  // Database Live States
  const [students, setStudents] = useState<LiveStudent[]>([]);
  const [weeklySlots, setWeeklySlots] = useState<WeeklySlot[]>([]);
  const [assignedGroups, setAssignedGroups] = useState<AssignedGroup[]>([]);
  const [selectedGroupCode, setSelectedGroupCode] = useState<string>("");
  const [isAttendanceLocked, setIsAttendanceLocked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingAttendance, setIsSavingAttendance] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Real-time backend stats
  const [backendStats, setBackendStats] = useState({
    assigned_groups_count: 0,
    total_students_count: 0,
    attendance_rate: 100,
    today_lates_count: 0,
    today_absents_count: 0,
    today_present_count: 0,
  });

  // Modals state
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentPhone, setNewStudentPhone] = useState("");
  const [newStudentNote, setNewStudentNote] = useState("");

  const [editingStudent, setEditingStudent] = useState<LiveStudent | null>(null);

  const [showAddSlotModal, setShowAddSlotModal] = useState(false);
  const [newSlotDay, setNewSlotDay] = useState("الأحد");
  const [newSlotStartTime, setNewSlotStartTime] = useState("10:00");
  const [newSlotEndTime, setNewSlotEndTime] = useState("12:00");
  const [newSlotGroupCode, setNewSlotGroupCode] = useState("");
  const [newSlotSubject, setNewSlotSubject] = useState("");
  const [newSlotRoom, setNewSlotRoom] = useState("القاعة 01");
  const [newSlotNote, setNewSlotNote] = useState("");

  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [newGroupCode, setNewGroupCode] = useState("");
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupSchedule, setNewGroupSchedule] = useState("الأحد والثلاثاء 10:00 - 12:00");
  const [newGroupRoom, setNewGroupRoom] = useState("القاعة 01");

  const branchId = teacherProfile?.branchId || 1;
  const teacherName = teacherProfile?.name || "د. هانز كريستيان شنايدر";
  const branchName = teacherProfile?.branchName || "الشلف- فرع الشطية";
  const specialization = teacherProfile?.specialization || "مشرف مسار اللغة الألمانية والترجمة الدبلوماسية المعتمدة";

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // 1. Fetch Teacher Dashboard Data from SQLite in Real-Time
  const loadDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      const emailParam = teacherProfile?.email ? `?teacher_email=${encodeURIComponent(teacherProfile.email)}&branch_id=${branchId}` : `?branch_id=${branchId}`;
      const res = await fetch(`/api/v1/teacher-portal/dashboard${emailParam}`);
      if (res.ok) {
        const data = await res.json();
        setAssignedGroups(data.groups || []);
        setWeeklySlots(data.weekly_slots || []);
        if (data.stats) {
          setBackendStats(data.stats);
        }

        // Auto-select first group if no group currently selected or if selected group not in list
        const groupsList: AssignedGroup[] = data.groups || [];
        if (groupsList.length > 0) {
          setSelectedGroupCode(prev => {
            const exists = groupsList.some(g => g.code === prev);
            return exists ? prev : groupsList[0].code;
          });
        }
      }
    } catch {
      showToast("تعذر تحميل بيانات الأستاذ من قاعدة البيانات حالياً");
    } finally {
      setIsLoading(false);
    }
  }, [teacherProfile?.email, branchId]);

  // 2. Fetch Live Students for Selected Group
  const loadGroupStudents = useCallback(async (gCode: string) => {
    if (!gCode) {
      setStudents([]);
      setIsAttendanceLocked(false);
      return;
    }
    try {
      const res = await fetch(`/api/v1/teacher-portal/group-students?branch_id=${branchId}&group_code=${encodeURIComponent(gCode)}`);
      if (res.ok) {
        const data = await res.json();
        setStudents(data.students || []);
        setIsAttendanceLocked(Boolean(data.is_locked));
      }
    } catch {
      // Fail gracefully
    }
  }, [branchId]);

  // Initial load and on refreshSignal
  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData, refreshSignal]);

  // When selected group changes, fetch its students
  useEffect(() => {
    if (selectedGroupCode) {
      loadGroupStudents(selectedGroupCode);
    }
  }, [selectedGroupCode, loadGroupStudents]);

  // Active group object
  const currentActiveGroup = assignedGroups.find(g => g.code === selectedGroupCode) || assignedGroups[0];

  // 3. Student Attendance Actions
  const handleStatusToggle = (id: string, newStatus: "present" | "late" | "absent") => {
    if (isAttendanceLocked) {
      showToast("الكشف معتمد رسمياً ومقفل لدى الإدارة. يمكنك إعادة فتحه عبر زر التعديل.");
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

  // Submit and Lock Attendance to Database
  const handleLockAndSubmit = async () => {
    if (students.length === 0) {
      showToast("يرجى إضافة طلبة أولاً لاعتماد كشف الحضور.");
      return;
    }
    if (!selectedGroupCode) {
      showToast("يرجى تحديد الفوج الدراسي أولاً.");
      return;
    }

    try {
      setIsSavingAttendance(true);
      const todayStr = new Date().toISOString().split("T")[0];
      const payload = {
        branch_id: branchId,
        group_code: selectedGroupCode,
        session_date: todayStr,
        session_number: 1,
        theme_notes: `حصة تدريسية لمقرر ${currentActiveGroup?.name || selectedGroupCode}`,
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
        setIsAttendanceLocked(true);
        showToast("✓ تم اعتماد وتثبيت كشف الحضور في قاعدة البيانات وإرسال إشعار مباشر للإدارة!");
        loadDashboardData();
        if (onDataChanged) onDataChanged();
      } else {
        const err = await res.json();
        showToast(err.detail || "حدث خطأ أثناء حفظ كشف الحضور");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم لحفظ كشف الحضور");
    } finally {
      setIsSavingAttendance(false);
    }
  };

  // 4. Add Student to Group and Database
  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    const gCode = selectedGroupCode || (assignedGroups[0]?.code) || "DEF-01";

    try {
      const res = await fetch("/api/v1/teacher-portal/students/quick-add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branch_id: branchId,
          group_code: gCode,
          group_name: currentActiveGroup?.name || `فوج ${gCode}`,
          teacher_name: teacherName,
          full_name: newStudentName.trim(),
          student_phone: newStudentPhone.trim(),
          note: newStudentNote.trim(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast(data.message || `تمت إضافة الطالب ${newStudentName} بنجاح`);
        setNewStudentName("");
        setNewStudentPhone("");
        setNewStudentNote("");
        setShowAddStudentModal(false);
        // Refresh students and dashboard
        loadGroupStudents(gCode);
        loadDashboardData();
        if (onDataChanged) onDataChanged();
      } else {
        showToast("تعذر إضافة الطالب إلى قاعدة البيانات");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم");
    }
  };

  // 5. Save Edit Student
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
          showToast("تم حفظ تعديلات بيانات الطالب بنجاح.");
          setStudents(prev => prev.map(s => s.id === editingStudent.id ? editingStudent : s));
          setEditingStudent(null);
          loadDashboardData();
          return;
        }
      } catch {
        // Fallback to local
      }
    }

    setStudents(prev => prev.map(s => s.id === editingStudent.id ? editingStudent : s));
    setEditingStudent(null);
    showToast("تم تحديث بيانات الطالب محلياً.");
  };

  // 6. Delete Student from Group
  const handleDeleteStudent = async (id: string, enrollmentId: number | undefined, name: string) => {
    if (isAttendanceLocked) {
      showToast("الكشف مقفل، لا يمكن حذف طالب حالياً.");
      return;
    }
    if (!window.confirm(`هل أنت متأكد من حذف الطالب ${name} من هذا الفوج وكشف الحضور؟`)) {
      return;
    }

    if (enrollmentId) {
      try {
        const res = await fetch(`/api/v1/teacher-portal/students/${enrollmentId}`, {
          method: "DELETE",
        });
        if (res.ok) {
          showToast(`تم حذف الطالب ${name} من قاعدة البيانات.`);
          setStudents(prev => prev.filter(s => s.id !== id));
          loadDashboardData();
          if (onDataChanged) onDataChanged();
          return;
        }
      } catch {
        // Fallback
      }
    }

    setStudents(prev => prev.filter(s => s.id !== id));
    showToast(`تم حذف الطالب ${name} من الكشف.`);
  };

  // 7. Add Weekly Slot to Database
  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotGroupCode.trim()) {
      showToast("يرجى إدخال رمز الفوج.");
      return;
    }

    try {
      const res = await fetch("/api/v1/teacher-portal/timetable-slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branch_id: branchId,
          day: newSlotDay,
          group_code: newSlotGroupCode.trim().toUpperCase(),
          subject_name: newSlotSubject.trim() || `مقرر ${newSlotGroupCode.trim()}`,
          room_name: newSlotRoom.trim() || "القاعة 01",
          start_time: newSlotStartTime.trim(),
          end_time: newSlotEndTime.trim(),
          teacher_name: teacherName,
          teacher_id: teacherProfile?.id || 1,
          notes: newSlotNote.trim(),
        }),
      });

      if (res.ok) {
        showToast("تمت إضافة الحصة إلى الجدول الأسبوعي وحفظها في قاعدة البيانات بنجاح.");
        setShowAddSlotModal(false);
        setNewSlotGroupCode("");
        setNewSlotSubject("");
        setNewSlotNote("");
        loadDashboardData();
        if (onDataChanged) onDataChanged();
      } else {
        showToast("تعذر إضافة الحصة للجدول الأسبوعي");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم");
    }
  };

  // 8. Delete Weekly Slot
  const handleDeleteSlot = async (slotDbId: number | undefined, slotId: string) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه الحصة من الجدول الأسبوعي؟")) {
      return;
    }

    if (slotDbId) {
      try {
        const res = await fetch(`/api/v1/teacher-portal/timetable-slots/${slotDbId}`, {
          method: "DELETE",
        });
        if (res.ok) {
          showToast("تم حذف الحصة من الجدول الأسبوعي وقاعدة البيانات.");
          setWeeklySlots(prev => prev.filter(s => s.id !== slotId));
          loadDashboardData();
          if (onDataChanged) onDataChanged();
          return;
        }
      } catch {
        // Fallback
      }
    }

    setWeeklySlots(prev => prev.filter(s => s.id !== slotId));
    showToast("تم حذف الحصة محلياً.");
  };

  // 9. Add Assigned Group
  const handleAddGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim() || !newGroupCode.trim()) {
      showToast("يرجى إدخال اسم ورمز الفوج.");
      return;
    }

    const cleanCode = newGroupCode.trim().toUpperCase();

    try {
      const res = await fetch("/api/v1/teacher-portal/timetable-slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branch_id: branchId,
          day: "الأحد",
          group_code: cleanCode,
          subject_name: newGroupName.trim(),
          room_name: newGroupRoom.trim() || "القاعة 01",
          start_time: "10:00",
          end_time: "12:00",
          teacher_name: teacherName,
          teacher_id: teacherProfile?.id || 1,
          notes: newGroupSchedule.trim(),
        }),
      });

      if (res.ok) {
        showToast(`تمت إضافة الفوج "${newGroupName}" بنجاح في قاعدة البيانات.`);
        setNewGroupCode("");
        setNewGroupName("");
        setShowAddGroupModal(false);
        loadDashboardData();
        setSelectedGroupCode(cleanCode);
        if (onDataChanged) onDataChanged();
      } else {
        showToast("تعذر إنشاء الفوج في قاعدة البيانات");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم");
    }
  };

  // Stats calculation
  const presentCount = students.filter(s => s.status === "present").length;
  const lateCount = students.filter(s => s.status === "late").length;
  const absentCount = students.filter(s => s.status === "absent").length;
  const totalCount = students.length;
  const activeAttendanceRate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : backendStats.attendance_rate;

  return (
    <div className="space-y-6 text-right w-full" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. لافتة الترحيب العلوية والحصة النشطة (Dynamic Real-Time Banner) */}
      <div className="bg-[#2D0C4E] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden space-y-4 w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-[#F6CF57] text-[#2D0C4E] text-xs font-black shadow-xs">
                بوابة الأستاذ • لوحة القيادة والمتابعة اللحظية
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>قاعدة بيانات نشطة ومزامنة فورية</span>
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              أهلاً بك {teacherName} 👋
            </h1>
            <p className="text-xs sm:text-sm text-purple-200 mt-1 font-medium">
              {specialization} [{branchName}]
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

        {/* شريط الحصة الجارية الآن والمعلومات الميدانية */}
        <div className="bg-white/10 rounded-2xl p-4 border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className={`w-3 h-3 rounded-full ${students.length > 0 ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
            <span className="font-bold text-white">
              {currentActiveGroup ? (
                <>
                  الفوج المختار حالياً: <strong className="text-[#F6CF57] font-black">{currentActiveGroup.name}</strong> 
                  <span className="text-purple-200 mr-2">({currentActiveGroup.schedule})</span>
                </>
              ) : (
                <>لا توجد أفواج مسندة حالياً • يمكنك إضافة فوج جديد أو حصة تدريسية للبدء</>
              )}
            </span>
          </div>
          <div className="flex items-center gap-4 text-purple-200 font-bold shrink-0">
            <span>{currentActiveGroup?.room || "القاعة 01"}</span>
            <span>•</span>
            <span className="font-mono text-white">{totalCount} طلبة في هذا الفوج</span>
          </div>
        </div>
      </div>

      {/* 2. بطاقات المؤشرات الأربعة الرئيسية (Dynamic KPIs from Database) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        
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
            {assignedGroups.length > 0 ? `${backendStats.total_students_count} طالباً مقيداً في كل الأفواج` : "موزعة على الأسبوع"}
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
            {activeAttendanceRate}%
          </div>
          <p className="text-[11px] font-bold text-emerald-600 mt-1">
            {totalCount > 0 ? "محسوبة وفق الكشف الجاري للفوج" : "بانتظار رصد الحضور"}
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
            {(lateCount || backendStats.today_lates_count).toString().padStart(2, "0")} <span className="text-xs font-bold text-amber-800 font-sans">طلاب</span>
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
            {(absentCount || backendStats.today_absents_count).toString().padStart(2, "0")} <span className="text-xs font-bold text-rose-800 font-sans">حالات</span>
          </div>
          <p className="text-[11px] font-bold text-rose-700 mt-1">
            تبريرات ومتابعة ميدانية
          </p>
        </div>

      </div>

      {/* 3. وحدة أخذ الحضور والغياب اللحظي (Live Roll Call with Real-time DB Persistence) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm space-y-5 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-purple-100 gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CalendarCheck2 className="w-5 h-5 text-[#2D0C4E]" />
              <h3 className="font-black text-base text-[#2D0C4E]">
                وحدة أخذ الحضور والغياب اللحظي (Live Roll Call)
              </h3>
            </div>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              رصد الحضور الميداني للحصة الجارية الآن وتثبيته مباشرة في قاعدة البيانات المركزية للإدارة
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* اختيار الفوج المراد رصد حضوره */}
            {assignedGroups.length > 0 && (
              <div className="flex items-center gap-1.5 bg-[#FAF5FC] px-3 py-1.5 rounded-xl border border-purple-200 text-xs font-bold text-[#2D0C4E]">
                <span>الفوج:</span>
                <select
                  value={selectedGroupCode}
                  onChange={(e) => setSelectedGroupCode(e.target.value)}
                  className="bg-transparent font-black text-[#2D0C4E] outline-none cursor-pointer"
                >
                  {assignedGroups.map(grp => (
                    <option key={grp.code} value={grp.code}>
                      {grp.name} ({grp.studentsCount} طلبة)
                    </option>
                  ))}
                </select>
              </div>
            )}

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

        {/* شريط الإحصاء اللحظي لكشف الحضور الحالي */}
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
            <span className="text-[10px] text-gray-400 font-bold block">غائب بعذر / بدون</span>
            <span className="text-sm font-black text-rose-700 font-mono">
              {absentCount} ({totalCount > 0 ? Math.round((absentCount / totalCount) * 100) : 0}%)
            </span>
          </div>
        </div>

        {/* تنبيه حالة الاعتماد في قاعدة البيانات */}
        {isAttendanceLocked && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs text-emerald-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-bold">
                تم اعتماد وتثبيت ورقة حضور هذا الفوج في قاعدة البيانات المركزية. سجلات الحضور ظاهرة الآن مباشرة في حساب مدير الفرع.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsAttendanceLocked(false)}
              className="text-xs font-black underline hover:text-emerald-950 cursor-pointer shrink-0"
            >
              تعديل الكشف
            </button>
          </div>
        )}

        {/* قائمة الطلبة الحية */}
        {students.length === 0 ? (
          <div className="py-12 px-4 rounded-2xl border-2 border-dashed border-purple-100 bg-[#FAF5FC]/40 text-center space-y-3">
            <Users className="w-10 h-10 text-purple-300 mx-auto" />
            <h4 className="text-sm font-bold text-gray-600">
              {selectedGroupCode 
                ? `لا يوجد طلبة مسجلين في الفوج (${selectedGroupCode}) حالياً` 
                : "لا توجد أفواج محددة حالياً"}
            </h4>
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              يمكنك إضافة الطلبة فورياً للبدء برصد الحضور والغياب واعتماد الكشف ليظهر في حساب الإدارة المركزية والفرع.
            </p>
            <button
              type="button"
              onClick={() => setShowAddStudentModal(true)}
              className="px-5 py-2 rounded-xl bg-[#2D0C4E] text-[#F6CF57] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm hover:bg-[#431475] transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ إضافة أول طالب في هذا الفوج</span>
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
                  <div className="w-10 h-10 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] font-black text-xs flex items-center justify-center shadow-xs shrink-0">
                    {std.avatarLetter || std.name.charAt(0)}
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
                    onClick={() => handleDeleteStudent(std.id, std.enrollment_id, std.name)}
                    className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="حذف الطالب من الكشف والفوج"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* زر اعتماد الكشف الكبير في الأسفل وحفظه في قاعدة البيانات */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleLockAndSubmit}
            disabled={isSavingAttendance || students.length === 0}
            className={`w-full py-3.5 rounded-2xl text-xs sm:text-sm font-black shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isAttendanceLocked
                ? "bg-emerald-700 hover:bg-emerald-800 text-white"
                : students.length === 0
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] active:scale-98"
            }`}
          >
            {isSavingAttendance ? (
              <RefreshCw className="w-4 h-4 animate-spin text-[#F6CF57]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
            )}
            <span>
              {isSavingAttendance
                ? "جاري الحفظ في قاعدة البيانات المركزية..."
                : isAttendanceLocked 
                ? "✓ تم اعتماد الكشف وتثبيته في قاعدة البيانات (انقر لإعادة الحفظ والتحديث)" 
                : "اعتماد كشف الحضور وإرسال إشعار مباشر للإدارة"}
            </span>
          </button>
        </div>
      </div>

      {/* 4. الجدول الأسبوعي والأفواج المسندة (مربوطة مع SQLite) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
        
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
              className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer bg-purple-50 px-3 py-1.5 rounded-xl transition-colors"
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
                + إضافة أول حصة أسبوعية في قاعدة البيانات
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
                        onClick={() => handleDeleteSlot(slot.slot_db_id, slot.id)}
                        className="text-gray-400 hover:text-rose-600 p-1 rounded transition-colors cursor-pointer"
                        title="حذف الحصة من الجدول"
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
              className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer bg-purple-50 px-3 py-1.5 rounded-xl transition-colors"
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
                + إضافة فوج تدريسي جديد
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              {assignedGroups.map((grp) => (
                <div 
                  key={grp.id} 
                  onClick={() => setSelectedGroupCode(grp.code)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative group ${
                    selectedGroupCode === grp.code 
                      ? "border-[#2D0C4E] bg-purple-100/50 shadow-xs" 
                      : "border-purple-200 bg-purple-50/40 hover:border-purple-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md bg-[#2D0C4E] text-[#F6CF57] font-mono text-[10px] font-black">
                      {grp.code}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-purple-900">
                        {grp.studentsCount} طالباً
                      </span>
                      {selectedGroupCode === grp.code && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                          محدد الآن
                        </span>
                      )}
                    </div>
                  </div>
                  <h4 className="font-black text-xs text-[#2D0C4E] mt-1">{grp.name}</h4>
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
              المنصة مربوطة مع قاعدة البيانات المركزية ({branchName}). أي رصد حضور أو تسجيل طالب يتم تحديثه لحظياً في حساب الإدارة.
            </div>
          </div>
        </div>

      </div>

      {/* Modal: إضافة طالب للكشف والفوج في قاعدة البيانات */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95 text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة طالب إلى كشف الحضور ({selectedGroupCode || "الفوج العام"})</span>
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
                  حفظ وإضافة الطالب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: تعديل بيانات طالب في الكشف */}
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
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95 text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة حصة للجدول الأسبوعي (SQLite)</span>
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
                    <option value="الجمعة">الجمعة</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1">رمز الفوج *</label>
                  <input
                    type="text"
                    required
                    placeholder="GER-B1-01"
                    value={newSlotGroupCode}
                    onChange={(e) => setNewSlotGroupCode(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right font-mono"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">وقت البداية *</label>
                  <input
                    type="time"
                    required
                    value={newSlotStartTime}
                    onChange={(e) => setNewSlotStartTime(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right font-mono"
                  />
                </div>
                <div>
                  <label className="block mb-1">وقت النهاية *</label>
                  <input
                    type="time"
                    required
                    value={newSlotEndTime}
                    onChange={(e) => setNewSlotEndTime(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1">عنوان المادة / المقرر</label>
                <input
                  type="text"
                  placeholder="مثال: قواعد ونصوص ألمانية متقدمة"
                  value={newSlotSubject}
                  onChange={(e) => setNewSlotSubject(e.target.value)}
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
                <label className="block mb-1">ملاحظة بيداغوجية</label>
                <input
                  type="text"
                  value={newSlotNote}
                  onChange={(e) => setNewSlotNote(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                  placeholder="حصة محادثة وتمارين تطبيقية"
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
                  حفظ الحصة في الجدول
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: إضافة فوج مسند */}
      {showAddGroupModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95 text-right" dir="rtl">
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
                <label className="block mb-1">رمز الفوج (Code) *</label>
                <input
                  type="text"
                  required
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
                  placeholder="الأحد والثلاثاء 10:00 - 12:00"
                  value={newGroupSchedule}
                  onChange={(e) => setNewGroupSchedule(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                />
              </div>

              <div>
                <label className="block mb-1">القاعة التدريسية</label>
                <input
                  type="text"
                  value={newGroupRoom}
                  onChange={(e) => setNewGroupRoom(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                  placeholder="القاعة 01"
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
                  حفظ الفوج في قاعدة البيانات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
