"use client";

import React, { useState, useEffect } from "react";
import { X, CheckCircle2, ShieldCheck, Clock, Calendar, Users, Save, Sparkles, Plus, Trash2 } from "lucide-react";
import { useBranchContext } from "@/lib/useBranchContext";
import { usePortalLanguage } from "@/lib/usePortalLanguage";
import { TimetableSlot } from "@/lib/branch-portal-data";

interface AddGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSlot?: (newSlot: TimetableSlot) => void;
  onSuccess?: () => void;
  branches?: { id: number; name: string; city?: string }[];
}

interface TeacherOption {
  id: string | number;
  name: string;
  role?: string;
  roleBadge?: string;
}

interface DaySchedule {
  day: string;
  startTime: string;
  endTime: string;
}

const WEEK_DAYS = [
  { code: "samedi", nameAr: "السبت", nameEn: "Saturday" },
  { code: "dimanche", nameAr: "الأحد", nameEn: "Sunday" },
  { code: "lundi", nameAr: "الإثنين", nameEn: "Monday" },
  { code: "mardi", nameAr: "الثلاثاء", nameEn: "Tuesday" },
  { code: "mercredi", nameAr: "الأربعاء", nameEn: "Wednesday" },
  { code: "jeudi", nameAr: "الخميس", nameEn: "Thursday" },
  { code: "vendredi", nameAr: "الجمعة", nameEn: "Friday" },
];

