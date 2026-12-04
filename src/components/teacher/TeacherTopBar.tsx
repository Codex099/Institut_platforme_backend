"use client";

import React, { useState, useEffect } from "react";
import { Bell, Settings, Calendar, CheckCircle2, RefreshCw, LogOut } from "lucide-react";

interface TeacherTopBarProps {
  teacherName?: string;
  specialization?: string;
  branchName?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const TeacherTopBar: React.FC<TeacherTopBarProps> = ({
  teacherName = "د. هانز كريستيان شنايدر",
  specialization = "مشرف مسار اللغة الألمانية والترجمة الدبلوماسية المعتمدة",
  branchName,
  onRefresh,
  isRefreshing = false,
}) => {
  const [todayArabic, setTodayArabic] = useState<string>("");

  useEffect(() => {
    // حساب التاريخ الهجري والميلادي الدقيق باللغة العربية
    const daysArabic = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const monthsArabic = [
      "جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان",
      "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
    ];
    const now = new Date();
    const dayName = daysArabic[now.getDay()];
    const dayNum = String(now.getDate()).padStart(2, "0");
    const monthName = monthsArabic[now.getMonth()];
    const year = now.getFullYear();
    setTodayArabic(`${dayName} ${dayNum} ${monthName} ${year}`);
  }, []);

  const firstLetter = teacherName
    ? teacherName.replace(/^د\.?\s*|^أ\.?\s*/i, "").trim().charAt(0) || "م"
    : "م";

  return (
    <header className="h-18 px-4 sm:px-6 lg:px-8 bg-white border-b border-purple-100 sticky top-0 z-30 shadow-2xs">
      <div className="w-full max-w-[1600px] mx-auto h-full flex items-center justify-between">
        
        {/* 1. اليمين (في RTL): بيانات الأستاذ وصورته والفرع */}
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2D0C4E] to-[#5C248B] text-[#F6CF57] flex items-center justify-center font-black text-base shadow-sm border border-purple-200">
              {firstLetter}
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
              {specialization} {branchName ? `• [${branchName}]` : ""}
            </p>
          </div>
        </div>

        {/* 2. اليسار (في RTL): شارة اليوم والتنبيهات */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* زر تحديث البيانات لحظياً */}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="تحديث البيانات لحظياً من قاعدة البيانات"
              className="p-2.5 rounded-xl border border-purple-100 bg-[#FAF5FC] hover:bg-purple-100/70 text-[#2D0C4E] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-[#8957BD]" : ""}`} />
            </button>
          )}

          {/* شارة التاريخ اليومي التلقائي مع تاريخ اليوم الفعلي */}
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF5FC] border border-purple-200 text-xs font-bold text-[#442366]">
            <Calendar className="w-4 h-4 text-[#8957BD]" />
            <span>اليوم الدراسي الحالي: {todayArabic || "جاري التحديد..."}</span>
          </div>

          {/* زر التنبيهات */}
          <button
            type="button"
            title="الإشعارات الإدارية والبيداغوجية"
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

          {/* زر تسجيل الخروج */}
          <button
            type="button"
            onClick={() => {
              if (confirm("هل ترغب فعلاً في تسجيل الخروج؟")) {
                localStorage.clear();
                window.location.href = "/login";
              }
            }}
            title="تسجيل الخروج"
            className="p-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
};
