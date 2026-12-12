"use client";

import React, { useState, useEffect } from "react";
import { Bell, Calendar, RefreshCw, LogOut, UserCheck } from "lucide-react";
import { PortalLanguageToggle } from "@/components/PortalLanguageToggle";

interface TeacherTopBarProps {
  teacherName?: string;
  specialization?: string;
  branchName?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  onGoToAttendance?: () => void;
  onGoToProfile?: () => void;
  onNotify?: (msg: string) => void;
}

export const TeacherTopBar: React.FC<TeacherTopBarProps> = ({
  teacherName = "أ. محمد قادري",
  branchName = "الجزائر العاصمة",
  onRefresh,
  isRefreshing = false,
  onGoToAttendance,
  onGoToProfile,
  onNotify,
}) => {
  const [todayArabic, setTodayArabic] = useState<string>("");

  useEffect(() => {
    const daysArabic = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const monthsArabic = [
      "جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان",
      "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
    ];
    const now = new Date();
    const dayName = daysArabic[now.getDay()];
    const dayNum = String(now.getDate()).padStart(2, "0");
    const monthName = monthsArabic[now.getMonth()];
    const year = now.getFullYear();
    setTodayArabic(`${dayName}، ${dayNum} ${monthName} ${year}`);
  }, []);

  const initials =
    teacherName
      .replace(/^د\.?\s*|^أ\.?\s*/i, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0))
      .join(".") || "أ";

  return (
    <header className="h-20 px-4 sm:px-6 lg:px-8 bg-[#fff7fb]/85 backdrop-blur-xl border-b border-[#d1c2cf]/30 sticky top-0 z-30 shadow-[0_1px_8px_rgba(34,11,41,0.03)]">
      <div className="w-full max-w-[1600px] mx-auto h-full flex items-center justify-between gap-4">
        {/* Right (RTL): Live status & Date */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#ffeffd] border border-[#d1c2cf]/40">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-bold text-[#2f003b] hidden sm:inline">
              متصل بالمنصة
            </span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-[#4e444e] font-semibold">
            <Calendar className="w-4 h-4 text-[#715c08]" />
            <span>{todayArabic || "جاري التحديد..."} • توقيت الجزائر (GMT+1)</span>
          </div>
        </div>

        {/* Left (RTL): Quick Actions & Teacher Chip */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <PortalLanguageToggle compact />
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="تحديث البيانات لحظياً"
              className="w-9 h-9 rounded-xl bg-[#ffe7ff] hover:bg-[#fddfff] text-[#4e444e] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-[#4a1257]" : ""}`} />
            </button>
          )}

          <button
            type="button"
            onClick={() => onNotify?.("تم تحديث مزامنة البيانات السحابية بنجاح")}
            title="إشعارات الأستاذ"
            className="relative w-9 h-9 rounded-xl bg-[#ffe7ff] hover:bg-[#fddfff] text-[#4e444e] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-[#ffe7ff]" />
          </button>

          {onGoToAttendance && (
            <button
              type="button"
              onClick={onGoToAttendance}
              title="تسجيل الحضور السريع"
              className="w-9 h-9 rounded-xl bg-[#ffe7ff] hover:bg-[#fddfff] text-[#4a1257] flex items-center justify-center transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
            </button>
          )}

          <div className="h-7 w-[1px] bg-[#d1c2cf]/50 hidden sm:block" />

          <button
            type="button"
            onClick={onGoToProfile}
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity text-right"
          >
            <div className="w-9 h-9 rounded-full bg-[#2f003b] text-[#fee083] flex items-center justify-center font-bold text-xs shadow-sm">
              {initials}
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-xs font-bold text-[#2f003b] leading-tight">
                {teacherName}
              </span>
              <span className="text-[11px] text-[#715c08] font-medium">
                {branchName}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirm("هل ترغب فعلاً في تسجيل الخروج؟")) {
                localStorage.clear();
                window.location.href = "/login";
              }
            }}
            title="تسجيل الخروج"
            className="w-9 h-9 rounded-xl bg-[#ffdad6]/70 hover:bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
