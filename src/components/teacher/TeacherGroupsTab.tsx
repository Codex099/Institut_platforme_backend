"use client";

import React, { useState } from "react";
import { 
  Users, 
  GraduationCap, 
  TrendingUp, 
  Printer, 
  FileSpreadsheet, 
  Search, 
  Phone, 
  MessageSquare, 
  ExternalLink,
  Calendar, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  X,
  LayoutGrid,
  List,
  Sparkles,
  BookOpen,
  Headphones,
  Mic,
  PenTool,
  BookmarkCheck,
  UserCheck,
  Plus,
  Trash2,
  Edit2
} from "lucide-react";
import { INITIAL_STUDENTS, StudentAttendance } from "@/lib/portal-data";

interface GroupCompetency {
  label: string;
  percent: number;
  icon: any;
  color: string;
}

interface AcademicGroup {
  id: string;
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

export const TeacherGroupsTab: React.FC = () => {
  const [groups, setGroups] = useState<AcademicGroup[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [students, setStudents] = useState<StudentAttendance[]>(INITIAL_STUDENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "regular" | "excused" | "risk">("ALL");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [selectedStudentForModal, setSelectedStudentForModal] = useState<StudentAttendance | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupLevel, setNewGroupLevel] = useState("A1");
  const [newGroupSchedule, setNewGroupSchedule] = useState("الأحد والثلاثاء 14:00 - 16:00");
  const [newGroupRoom, setNewGroupRoom] = useState("القاعة 01");
  const [newGroupNote, setNewGroupNote] = useState("");

  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentPhone, setNewStudentPhone] = useState("");

  const [editingStudent, setEditingStudent] = useState<StudentAttendance | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const currentGroup = groups.find((g) => g.id === selectedGroup) || groups[0];

  // Add / Delete Group
  const handleAddGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    const newGrp: AcademicGroup = {
      id: `grp-${Date.now()}`,
      name: newGroupName.trim(),
      levelCode: newGroupLevel,
      levelTitle: `المستوى ${newGroupLevel} • دورة السداسي الأول`,
      schedule: newGroupSchedule.trim() || "غير محدد",
      room: newGroupRoom.trim() || "القاعة 01",
      studentsCount: 0,
      period: "دورة السداسي الأول 2025",
      completedSessions: 0,
      totalSessions: 24,
      currentWeek: 1,
      totalWeeks: 12,
      syllabusPercent: 0,
      statusBadge: "فوج نشط",
      pedagogicalNote: newGroupNote.trim() || "انطلاق تدريس الفوج الجديد.",
      competencies: [
        { label: "استماع وفهم سمعي (Listening)", percent: 85, icon: Headphones, color: "bg-blue-500" },
        { label: "تحدث وتعبير شفوي (Speaking)", percent: 80, icon: Mic, color: "bg-emerald-500" },
        { label: "قراءة واستيعاب نصوص (Reading)", percent: 85, icon: BookOpen, color: "bg-purple-600" },
        { label: "كتابة وقواعد لغوية (Writing)", percent: 75, icon: PenTool, color: "bg-amber-500" },
      ]
    };

    setGroups(prev => [...prev, newGrp]);
    setSelectedGroup(newGrp.id);
    setNewGroupName("");
    setNewGroupNote("");
    setShowAddGroupModal(false);
    showToast(`تم إنشاء الفوج الأكاديمي ${newGrp.name} بنجاح.`);
  };

  const handleDeleteGroup = (id: string, name: string) => {
    if (window.confirm(`هل أنت متأكد من حذف الفوج "${name}"؟`)) {
      setGroups(prev => prev.filter(g => g.id !== id));
      if (selectedGroup === id) {
        setSelectedGroup("");
      }
      showToast(`تم حذف الفوج ${name}.`);
    }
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
    showToast(`تمت إضافة الطالب ${newStd.name} إلى الفوج.`);
  };

  const handleDeleteStudent = (id: string, name: string) => {
    if (window.confirm(`هل أنت متأكد من حذف الطالب ${name} من الفوج؟`)) {
      setStudents(prev => prev.filter(s => s.id !== id));
      showToast(`تم حذف الطالب ${name}.`);
    }
  };

