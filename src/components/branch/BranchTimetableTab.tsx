"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  Calendar, 
  Clock, 
  Plus, 
  Printer, 
  Search, 
  CheckCircle2, 
  Users, 
  DoorOpen, 
  Edit3, 
  Trash2,
  Sparkles,
  Building2,
  Check
} from "lucide-react";
import { useBranchContext } from "@/lib/useBranchContext";
import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";
import { AddGroupModal } from "@/components/branch/AddGroupModal";
import { BranchRoom } from "./BranchRoomsTab";
import { BranchSlot } from "./BranchSessionsTab";

export const BranchTimetableTab: React.FC = () => {
  const { branch, branchId, isDirector, roleLabel } = useBranchContext();
  const [slots, setSlots] = useState<BranchSlot[]>([]);
  const [rooms, setRooms] = useState<BranchRoom[]>([]);
  const [subjectColors, setSubjectColors] = useState<Record<string, { bgClass: string; color: string }>>({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoom, setSelectedRoom] = useState<string>("ALL");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("ALL");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchTimetableData = useCallback(async () => {
    if (!branchId) return;
    try {
      setLoading(true);
      const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

      const [slotsRes, roomsRes, colorsRes] = await Promise.all([
        fetch(`/api/v1/branch-portal/timetable-slots?branch_id=${branchId}`, { headers }),
        fetch(`/api/v1/branch-portal/rooms?branch_id=${branchId}`, { headers }),
        fetch("/api/v1/branch-portal/subject-colors", { headers }),
      ]);

      if (slotsRes.ok) {
        const slotsData = await slotsRes.json();
        setSlots(slotsData);
      }
      if (roomsRes.ok) {
        const roomsData = await roomsRes.json();
        setRooms(roomsData);
      }
      if (colorsRes.ok) {
        const colorsData: any[] = await colorsRes.json();
        const map: Record<string, { bgClass: string; color: string }> = {};
        colorsData.forEach((c) => {
          map[c.code] = { bgClass: c.bgClass, color: c.color };
        });
        setSubjectColors(map);
      }
    } catch {
      showToast("تعذر تحميل بيانات الجدول من الداتابايز.");
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    fetchTimetableData();
  }, [fetchTimetableData]);

  const handleDeleteSlot = async (id: number, groupCode: string) => {
    if (confirm(`هل أنت متأكد من حذف وإلغاء الفوج "${groupCode}" من جدول فرع ${branch?.name}؟`)) {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
        const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await fetch(`/api/v1/branch-portal/timetable-slots/${id}`, { method: "DELETE", headers });
        if (res.ok) {
          setSlots((prev) => prev.filter((s) => s.id !== id));
          showToast(`تم حذف وإلغاء الفوج "${groupCode}" من جدول الأسبوع.`);
        }
      } catch {
        showToast("خطأ في الاتصال بالخادم.");
      }
    }
  };

  const handleEditSlotRoom = async (slot: BranchSlot) => {
    const newRoom = prompt("تعديل القاعة للفوج:", slot.room_name);
    if (newRoom && newRoom.trim() !== slot.room_name) {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (token) headers.Authorization = `Bearer ${token}`;
        const res = await fetch(`/api/v1/branch-portal/timetable-slots/${slot.id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({ room_name: newRoom.trim() }),
        });
        if (res.ok) {
          setSlots((prev) => prev.map((s) => (s.id === slot.id ? { ...s, room_name: newRoom.trim() } : s)));
          showToast(`تم تغيير القاعة إلى: ${newRoom.trim()}`);
        }
      } catch {
        showToast("تعذر التعديل.");
      }
    }
  };

  const days: { id: string; labelAr: string; labelFr: string }[] = [
    { id: "samedi", labelAr: "السبت", labelFr: "Samedi" },
    { id: "dimanche", labelAr: "الأحد", labelFr: "Dimanche" },
    { id: "lundi", labelAr: "الإثنين", labelFr: "Lundi" },
    { id: "mardi", labelAr: "الثلاثاء", labelFr: "Mardi" },
    { id: "mercredi", labelAr: "الأربعاء", labelFr: "Mercredi" },
    { id: "jeudi", labelAr: "الخميس", labelFr: "Jeudi" },
    { id: "vendredi", labelAr: "الجمعة", labelFr: "Vendredi" },
  ];

  // Filter slots
  const filteredSlots = slots.filter((slot) => {
    const matchesSearch =
      slot.group_code.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      slot.subject_name.includes(searchQuery.trim()) ||
      slot.teacher_name.includes(searchQuery.trim());
    if (!matchesSearch) return false;
    if (selectedRoom !== "ALL" && !slot.room_name.includes(selectedRoom)) return false;
    if (selectedLanguage !== "ALL" && slot.subject_category !== selectedLanguage) return false;
    return true;
  });

  const totalWeeklyHours = slots.reduce((acc, s) => acc + (s.duration_hours || 2), 0);
  const activeTeachersCount = new Set(slots.map((s) => s.teacher_name)).size;
  const utilizedRoomsCount = new Set(slots.map((s) => s.room_name)).size;

  return (
    <div className="space-y-6">
      
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-purple-700" />
              <span>{branch?.name || "فرع المعهد المعتمد"}</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
              الجدول الحي المعتمد بقاعدة البيانات
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-black">
              {roleLabel}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            الجدول الأسبوعي العام للأفواج وتوزيع القاعات
          </h2>
          <p className="text-xs sm:text-sm text-[#705886] font-medium mt-1">
            عرض الأجندة الزمنية الموحدة للحصص وتوزيع القاعات بشكل تفاعلي ومنع أي تعارض زمني أو مكاني
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] text-xs font-black shadow-md flex items-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 text-[#F6CF57]" />
            <span>إنشاء فوج أو حصة +</span>
          </button>

          <button
            type="button"
            onClick={() => showToast(`قاعات فرع ${branch?.name} (${rooms.length} قاعة) مراقبة ومتاحة للحصص.`)}
            className="px-4 py-2.5 rounded-full border border-purple-200 bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <DoorOpen className="w-3.5 h-3.5 text-purple-700" />
            <span>شواغر القاعات ({rooms.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="px-4 py-2.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة الجدول A4</span>
          </button>
        </div>
      </div>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Weekly Sessions */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-gray-500 font-bold block mb-1">الحصص المبرمجة</span>
            <span className="text-2xl font-black text-[#2D0C4E] font-mono">{filteredSlots.length} حصة</span>
            <span className="text-[10px] text-purple-700 font-bold block mt-1">موزعة على 6 أيام</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-purple-50 text-[#2D0C4E] flex items-center justify-center">
            <Calendar className="w-5 h-5 text-[#8957BD]" />
          </div>
        </div>

        {/* Weekly Hours */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-gray-500 font-bold block mb-1">الحجم الساعي</span>
            <span className="text-2xl font-black text-[#2D0C4E] font-mono">{totalWeeklyHours} ساعة</span>
            <span className="text-[10px] text-emerald-700 font-bold block mt-1">تدريس فعلي بالفرع</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Clock className="w-5 h-5 text-emerald-600" />
          </div>
        </div>

        {/* Programmed Teachers */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-gray-500 font-bold block mb-1">الأساتذة المبرمجون</span>
            <span className="text-2xl font-black text-[#2D0C4E] font-mono">{activeTeachersCount} أستاذ</span>
            <span className="text-[10px] text-amber-700 font-bold block mt-1">جداول منسقة</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-900 flex items-center justify-center">
            <Users className="w-5 h-5 text-[#D97706]" />
          </div>
        </div>

        {/* Utilized Rooms */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-gray-500 font-bold block mb-1">القاعات المستغلة</span>
            <span className="text-2xl font-black text-emerald-700 font-mono">
              {utilizedRoomsCount} / {rooms.length || 4} قاعة
            </span>
            <span className="text-[10px] text-purple-700 font-bold block mt-1">كفاءة تشغيلية</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-purple-50 text-[#2D0C4E] flex items-center justify-center">
            <DoorOpen className="w-5 h-5 text-[#8957BD]" />
          </div>
        </div>
      </div>

      {/* 3. Search and Filters Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-purple-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute top-1/2 right-3 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث عن فوج، مادة، أستاذ أو قاعة..."
            className="w-full pl-3 pr-9 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-right font-medium focus:ring-2 focus:ring-[#2D0C4E] outline-none"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto text-xs font-bold">
          {/* Room Filter */}
          <select
            value={selectedRoom}
            onChange={(e) => setSelectedRoom(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-right cursor-pointer outline-none"
          >
            <option value="ALL">كافة قاعات الفرع ({rooms.length})</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.name}>{r.name} (سعة: {r.capacity})</option>
            ))}
          </select>

          {/* Subject Filter */}
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-right cursor-pointer outline-none"
          >
            <option value="ALL">كافة المواد والمسارات</option>
            <option value="english">اللغة الإنجليزية</option>
            <option value="french">اللغة الفرنسية</option>
            <option value="german">اللغة الألمانية</option>
            <option value="spanish">اللغة الإسبانية</option>
            <option value="turkish">اللغة التركية</option>
            <option value="tutoring">دروس الدعم</option>
          </select>
        </div>
      </div>

      {/* 4. Weekly Columns Grid (All 7 Days of the Week) */}
      <div className="bg-[#19082A] p-5 sm:p-6 rounded-3xl shadow-xl overflow-x-auto">
        <div className="min-w-[1100px] grid grid-cols-7 gap-3">
          {days.map((day) => {
            const daySlots = filteredSlots
              .filter((s) => s.day === day.id)
              .sort((a, b) => a.start_time.localeCompare(b.start_time));

            return (
              <div key={day.id} className="space-y-3">
                
                {/* Day Header */}
                <div className="bg-[#2D0C4E] text-white p-3 rounded-2xl text-center border border-white/10 shadow-sm">
                  <span className="font-black text-xs block">{day.labelAr}</span>
                  <span className="text-[10px] text-purple-200 font-mono">{day.labelFr}</span>
                  <span className="mt-1 inline-block px-2 py-0.5 rounded-full bg-white/10 text-[#F6CF57] text-[10px] font-bold">
                    {daySlots.length} حصص
                  </span>
                </div>

                {/* Slots in Day */}
                <div className="space-y-2.5">
                  {daySlots.map((slot) => {
                    const vacant = Math.max(0, slot.max_capacity - slot.enrolled_students);
                    const isFull = vacant === 0;

                    // Get customized color style from subject_colors
                    const customStyle = subjectColors[slot.subject_category];
                    const catBg = customStyle?.bgClass || (
                      slot.subject_category === "english" ? "border-sky-500/40 bg-sky-950/40 text-sky-100" :
                      slot.subject_category === "french" ? "border-purple-500/40 bg-purple-950/40 text-purple-100" :
                      slot.subject_category === "german" ? "border-amber-500/40 bg-amber-950/40 text-amber-100" :
                      "border-emerald-500/40 bg-emerald-950/40 text-emerald-100"
                    );

                    return (
                      <div
                        key={slot.id}
                        className={`p-3 rounded-2xl border transition-all text-xs space-y-1.5 shadow-sm hover:scale-[1.02] cursor-pointer ${catBg}`}
                      >
                        {/* Time & Badge */}
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="font-mono text-[#F6CF57] font-black">
                            {slot.start_time} - {slot.end_time}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-md bg-white/15 text-[10px] font-mono">
                            {slot.level_badge}
                          </span>
                        </div>

                        {/* Group Title */}
                        <h5 className="font-black text-xs text-white leading-snug">
                          {slot.subject_name}
                        </h5>

                        {/* Teacher */}
                        <p className="text-[10px] text-gray-300 font-medium">
                          {slot.teacher_name}
                        </p>

                        {/* Room & Vacancy Seats */}
                        <div className="pt-1.5 border-t border-white/10 flex items-center justify-between text-[10px]">
                          <span className="text-gray-300">{slot.room_name}</span>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-1.5 py-0.5 rounded-md font-mono font-bold ${
                                isFull ? "bg-rose-500/40 text-rose-200" : "bg-emerald-500/30 text-emerald-200"
                              }`}
                              title={isFull ? "الفوج مكتمل" : `شاغر: ${vacant} مقاعد`}
                            >
                              {slot.enrolled_students}/{slot.max_capacity}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleEditSlotRoom(slot); }}
                              className="p-1 rounded hover:bg-white/20 text-purple-200 hover:text-white"
                              title="تعديل القاعة"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleDeleteSlot(slot.id, slot.group_code); }}
                              className="p-1 rounded hover:bg-rose-500/30 text-rose-300 hover:text-rose-100"
                              title="حذف الفوج"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Empty Slot Card matching Image 2 */}
                  <div
                    onClick={() => setIsAddModalOpen(true)}
                    className="p-4 rounded-2xl border-2 border-dashed border-purple-500/30 text-center text-purple-300/70 hover:bg-purple-900/30 transition-colors cursor-pointer space-y-1"
                  >
                    <Plus className="w-5 h-5 mx-auto text-[#F6CF57]" />
                    <span className="text-[11px] font-bold block">قاعة شاغرة للحجز</span>
                    <span className="text-[9px] text-purple-400">انقر لبرمجة حصة إضافية</span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Subject Colors Footer Legend */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-purple-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-black text-[#2D0C4E]">دليل المواد والمسارات:</span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-sky-500" />
            <span className="text-gray-700">الإنجليزية</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-purple-600" />
            <span className="text-gray-700">الفرنسية</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-amber-500" />
            <span className="text-gray-700">الألمانية</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-emerald-500" />
            <span className="text-gray-700">الإسبانية</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-red-500" />
            <span className="text-gray-700">التركية</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#F6CF57]" />
          <span>تسكين فوج إضافي في الجدول ←</span>
        </button>
      </div>

      {/* Add Group Modal */}
      <AddGroupModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={fetchTimetableData}
      />

      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="timetable"
        data={{
          branchName: branch?.name || "فرع الشلف - الشطية",
          branchCity: branch?.city || "الشلف",
          date: new Date().toISOString().split("T")[0],
          slots: filteredSlots.map(s => ({
            day: s.day,
            timeRange: s.time_range || `${s.start_time} - ${s.end_time}`,
            subjectName: `${s.subject_name} (${s.group_code})`,
            teacherName: s.teacher_name,
            room: s.room_name || `قاعة ${s.room_id || ""}`,
          })),
          supervisorName: branch?.director_name || "مدير الفرع",
        }}
      />

    </div>
  );
};
