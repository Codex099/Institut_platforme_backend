"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useBranchContext } from "@/lib/useBranchContext";
import { getAuthHeaders } from "@/lib/security";
import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";
import { 
  ClipboardCheck, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Search, 
  Printer, 
  QrCode, 
  Sparkles, 
  UserCheck, 
  UserX, 
  RotateCcw, 
  DoorOpen, 
  GraduationCap, 
  BookOpen, 
  User, 
  Users,
  Save, 
  Phone, 
  Check, 
  X, 
  HelpCircle,
  FileText
} from "lucide-react";

export interface AttendanceStudentRow {
  id?: number | null;
  enrollment_id?: number | null;
  student_name: string;
  student_matricule: string;
  student_phone?: string;
  attendance_rate?: number;
  payment_status?: string;
  status: "present" | "absent" | "late" | "justified";
  remarks: string;
  session_number?: number;
  theme_notes?: string;
}

export const BranchAttendanceTab: React.FC = () => {
  const { branch, branchId, userName } = useBranchContext();
  
  // Controls
  const [selectedGroupCode, setSelectedGroupCode] = useState<string>("");
  const [sessionDate, setSessionDate] = useState<string>(() => {
    return new Date().toISOString().slice(0, 10);
  });
  const [sessionNumber, setSessionNumber] = useState<number>(1);
  const [themeNotes, setThemeNotes] = useState<string>("Chapitre 1 / Introduction & Exercices");
  
  // Data
  const [students, setStudents] = useState<AttendanceStudentRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Group slots
  const [dbSlots, setDbSlots] = useState<Array<{
    id: number;
    group_code: string;
    subject_name: string;
    time_range: string;
    teacher_name: string;
    room_name: string;
    level_badge: string;
    enrolled_students: number;
  }>>([]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 1. Fetch branch slots
  useEffect(() => {
    if (!branchId) return;
    fetch(`/api/v1/branch-portal/timetable-slots?branch_id=${branchId}`, {
      headers: getAuthHeaders(),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((slots) => {
        if (Array.isArray(slots) && slots.length > 0) {
          setDbSlots(slots);
          if (!selectedGroupCode) {
            setSelectedGroupCode(slots[0].group_code);
          }
        }
      })
      .catch(() => {});
  }, [branchId]);

  // 2. Fetch attendance for selected group & date
  const fetchAttendance = useCallback(async () => {
    if (!branchId || !selectedGroupCode || !sessionDate) return;
    try {
      setLoading(true);
      const res = await fetch(
        `/api/v1/branch-portal/attendance?branch_id=${branchId}&group_code=${encodeURIComponent(
          selectedGroupCode
        )}&session_date=${sessionDate}`,
        { headers: getAuthHeaders() }
      );
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
        if (data.length > 0 && data[0].theme_notes) {
          setThemeNotes(data[0].theme_notes);
        }
        if (data.length > 0 && data[0].session_number) {
          setSessionNumber(data[0].session_number);
        }
      }
    } catch {
      showToast("تعذر تحميل ورقة الحضور من الخادم.");
    } finally {
      setLoading(false);
    }
  }, [branchId, selectedGroupCode, sessionDate]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  // Quick Action: Mark all present
  const handleMarkAll = (status: "present" | "absent") => {
    setStudents((prev) =>
      prev.map((s) => ({
        ...s,
        status,
      }))
    );
    showToast(status === "present" ? "تم تحديد كافة الطلبة: حاضر (Présent)" : "تم تحديد كافة الطلبة: غائب (Absent)");
  };

  // Quick Action: Reset
  const handleReset = () => {
    fetchAttendance();
    showToast("تمت إعادة ضبط ورقة المناداة.");
  };

  // Toggle individual status
  const handleSetStudentStatus = (index: number, status: "present" | "absent" | "late" | "justified") => {
    setStudents((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], status };
      return next;
    });
  };

  // Update remarks
  const handleSetRemarks = (index: number, remarks: string) => {
    setStudents((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], remarks };
      return next;
    });
  };

  // Save Attendance to DB
  const handleSaveAttendance = async () => {
    if (!branchId || !selectedGroupCode || !sessionDate) return;

    try {
      const res = await fetch("/api/v1/branch-portal/attendance/save", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          branch_id: branchId,
          group_code: selectedGroupCode,
          session_date: sessionDate,
          session_number: sessionNumber,
          theme_notes: themeNotes,
          records: students.map((s) => ({
            enrollment_id: s.enrollment_id,
            student_name: s.student_name,
            student_matricule: s.student_matricule,
            status: s.status,
            remarks: s.remarks,
          })),
        }),
      });

      if (res.ok) {
        showToast("✓ تم حفظ وتثبيت حضور ورقة المناداة في قاعدة البيانات بنجاح!");
        fetchAttendance();
      } else {
        showToast("فشل حفظ الحضور بالخادم.");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم.");
    }
  };

  const currentSlot = dbSlots.find((s) => s.group_code === selectedGroupCode);

  // Counters
  const totalCount = students.length;
  const presentCount = students.filter((s) => s.status === "present").length;
  const absentCount = students.filter((s) => s.status === "absent").length;
  const lateCount = students.filter((s) => s.status === "late" || s.status === "justified").length;
  const paidCount = students.filter((s) => s.payment_status === "paid").length;

  const filteredStudents = students.filter(
    (s) =>
      s.student_name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      s.student_matricule.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Card (مطابق للصورة 6) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
              {branch?.name || "فرع المعهد المعتمد"}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold font-mono">
              المشرف: {userName}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E] flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-[#0284C7]" />
            <span>Gestion des Présences & Feuilles d'Appel (إدارة الحضور والغياب)</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            Vérification manuelle des présences par groupe, suivi des dates et nombre de séances (التحقق اليدوي والمتابعة اللحظية)
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            className="px-4 py-2.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-black flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Feuille d'Appel par Groupe</span>
          </button>

          <button
            type="button"
            onClick={() => showToast("قارئ الباركود / QR جاهز للاستخدام.")}
            className="px-4 py-2.5 rounded-2xl border border-purple-200 bg-white hover:bg-purple-50 text-[#2D0C4E] text-xs font-black flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-purple-700" />
            <span>Scanner Code-barres / QR</span>
          </button>

          <button
            type="button"
            onClick={() => showToast("بوابة الدخول للطلبة نشطة.")}
            className="px-4 py-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-black flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <DoorOpen className="w-4 h-4 text-emerald-700" />
            <span>Borne d'Entrée</span>
          </button>
        </div>
      </div>

      {/* 2. Group & Session Controls Bar (مطابق تماماً للشريط العلوي بالصورة 6) */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
          
          {/* Sélectionner le Groupe */}
          <div className="lg:col-span-3">
            <label className="block mb-1.5 text-xs font-black text-gray-700 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>Sélectionner le Groupe (اختر الفوج):</span>
            </label>
            <select
              value={selectedGroupCode}
              onChange={(e) => setSelectedGroupCode(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none text-xs font-bold bg-white text-gray-800"
            >
              {dbSlots.length === 0 ? (
                <option value="FOUJ-01">Fouj-01</option>
              ) : (
                dbSlots.map((s) => (
                  <option key={s.id} value={s.group_code}>
                    {s.group_code} — {s.subject_name} ({s.enrolled_students} élèves)
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Date de la Séance */}
          <div className="lg:col-span-2">
            <label className="block mb-1.5 text-xs font-black text-gray-700 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-purple-600" />
              <span>Date de la Séance (تاريخ الحصة):</span>
            </label>
            <input
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none text-xs font-bold font-mono bg-white text-gray-800"
            />
          </div>

          {/* # N° Séance */}
          <div className="lg:col-span-1">
            <label className="block mb-1.5 text-xs font-black text-gray-700">
              # N° Séance:
            </label>
            <input
              type="number"
              min={1}
              value={sessionNumber}
              onChange={(e) => setSessionNumber(parseInt(e.target.value, 10) || 1)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none text-xs font-bold font-mono text-center bg-white"
            />
          </div>

          {/* Thème / Notes du cours */}
          <div className="lg:col-span-4">
            <label className="block mb-1.5 text-xs font-black text-gray-700 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-amber-600" />
              <span>Thème / Notes du cours (موضوع / ملاحظات الدرس):</span>
            </label>
            <input
              type="text"
              value={themeNotes}
              onChange={(e) => setThemeNotes(e.target.value)}
              placeholder="Ex: Chapitre 2 / Exercices et révision..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none text-xs font-bold bg-white text-gray-800"
            />
          </div>

          {/* Save Button */}
          <div className="lg:col-span-2 flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveAttendance}
              className="w-full py-2.5 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] active:scale-95 text-white font-black text-xs shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Enregistrer la présence ✓</span>
            </button>
            <button
              type="button"
              onClick={() => setIsPrintModalOpen(true)}
              className="p-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-700 cursor-pointer"
              title="طباعة ورقة المناداة A4"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Selected Group Info Badges (مطابق للشريط الأزرق الرفيع بالصورة 6) */}
        {currentSlot && (
          <div className="pt-3 border-t border-purple-50 flex items-center gap-4 text-xs font-bold text-gray-600 flex-wrap">
            <div className="flex items-center gap-1 text-[#0284C7]">
              <span>🎓 Niveau:</span>
              <span className="font-black">{currentSlot.level_badge || "A1"}</span>
            </div>
            <div className="flex items-center gap-1 text-purple-800">
              <span>📖 Matière:</span>
              <span className="font-black">{currentSlot.subject_name}</span>
            </div>
            <div className="flex items-center gap-1 text-amber-800">
              <span>👤 Enseignant:</span>
              <span className="font-black">{currentSlot.teacher_name}</span>
            </div>
            <div className="flex items-center gap-1 text-emerald-800">
              <span>🚪 Salle:</span>
              <span className="font-black">{currentSlot.room_name}</span>
            </div>
            <div className="flex items-center gap-1 text-gray-700 font-mono">
              <span>⏰ Horaire:</span>
              <span>{currentSlot.time_range}</span>
            </div>
          </div>
        )}
      </div>

      {/* 3. KPI Cards (المربعات الـ 6 الكبرى بالصورة 6) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* Total Élèves */}
        <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-black">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#2D0C4E] font-mono">{totalCount}</div>
            <div className="text-[11px] font-bold text-gray-500">Total Élèves</div>
          </div>
        </div>

        {/* Séances Effectuées */}
        <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-black">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-blue-700 font-mono">{sessionNumber}</div>
            <div className="text-[11px] font-bold text-gray-500">Séance N°</div>
          </div>
        </div>

        {/* Présents */}
        <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-black">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-700 font-mono">{presentCount}</div>
            <div className="text-[11px] font-bold text-emerald-800">Présents</div>
          </div>
        </div>

        {/* Absents */}
        <div className="bg-white rounded-2xl p-4 border border-rose-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-black">
            <UserX className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-rose-700 font-mono">{absentCount}</div>
            <div className="text-[11px] font-bold text-rose-800">Absents</div>
          </div>
        </div>

        {/* Retards / Excusés */}
        <div className="bg-white rounded-2xl p-4 border border-amber-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-black">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-amber-700 font-mono">{lateCount}</div>
            <div className="text-[11px] font-bold text-amber-800">Retards / Excusés</div>
          </div>
        </div>

        {/* Abonnement Réglé */}
        <div className="bg-white rounded-2xl p-4 border border-sky-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center font-black">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-sky-700 font-mono">{paidCount}/{totalCount}</div>
            <div className="text-[11px] font-bold text-sky-800">Abonnement Réglé</div>
          </div>
        </div>

      </div>

      {/* 4. Filter & Fast Actions Toolbar (مطابق للصورة 6) */}
      <div className="bg-[#FAF5FC] rounded-2xl p-4 border border-purple-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        
        {/* Search input */}
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrer un élève..."
            className="w-full pl-4 pr-10 py-2 rounded-xl bg-white border border-purple-200 text-xs font-bold focus:border-[#2D0C4E] outline-none"
          />
          <Search className="w-4 h-4 text-purple-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => handleMarkAll("present")}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-black text-xs flex items-center gap-1 transition-all cursor-pointer active:scale-95"
          >
            <Check className="w-3.5 h-3.5 text-emerald-700" />
            <span>Tous Présents</span>
          </button>

          <button
            type="button"
            onClick={() => handleMarkAll("absent")}
            className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 font-black text-xs flex items-center gap-1 transition-all cursor-pointer active:scale-95"
          >
            <X className="w-3.5 h-3.5 text-rose-700" />
            <span>Tous Absents</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStudents((prev) =>
                prev.map((s) => (s.status !== "present" ? { ...s, status: "absent" } : s))
              );
              showToast("تم إغلاق الحصة وتثبيت الغائبين.");
            }}
            className="px-3.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-black text-xs flex items-center gap-1 transition-all cursor-pointer"
          >
            <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
            <span>Clôturer & Marquer les absents</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 font-bold text-xs flex items-center gap-1 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Réinitialiser</span>
          </button>
        </div>

      </div>

      {/* 5. Attendance Table (مطابق لأعمدة وأزرار الصورة 6) */}
      <div className="bg-white rounded-3xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#FAF5FC] text-[#2D0C4E] border-b border-purple-100 uppercase font-black text-[11px]">
              <tr>
                <th className="py-3.5 px-3 text-center">#</th>
                <th className="py-3.5 px-4">ÉLÈVE</th>
                <th className="py-3.5 px-4">CONTACT & TÉL</th>
                <th className="py-3.5 px-4">ASSIDUITÉ (SÉANCES)</th>
                <th className="py-3.5 px-3 text-center">COTISATION CE MOIS</th>
                <th className="py-3.5 px-5 text-center">PRÉSENCE À LA SÉANCE</th>
                <th className="py-3.5 px-4">REMARQUES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50 font-medium">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500 bg-[#FAF5FC]/30">
                    <ClipboardCheck className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                    <p className="text-sm font-black text-[#2D0C4E]">لا يوجد طلبة مسجلون في هذا الفوج بعد</p>
                    <p className="text-xs text-gray-400 mt-1">
                      يمكنك تسجيل الطلبة في هذا الفوج عبر تبويب &quot;تسجيلات واشتراكات الطلبة&quot;.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => {
                  const rate = student.attendance_rate ?? 100;
                  return (
                    <tr key={index} className="hover:bg-purple-50/40 transition-colors">
                      {/* # Index */}
                      <td className="py-3.5 px-3 text-center font-bold text-gray-400">
                        {index + 1}
                      </td>

                      {/* Élève */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-800 text-white font-black text-xs flex items-center justify-center shrink-0">
                            {student.student_name[0]?.toUpperCase() || "E"}
                          </div>
                          <div>
                            <div className="font-black text-gray-900 text-xs sm:text-sm">
                              {student.student_name}
                            </div>
                            <div className="text-[10px] text-[#0284C7] font-mono font-bold">
                              {student.student_matricule}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Contact & Tél */}
                      <td className="py-3.5 px-4 font-mono text-gray-600">
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-purple-500" />
                          <span>{student.student_phone || "—"}</span>
                        </div>
                      </td>

                      {/* Assiduité */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-mono font-bold">
                            <span className="text-gray-400">0/0</span>
                            <span className="text-emerald-700">{rate}%</span>
                          </div>
                          <div className="w-28 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${rate}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Cotisation Ce Mois */}
                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                            student.payment_status === "paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {student.payment_status === "paid" ? "Payé (خالص)" : "⚠️ Impayé"}
                        </span>
                      </td>

                      {/* Présence à la Séance (4 Buttons Toggle - Image 6) */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-center gap-1.5 bg-gray-50 p-1 rounded-2xl border border-gray-200/80">
                          
                          {/* Présent Button */}
                          <button
                            type="button"
                            onClick={() => handleSetStudentStatus(index, "present")}
                            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition-all cursor-pointer ${
                              student.status === "present"
                                ? "bg-[#059669] text-white shadow-xs font-black"
                                : "text-gray-500 hover:text-gray-900 hover:bg-white"
                            }`}
                          >
                            <Check className="w-3 h-3" />
                            <span>Présent</span>
                          </button>

                          {/* Absent Button */}
                          <button
                            type="button"
                            onClick={() => handleSetStudentStatus(index, "absent")}
                            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition-all cursor-pointer ${
                              student.status === "absent"
                                ? "bg-rose-600 text-white shadow-xs font-black"
                                : "text-gray-500 hover:text-gray-900 hover:bg-white"
                            }`}
                          >
                            <X className="w-3 h-3" />
                            <span>Absent</span>
                          </button>

                          {/* Retard Button */}
                          <button
                            type="button"
                            onClick={() => handleSetStudentStatus(index, "late")}
                            className={`px-2.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition-all cursor-pointer ${
                              student.status === "late"
                                ? "bg-amber-500 text-white shadow-xs font-black"
                                : "text-gray-500 hover:text-gray-900 hover:bg-white"
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            <span>Retard</span>
                          </button>

                          {/* Justifié Button */}
                          <button
                            type="button"
                            onClick={() => handleSetStudentStatus(index, "justified")}
                            className={`px-2.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition-all cursor-pointer ${
                              student.status === "justified"
                                ? "bg-blue-600 text-white shadow-xs font-black"
                                : "text-gray-500 hover:text-gray-900 hover:bg-white"
                            }`}
                          >
                            <FileText className="w-3 h-3" />
                            <span>Justifié</span>
                          </button>

                        </div>
                      </td>

                      {/* Remarques */}
                      <td className="py-3.5 px-4">
                        <input
                          type="text"
                          value={student.remarks}
                          onChange={(e) => handleSetRemarks(index, e.target.value)}
                          placeholder="Remarque..."
                          className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:border-[#2D0C4E] outline-none bg-white"
                        />
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="attendance"
        data={{
          branchName: branch?.name || "فرع الشلف - الشطية",
          branchCity: branch?.city || "الشلف",
          date: sessionDate,
          groupCode: currentSlot?.group_code || selectedGroupCode || "Fouj",
          subjectName: currentSlot?.subject_name || "اللغة الإنجليزية",
          teacherName: currentSlot?.teacher_name || "أستاذ المادة",
          roomName: currentSlot?.room_name || "قاعة 01",
          timeRange: currentSlot?.time_range || "09:00 - 11:00",
          sessionNumber: sessionNumber,
          themeNotes: themeNotes,
          students: students.map((s, idx) => ({
            order: idx + 1,
            matricule: s.student_matricule,
            name: s.student_name,
            phone: s.student_phone || "—",
            status: s.status,
            notes: s.remarks,
          })),
          supervisorName: userName || "مدير الفرع",
        }}
      />

    </div>
  );
};