  const handleSaveEditStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setStudents(prev => prev.map(s => s.id === editingStudent.id ? editingStudent : s));
    setEditingStudent(null);
    showToast("تم تحديث بيانات الطالب بنجاح.");
  };

  // Filter students
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.includes(searchQuery.trim()) ||
      s.phone.includes(searchQuery.trim()) ||
      s.studentNumber.toLowerCase().includes(searchQuery.toLowerCase().trim());
    if (!matchesSearch) return false;
    if (statusFilter === "ALL") return true;
    return s.regularityStatus === statusFilter;
  });

  const regularCount = students.filter((s) => s.regularityStatus === "regular").length;
  const excusedCount = students.filter((s) => s.regularityStatus === "excused").length;
  const riskCount = students.filter((s) => s.regularityStatus === "risk").length;

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. ترويسة الصفحة والأزرار الرسمية */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
              بوابة الأستاذ • دورة 2025
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
              إشراف: د. هانز شنايدر
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
              قسم اللغات الحية والترجمة
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            إدارة الأفواج الأكاديمية والطلبة
          </h2>
          <p className="text-xs sm:text-sm text-[#705886] font-medium mt-1">
            متابعة تقدم المقرر، توزيع الكفاءات اللغوية، وبطاقات الطلبة التفصيلية والتواصل الفوري
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAddGroupModal(true)}
            className="px-4 py-2.5 rounded-full bg-[#F6CF57] hover:bg-[#e4be42] text-[#2D0C4E] text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة فوج جديد</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-full border border-purple-200 bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة القائمة</span>
          </button>
        </div>
      </div>

      {/* 2. بطاقات المؤشرات الـ 3 (Top KPI Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* الأفواج المسندة */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-500 font-bold block mb-1">الأفواج المسندة</span>
            <span className="text-xl sm:text-2xl font-black text-[#2D0C4E]">{groups.length} أفواج نشطة</span>
            <span className="text-[10px] text-purple-700 font-bold block mt-1">السداسي الحالي</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#2D0C4E] flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-[#8957BD]" />
          </div>
        </div>

        {/* إجمالي الطلبة */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-500 font-bold block mb-1">إجمالي الطلبة</span>
            <span className="text-xl sm:text-2xl font-black text-[#2D0C4E]">{students.length} طالباً</span>
            <span className="text-[10px] text-emerald-700 font-bold block mt-1">مدرجون في السجل</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-900 flex items-center justify-center">
            <Users className="w-6 h-6 text-[#D97706]" />
          </div>
        </div>

        {/* متوسط الحضور العام */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-500 font-bold block mb-1">متوسط الانضباط</span>
            <span className="text-xl sm:text-2xl font-black text-emerald-700 font-mono">
              {students.length > 0 ? "100%" : "0%"}
            </span>
            <span className="text-[10px] text-emerald-600 font-bold block mt-1">
              {students.length > 0 ? "معدل انضباط رسمي" : "بانتظار تسجيل الطلبة"}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-emerald-600" />
          </div>
        </div>

      </div>

      {/* إذا لم تكن هناك أفواج مسجلة */}
      {groups.length === 0 ? (
        <div className="py-16 px-4 bg-white rounded-3xl border border-purple-100 shadow-sm text-center space-y-4">
          <GraduationCap className="w-16 h-16 text-purple-300 mx-auto" />
          <h3 className="text-base font-black text-[#2D0C4E]">لا توجد أفواج أكاديمية مسندة لهذا الأستاذ حالياً (0 أفواج)</h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
            يمكنك إنشاء أول فوج دراسي جديد فوراً وتحديد القاعة والمواعيد الأسبوعية، لتتمكن من تسجيل الطلبة ومتابعة تقدم البرنامج الدراسي.
          </p>
          <button
            type="button"
            onClick={() => setShowAddGroupModal(true)}
            className="px-6 py-2.5 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] text-xs font-black inline-flex items-center gap-2 shadow-md transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>+ إنشاء أول فوج أكاديمي الآن</span>
          </button>
        </div>
      ) : (
        <>
          {/* 3. منتقي الفوج الدراسي */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h4 className="text-xs font-black text-gray-500 uppercase tracking-wider">
                اختر الفوج الدراسي:
              </h4>
              <button
                type="button"
                onClick={() => setShowAddGroupModal(true)}
                className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer bg-purple-50 px-3 py-1 rounded-xl"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة فوج آخر</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {groups.map((grp) => {
                const isSelected = (currentGroup?.id === grp.id);
                return (
                  <div
                    key={grp.id}
                    onClick={() => setSelectedGroup(grp.id)}
                    className={`p-4 rounded-3xl border transition-all cursor-pointer relative group ${
                      isSelected
                        ? "border-[#2D0C4E] bg-purple-50/70 shadow-md ring-2 ring-[#2D0C4E]/20"
                        : "bg-white border-purple-100 hover:border-purple-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        isSelected ? "bg-[#2D0C4E] text-white" : "bg-purple-100 text-purple-800"
                      }`}>
                        {grp.statusBadge}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-gray-500 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-gray-400" />
                          {students.length} طالباً
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteGroup(grp.id, grp.name);
                          }}
                          className="text-gray-400 hover:text-rose-600 p-1 rounded transition-colors"
                          title="حذف الفوج"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h5 className="font-black text-xs sm:text-sm text-[#2D0C4E] mb-1 leading-snug">
                      {grp.name}
                    </h5>
                    <p className="text-[11px] text-gray-500 font-medium">
                      {grp.room} • {grp.schedule}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. تفاصيل الفوج + تقدم المقرر + توزيع الكفاءات اللغوية */}
          {currentGroup && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* بيانات الفوج وتقدم المقرر */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] font-black text-lg flex items-center justify-center font-mono">
                    {currentGroup.levelCode}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black text-[#2D0C4E]">
                        {currentGroup.name}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-[#2D0C4E] text-[10px] font-bold">
                        {currentGroup.period}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">
                      {currentGroup.levelTitle}
                    </p>
                  </div>
                </div>

                {/* ودجت تقدم البرنامج الدراسي */}
                <div className="bg-[#FAF5FC] p-4 rounded-2xl border border-purple-100/80 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className="text-[#2D0C4E] flex items-center gap-1.5">
                      <BookmarkCheck className="w-4 h-4 text-[#8957BD]" />
                      <span>تقدم المقرر البيداغوجي: الأسبوع {currentGroup.currentWeek} من أصل {currentGroup.totalWeeks}</span>
                    </span>
                    <span className="font-mono text-[#2D0C4E] bg-white px-2 py-0.5 rounded-lg border border-purple-200">
                      {currentGroup.syllabusPercent}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-purple-200/60 overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-gradient-to-r from-[#2D0C4E] to-[#8957BD] transition-all duration-500"
                      style={{ width: `${currentGroup.syllabusPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-gray-500 font-bold pt-1">
                    <span>تم إنجاز {currentGroup.completedSessions} حصة تدريسية</span>
                    <span>متبقي {currentGroup.totalSessions - currentGroup.completedSessions} حصص حتى الامتحان النهائي</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-gray-50 p-3 rounded-2xl">
                    <span className="text-[10px] text-gray-400 font-bold block mb-1">المقر والقاعة</span>
                    <span className="font-black text-[#2D0C4E] block">{currentGroup.room}</span>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-2xl">
                    <span className="text-[10px] text-gray-400 font-bold block mb-1">المواعيد الأسبوعية</span>
                    <span className="font-black text-[#2D0C4E] block">{currentGroup.schedule}</span>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-2xl">
                    <span className="text-[10px] text-gray-400 font-bold block mb-1">فترة الدورة</span>
                    <span className="font-black text-[#2D0C4E] block">{currentGroup.period}</span>
                  </div>
                </div>
              </div>

              {/* توزيع الكفاءات اللغوية للفوج */}
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#F6CF57]" />
                    <h3 className="font-black text-sm text-[#2D0C4E]">
                      توزيع الكفاءات اللغوية للفوج
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                    معايير CEFR
                  </span>
                </div>

                <div className="space-y-3 pt-1">
                  {currentGroup.competencies?.map((comp, idx) => {
                    const Icon = comp.icon;
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="flex items-center gap-1.5 text-gray-700">
                            <Icon className="w-3.5 h-3.5 text-gray-400" />
                            <span>{comp.label}</span>
                          </span>
                          <span className="font-mono text-gray-900 font-black">{comp.percent}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div className={`h-full rounded-full ${comp.color}`} style={{ width: `${comp.percent}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 rounded-2xl bg-[#FAF5FC] border border-purple-100 text-[11px] text-[#2D0C4E] font-medium leading-relaxed">
                  ملاحظة بيداغوجية: {currentGroup.pedagogicalNote}
                </div>
              </div>

            </div>
          )}

          {/* 5. شريط البحث والفلترة وإضافة طالب */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-purple-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3.5">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute top-1/2 right-3 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث بالاسم، المعرف، أو الهاتف..."
                className="w-full pl-4 pr-9 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-[#2D0C4E] text-right"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap w-full md:w-auto justify-between md:justify-end">
              <div className="flex items-center gap-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setStatusFilter("ALL")}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    statusFilter === "ALL" ? "bg-[#2D0C4E] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  الكل ({students.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("regular")}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    statusFilter === "regular" ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-800"
                  }`}
                >
                  منتظم ({regularCount})
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowAddStudentModal(true)}
                className="px-4 py-2 rounded-xl bg-[#2D0C4E] text-[#F6CF57] text-xs font-black flex items-center gap-1.5 cursor-pointer hover:bg-[#431475] shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة طالب للفوج</span>
              </button>
            </div>
          </div>

          {/* 6. قائمة الطلبة */}
          {filteredStudents.length === 0 ? (
            <div className="py-12 px-4 bg-white rounded-3xl border border-purple-100 text-center space-y-3">
              <Users className="w-10 h-10 text-purple-300 mx-auto" />
              <h4 className="text-sm font-bold text-gray-600">لا يوجد طلبة مسجلين في هذا الفوج حالياً (0 طلبة)</h4>
              <p className="text-xs text-gray-400 max-w-md mx-auto">
                أضف طلاب الفوج للبدء بتدوين الملاحظات وتتبع انضباطهم اللغوي.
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredStudents.map((std) => (
                <div key={std.id} className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-3 hover:border-purple-300 transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] font-black text-sm flex items-center justify-center">
                        {std.avatarLetter}
                      </div>
                      <div>
                        <h4 className="font-black text-sm text-[#2D0C4E]">{std.name}</h4>
                        <span className="text-[10px] text-gray-400 font-mono" dir="ltr">{std.studentNumber}</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black">
                      منتظم ({std.overallRate}%)
                    </span>
                  </div>

                  <div className="text-xs text-gray-600 font-mono" dir="ltr">
                    📞 {std.phone}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-purple-50 text-xs">
                    <button
                      type="button"
                      onClick={() => setEditingStudent(std)}
                      className="text-purple-700 hover:text-purple-900 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>تعديل</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStudent(std.id, std.name)}
                      className="text-rose-600 hover:text-rose-800 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Modal: إضافة فوج جديد */}
      {showAddGroupModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة فوج أكاديمي جديد</span>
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
                <label className="block mb-1">اسم الفوج التدريسي *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: الألمانية للأعمال C1"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">المستوى</label>
                  <select
                    value={newGroupLevel}
                    onChange={(e) => setNewGroupLevel(e.target.value)}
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
                    value={newGroupRoom}
                    onChange={(e) => setNewGroupRoom(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-right"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1">المواعيد الأسبوعية</label>
                <input
                  type="text"
                  placeholder="مثال: الإثنين والأربعاء 17:00 - 19:00"
                  value={newGroupSchedule}
                  onChange={(e) => setNewGroupSchedule(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2D0C4E] outline-hidden text-right"
                />
              </div>

              <div>
                <label className="block mb-1">ملاحظة بيداغوجية أولية</label>
                <textarea
                  rows={2}
                  placeholder="تركيز الدورة والمهارات الأساسية..."
                  value={newGroupNote}
                  onChange={(e) => setNewGroupNote(e.target.value)}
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
                  إنشاء الفوج
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: إضافة طالب للفوج */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-black text-base text-[#2D0C4E] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#8957BD]" />
                <span>إضافة طالب إلى الفوج</span>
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

    </div>
  );
};
