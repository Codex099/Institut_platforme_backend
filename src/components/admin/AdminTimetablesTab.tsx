"use client";

import React, { useState, useEffect, useCallback } from "react";
import { CalendarDays, RefreshCw, Clock, MapPin, Plus } from "lucide-react";
import { BranchItem, TeacherAccount, authHeaders } from "./types";
import { AddGroupModal } from "@/components/branch/AddGroupModal";

interface AdminTimetablesTabProps {
  branches: BranchItem[];
  teachers: TeacherAccount[];
}

export const AdminTimetablesTab: React.FC<AdminTimetablesTabProps> = ({
  branches,
  teachers,
}) => {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [teacherFilter, setTeacherFilter] = useState("ALL");
  const [isAddGroupOpen, setIsAddGroupOpen] = useState(false);

  const fetchSchedules = useCallback(async () => {
    setLoading(true);
    try {
      const headers = authHeaders();
      const [slotsRes, schedRes] = await Promise.all([
        fetch("/api/v1/branch-portal/timetable-slots", { headers }),
        fetch("/api/v1/schedules", { headers }),
      ]);
      const slotsItems = slotsRes.ok ? await slotsRes.json() : [];
      const schedData = schedRes.ok ? await schedRes.json() : [];
      const schedItems = Array.isArray(schedData?.items)
        ? schedData.items
        : Array.isArray(schedData)
          ? schedData
          : [];
      const merged = [
        ...(Array.isArray(slotsItems) ? slotsItems : []),
        ...schedItems,
      ];
      setSchedules(merged);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  const filtered = schedules.filter((s) => {
    const matchB = branchFilter === "ALL" || String(s.branch_id) === branchFilter;
    const matchT = teacherFilter === "ALL" || String(s.teacher_id) === teacherFilter;
    return matchB && matchT;
  });

  const daysOrder = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];

  return (
    <div className="flex flex-col gap-6 text-right" dir="rtl">
      <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#2f003b] flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-[#4a1257]" />
            <span>الجداول الزمنية والأفواج الأسبوعية ({filtered.length})</span>
          </h2>
          <p className="text-xs text-[#4e444e] mt-1">
            استعراض توزيع الحصص الأسبوعية على القاعات والأساتذة عبر كافة الفروع
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setIsAddGroupOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#4a1257] hover:bg-[#5e1970] text-[#fee083] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إنشاء فوج جديد</span>
          </button>
          <button
            type="button"
            onClick={fetchSchedules}
            className="px-4 py-2.5 rounded-xl bg-[#ffe7ff] hover:bg-[#fddfff] text-[#2f003b] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>تحديث الجدول</span>
          </button>
        </div>
      </div>

      <AddGroupModal
        isOpen={isAddGroupOpen}
        onClose={() => setIsAddGroupOpen(false)}
        onSuccess={fetchSchedules}
        branches={branches}
      />

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-[#ffe7ff] shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select
          value={branchFilter}
          onChange={(e) => setBranchFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/50 text-xs font-bold text-[#2f003b] outline-none"
        >
          <option value="ALL">كل الفروع</option>
          {branches.map((b) => (
            <option key={b.id} value={String(b.id)}>
              {b.name}
            </option>
          ))}
        </select>

        <select
          value={teacherFilter}
          onChange={(e) => setTeacherFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/50 text-xs font-bold text-[#2f003b] outline-none"
        >
          <option value="ALL">كل الأساتذة</option>
          {teachers.map((t) => (
            <option key={t.id} value={String(t.id)}>
              {t.full_name}
            </option>
          ))}
        </select>
      </div>

      {/* Timetable Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-[#ffe7ff] text-center space-y-2">
          <CalendarDays className="w-10 h-10 text-[#80737f] mx-auto" />
          <p className="text-sm font-bold text-[#4e444e]">
            لا توجد حصص مبرمجة في الجدول الزمني حالياً أو يتطلب عرضها تسجيل الدخول.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item, idx) => (
            <div
              key={item.id || idx}
              className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-lg bg-[#4a1257] text-[#fee083] text-xs font-bold">
                  {daysOrder[item.day_of_week] || item.day || "حصة"}
                </span>
                <span className="text-xs font-mono font-bold text-[#2f003b] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#715c08]" />
                  {item.start_time} - {item.end_time}
                </span>
              </div>
              <h4 className="font-extrabold text-sm text-[#2f003b]">
                {item.subject_name || item.group_name || `فوج #${item.group_id || item.id}`}
              </h4>
              <div className="flex items-center justify-between text-[11px] font-bold text-[#4e444e]">
                <span className="font-mono text-[#4a1257]">
                  {item.group_code || ""}
                </span>
                {typeof item.max_capacity === "number" && (
                  <span className="px-2 py-0.5 rounded-md bg-purple-50 text-[#2f003b]">
                    {item.enrolled_students ?? 0}/{item.max_capacity}
                  </span>
                )}
              </div>
              <div className="text-xs text-[#4e444e] flex items-center justify-between pt-2 border-t border-[#ffe7ff]">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#715c08]" />
                  {item.room_name || `قاعة #${item.room_id || "1"}`}
                </span>
                <span className="font-semibold text-[#4a1257]">
                  {item.teacher_name || ""}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