export const AddGroupModal: React.FC<AddGroupModalProps> = ({
  isOpen,
  onClose,
  onAddSlot,
  onSuccess,
  branches: branchesProp,
}) => {
  const { branch, branchId, userRole, allBranches } = useBranchContext();
  const { isEN, dir } = usePortalLanguage();

  const isSuperAdmin = userRole === "super_admin";
  const [selectedBranchId, setSelectedBranchId] = useState<number>(branchId || 1);
  const [availableBranches, setAvailableBranches] = useState<{ id: number; name: string; city?: string }[]>([]);

  useEffect(() => {
    if (branchId && !isSuperAdmin) {
      setSelectedBranchId(branchId);
    }
  }, [branchId, isSuperAdmin]);

  useEffect(() => {
    if (!isOpen) return;
    if (branchesProp && branchesProp.length > 0) {
      setAvailableBranches(branchesProp);
      if (!selectedBranchId) setSelectedBranchId(branchesProp[0].id);
      return;
    }
    if (allBranches && allBranches.length > 0) {
      setAvailableBranches(allBranches);
      return;
    }
    if (isSuperAdmin) {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
      const authHdr: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      fetch("/api/v1/branches", { headers: authHdr })
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setAvailableBranches(data);
            setSelectedBranchId((prev) => prev || data[0].id);
          }
        })
        .catch(() => {});
    }
  }, [isOpen, branchesProp, allBranches, isSuperAdmin, selectedBranchId]);

  const effectiveBranchId = isSuperAdmin ? (selectedBranchId || branchId || 1) : (branchId || 1);

  const [groupName, setGroupName] = useState("الإنجليزية للأعمال - B2.1");
  const [language, setLanguage] = useState("english");
  const [teacher, setTeacher] = useState("");
  const [capacity, setCapacity] = useState(16);
  const [saving, setSaving] = useState(false);

  // Dynamic schedules for each selected day (Requirement 4)
  const [schedules, setSchedules] = useState<DaySchedule[]>([
    { day: "dimanche", startTime: "14:00", endTime: "16:00" },
    { day: "mardi", startTime: "16:30", endTime: "18:30" },
  ]);

  // Dynamic database options
  const [teachersList, setTeachersList] = useState<TeacherOption[]>([]);
  const [subjectsList, setSubjectsList] = useState<{ id: number; name: string; code: string; cycle: string }[]>([]);

  useEffect(() => {
    if (!isOpen || !effectiveBranchId) return;
    const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
    const authHdr: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

    // Fetch real staff/teachers of this branch from DB
    fetch(`/api/v1/branch-portal/team?branch_id=${effectiveBranchId}`, { headers: authHdr })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: any[]) => {
        if (Array.isArray(data) && data.length > 0) {
          const tOnly = data.filter((m) => m.role.includes("أستاذ") || m.role.includes("كادر") || m.role.includes("مدير"));
          const list = tOnly.length > 0 ? tOnly : data;
          setTeachersList(list);
          setTeacher(list[0].name);
        }
      })
      .catch(() => {});

    // Fetch available subjects & languages from database
    fetch("/api/v1/subjects", { headers: authHdr })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
        if (items.length > 0) {
          setSubjectsList(items);
          setLanguage(items[0].code || items[0].name);
        }
      })
      .catch(() => {});
  }, [isOpen, effectiveBranchId]);

  if (!isOpen) return null;

  const toggleDay = (dayCode: string) => {
    const exists = schedules.some((s) => s.day === dayCode);
    if (exists) {
      if (schedules.length === 1) {
        alert("يجب اختيار يوم واحد على الأقل للفوج الدراسي.");
        return;
      }
      setSchedules(schedules.filter((s) => s.day !== dayCode));
    } else {
      setSchedules([
        ...schedules,
        {
          day: dayCode,
          startTime: "14:00",
          endTime: "16:00",
        },
      ]);
    }
  };

  const updateScheduleTime = (dayCode: string, field: "startTime" | "endTime", val: string) => {
    setSchedules((prev) =>
      prev.map((s) => (s.day === dayCode ? { ...s, [field]: val } : s))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (schedules.length === 0) {
      alert("يرجى اختيار يوم واحد على الأقل وتحديد توقيت الحصة.");
      return;
    }

    setSaving(true);

    const groupCode = `Fouj-${groupName.slice(0, 8).trim()}-${Math.floor(10 + Math.random() * 90)}`;

    const slotsPayload = schedules.map((sch) => {
      return {
        branch_id: effectiveBranchId,
        day: sch.day,
        group_code: groupCode,
        subject_name: groupName.trim(),
        subject_category: language,
        teacher_name: teacher.trim() || "أستاذ معتمد",
        room_name: "—",
        start_time: sch.startTime.trim(),
        end_time: sch.endTime.trim(),
        time_range: `${sch.startTime.trim()} - ${sch.endTime.trim()}`,
        enrolled_students: 0,
        max_capacity: capacity,
        level_badge: "",
      };
    });

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch("/api/v1/branch-portal/timetable-slots/batch", {
        method: "POST",
        headers,
        body: JSON.stringify({ slots: slotsPayload }),
      });

      if (res.ok) {
        if (onSuccess) onSuccess();
        onClose();
      } else {
        const errData = await res.json().catch(() => null);
        alert(errData?.detail || errData?.message || "تعذر حفظ وتسكين الفوج بالداتابايز.");
      }
    } catch {
      alert("خطأ في الاتصال بالخادم.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in" dir="rtl">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 border border-purple-100 space-y-5 text-right overflow-y-auto max-h-[92vh]">
        
        {/* ترويسة المودال */}
        <div className="flex items-center justify-between pb-3 border-b border-purple-100">
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="text-right">
            <div className="flex items-center gap-2 justify-end mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-[#2D0C4E] text-[10px] font-black">
                {branch?.name || "فرع المعهد"}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                مربوط بالداتابايز الحية
              </span>
            </div>
            <h3 className="text-lg font-black text-[#2D0C4E]">
              إضافة وبرمجة فوج وحصص أسبوعية جديدة
            </h3>
            <p className="text-xs text-gray-500 font-medium">
              تحديد أيام الأسبوع السبعة بحرية، مع تخصيص توقيت مستقل لكل يوم دون تقييد
            </p>
          </div>
        </div>

        {/* نموذج الإدخال */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold text-gray-700" dir={dir}>

          {isSuperAdmin && (
            <div>
              <label className="block mb-1 text-gray-800">
                {isEN ? "Target Branch *" : "الفرع المعني بالفوج *"}
              </label>
              <select
                value={effectiveBranchId}
                onChange={(e) => setSelectedBranchId(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-xs outline-none"
              >
                {availableBranches.length > 0 ? (
                  availableBranches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} {b.city ? `(${b.city})` : ""}
                    </option>
                  ))
                ) : (
                  <option value={effectiveBranchId}>
                    {branch?.name || (isEN ? `Branch #${effectiveBranchId}` : `الفرع #${effectiveBranchId}`)}
                  </option>
                )}
              </select>
            </div>
          )}
          
          {/* 1. اسم الفوج */}
          <div>
            <label className="block mb-1 text-gray-800">
              {isEN ? "Group Name *" : "اسم الفوج *"}
            </label>
            <input
              type="text"
              required
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder={isEN ? "e.g. Business English - B2.1" : "مثال: الإنجليزية للأعمال - B2.1"}
              className={`w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 focus:bg-white ${
                isEN ? "text-left" : "text-right"
              } font-bold text-xs sm:text-sm focus:ring-2 focus:ring-[#2D0C4E] outline-none`}
            />
          </div>

          {/* 2. المسار واللغة التدريسية + الأستاذ المعتمد */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-gray-800">
                المسار واللغة / المادة التدريسية:
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-right text-xs outline-none"
              >
                {subjectsList.length > 0 ? (
                  subjectsList.map((subj) => (
                    <option key={subj.id} value={subj.code || subj.name}>
                      {subj.name} ({subj.code})
                    </option>
                  ))
                ) : (
                  <>
                    <option value="english">اللغة الإنجليزية (English Language)</option>
                    <option value="french">اللغة الفرنسية (Langue Française)</option>
                    <option value="german">اللغة الألمانية (Deutsch)</option>
                    <option value="spanish">اللغة الإسبانية (Español)</option>
                    <option value="turkish">اللغة التركية (Türkçe)</option>
                    <option value="italian">اللغة الإيطالية (Italiano)</option>
                    <option value="tutoring">دروس الدعم المدرسي (Tutoring)</option>
                  </>
                )}
              </select>
            </div>

            {/* الأستاذ المدرس من قاعدة البيانات */}
            <div>
              <label className="block mb-1 text-gray-800">
                الأستاذ المدرس (من قاعدة البيانات الحية):
              </label>
              <select
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-right text-xs outline-none"
              >
                {teachersList.length === 0 ? (
                  <option value="أستاذ معتمد">أستاذ معتمد بالمعهد</option>
                ) : (
                  teachersList.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name} {t.roleBadge ? `(${t.roleBadge})` : ""}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* 3. الطاقة الاستيعابية القصوى */}
          <div>
            <label className="block mb-1 text-gray-800">
              الطاقة الاستيعابية القصوى (عدد المقاعد):
            </label>
            <input
              type="number"
              min={1}
              max={500}
              value={capacity}
              onChange={(e) => setCapacity(Math.max(1, Number(e.target.value)))}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-mono font-bold text-xs outline-none text-center"
            />
          </div>

          {/* 4. اختيار أيام الأسبوع السبعة بحرية (Requirement 4) */}
          <div className="pt-2">
            <label className="block mb-1.5 text-gray-800 font-black">
              أيام دراسة الفوج في الأسبوع (اختر يوماً أو يومين أو ثلاثة أو أكثر):
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {WEEK_DAYS.map((day) => {
                const isSelected = schedules.some((s) => s.day === day.code);
                return (
                  <button
                    key={day.code}
                    type="button"
                    onClick={() => toggleDay(day.code)}
                    className={`py-2 px-1 rounded-xl border text-center transition-all cursor-pointer font-black text-xs ${
                      isSelected
                        ? "bg-[#2D0C4E] text-[#F6CF57] border-[#2D0C4E] shadow-xs scale-102"
                        : "bg-gray-50 hover:bg-gray-100 text-gray-600 border-gray-200"
                    }`}
                  >
                    <span>{isEN ? day.nameEn : day.nameAr}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. ضبط أوقات الحصص المستقلة لكل يوم مختار (Requirement 4 Flexibility) */}
          <div className="bg-purple-50/70 p-4 rounded-2xl border border-purple-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-black text-xs text-[#2D0C4E] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-purple-700" />
                <span>
                  {isEN
                    ? `Configure Schedule for Each Selected Day (${schedules.length} sessions/week):`
                    : `برمجة التوقيت المستقل لكل يوم مختار (${schedules.length} حصص بالأسبوع):`}
                </span>
              </span>
            </div>

            <div className="space-y-2">
              {schedules.map((sch) => {
                const dayObj = WEEK_DAYS.find((d) => d.code === sch.day);
                return (
                  <div
                    key={sch.day}
                    className="bg-white p-3 rounded-xl border border-purple-100 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-lg bg-[#2D0C4E] text-[#F6CF57] font-black text-xs min-w-[70px] text-center">
                        {(isEN ? dayObj?.nameEn : dayObj?.nameAr) || sch.day}
                      </span>
                      <span className="text-[11px] text-gray-500 font-bold">
                        {isEN ? "Session Time:" : "توقيت الحصة:"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-gray-400">{isEN ? "From:" : "من:"}</span>
                        <input
                          type="text"
                          required
                          value={sch.startTime}
                          onChange={(e) => updateScheduleTime(sch.day, "startTime", e.target.value)}
                          placeholder="14:00"
                          className="w-20 px-2 py-1.5 rounded-lg border border-gray-200 bg-gray-50 font-mono font-bold text-xs text-center outline-none focus:border-purple-600 focus:bg-white"
                        />
                      </div>

                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-gray-400">{isEN ? "To:" : "إلى:"}</span>
                        <input
                          type="text"
                          required
                          value={sch.endTime}
                          onChange={(e) => updateScheduleTime(sch.day, "endTime", e.target.value)}
                          placeholder="16:00"
                          className="w-20 px-2 py-1.5 rounded-lg border border-gray-200 bg-gray-50 font-mono font-bold text-xs text-center outline-none focus:border-purple-600 focus:bg-white"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* زر الحفظ */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] disabled:opacity-60 text-[#F6CF57] font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>
                {saving
                  ? isEN
                    ? "Scheduling & Saving..."
                    : "جاري البرمجة والحفظ بالداتابايز..."
                  : isEN
                    ? `Schedule & Save Group (${schedules.length} weekly sessions)`
                    : `تسكين وبرمجة الفوج (${schedules.length} حصص أسبوعية)`}
              </span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
