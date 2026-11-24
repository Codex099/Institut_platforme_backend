"use client";

import React, { useState, useEffect } from "react";
import { X, CheckCircle2, ShieldCheck, Clock, Calendar, Users, DoorOpen, Save, Sparkles, Plus, Trash2 } from "lucide-react";
import { useBranchContext } from "@/lib/useBranchContext";
import { TimetableSlot } from "@/lib/branch-portal-data";

interface AddGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSlot?: (newSlot: TimetableSlot) => void;
  onSuccess?: () => void;
}

interface TeacherOption {
  id: string | number;
  name: string;
  role?: string;
  roleBadge?: string;
}

interface RoomOption {
  id: number;
  name: string;
  capacity: number;
}

const WEEK_DAYS = [
  { code: "samedi", nameAr: "السبت" },
  { code: "dimanche", nameAr: "الأحد" },
  { code: "lundi", nameAr: "الإثنين" },
  { code: "mardi", nameAr: "الثلاثاء" },
  { code: "mercredi", nameAr: "الأربعاء" },
  { code: "jeudi", nameAr: "الخميس" },
  { code: "vendredi", nameAr: "الجمعة" },
];

interface DaySchedule {
  day: string;
  startTime: string;
  endTime: string;
  roomName: string;
}

export const AddGroupModal: React.FC<AddGroupModalProps> = ({
  isOpen,
  onClose,
  onAddSlot,
  onSuccess,
}) => {
  const { branch, branchId } = useBranchContext();

  const [groupName, setGroupName] = useState("الإنجليزية للأعمال - B2.1");
  const [language, setLanguage] = useState("english");
  const [levelBadge, setLevelBadge] = useState("B2.1");
  const [teacher, setTeacher] = useState("");
  const [defaultRoom, setDefaultRoom] = useState("");
  const [capacity, setCapacity] = useState(16);
  const [saving, setSaving] = useState(false);

  // Dynamic schedules for each selected day (Requirement 4)
  const [schedules, setSchedules] = useState<DaySchedule[]>([
    { day: "dimanche", startTime: "14:00", endTime: "16:00", roomName: "" },
    { day: "mardi", startTime: "16:30", endTime: "18:30", roomName: "" },
  ]);

  // Dynamic database options
  const [teachersList, setTeachersList] = useState<TeacherOption[]>([]);
  const [roomsList, setRoomsList] = useState<RoomOption[]>([]);

  useEffect(() => {
    if (!isOpen || !branchId) return;

    // Fetch real staff/teachers of this branch from DB
    fetch(`/api/v1/branch-portal/team?branch_id=${branchId}`)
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

    // Fetch live rooms for this branch
    fetch(`/api/v1/branch-portal/rooms?branch_id=${branchId}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: RoomOption[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setRoomsList(data);
          setDefaultRoom(data[0].name);
          setCapacity(data[0].capacity || 16);
        }
      })
      .catch(() => {});
  }, [isOpen, branchId]);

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
          roomName: defaultRoom || (roomsList[0]?.name ?? "قاعة 1"),
        },
      ]);
    }
  };

  const updateScheduleTime = (dayCode: string, field: "startTime" | "endTime" | "roomName", val: string) => {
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
      const roomToUse = sch.roomName || defaultRoom || (roomsList[0]?.name ?? "قاعة 1");
      return {
        branch_id: branchId,
        day: sch.day,
        group_code: groupCode,
        subject_name: groupName.trim(),
        subject_category: language,
        teacher_name: teacher.trim() || "أستاذ معتمد",
        room_name: roomToUse,
        start_time: sch.startTime.trim(),
        end_time: sch.endTime.trim(),
        time_range: `${sch.startTime.trim()} - ${sch.endTime.trim()}`,
        enrolled_students: 0,
        max_capacity: capacity,
        level_badge: levelBadge.trim() || "B2",
      };
    });

    try {
      const res = await fetch("/api/v1/branch-portal/timetable-slots/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slots: slotsPayload }),
      });

      if (res.ok) {
        if (onSuccess) onSuccess();
        onClose();
      } else {
        alert("تعذر حفظ وتسكين الفوج بالداتابايز.");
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
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold text-gray-700">
          
          {/* 1. مسمى الفوج والمستوى */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block mb-1 text-gray-800">
                مسمى الفوج أو المادة التدريسية:
              </label>
              <input
                type="text"
                required
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 focus:bg-white text-right font-bold text-xs sm:text-sm focus:ring-2 focus:ring-[#2D0C4E] outline-none"
              />
            </div>
            <div>
              <label className="block mb-1 text-gray-800">
                المستوى الدراسي (Badge):
              </label>
              <input
                type="text"
                value={levelBadge}
                onChange={(e) => setLevelBadge(e.target.value)}
                placeholder="A1, B2, C1..."
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-mono font-bold text-xs sm:text-sm outline-none text-center"
              />
            </div>
          </div>

          {/* 2. المسار واللغة التدريسية + الأستاذ المعتمد */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-gray-800">
                المسار واللغة التدريسية:
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-right text-xs outline-none"
              >
                <option value="english">اللغة الإنجليزية (English Language)</option>
                <option value="french">اللغة الفرنسية (Langue Française)</option>
                <option value="german">اللغة الألمانية (Deutsch)</option>
                <option value="spanish">اللغة الإسبانية (Español)</option>
                <option value="turkish">اللغة التركية (Türkçe)</option>
                <option value="italian">اللغة الإيطالية (Italiano)</option>
                <option value="tutoring">دروس الدعم المدرسي (Tutoring)</option>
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

          {/* 3. القاعة الافتراضية والسعة القصوى */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-gray-800">
                القاعة الدراسية الأساسية:
              </label>
              <select
                value={defaultRoom}
                onChange={(e) => {
                  setDefaultRoom(e.target.value);
                  const selectedR = roomsList.find((r) => r.name === e.target.value);
                  if (selectedR) setCapacity(selectedR.capacity);
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-right text-xs outline-none"
              >
                {roomsList.length === 0 ? (
                  <option value="قاعة تدريس 1">قاعة تدريس 1 (سعة: 16 مقعد)</option>
                ) : (
                  roomsList.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name} (سعة: {r.capacity} مقعد)
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block mb-1 text-gray-800">
                الطاقة الاستيعابية القصوى (عدد المقاعد):
              </label>
              <input
                type="number"
                min={5}
                max={50}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-mono font-bold text-xs outline-none text-center"
              />
            </div>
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
                    <span>{day.nameAr}</span>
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
                <span>برمجة التوقيت المستقل لكل يوم مختار ({schedules.length} حصص بالأسبوع):</span>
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
                        {dayObj?.nameAr || sch.day}
                      </span>
                      <span className="text-[11px] text-gray-500 font-bold">توقيت الحصة:</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-gray-400">من:</span>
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
                        <span className="text-[10px] text-gray-400">إلى:</span>
                        <input
                          type="text"
                          required
                          value={sch.endTime}
                          onChange={(e) => updateScheduleTime(sch.day, "endTime", e.target.value)}
                          placeholder="16:00"
                          className="w-20 px-2 py-1.5 rounded-lg border border-gray-200 bg-gray-50 font-mono font-bold text-xs text-center outline-none focus:border-purple-600 focus:bg-white"
                        />
                      </div>

                      {/* اختياري: تخصيص القاعة للحصة */}
                      {roomsList.length > 0 && (
                        <select
                          value={sch.roomName || defaultRoom}
                          onChange={(e) => updateScheduleTime(sch.day, "roomName", e.target.value)}
                          className="px-2 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-[11px] font-bold outline-none"
                        >
                          {roomsList.map((r) => (
                            <option key={r.id} value={r.name}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      )}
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
              <span>{saving ? "جاري البرمجة والحفظ بالداتابايز..." : `تسكين وبرمجة الفوج (${schedules.length} حصص أسبوعية)`}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
