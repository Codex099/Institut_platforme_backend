"use client";

import React, { useState, useEffect, useCallback } from "react";
import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";
import { 
  Users, 
  GraduationCap, 
  TrendingUp, 
  Printer, 
  Search, 
  Phone, 
  Calendar, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  BookOpen, 
  Headphones, 
  Mic, 
  PenTool, 
  Plus, 
  Trash2, 
  Edit2,
  X,
  RefreshCw,
  FolderPlus
} from "lucide-react";

interface GroupCompetency {
  label: string;
  percent: number;
  icon: any;
  color: string;
}

interface AcademicGroup {
  id: string;
  code: string;
  name: string;
  levelCode: string;
  levelTitle: string;
  schedule: string;
  room: string;
  studentsCount: number;
  period: string;
  completedSessions: number;
  totalSessions: number;
  currentWeek: number;
  totalWeeks: number;
  syllabusPercent: number;
  statusBadge: string;
  pedagogicalNote: string;
  competencies: GroupCompetency[];
}

interface GroupStudentItem {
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

export const TeacherGroupsTab: React.FC = () => {
  const [groups, setGroups] = useState<AcademicGroup[]>([]);
  const [selectedGroupCode, setSelectedGroupCode] = useState<string>("");
  const [students, setStudents] = useState<GroupStudentItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "paid" | "unpaid">("ALL");
  const [isLoading, setIsLoading] = useState(false);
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
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [newGroupCode, setNewGroupCode] = useState("");
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupLevel, setNewGroupLevel] = useState("B1");
  const [newGroupSchedule, setNewGroupSchedule] = useState("الأحد والثلاثاء 10:00 - 12:00");
  const [newGroupRoom, setNewGroupRoom] = useState("القاعة 01");
  const [newGroupNote, setNewGroupNote] = useState("");

  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentPhone, setNewStudentPhone] = useState("");

  const [editingStudent, setEditingStudent] = useState<GroupStudentItem | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // 1. Fetch Real Groups from SQLite
  const loadGroupsFromDB = useCallback(async () => {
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

        const rawGroups = data.groups || [];
        const built: AcademicGroup[] = rawGroups.map((g: any, idx: number) => ({
          id: g.id || `grp-${idx}`,
          code: g.code,
          name: g.name,
          levelCode: g.code.includes("-") ? g.code.split("-")[1] : "B1",
          levelTitle: `المستوى ${g.code.includes("-") ? g.code.split("-")[1] : "B1"} • دورة 2025`,
          schedule: g.schedule || "الأحد والثلاثاء 10:00 - 12:00",
          room: g.room || "القاعة 01",
          studentsCount: g.studentsCount || 0,
          period: "دورة السداسي الأول 2025",
          completedSessions: 8,
          totalSessions: 24,
          currentWeek: 4,
          totalWeeks: 12,
          syllabusPercent: 35,
          statusBadge: "فوج نشط",
          pedagogicalNote: "متابعة تدريس المقرر الأكاديمي والتحضير للاختبارات المعيارية.",
          competencies: [
            { label: "استماع وفهم سمعي (Listening)", percent: 85, icon: Headphones, color: "bg-blue-500" },
            { label: "تحدث وتعبير شفوي (Speaking)", percent: 80, icon: Mic, color: "bg-emerald-500" },
            { label: "قراءة واستيعاب نصوص (Reading)", percent: 85, icon: BookOpen, color: "bg-purple-600" },
            { label: "كتابة وقواعد لغوية (Writing)", percent: 75, icon: PenTool, color: "bg-amber-500" },
          ],
        }));

        setGroups(built);

        if (built.length > 0) {
          setSelectedGroupCode(prev => {
            const exists = built.some(b => b.code === prev);
            return exists ? prev : built[0].code;
          });
        }
      }
    } catch {
      showToast("تعذر جلب الأفواج من قاعدة البيانات.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 2. Fetch Live Students for Selected Group
  const loadGroupStudents = useCallback(async (gCode: string, bId: number) => {
    if (!gCode) {
      setStudents([]);
      return;
    }
    try {
      const res = await fetch(`/api/v1/teacher-portal/group-students?branch_id=${bId}&group_code=${encodeURIComponent(gCode)}`, {
        headers: getAuthHeaders(false),
      });
      if (res.ok) {
        const data = await res.json();
        setStudents(data.students || []);
      }
    } catch {
      // Fail gracefully
    }
  }, []);

  useEffect(() => {
    loadGroupsFromDB();
  }, [loadGroupsFromDB]);

  useEffect(() => {
    if (selectedGroupCode) {
      loadGroupStudents(selectedGroupCode, branchId);
    }
  }, [selectedGroupCode, branchId, loadGroupStudents]);

  const currentGroup = groups.find((g) => g.code === selectedGroupCode) || groups[0];

  // Add Group to SQLite
  const handleAddGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim() || !newGroupCode.trim()) {
      showToast("يرجى ملء رمز واسم الفوج.");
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
          notes: newGroupNote.trim() || newGroupSchedule.trim(),
        }),
      });

      if (res.ok) {
        showToast(`تمت إضافة الفوج "${newGroupName}" إلى قاعدة البيانات بنجاح.`);
        setNewGroupCode("");
        setNewGroupName("");
        setShowAddGroupModal(false);
        loadGroupsFromDB();
        setSelectedGroupCode(cleanCode);
      } else {
        showToast("تعذر إضافة الفوج إلى قاعدة البيانات");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم");
    }
  };

  // Add Student to Group in SQLite
  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    const gCode = selectedGroupCode || (groups[0]?.code) || "GRP-01";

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
        showToast(`تمت إضافة الطالب ${newStudentName} إلى الفوج وقاعدة البيانات.`);
        setNewStudentName("");
        setNewStudentPhone("");
        setShowAddStudentModal(false);
        loadGroupStudents(gCode, branchId);
        loadGroupsFromDB();
      } else {
        showToast("تعذر إضافة الطالب");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم");
    }
  };

  // Delete Student
  const handleDeleteStudent = async (id: string, enrollmentId: number | undefined, name: string) => {
    if (!window.confirm(`هل أنت متأكد من حذف الطالب ${name} من الفوج؟`)) {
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
          loadGroupsFromDB();
          return;
        }
      } catch {
        // Fallback
      }
    }

    setStudents(prev => prev.filter(s => s.id !== id));
    showToast(`تم حذف الطالب ${name}.`);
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
          showToast("تم تحديث بيانات الطالب بنجاح.");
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
    showToast("تم تحديث بيانات الطالب محلياً.");
  };

  // Filter students
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.includes(searchQuery.trim()) ||
      s.phone.includes(searchQuery.trim()) ||
      s.studentNumber.toLowerCase().includes(searchQuery.toLowerCase().trim());
    if (!matchesSearch) return false;
    if (statusFilter === "ALL") return true;
    if (statusFilter === "paid") return s.paymentStatus === "paid";
    if (statusFilter === "unpaid") return s.paymentStatus !== "paid";
    return true;
  });

  const totalAllStudents = groups.reduce((acc, g) => acc + (g.studentsCount || 0), 0);

  return (
    <div className="space-y-6 text-right w-full" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 px-5 py-3.5 rounded-2xl bg-[#2f003b] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#fee083]/40 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-[#fee083]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Top Stats Row (Stitch view-students) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-3xl bg-white border border-[#d1c2cf]/30 shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-[#4e444e] font-bold">الأفواج المسندة للأستاذ</span>
            <span className="text-2xl font-extrabold text-[#2f003b] mt-1 font-mono">
              {groups.length} <span className="text-sm font-bold font-sans">أفواج نشطة</span>
            </span>
            <span className="text-[11px] text-[#715c08] font-semibold mt-0.5">{branchName}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#ffe7ff] flex items-center justify-center text-[#2f003b]">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-[#d1c2cf]/30 shadow-sm flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-[#4e444e] font-bold">إجمالي الطلبة المسجلين</span>
            <span className="text-2xl font-extrabold text-[#2f003b] mt-1 font-mono">
              {totalAllStudents} <span className="text-sm font-bold font-sans">طالباً</span>
            </span>
            <span className="text-[11px] text-emerald-700 font-semibold mt-0.5">موزعون حسب الأفواج والمستويات</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#fee083]/40 flex items-center justify-center text-[#715c08]">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-[#d1c2cf]/30 shadow-sm flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-xs text-[#4e444e] font-bold">إدارة الأفواج والطباعة</span>
            <span className="text-sm font-bold text-[#2f003b] mt-1">{teacherName}</span>
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => setIsPrintModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[#ffe7ff] hover:bg-[#fddfff] text-[#2f003b] text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة A4</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Cohort Selectors Grid (Cards) */}
      {groups.length === 0 ? (
        <div className="py-10 text-center rounded-3xl bg-white border border-dashed border-[#d1c2cf] space-y-2">
          <Users className="w-8 h-8 text-[#80737f] mx-auto" />
          <p className="text-xs text-[#4e444e] font-bold">لا توجد أفواج مسندة لهذا الأستاذ حالياً في قاعدة البيانات</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {groups.map((grp) => {
            const isSelected = selectedGroupCode === grp.code;
            return (
              <div
                key={grp.id}
                onClick={() => setSelectedGroupCode(grp.code)}
                className={`p-6 rounded-3xl bg-white transition-all flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? "border-2 border-[#2f003b] shadow-md"
                    : "border border-[#d1c2cf]/30 hover:border-[#715c08]"
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        isSelected
                          ? "bg-[#2f003b] text-white"
                          : "bg-[#ffe7ff] text-[#4e444e]"
                      }`}
                    >
                      {isSelected ? "فوج محدد حالياً" : grp.code}
                    </span>
                    <span className="text-xs font-bold text-[#715c08]">{grp.room}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#2f003b] mt-1">{grp.name}</h3>
                  <p className="text-xs text-[#4e444e]">{grp.schedule}</p>
                </div>
                <div className="mt-5 pt-3 border-t border-[#ffe7ff] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#2f003b]">{grp.studentsCount} طالباً مسجلاً</span>
                  <span className="text-[#4a1257] font-mono font-bold">{grp.code}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Selected Cohort Full Students Directory */}
      {currentGroup && (
        <div className="rounded-3xl bg-white border border-[#d1c2cf]/30 shadow-sm overflow-hidden w-full">
          <div className="p-5 bg-[#ffeffd] border-b border-[#d1c2cf]/30 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-bold text-[#2f003b]">
                قائمة طلبة: {currentGroup.name} ({currentGroup.code})
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#ffe7ff] text-xs font-bold text-[#4e444e]">
                {students.length} طالباً
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="w-3.5 h-3.5 text-[#80737f] absolute top-1/2 right-3 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="بحث باسم الطالب أو الهاتف..."
                  className="w-full pl-3 pr-8 py-1.5 rounded-xl bg-white border border-[#d1c2cf]/40 text-xs text-[#291230] outline-none focus:border-[#2f003b]"
                />
              </div>
            </div>
          </div>

          <div className="p-6">
            {filteredStudents.length === 0 ? (
              <div className="py-10 text-center border-2 border-dashed border-[#d1c2cf]/50 rounded-2xl bg-[#ffeffd]/40 space-y-2">
                <Users className="w-8 h-8 text-[#80737f] mx-auto" />
                <p className="text-xs text-[#4e444e] font-bold">لا يوجد طلاب مسجلون في هذا الفوج حالياً</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filteredStudents.map((std) => (
                  <div
                    key={std.id}
                    className="p-4 rounded-2xl border border-[#d1c2cf]/40 hover:border-[#2f003b]/40 bg-white space-y-2.5 shadow-2xs hover:shadow-xs transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#2f003b] text-[#fee083] font-bold text-xs flex items-center justify-center">
                          {std.avatarLetter || std.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-[#2f003b]">{std.name}</h4>
                          <span className="text-[10px] font-mono text-[#80737f]" dir="ltr">
                            {std.studentNumber}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#4e444e] pt-1.5 border-t border-[#ffe7ff]">
                      <span className="font-mono" dir="ltr">{std.phone}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {std.paymentStatus === "paid" ? "مسدد الرسوم" : "غير مسدد"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: إضافة فوج جديد */}
      {showAddGroupModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95 text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة فوج تدريسي جديد (SQLite)</span>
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
                  placeholder="GER-B1-02"
                  value={newGroupCode}
                  onChange={(e) => setNewGroupCode(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-none text-right font-mono"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block mb-1">اسم الفوج التدريسي *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: فوج الألمانية للمستوى B1"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-none text-right"
                />
              </div>

              <div>
                <label className="block mb-1">التوقيت وأيام التدريس</label>
                <input
                  type="text"
                  placeholder="الأحد والثلاثاء 10:00 - 12:00"
                  value={newGroupSchedule}
                  onChange={(e) => setNewGroupSchedule(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-none text-right"
                />
              </div>

              <div>
                <label className="block mb-1">القاعة *</label>
                <input
                  type="text"
                  value={newGroupRoom}
                  onChange={(e) => setNewGroupRoom(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-none text-right"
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

      {/* Modal: إضافة طالب */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95 text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة طالب إلى الفوج ({selectedGroupCode})</span>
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

      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="group_roster"
        data={{
          branchName: branchName || "فرع الشلف - الشطية",
          branchCity: "الشلف",
          date: new Date().toISOString().split("T")[0],
          groupCode: selectedGroupCode || (groups[0]?.code) || "Fouj",
          subjectName: groups.find(g => g.code === selectedGroupCode)?.name || "اللغة الألمانية / الإنجليزية",
          teacherName: teacherName || "",
          roomName: groups.find(g => g.code === selectedGroupCode)?.room || "القاعة 01",
          students: students.map((s, idx) => ({
            order: idx + 1,
            matricule: s.studentNumber,
            name: s.name,
            phone: s.phone || "—",
            schoolLevel: s.trackName || "المستوى الأكاديمي",
            registrationDate: new Date().toISOString().split("T")[0],
            paidAmount: s.paymentStatus === "paid" ? 25000 : 0,
            paymentStatus: s.paymentStatus === "paid" ? "مسدد بالكامل" : "معلق / غير مسدد",
          })),
          supervisorName: teacherName,
        }}
      />

    </div>
  );
};
