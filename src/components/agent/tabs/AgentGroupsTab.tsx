"use client";

import React, { useState } from "react";
import { 
  Users, 
  Search, 
  Clock, 
  MapPin, 
  GraduationCap, 
  Download, 
  UserPlus, 
  CheckCircle2, 
  AlertTriangle,
  Calendar,
  Plus
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";
import { AddGroupModal } from "@/components/branch/AddGroupModal";

interface AgentGroupsTabProps {
  availableSlots: any[];
  onSelectGroupForAdmission: (groupCode: string, trackName: string) => void;
  onRefreshGroups?: () => void;
}

export const AgentGroupsTab: React.FC<AgentGroupsTabProps> = ({
  availableSlots,
  onSelectGroupForAdmission,
  onRefreshGroups,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAvailability, setFilterAvailability] = useState("ALL");
  const [isAddGroupOpen, setIsAddGroupOpen] = useState(false);

  const canCreateGroup = (() => {
    if (typeof window === "undefined") return false;
    const role = localStorage.getItem("user_role_raw") || "";
    if (role === "super_admin" || role === "branch_director" || role === "director") return true;
    try {
      const perms = JSON.parse(localStorage.getItem("user_permissions") || "[]");
      return Array.isArray(perms) && perms.some(
        (p: any) =>
          (p.resource === "groups" || p.resource === "*") &&
          (p.action === "create" || p.action === "set_capacity" || p.action === "*")
      );
    } catch {
      return false;
    }
  })();

  const handleExportCSV = () => {
    const headers = [
      "رمز الفوج",
      "المادة / المسار",
      "الأستاذ المشرف",
      "القاعة",
      "اليوم والتوقيت",
      "الطلبة المسجلين",
      "الطاقة الاستيعابية",
      "المقاعد الشاغرة",
      "حالة الفوج"
    ];

    const rows = filteredSlots.map(s => {
      const enrolled = s.enrolled_students || 0;
      const maxCap = s.max_capacity || 16;
      const vacant = Math.max(0, maxCap - enrolled);
      return [
        s.group_code,
        s.subject_name,
        s.teacher_name,
        s.room_name,
        `${s.day} (${s.time_range})`,
        enrolled,
        maxCap,
        vacant,
        vacant > 0 ? "متاح للتسجيل" : "مكتمل 100%"
      ];
    });

    downloadCSV("شواغر_ومقاعد_الأفواج_الدراسية", headers, rows);
  };

  const filteredSlots = availableSlots.filter(s => {
    const enrolled = s.enrolled_students || 0;
    const maxCap = s.max_capacity || 16;
    const vacant = Math.max(0, maxCap - enrolled);

    const matchSearch = searchTerm === "" ||
      s.group_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.subject_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.teacher_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchAvail = filterAvailability === "ALL" ||
      (filterAvailability === "available" && vacant > 0) ||
      (filterAvailability === "full" && vacant === 0);

    return matchSearch && matchAvail;
  });

  const totalCapacity = availableSlots.reduce((acc, curr) => acc + (curr.max_capacity || 16), 0);
  const totalEnrolled = availableSlots.reduce((acc, curr) => acc + (curr.enrolled_students || 0), 0);
  const totalVacant = Math.max(0, totalCapacity - totalEnrolled);

  return (
    <div className="space-y-6">
      
      {/* 1. الترويسة وبطاقات الإحصائيات */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs">
        <div>
          <h2 className="text-lg font-black text-[#2D0C4E] flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-700" />
            <span>شواغر ومقاعد الأفواج المتاحة (Gestion des groupes & Places disponibles)</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            متابعة فورية للمقاعد الشاغرة في كل فوج لتوجيه الطلاب والمسجلين الجدد وفق الطاقة الاستيعابية للقاعات.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {canCreateGroup && (
            <button
              onClick={() => setIsAddGroupOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#3f146b] text-[#fee083] text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء فوج جديد</span>
            </button>
          )}
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-gray-500" />
            <span>تصدير الشواغر Excel</span>
          </button>
        </div>
      </div>

      <AddGroupModal
        isOpen={isAddGroupOpen}
        onClose={() => setIsAddGroupOpen(false)}
        onSuccess={() => {
          if (onRefreshGroups) onRefreshGroups();
        }}
      />

      {/* 2. بطاقات مؤشرات المقاعد الحية */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">إجمالي المقاعد الشاغرة بالفرع</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-0.5">
              {totalVacant} <span className="text-xs font-bold text-gray-500">مقعد شاغر</span>
            </h3>
            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md mt-1 inline-block font-bold">
              جاهزة لاستقبال المسجلين
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">إجمالي المقاعد المحجوزة</p>
            <h3 className="text-2xl font-black text-[#2D0C4E] mt-0.5">
              {totalEnrolled} <span className="text-xs font-bold text-gray-500">طالب مسجل</span>
            </h3>
            <span className="text-[10px] text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md mt-1 inline-block font-bold">
              نسبة الإشغال العام: {totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0}%
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">إجمالي الأفواج النشطة</p>
            <h3 className="text-2xl font-black text-blue-600 mt-0.5">
              {availableSlots.length} <span className="text-xs font-bold text-gray-500">فوج دراسي</span>
            </h3>
            <span className="text-[10px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md mt-1 inline-block font-bold">
              موزعة على القاعات
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. شريط البحث والتصفية */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-4 rounded-xl border border-purple-100 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث برمز الفوج، اسم المادة، أو الأستاذ..."
            className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white"
          />
        </div>

        <div>
          <select
            value={filterAvailability}
            onChange={(e) => setFilterAvailability(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white font-medium"
          >
            <option value="ALL">جميع الأفواج الدراسية</option>
            <option value="available">الأفواج التي بها مقاعد شاغرة فقط</option>
            <option value="full">الأفواج المكتملة 100%</option>
          </select>
        </div>
      </div>

      {/* 4. بطاقات وشبكة الأفواج والشواغر */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSlots.length === 0 ? (
          <div className="col-span-full bg-white p-8 rounded-2xl border border-purple-100 text-center text-gray-400">
            لا توجد أفواج دراسية مطابقة لمعايير البحث في قاعدة البيانات.
          </div>
        ) : (
          filteredSlots.map((slot) => {
            const enrolled = slot.enrolled_students || 0;
            const maxCap = slot.max_capacity || 16;
            const vacant = Math.max(0, maxCap - enrolled);
            const percentage = Math.min(100, Math.round((enrolled / maxCap) * 100));
            const isFull = vacant === 0;

            return (
              <div 
                key={slot.id} 
                className="bg-white rounded-2xl border border-purple-100 p-5 shadow-2xs flex flex-col justify-between hover:border-purple-300 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono font-black text-xs px-2.5 py-1 rounded-lg bg-purple-100 text-[#2D0C4E]">
                      {slot.group_code}
                    </span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      isFull 
                        ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}>
                      {isFull ? 'مكتمل 100%' : `باقي ${vacant} مقاعد`}
                    </span>
                  </div>

                  <h3 className="font-black text-gray-900 text-sm mt-1">{slot.subject_name}</h3>

                  <div className="space-y-1.5 mt-3 text-xs text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                      <span>{slot.teacher_name || "أستاذ المادة"}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span>{slot.room_name || "قاعة رئيسية"}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span>{slot.day} • {slot.time_range || `${slot.start_time} - ${slot.end_time}`}</span>
                    </div>
                  </div>

                  {/* شريط التقدم لنسبة المقاعد */}
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="font-bold text-gray-500">المقاعد المسجلة:</span>
                      <span className="font-mono font-black text-[#2D0C4E]">
                        {enrolled} / {maxCap}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          percentage >= 100 ? 'bg-rose-500' : (percentage >= 75 ? 'bg-amber-500' : 'bg-emerald-500')
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-2">
                  <button
                    onClick={() => onSelectGroupForAdmission(slot.group_code, slot.subject_name)}
                    disabled={isFull}
                    className={`w-full py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isFull 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                        : 'bg-purple-50 hover:bg-[#2D0C4E] text-[#2D0C4E] hover:text-[#F6CF57] border border-purple-200'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{isFull ? "الفوج مكتمل (قائمة انتظار)" : "تسجيل طالب في هذا الفوج"}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
