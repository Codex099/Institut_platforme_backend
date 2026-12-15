"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  Clock, 
  Plus, 
  Search, 
  CheckCircle2, 
  Users, 
  DoorOpen, 
  Calendar, 
  Edit3, 
  Trash2, 
  Filter, 
  Sparkles, 
  X, 
  Save, 
  GraduationCap,
  Building2
} from "lucide-react";
import { useBranchContext } from "@/lib/useBranchContext";
import { getAuthHeaders } from "@/lib/security";
import { BranchRoom } from "./BranchRoomsTab";

export interface BranchSlot {
  id: number;
  branch_id: number;
  day: string;
  weekday: number;
  group_code: string;
  subject_name: string;
  subject_category: string;
  teacher_name: string;
  teacher_id?: number | null;
  room_name: string;
  room_id?: number | null;
  start_time: string;
  end_time: string;
  time_range: string;
  enrolled_students: number;
  max_capacity: number;
  level_badge: string;
  duration_hours: number;
  is_active: boolean;
}

export const BranchSessionsTab: React.FC = () => {
  const { branch, branchId, isDirector, roleLabel } = useBranchContext();
  const [slots, setSlots] = useState<BranchSlot[]>([]);
  const [rooms, setRooms] = useState<BranchRoom[]>([]);
  const [teachersList, setTeachersList] = useState<{ id: string; name: string; roleBadge?: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [dayFilter, setDayFilter] = useState("ALL");
  const [roomFilter, setRoomFilter] = useState("ALL");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<BranchSlot | null>(null);

  // Form State for Add
  const [newGroupCode, setNewGroupCode] = useState("Fouj ENG-B2.1");
  const [newSubject, setNewSubject] = useState("اللغة الإنجليزية للأعمال");
  const [newCategory, setNewCategory] = useState("english");
  const [newTeacher, setNewTeacher] = useState("أستاذ معتمد");
  const [newRoom, setNewRoom] = useState("قاعة 1 (ابن خلدون)");
  const [newDay, setNewDay] = useState("samedi");
  const [newStartTime, setNewStartTime] = useState("13:30");
  const [newEndTime, setNewEndTime] = useState("15:30");
  const [newCapacity, setNewCapacity] = useState<number>(16);
  const [newEnrolled, setNewEnrolled] = useState<number>(0);
  const [newBadge, setNewBadge] = useState("B2.1");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchSlots = useCallback(async () => {
    if (!branchId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/v1/branch-portal/timetable-slots?branch_id=${branchId}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setSlots(data);
      }
    } catch {
      showToast("تعذر تحميل الحصص من الخادم.");
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  const fetchRooms = useCallback(async () => {
    if (!branchId) return;
    try {
      const res = await fetch(`/api/v1/branch-portal/rooms?branch_id=${branchId}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
        if (data.length > 0 && !newRoom) {
          setNewRoom(data[0].name);
        }
      }
    } catch {}
  }, [branchId, newRoom]);

  const fetchTeachers = useCallback(async () => {
    if (!branchId) return;
    try {
      const res = await fetch(`/api/v1/branch-portal/team?branch_id=${branchId}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setTeachersList(data);
          if (data.length > 0) {
            setNewTeacher(data[0].name);
          }
        }
      }
    } catch {}
  }, [branchId]);

  useEffect(() => {
    fetchSlots();
    fetchRooms();
    fetchTeachers();
  }, [fetchSlots, fetchRooms, fetchTeachers]);

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStartTime.trim() || !newEndTime.trim() || !newSubject.trim()) return;

    try {
      const res = await fetch("/api/v1/branch-portal/timetable-slots", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          branch_id: branchId,
          day: newDay,
          group_code: newGroupCode.trim(),
          subject_name: newSubject.trim(),
          subject_category: newCategory,
          teacher_name: newTeacher.trim(),
          room_name: newRoom.trim(),
          start_time: newStartTime.trim(),
          end_time: newEndTime.trim(),
          enrolled_students: Number(newEnrolled) || 0,
          max_capacity: Number(newCapacity) || 16,
          level_badge: newBadge.trim() || "B1",
        }),
      });

      if (res.ok) {
        showToast(`تمت برمجة وتسكين الحصة "${newSubject}" في قاعدة البيانات بنجاح! ⏰`);
        setIsAddModalOpen(false);
        fetchSlots();
      } else {
        showToast("تعذر حفظ الحصة في قاعدة البيانات.");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم.");
    }
  };

  const handleUpdateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot) return;

    try {
      const res = await fetch(`/api/v1/branch-portal/timetable-slots/${editingSlot.id}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          start_time: editingSlot.start_time,
          end_time: editingSlot.end_time,
          room_name: editingSlot.room_name,
          teacher_name: editingSlot.teacher_name,
          max_capacity: Number(editingSlot.max_capacity) || 16,
          enrolled_students: Number(editingSlot.enrolled_students) || 0,
          group_code: editingSlot.group_code,
          subject_name: editingSlot.subject_name,
          day: editingSlot.day,
          level_badge: editingSlot.level_badge,
        }),
      });

      if (res.ok) {
        showToast(`تم تحديث توقيت ومعلومات الحصة "${editingSlot.group_code}" بنجاح!`);
        setEditingSlot(null);
        fetchSlots();
      } else {
        showToast("تعذر تحديث الحصة.");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم.");
    }
  };

  const handleDeleteSlot = async (slotId: number, code: string) => {
    if (!confirm(`هل أنت متأكد من حذف الحصة "${code}" من داتابايز الفرع؟`)) return;

    try {
      const res = await fetch(`/api/v1/branch-portal/timetable-slots/${slotId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        showToast(`تم حذف الحصة "${code}" بنجاح.`);
        fetchSlots();
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم.");
    }
  };

  const dayNamesAr: Record<string, string> = {
    samedi: "السبت",
    dimanche: "الأحد",
    lundi: "الإثنين",
    mardi: "الثلاثاء",
    mercredi: "الأربعاء",
    jeudi: "الخميس",
    vendredi: "الجمعة",
  };

  const filteredSlots = slots.filter((s) => {
    const matchSearch =
      s.group_code.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      s.subject_name.includes(searchQuery.trim()) ||
      s.teacher_name.includes(searchQuery.trim()) ||
      s.room_name.includes(searchQuery.trim());
    if (!matchSearch) return false;
    if (dayFilter !== "ALL" && s.day !== dayFilter) return false;
    if (roomFilter !== "ALL" && !s.room_name.includes(roomFilter)) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2.5 border border-[#F6CF57] animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-purple-700" />
              <span>{branch?.name || "فرع المعهد المعتمد"}</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
              توقيت مرن وترتيب زمني تلقائي
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-900 text-[11px] font-black border border-purple-200">
              {roleLabel}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            برمجة وتعديل الحصص الأكاديمية (Academic Sessions & Time Slots)
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            كتابة توقيت بداية ونهاية كل حصة بدقة، رصد الأماكن الشاغرة في الأفواج، وترتيب الجداول حسب التوقيت الزمني.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNewGroupCode(`Fouj G-${slots.length + 1}`);
            setIsAddModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <Plus className="w-4 h-4 text-[#F6CF57]" />
          <span>برمجة حصة جديدة +</span>
        </button>
      </div>

      {/* 2. Search & Filters Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-purple-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute top-1/2 right-3 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث بالمادة، الأستاذ، الفوج، أو القاعة..."
            className="w-full pl-3 pr-9 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium outline-none focus:ring-2 focus:ring-[#2D0C4E]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto text-xs font-bold">
          <select
            value={dayFilter}
            onChange={(e) => setDayFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-right cursor-pointer"
          >
            <option value="ALL">كافة أيام الأسبوع</option>
            <option value="samedi">السبت</option>
            <option value="dimanche">الأحد</option>
            <option value="lundi">الإثنين</option>
            <option value="mardi">الثلاثاء</option>
            <option value="mercredi">الأربعاء</option>
            <option value="jeudi">الخميس</option>
            <option value="vendredi">الجمعة</option>
          </select>

          <select
            value={roomFilter}
            onChange={(e) => setRoomFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-right cursor-pointer"
          >
            <option value="ALL">كافة قاعات الفرع</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.name}>{r.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 3. Sessions List View with Vacancy Indicators */}
      {loading ? (
        <div className="p-12 text-center text-sm font-bold text-purple-900 bg-white rounded-3xl border border-purple-100">
          جاري تحميل الحصص المبرمجة بالداتابايز...
        </div>
      ) : filteredSlots.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-purple-100 space-y-3">
          <Clock className="w-12 h-12 text-gray-300 mx-auto" />
          <h4 className="font-black text-[#2D0C4E] text-base">لا توجد حصص مطابقة للفلاتر</h4>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            يمكنك النقر على &quot;برمجة حصة جديدة&quot; لتسجيل حصة بتوقيتها المرن.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSlots.map((slot) => {
            const vacant = Math.max(0, slot.max_capacity - slot.enrolled_students);
            const isFull = vacant === 0;
            const pct = Math.min(100, Math.round((slot.enrolled_students / (slot.max_capacity || 1)) * 100));

            return (
              <div
                key={slot.id}
                className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm hover:border-purple-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Time & Day */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-12 h-12 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] flex flex-col items-center justify-center font-black shadow-sm">
                    <span className="text-[11px] leading-tight">{dayNamesAr[slot.day] || slot.day}</span>
                    <Clock className="w-3.5 h-3.5 text-[#F6CF57] mt-0.5" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-[#2D0C4E] text-sm dir-ltr">
                        {slot.start_time} - {slot.end_time}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 font-bold">
                        {slot.duration_hours || 2} س
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-gray-500 mt-0.5">
                      {slot.room_name}
                    </div>
                  </div>
                </div>

                {/* Group & Teacher */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-[#2D0C4E] text-sm">
                      {slot.subject_name}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-mono text-[10px] font-black">
                      {slot.level_badge}
                    </span>
                    <span className="text-[11px] text-gray-400 font-mono font-bold">
                      ({slot.group_code})
                    </span>
                  </div>
                  <div className="text-xs text-purple-900 font-bold flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-purple-700" />
                    <span>الأستاذ المدرس: {slot.teacher_name}</span>
                  </div>
                </div>

                {/* Vacancy Progress & Seats */}
                <div className="w-full md:w-56 space-y-1.5 bg-[#FAF5FC] p-3 rounded-2xl border border-purple-50">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-gray-500">حالة المقاعد:</span>
                    <span className={`font-mono font-black ${isFull ? "text-rose-600" : "text-emerald-700"}`}>
                      {slot.enrolled_students} / {slot.max_capacity}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className={`h-full transition-all rounded-full ${
                        isFull ? "bg-rose-500" : pct > 75 ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-bold">
                    <span className={isFull ? "text-rose-600 font-black" : "text-emerald-700"}>
                      {isFull ? "الفوج مكتمل (0 شاغر)" : `متاح: ${vacant} مقاعد شاغرة`}
                    </span>
                    <span className="text-gray-400 font-mono">{pct}%</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                  <button
                    type="button"
                    onClick={() => setEditingSlot(slot)}
                    className="px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#2D0C4E] font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteSlot(slot.id, slot.group_code)}
                    className="px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Modal: Add New Session */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <h4 className="text-base font-black text-[#2D0C4E] flex items-center gap-2">
                <Clock className="w-5 h-5 text-purple-700" />
                <span>برمجة وتسكين حصة جديدة • {branch?.name}</span>
              </h4>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSlot} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">رمز الفوج الأكاديمي:</label>
                  <input
                    type="text"
                    required
                    value={newGroupCode}
                    onChange={(e) => setNewGroupCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">المستوى والرمز (Badge):</label>
                  <input
                    type="text"
                    required
                    placeholder="B1, B2.1, C1, A2..."
                    value={newBadge}
                    onChange={(e) => setNewBadge(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">المادة / اسم الدورة التدريبية:</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: الإنجليزية للأعمال أو الألمانية للمهنيين"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">الأستاذ المدرس (من قاعدة البيانات):</label>
                  <select
                    value={newTeacher}
                    onChange={(e) => setNewTeacher(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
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

                <div>
                  <label className="block font-black text-gray-700 mb-1">القاعة الدراسية المقترحة:</label>
                  <select
                    value={newRoom}
                    onChange={(e) => setNewRoom(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.name}>{r.name} (سعة: {r.capacity})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Day selection */}
              <div>
                <label className="block font-black text-gray-700 mb-1">يوم الحصة في الأسبوع (أيام الأسبوع السبعة):</label>
                <select
                  value={newDay}
                  onChange={(e) => setNewDay(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                >
                  <option value="samedi">السبت (Samedi)</option>
                  <option value="dimanche">الأحد (Dimanche)</option>
                  <option value="lundi">الإثنين (Lundi)</option>
                  <option value="mardi">الثلاثاء (Mardi)</option>
                  <option value="mercredi">الأربعاء (Mercredi)</option>
                  <option value="jeudi">الخميس (Jeudi)</option>
                  <option value="vendredi">الجمعة (Vendredi)</option>
                </select>
              </div>

              {/* User requirement 5: Flexible Start Time and End Time */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                <span className="font-black text-amber-950 block text-[11px]">
                  ⏰ التوقيت الزمني المرن للحصة (مرونة تامة دون قوالب جامدة):
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">بداية الحصة (كتابة أو اختيار):</label>
                    <input
                      type="text"
                      required
                      placeholder="08:30 أو 13:30"
                      value={newStartTime}
                      onChange={(e) => setNewStartTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white font-mono font-bold outline-none text-center"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">نهاية الحصة:</label>
                    <input
                      type="text"
                      required
                      placeholder="10:30 أو 15:30"
                      value={newEndTime}
                      onChange={(e) => setNewEndTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white font-mono font-bold outline-none text-center"
                    />
                  </div>
                </div>
              </div>

              {/* Capacity and Enrolled */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">الطاقة القصوى (المقاعد):</label>
                  <input
                    type="number"
                    min={4}
                    max={60}
                    required
                    value={newCapacity}
                    onChange={(e) => setNewCapacity(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">المسجلون حالياً:</label>
                  <input
                    type="number"
                    min={0}
                    max={newCapacity}
                    value={newEnrolled}
                    onChange={(e) => setNewEnrolled(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Clock className="w-4 h-4 text-[#F6CF57]" />
                  <span>تثبيت وبرمجة الحصة</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Modal: Edit Session */}
      {editingSlot && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <h4 className="text-base font-black text-[#2D0C4E] flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-purple-700" />
                <span>تعديل توقيت وشغور الحصة • {editingSlot.group_code}</span>
              </h4>
              <button onClick={() => setEditingSlot(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateSlot} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">بداية الحصة:</label>
                  <input
                    type="text"
                    required
                    value={editingSlot.start_time}
                    onChange={(e) => setEditingSlot({ ...editingSlot, start_time: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none text-center"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">نهاية الحصة:</label>
                  <input
                    type="text"
                    required
                    value={editingSlot.end_time}
                    onChange={(e) => setEditingSlot({ ...editingSlot, end_time: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">يوم الحصة في الأسبوع:</label>
                  <select
                    value={editingSlot.day}
                    onChange={(e) => setEditingSlot({ ...editingSlot, day: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  >
                    <option value="samedi">السبت (Samedi)</option>
                    <option value="dimanche">الأحد (Dimanche)</option>
                    <option value="lundi">الإثنين (Lundi)</option>
                    <option value="mardi">الثلاثاء (Mardi)</option>
                    <option value="mercredi">الأربعاء (Mercredi)</option>
                    <option value="jeudi">الخميس (Jeudi)</option>
                    <option value="vendredi">الجمعة (Vendredi)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">القاعة الدراسية:</label>
                  <select
                    value={editingSlot.room_name}
                    onChange={(e) => setEditingSlot({ ...editingSlot, room_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.name}>{r.name} (سعة: {r.capacity})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">الأستاذ المدرس (من قاعدة البيانات):</label>
                <select
                  value={editingSlot.teacher_name}
                  onChange={(e) => setEditingSlot({ ...editingSlot, teacher_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                >
                  {teachersList.length === 0 ? (
                    <option value={editingSlot.teacher_name}>{editingSlot.teacher_name}</option>
                  ) : (
                    teachersList.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name} {t.roleBadge ? `(${t.roleBadge})` : ""}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">المقاعد الشاغرة / المسجلين:</label>
                  <input
                    type="number"
                    min={0}
                    value={editingSlot.enrolled_students}
                    onChange={(e) => setEditingSlot({ ...editingSlot, enrolled_students: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">الطاقة الاستيعابية القصوى:</label>
                  <input
                    type="number"
                    min={4}
                    value={editingSlot.max_capacity}
                    onChange={(e) => setEditingSlot({ ...editingSlot, max_capacity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingSlot(null)}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4 text-[#F6CF57]" />
                  <span>حفظ التعديلات في الداتابايز</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
