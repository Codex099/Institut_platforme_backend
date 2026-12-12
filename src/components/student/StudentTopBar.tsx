"use client";

import React, { useState, useEffect } from "react";
import { Calendar, Bell, RefreshCw, LogOut } from "lucide-react";
import { PortalLanguageToggle } from "@/components/PortalLanguageToggle";

interface StudentTopBarProps {
  studentName: string;
  branchName: string;
  onRefresh: () => void;
  isRefreshing: boolean;
  onGoToSettings: () => void;
  onNotify: (msg: string) => void;
  onLogout: () => void;
}

export const StudentTopBar: React.FC<StudentTopBarProps> = ({
  studentName,
  branchName,
  onRefresh,
  isRefreshing,
  onGoToSettings,
  onNotify,
  onLogout,
}) => {
  const [todayArabic, setTodayArabic] = useState("");

  useEffect(() => {
    const days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const months = [
      "جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان",
      "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
    ];
    const now = new Date();
    setTodayArabic(
      `${days[now.getDay()]}، ${String(now.getDate()).padStart(2, "0")} ${months[now.getMonth()]} ${now.getFullYear()}`
    );
  }, []);

  const initials =
    studentName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0))
      .join(".") || "ط";

  return (
    <header className="h-20 px-4 sm:px-6 lg:px-8 bg-[#fff7fb]/85 backdrop-blur-xl border-b border-[#d1c2cf]/30 sticky top-0 z-30 shadow-[0_1px_8px_rgba(34,11,41,0.03)] no-print">
      <div className="w-full max-w-[1600px] mx-auto h-full flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#ffeffd] border border-[#d1c2cf]/40">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-bold text-[#2f003b] hidden sm:inline">
              حساب طالب نشط
            </span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-[#4e444e] font-semibold">
            <Calendar className="w-4 h-4 text-[#715c08]" />
            <span>{todayArabic || "..."} • توقيت الجزائر (GMT+1)</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <PortalLanguageToggle compact />
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="تحديث البيانات"
            className="w-9 h-9 rounded-xl bg-[#ffe7ff] hover:bg-[#fddfff] text-[#4e444e] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-[#4a1257]" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => onNotify("جميع بياناتك الأكاديمية والمالية محدثة لحظياً")}
            title="التنبيهات"
            className="relative w-9 h-9 rounded-xl bg-[#ffe7ff] hover:bg-[#fddfff] text-[#4e444e] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#715c08] rounded-full" />
          </button>

          <div className="h-7 w-[1px] bg-[#d1c2cf]/50 hidden sm:block" />

          <button
            type="button"
            onClick={onGoToSettings}
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 text-right"
          >
            <div className="w-9 h-9 rounded-full bg-[#2f003b] text-[#fee083] flex items-center justify-center font-bold text-xs shadow-sm">
              {initials}
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-xs font-bold text-[#2f003b] leading-tight">{studentName}</span>
              <span className="text-[11px] text-[#715c08] font-medium">{branchName}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={onLogout}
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

