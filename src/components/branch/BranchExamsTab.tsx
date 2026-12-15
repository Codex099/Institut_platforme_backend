"use client";

import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  Plus,
  Search,
  Filter,
  Calendar,
  Award,
  Users,
  CheckCircle2,
  Clock,
  Printer,
  Download,
  Trash2,
  Edit3,
  BookOpen,
  Sparkles,
  BarChart3,
  FileText,
  AlertCircle
} from "lucide-react";
import { useBranchContext } from "@/lib/useBranchContext";
import { getAuthHeaders } from "@/lib/security";
import { downloadCSV } from "@/lib/exportExcel";
import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";

interface ExamItem {
  id: number;
  branchId: number;
  examTitle: string;
  trackName: string;
  groupCode: string;
  examType: string;
  examDate: string;
  totalMarks: number;
  teacherName?: string;
  status: string;
  createdAt: string;
  gradedCount?: number;
  averageScore?: number | null;
  highestScore?: number | null;
  lowestScore?: number | null;
}

interface ExamResultStudent {
  id: number;
  examId: number;
  enrollmentId?: number;
  studentName: string;
  studentMatricule: string;
  score: number;
  maxScore: number;
  appreciation: string;
  status: string;
  teacherNotes?: string;
}

export const BranchExamsTab: React.FC = () => {
  const { branch } = useBranchContext();
  const branchId = branch?.id || 1;

  const [exams, setExams] = useState<ExamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState("ALL");
  const [activeSubTab, setActiveSubTab] = useState<"exams" | "grading">("exams");

  // Create Exam Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [examTitle, setExamTitle] = useState("");
  const [trackName, setTrackName] = useState("اللغة الإنجليزية B2");
  const [groupCode, setGroupCode] = useState("ENG-B2-G1");
  const [examType, setExamType] = useState("تقييم مرحلي (Midterm)");
  const [examDate, setExamDate] = useState(new Date().toISOString().split("T")[0]);
  const [totalMarks, setTotalMarks] = useState<number>(20);
  const [teacherName, setTeacherName] = useState("أستاذ المادة");

  // Grading Modal / Details
  const [selectedExam, setSelectedExam] = useState<ExamItem | null>(null);
  const [resultsList, setResultsList] = useState<ExamResultStudent[]>([]);
  const [isSavingGrades, setIsSavingGrades] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Print Modal
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printData, setPrintData] = useState<any>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // 1. Fetch Exams
  const fetchExams = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/v1/branch-portal/exams?branch_id=${branchId}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setExams(Array.isArray(data) ? data : []);
      }
    } catch {
      console.error("Failed to fetch branch exams");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, [branchId]);

  // 2. Open Grading for Exam
  const handleOpenGrading = async (exam: ExamItem) => {
    setSelectedExam(exam);
    try {
      const res = await fetch(`/api/v1/branch-portal/exams/${exam.id}/results`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setResultsList(data.results || []);
        setActiveSubTab("grading");
      }
    } catch {
      showToast("تعذر تحميل قائمة نتائج الامتحان");
    }
  };

  // 3. Create Exam
  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim()) {
      alert("يرجى إدخال عنوان أو موضوع الامتحان");
      return;
    }
    try {
      const res = await fetch("/api/v1/branch-portal/exams", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          branch_id: branchId,
          exam_title: examTitle.trim(),
          track_name: trackName,
          group_code: groupCode,
          exam_type: examType,
          exam_date: examDate,
          total_marks: totalMarks,
          teacher_name: teacherName,
        }),
      });
      if (res.ok) {
        showToast("تمت جدولة الامتحان وتوليد قائمة الطلبة الممتحنين بنجاح! 🎓");
        setIsCreateModalOpen(false);
        setExamTitle("");
        fetchExams();
      } else {
        alert("فشل إنشاء الامتحان، يرجى المحاولة لاحقاً.");
      }
    } catch {
      alert("حدث خطأ في الاتصال بالخادم.");
    }
  };

  // 4. Save Grades
  const handleSaveGrades = async () => {
    if (!selectedExam) return;
    setIsSavingGrades(true);
    try {
      const res = await fetch(`/api/v1/branch-portal/exams/${selectedExam.id}/results`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          exam_id: selectedExam.id,
          grades: resultsList.map((r) => ({
            student_matricule: r.studentMatricule,
            score: Number(r.score) || 0,
            max_score: Number(r.maxScore) || 20,
            appreciation: r.appreciation,
            teacher_notes: r.teacherNotes || "",
          })),
        }),
      });
      if (res.ok) {
        showToast("تم حفظ كشف النقاط وتثبيت النتائج في قاعدة البيانات بنجاح! 💾");
        fetchExams();
      } else {
        alert("فشل حفظ النقاط.");
      }
    } catch {
      alert("حدث خطأ أثناء حفظ النقاط.");
    } finally {
      setIsSavingGrades(false);
    }
  };

  // 5. Delete Exam
  const handleDeleteExam = async (examId: number, title: string) => {
    if (!confirm(`هل أنت متأكد من حذف امتحان "${title}" وجميع نتائجه المسجلة؟`)) return;
    try {
      const res = await fetch(`/api/v1/branch-portal/exams/${examId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        showToast("تم حذف الامتحان بنجاح");
        if (selectedExam?.id === examId) {
          setSelectedExam(null);
          setActiveSubTab("exams");
        }
        fetchExams();
      }
    } catch {
      alert("فشل الحذف");
    }
  };

  // 6. Export Results to Excel
  const handleExportExcel = () => {
    if (!selectedExam || resultsList.length === 0) {
      // export all exams list
      const headers = ["رقم الامتحان", "عنوان التقييم", "المادة / المسار", "الفوج", "نوع الامتحان", "التاريخ", "الأستاذ", "الحالة"];
      const rows = exams.map((ex) => [
        `EXAM-${ex.id}`,
        ex.examTitle,
        ex.trackName,
        ex.groupCode,
        ex.examType,
        ex.examDate,
        ex.teacherName || "-",
        ex.status === "completed" ? "مكتمل" : "مجدول",
      ]);
      downloadCSV(`جدول_امتحانات_فرع_${branch?.name || "المعهد"}`, headers, rows);
      showToast("تم تنزيل جدول الامتحانات بنجاح 📊");
      return;
    }

    const headers = ["الرقم التعريفي", "اسم الطالب", "العلامة", "العلامة الكاملة", "التقدير", "ملاحظات الأستاذ"];
    const rows = resultsList.map((r) => [
      r.studentMatricule,
      r.studentName,
      r.score,
      r.maxScore,
      r.appreciation,
      r.teacherNotes || "-",
    ]);
    downloadCSV(`كشف_نقاط_${selectedExam.examTitle}_${selectedExam.groupCode}`, headers, rows);
    showToast("تم تنزيل كشف النقاط بصيغة Excel 📊");
  };

  // 7. Print Exam Roster
  const handlePrintRoster = (exam: ExamItem) => {
    setPrintData({
      title: `كشف نتائج وتقييم: ${exam.examTitle}`,
      branchName: branch?.name || "معهد الفصاحة",
      branchCity: branch?.city || "الشلف",
      date: exam.examDate,
      groupCode: exam.groupCode,
      teacherName: exam.teacherName,
      students: resultsList.map((r) => ({
        matricule: r.studentMatricule,
        fullName: r.studentName,
        score: `${r.score} / ${r.maxScore}`,
        status: r.appreciation,
      })),
    });
    setIsPrintModalOpen(true);
  };

  // Unique groups for filter
  const groupCodes = Array.from(new Set(exams.map((e) => e.groupCode).filter(Boolean)));

  const filteredExams = exams.filter((e) => {
    if (selectedGroupFilter !== "ALL" && e.groupCode !== selectedGroupFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        e.examTitle.toLowerCase().includes(q) ||
        e.trackName.toLowerCase().includes(q) ||
        e.groupCode.toLowerCase().includes(q) ||
        (e.teacherName && e.teacherName.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 text-right select-none" dir="rtl">
      
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 left-6 z-50 px-5 py-3 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] font-bold text-xs shadow-xl animate-in fade-in slide-in-from-bottom-3 border border-purple-300/30 flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header Panel */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
                Section 6 • Suivi des examens et des résultats
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                مربوط بقاعدة البيانات الحية ⚡
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E] flex items-center gap-2">
              <GraduationCap className="w-7 h-7 text-purple-700" />
              <span>متابعة الامتحانات، التقييمات، والنتائج الأكاديمية</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              إدارة روزنامة الامتحانات الدورية، إدخال وتعديل كشوف النقاط، وحساب المعدلات ونسب النجاح لكل فوج
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportExcel}
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>تصدير Excel 📊</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="px-5 py-2.5 rounded-2xl bg-[#2D0C4E] hover:bg-[#3d1269] text-[#F6CF57] font-black text-xs flex items-center gap-2 cursor-pointer shadow-md transition-all"
            >
              <Plus className="w-4 h-4 text-[#F6CF57]" />
              <span>جدولة امتحان جديد</span>
            </button>
          </div>
        </div>

        {/* Sub-Tabs Switcher */}
        <div className="flex items-center gap-2 pt-2 border-t border-purple-50">
          <button
            type="button"
            onClick={() => setActiveSubTab("exams")}
            className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-all ${
              activeSubTab === "exams"
                ? "bg-[#2D0C4E] text-white shadow-xs"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            📋 قائمة الامتحانات والتقييمات ({exams.length})
          </button>

          {selectedExam && (
            <button
              type="button"
              onClick={() => setActiveSubTab("grading")}
              className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-all ${
                activeSubTab === "grading"
                  ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs"
                  : "bg-purple-100 text-purple-900 hover:bg-purple-200"
              }`}
            >
              ✍️ كشف نقاط: {selectedExam.examTitle} ({selectedExam.groupCode})
            </button>
          )}
        </div>
      </div>

      {/* SUBTAB 1: EXAMS LIST */}
      {activeSubTab === "exams" && (
        <div className="space-y-4">
          
          {/* Filter Bar */}
          <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-xs font-bold text-gray-500 whitespace-nowrap">الفوج:</span>
              <button
                type="button"
                onClick={() => setSelectedGroupFilter("ALL")}
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  selectedGroupFilter === "ALL" ? "bg-[#2D0C4E] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                الكل
              </button>
              {groupCodes.map((gc) => (
                <button
                  key={gc}
                  type="button"
                  onClick={() => setSelectedGroupFilter(gc)}
                  className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    selectedGroupFilter === gc ? "bg-[#2D0C4E] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {gc}
                </button>
              ))}
            </div>

            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-gray-400 absolute right-3 top-2.5" />
              <input
                type="text"
                placeholder="بحث بعنوان الامتحان أو الأستاذ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-9 pl-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
              />
            </div>
          </div>

          {/* Exams Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExams.map((exam) => (
              <div
                key={exam.id}
                className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs hover:border-purple-300 transition-all space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 text-[10px] font-black">
                        {exam.examType}
                      </span>
                      <h3 className="font-black text-sm text-[#2D0C4E] mt-1">{exam.examTitle}</h3>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        exam.status === "completed"
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {exam.status === "completed" ? "مكتمل ومرصود" : "مجدول"}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-gray-600 pt-2 border-t border-purple-50">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">الفوج / المادة:</span>
                      <span className="font-bold text-[#2D0C4E]">{exam.groupCode} • {exam.trackName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">تاريخ الامتحان:</span>
                      <span className="font-mono text-gray-700">{exam.examDate}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">أستاذ المادة:</span>
                      <span className="font-bold text-gray-800">{exam.teacherName || "-"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">العلامة الكاملة:</span>
                      <span className="font-mono font-bold text-purple-900">{exam.totalMarks} نقطة</span>
                    </div>
                  </div>

                  {/* Stats badge if available */}
                  {exam.averageScore !== null && exam.averageScore !== undefined && (
                    <div className="mt-3 p-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
                      <span>معدل الفوج: <strong>{exam.averageScore} / {exam.totalMarks}</strong></span>
                      <span>أعلى نقطة: <strong>{exam.highestScore}</strong></span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-purple-50 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenGrading(exam)}
                    className="flex-1 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#3d1269] text-[#F6CF57] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#F6CF57]" />
                    <span>رصد الدرجات</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteExam(exam.id, exam.examTitle)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer transition-colors"
                    title="حذف الامتحان"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

            {filteredExams.length === 0 && (
              <div className="col-span-full bg-white rounded-3xl p-12 text-center text-gray-400 border border-purple-100">
                <GraduationCap className="w-12 h-12 text-purple-300 mx-auto mb-3" />
                <p className="font-bold text-sm">لا توجد امتحانات مسجلة حتى الآن.</p>
                <p className="text-xs text-gray-400 mt-1">انقر على "جدولة امتحان جديد" لبدء رصد النتائج.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: GRADING SHEET */}
      {activeSubTab === "grading" && selectedExam && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-purple-100 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-3 py-0.5 rounded-full bg-purple-100 text-purple-900 text-xs font-black">
                  كشف النقاط الرسمي
                </span>
                <span className="font-mono text-xs text-gray-400">EXAM-{selectedExam.id}</span>
              </div>
              <h3 className="text-lg font-black text-[#2D0C4E]">
                {selectedExam.examTitle} • الفوج: {selectedExam.groupCode} ({selectedExam.trackName})
              </h3>
              <p className="text-xs text-gray-500">
                تاريخ الإجراء: {selectedExam.examDate} | الأستاذ: {selectedExam.teacherName || "المدير الأكاديمي"} | العلامة على: {selectedExam.totalMarks}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePrintRoster(selectedExam)}
                className="px-3.5 py-2 rounded-xl border border-purple-200 text-purple-900 hover:bg-purple-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة الكشف A4</span>
              </button>

              <button
                type="button"
                onClick={handleSaveGrades}
                disabled={isSavingGrades}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-2 cursor-pointer shadow-md transition-all disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSavingGrades ? "جاري الحفظ..." : "حفظ وتثبيت النتائج"}</span>
              </button>
            </div>
          </div>

          {/* Grades Table */}
          <div className="overflow-x-auto rounded-2xl border border-purple-100">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#FAF5FC] text-[#2D0C4E] font-black border-b border-purple-100">
                <tr>
                  <th className="p-3.5">الرقم التعريفي</th>
                  <th className="p-3.5">اسم الطالب</th>
                  <th className="p-3.5">العلامة / {selectedExam.totalMarks}</th>
                  <th className="p-3.5">التقدير</th>
                  <th className="p-3.5">ملاحظات الأستاذ / التوجيهات</th>
                  <th className="p-3.5 text-center">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-50">
                {resultsList.map((st, idx) => (
                  <tr key={st.id || idx} className="hover:bg-purple-50/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-gray-500">{st.studentMatricule}</td>
                    <td className="p-3.5 font-black text-[#2D0C4E]">{st.studentName}</td>
                    <td className="p-3.5">
                      <input
                        type="number"
                        min="0"
                        max={selectedExam.totalMarks}
                        step="0.25"
                        value={st.score}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          const next = [...resultsList];
                          next[idx].score = val;
                          if (val >= 16) next[idx].appreciation = "ممتاز";
                          else if (val >= 14) next[idx].appreciation = "جيد جداً";
                          else if (val >= 12) next[idx].appreciation = "جيد";
                          else if (val >= 10) next[idx].appreciation = "متوسط";
                          else next[idx].appreciation = "دون المتوسط";
                          setResultsList(next);
                        }}
                        className="w-20 px-2 py-1 rounded-lg border border-purple-200 font-mono font-black text-center text-purple-900 focus:outline-hidden focus:border-purple-600"
                      />
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          st.score >= 10
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-rose-100 text-rose-900"
                        }`}
                      >
                        {st.appreciation}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <input
                        type="text"
                        placeholder="أضف ملاحظة توجيهية..."
                        value={st.teacherNotes || ""}
                        onChange={(e) => {
                          const next = [...resultsList];
                          next[idx].teacherNotes = e.target.value;
                          setResultsList(next);
                        }}
                        className="w-full px-2 py-1 text-xs rounded-lg border border-gray-200 focus:outline-hidden focus:border-purple-600"
                      />
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="text-[10px] text-gray-400 font-bold">
                        {st.score > 0 ? "✓ مرصودة" : "—"}
                      </span>
                    </td>
                  </tr>
                ))}
                {resultsList.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400">
                      لا يوجد طلبة مسجلون في هذا الفوج حالياً.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE EXAM MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-purple-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <h3 className="font-black text-lg text-[#2D0C4E] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-purple-700" />
                <span>جدولة امتحان / تقييم جديد</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateExam} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">عنوان الامتحان / التقييم: *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: الاختبار الفصلي الأول - مهارات المحادثة"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 focus:outline-hidden focus:border-purple-600 font-bold text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">رمز الفوج: *</label>
                  <input
                    type="text"
                    required
                    placeholder="ENG-B2-G1"
                    value={groupCode}
                    onChange={(e) => setGroupCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 focus:outline-hidden focus:border-purple-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">المسار التدريبي: *</label>
                  <input
                    type="text"
                    required
                    placeholder="اللغة الإنجليزية B2"
                    value={trackName}
                    onChange={(e) => setTrackName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 focus:outline-hidden focus:border-purple-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">نوع الامتحان:</label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 focus:outline-hidden focus:border-purple-600 font-bold text-[#2D0C4E]"
                  >
                    <option value="تقييم مرحلي (Midterm)">تقييم مرحلي (Midterm)</option>
                    <option value="امتحان نهائي شامل (Final)">امتحان نهائي شامل (Final)</option>
                    <option value="اختبار تحديد المستوى (Placement)">اختبار تحديد المستوى (Placement)</option>
                    <option value="محاكاة امتحان دولي (Mock Test)">محاكاة امتحان دولي (Mock Test)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">تاريخ الامتحان: *</label>
                  <input
                    type="date"
                    required
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 focus:outline-hidden focus:border-purple-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">العلامة الكاملة: *</label>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(parseFloat(e.target.value) || 20)}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 focus:outline-hidden focus:border-purple-600 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">أستاذ المادة:</label>
                  <input
                    type="text"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 focus:outline-hidden focus:border-purple-600"
                  />
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-purple-50 text-[11px] text-purple-900 border border-purple-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-purple-700 shrink-0" />
                <span>سيقوم النظام تلقائياً بإدراج جميع طلبة الفوج النشطين في كشف نقاط هذا الامتحان.</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-purple-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#3d1269] text-[#F6CF57] font-black cursor-pointer shadow-md"
                >
                  حفظ وتأكيد الامتحان
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Universal Print Modal */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => {
          setIsPrintModalOpen(false);
          setPrintData(null);
        }}
        templateType="group_roster"
        data={printData}
      />
    </div>
  );
};
