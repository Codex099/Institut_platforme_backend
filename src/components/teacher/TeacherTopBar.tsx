"use client";

import React from "react";
import { Bell, Settings, Calendar, CheckCircle2 } from "lucide-react";

interface TeacherTopBarProps {
  teacherName?: string;
  specialization?: string;
}

export const TeacherTopBar: React.FC<TeacherTopBarProps> = ({
  teacherName = "أ. محمد قادري",
  specialization = "أستاذ اللغة الفرنسية والإنجليزية",
}) => {
  return (
    <header className="h-18 px-6 bg-white border-b border-purple-100 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
      
      {/* 1. اليمين (في RTL): بيانات الأستاذ وصورته */}
      <div className="flex items-center gap-3.5">
        <div className="relative">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2D0C4E] to-[#5C248B] text-white flex items-center justify-center font-black text-base shadow-sm border border-purple-200">
            {teacherName.charAt(teacherName.indexOf(" ") + 1) || "م"}
          </div>
          <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-black text-[#2D0C4E]">
              {teacherName}
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
              نشط الآن
            </span>
          </div>
          <p className="text-[11px] font-medium text-[#79628C]">
            {specialization}
          </p>
        </div>
      </div>

      {/* 2. اليسار (في RTL): شارة اليوم والتنبيهات */}
      <div className="flex items-center gap-3">
        {/* شارة التاريخ اليومي */}
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF5FC] border border-purple-200 text-xs font-bold text-[#442366]">
          <Calendar className="w-4 h-4 text-[#8957BD]" />
          <span>اليوم الدراسي الحالي: الثلاثاء 04 مارس 2025</span>
        </div>

        {/* زر التنبيهات */}
        <button
          type="button"
          title="الإشعارات"
          className="relative p-2.5 rounded-xl border border-purple-100 bg-[#FAF5FC] hover:bg-purple-100/70 text-[#2D0C4E] transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
        </button>

        {/* زر الإعدادات */}
        <button
          type="button"
          title="الإعدادات"
          className="p-2.5 rounded-xl border border-purple-100 bg-[#FAF5FC] hover:bg-purple-100/70 text-[#2D0C4E] transition-colors cursor-pointer"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

    </header>
  );
};
