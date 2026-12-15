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

  // Announcements from backend (optional auth)
  const [announcements, setAnnouncements] = useState<{ id: number; title: string; content: string; published_at?: string }[]>([]);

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
  const teacherName = teacherProfile?.name || "";
  const branchName = teacherProfile?.branchName || "";
  const specialization = teacherProfile?.specialization || "";

  const getAuthHeaders = (withJson = true): Record<string, string> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
    const headers: Record<string, string> = {};
    if (withJson) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // 1. Fetch Teacher Dashboard Data from SQLite in Real-Time
  const loadDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      const emailParam = teacherProfile?.email ? `?teacher_email=${encodeURIComponent(teacherProfile.email)}&branch_id=${branchId}` : `?branch_id=${branchId}`;
      const res = await fetch(`/api/v1/teacher-portal/dashboard${emailParam}`, {
        headers: getAuthHeaders(false),
      });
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

      // Fetch announcements if token exists
      const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
      if (token) {
        const annRes = await fetch("/api/v1/announcements", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (annRes.ok) {
          const annData = await annRes.json();
          if (Array.isArray(annData)) setAnnouncements(annData.slice(0, 4));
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
      const res = await fetch(`/api/v1/teacher-portal/group-students?branch_id=${branchId}&group_code=${encodeURIComponent(gCode)}`, {
        headers: getAuthHeaders(false),
      });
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
        headers: getAuthHeaders(true),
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
        headers: getAuthHeaders(true),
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
          headers: getAuthHeaders(true),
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
          headers: getAuthHeaders(false),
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
        headers: getAuthHeaders(true),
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
          headers: getAuthHeaders(false),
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
        headers: getAuthHeaders(true),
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
        <div className="fixed bottom-6 left-6 z-50 px-5 py-3.5 rounded-2xl bg-[#2f003b] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#fee083]/40 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-[#fee083]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Welcome Header Banner (Stitch view-home) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#d1c2cf]/30 shadow-[0_2px_12px_rgba(34,11,41,0.03)]">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#2f003b]">
              مرحباً {teacherName} 👋
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#fee083] text-[#231b00] text-xs font-bold">
              {specialization}
            </span>
          </div>
          <p className="text-xs text-[#4e444e] font-medium">
            معهد الفصاحة الدولي • {branchName}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-4 py-2 rounded-2xl bg-[#ffeffd] border border-[#d1c2cf]/40 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#715c08]" />
            <span className="text-xs font-bold text-[#2f003b]">
              البرنامج الأسبوعي: {weeklySlots.length} حصص
            </span>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-[#fee083]/40 border border-[#e1c46b]/40 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#715c08]" />
            <span className="text-xs font-bold text-[#2f003b]">
              إجمالي المسجلين: {backendStats.total_students_count} طالباً
            </span>
          </div>
        </div>
      </div>

      {/* 2. Live Current Class Highlight Card (Deep Purple with Yellow Accent) */}
      <div className="relative overflow-hidden rounded-3xl bg-[#2f003b] text-white p-6 sm:p-7 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute -left-12 -bottom-12 w-64 h-64 rounded-full bg-[#715c08]/25 blur-3xl pointer-events-none" />
        <div className="flex flex-col gap-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${students.length > 0 ? "bg-[#fee083] animate-ping" : "bg-amber-400"}`} />
            <span className="px-3 py-1 rounded-full bg-[#4a1257] text-[#fee083] font-bold text-xs">
              الحصة الجارية الآن • رصد مباشر
            </span>
          </div>
          <h2 className="text-xl font-bold text-white">
            {currentActiveGroup ? currentActiveGroup.name : "لا توجد أفواج مسندة حالياً"}
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#fddfff] font-medium">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#fee083]" />
              {currentActiveGroup?.schedule || "يرجى إضافة حصة أو اختيار فوج"}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#fee083]" />
              {currentActiveGroup?.room || "القاعة 01"}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#fee083]" />
              {totalCount} طالباً في الكشف
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 relative z-10 flex-wrap">
          <button
            type="button"
            onClick={onGoToAttendance}
            className="px-5 py-3 rounded-2xl bg-[#fee083] hover:bg-[#e1c46b] text-[#231b00] font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <UserCheck className="w-4 h-4" />
            <span>تسجيل حضور الفوج مباشرة</span>
          </button>
        </div>
      </div>

      {/* 3. Main Home Grid: Schedule & Quick Attendance (2 Cols) + Admin Alerts & Groups (1 Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left/Center 2 Cols */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          {/* Schedule of Teacher */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#2f003b] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#715c08]" />
              <span>جدول حصص الأستاذ المبرمجة</span>
            </h3>
            <span className="text-xs font-bold text-[#4e444e]">
              {weeklySlots.length} حصص مبرمجة
            </span>
          </div>

          {weeklySlots.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white border border-dashed border-[#d1c2cf] space-y-2">
              <Calendar className="w-8 h-8 text-[#80737f] mx-auto" />
              <p className="text-xs text-[#4e444e] font-bold">لا توجد حصص مبرمجة في الجدول الأسبوعي حالياً</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {weeklySlots.map((slot, idx) => {
                const isFirst = idx === 0;
                return (
                  <div
                    key={slot.id}
                    className={`p-5 rounded-2xl bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                      isFirst
                        ? "border-2 border-[#fee083] shadow-sm"
                        : "border border-[#d1c2cf]/30 hover:border-[#4a1257]/30"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center font-bold text-xs shrink-0 ${
                          isFirst
                            ? "bg-[#2f003b] text-[#fee083]"
                            : "bg-[#ffeffd] text-[#2f003b]"
                        }`}
                      >
                        <span className="text-[11px]">{slot.day}</span>
                        <span className="text-[10px] opacity-80 font-mono" dir="ltr">
                          {slot.startTime || slot.timeRange.split("-")[0]?.trim()}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-[#2f003b] text-base">{slot.groupName}</span>
                          <span
                            className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${
                              isFirst
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-[#ffe7ff] text-[#4e444e]"
                            }`}
                          >
                            {isFirst ? "الحصة الحالية / القادمة" : slot.timeRange}
                          </span>
                        </div>
                        <span className="text-xs text-[#4e444e] mt-0.5">
                          {slot.room} • {slot.notes || slot.subjectName || "حصة تدريسية"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => {
                          if (slot.groupCode) setSelectedGroupCode(slot.groupCode);
                          onGoToAttendance();
                        }}
                        className="px-4 py-2 rounded-xl bg-[#2f003b] text-white text-xs font-bold hover:bg-[#4a1257] transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-[#fee083]" />
                        <span>رصد الحضور</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Attendance Mini-Roster Card (Live DB) */}
          <div className="p-6 rounded-3xl bg-white border border-[#d1c2cf]/30 flex flex-col gap-4 mt-1 shadow-[0_2px_12px_rgba(34,11,41,0.03)]">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <CalendarCheck2 className="w-5 h-5 text-[#2f003b]" />
                <h4 className="text-sm font-bold text-[#2f003b]">
                  كشف الحضور السريع للحصة الحالية (مربوط بقاعدة البيانات)
                </h4>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {assignedGroups.length > 0 && (
                  <select
                    value={selectedGroupCode}
                    onChange={(e) => setSelectedGroupCode(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-[#ffeffd] border border-[#d1c2cf]/50 text-xs font-bold text-[#2f003b] outline-none cursor-pointer"
                  >
                    {assignedGroups.map((grp) => (
                      <option key={grp.code} value={grp.code}>
                        {grp.name} ({grp.studentsCount})
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={handleMarkAllPresent}
                  disabled={isAttendanceLocked || students.length === 0}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-bold hover:bg-emerald-100 transition-all cursor-pointer disabled:opacity-40"
                >
                  تحديد الكل كحاضر
                </button>
                <button
                  type="button"
                  onClick={handleLockAndSubmit}
                  disabled={isSavingAttendance || students.length === 0}
                  className="px-3.5 py-1.5 rounded-lg bg-[#2f003b] text-white text-xs font-bold hover:bg-[#4a1257] transition-all cursor-pointer disabled:opacity-40 flex items-center gap-1.5"
                >
                  {isSavingAttendance && <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#fee083]" />}
                  <span>{isAttendanceLocked ? "تحديث الكشف" : "حفظ كشف الحضور الآن"}</span>
                </button>
              </div>
            </div>

            {/* Live mini counters */}
            <div className="grid grid-cols-4 gap-2 bg-[#ffeffd] p-3 rounded-2xl border border-[#d1c2cf]/30 text-center text-xs">
              <div>
                <span className="text-[10px] text-[#80737f] font-bold block">المقيدون</span>
                <span className="text-sm font-extrabold text-[#2f003b] font-mono">{totalCount}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#80737f] font-bold block">حاضر</span>
                <span className="text-sm font-extrabold text-emerald-700 font-mono">
                  {presentCount} ({activeAttendanceRate}%)
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#80737f] font-bold block">متأخر</span>
                <span className="text-sm font-extrabold text-amber-700 font-mono">{lateCount}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#80737f] font-bold block">غائب</span>
                <span className="text-sm font-extrabold text-[#ba1a1a] font-mono">{absentCount}</span>
              </div>
            </div>

            {isAttendanceLocked && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs text-emerald-800">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-bold">تم اعتماد وتثبيت كشف حضور هذا الفوج في قاعدة البيانات.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAttendanceLocked(false)}
                  className="text-xs font-extrabold underline cursor-pointer shrink-0"
                >
                  تعديل
                </button>
              </div>
            )}

            {students.length === 0 ? (
              <div className="py-10 px-4 rounded-2xl border-2 border-dashed border-[#d1c2cf]/60 bg-[#ffeffd]/40 text-center space-y-2.5">
                <Users className="w-9 h-9 text-[#80737f] mx-auto" />
                <p className="text-xs font-bold text-[#4e444e]">
                  {selectedGroupCode
                    ? `لا يوجد طلبة مسجلين في الفوج (${selectedGroupCode}) حالياً`
                    : "لا توجد أفواج محددة حالياً"}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#ffe7ff] overflow-x-auto text-xs">
                {students.map((std, i) => (
                  <div key={std.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-[#2f003b] min-w-[160px]">
                        {i + 1}. {std.name}
                      </span>
                      <span className="text-[#4e444e] font-mono" dir="ltr">{std.phone}</span>
                    </div>
                    <div className="flex items-center gap-1.5 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleStatusToggle(std.id, "present")}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          std.status === "present"
                            ? "bg-emerald-700 text-white"
                            : "bg-[#ffe7ff] text-[#4e444e] hover:bg-emerald-50"
                        }`}
                      >
                        حاضر
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusToggle(std.id, "late")}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          std.status === "late"
                            ? "bg-amber-500 text-white"
                            : "bg-[#ffe7ff] text-[#4e444e] hover:bg-amber-50"
                        }`}
                      >
                        متأخر
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusToggle(std.id, "absent")}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          std.status === "absent"
                            ? "bg-[#ba1a1a] text-white"
                            : "bg-[#ffe7ff] text-[#4e444e] hover:bg-[#ffdad6]"
                        }`}
                      >
                        غائب
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Admin Announcements + Assigned Groups */}
        <div className="flex flex-col gap-4">
          <h3 className="text-lg font-bold text-[#2f003b] flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#715c08]" />
            <span>إعلانات وتنبيهات الإدارة</span>
          </h3>

          {announcements.length > 0 ? (
            announcements.map((ann) => (
              <div
                key={ann.id}
                className="p-5 rounded-2xl bg-white border border-[#d1c2cf]/30 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#2f003b]">{ann.title}</span>
                  {ann.published_at && (
                    <span className="text-[11px] text-[#715c08] font-bold">
                      {new Date(ann.published_at).toLocaleDateString("ar-DZ")}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#4e444e] leading-relaxed">{ann.content}</p>
              </div>
            ))
          ) : (
            <div className="p-5 rounded-2xl bg-[#fee083]/30 border border-[#e1c46b]/40 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2f003b]">مزامنة قاعدة البيانات المركزية</span>
                <span className="text-[11px] text-[#715c08] font-bold">مباشر</span>
              </div>
              <p className="text-xs text-[#4e444e] leading-relaxed">
                المنصة مربوطة بفرع <strong>{branchName}</strong>. أي رصد حضور أو تسجيل طالب يظهر لحظياً لدى إدارة الفرع والمدير العام.
              </p>
            </div>
          )}

          {/* Assigned Groups Quick List */}
          <div className="p-5 rounded-2xl bg-white border border-[#d1c2cf]/30 flex flex-col gap-3 mt-1">
            <div className="flex items-center justify-between pb-2 border-b border-[#ffe7ff]">
              <h4 className="text-sm font-bold text-[#2f003b]">الأفواج المسندة للتدريس</h4>
              <span className="text-[11px] font-bold text-[#715c08]">
                {assignedGroups.length} أفواج
              </span>
            </div>

            {assignedGroups.length === 0 ? (
              <p className="text-xs text-[#80737f] text-center py-4">لا توجد أفواج مسندة حالياً</p>
            ) : (
              <div className="space-y-2.5">
                {assignedGroups.map((grp) => (
                  <div
                    key={grp.id}
                    onClick={() => setSelectedGroupCode(grp.code)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      selectedGroupCode === grp.code
                        ? "border-[#2f003b] bg-[#ffeffd]"
                        : "border-[#d1c2cf]/40 hover:bg-[#fff7fb]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md bg-[#2f003b] text-[#fee083] font-mono text-[10px] font-bold">
                        {grp.code}
                      </span>
                      <span className="text-xs font-bold text-[#4a1257]">
                        {grp.studentsCount} طالباً
                      </span>
                    </div>
                    <div className="font-bold text-xs text-[#2f003b] mt-1">{grp.name}</div>
                    <div className="text-[11px] text-[#4e444e]">{grp.schedule}</div>
                  </div>
                ))}
              </div>
            )}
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
