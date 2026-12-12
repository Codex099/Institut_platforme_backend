"use client";

import React, { useState, useEffect } from "react";
import {
  PanelRightOpen,
  Clock,
  Bell,
  RefreshCw,
  UserCog,
} from "lucide-react";
import { PortalLanguageToggle } from "@/components/PortalLanguageToggle";

interface AdminTopBarProps {
  adminName: string;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onNotify: (msg: string) => void;
  onGoToSettings: () => void;
  pendingCount: number;
}

export const AdminTopBar: React.FC<AdminTopBarProps> = ({
  adminName,
  isSidebarCollapsed,
  onToggleSidebar,
  onRefresh,
  isRefreshing,
  onNotify,
  onGoToSettings,
  pendingCount,
}) => {
  const [dateTimeText, setDateTimeText] = useState("");

  useEffect(() => {
    const updateClock = () => {
      const days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
      const months = [
        "جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان",
        "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
      ];
      const now = new Date();
      const time = now.toLocaleTimeString("ar-DZ", { hour: "2-digit", minute: "2-digit" });
      setDateTimeText(
        `الجزائر (GMT+1): ${days[now.getDay()]}، ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()} - ${time}`
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 sm:h-20 bg-[#fff7fb]/95 backdrop-blur-md sticky top-0 z-30 border-b border-[#ffe7ff] flex items-center justify-between shadow-xs px-3 sm:px-8 gap-2">
      {/* Right (RTL): Sidebar Toggle & Clock */}
      <div className="flex items-center gap-3 sm:gap-4">
        {isSidebarCollapsed && (
          <button
            type="button"
            onClick={onToggleSidebar}
            title="فتح القائمة الجانبية"
            className="hidden lg:flex w-10 h-10 rounded-xl bg-[#ffe7ff] text-[#2f003b] items-center justify-center hover:bg-[#fddfff] transition-colors cursor-pointer"
          >
            <PanelRightOpen className="w-5 h-5" />
          </button>
        )}

        <div className="hidden md:flex items-center gap-1.5 text-[#4e444e] text-xs font-semibold">
          <Clock className="w-4 h-4 text-[#715c08]" />
          <span>{dateTimeText || "جاري مزامنة التوقيت..."}</span>
        </div>
      </div>

      {/* Left (RTL): Actions & DG Profile */}
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-1.5">
          <PortalLanguageToggle compact />
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="تحديث كافة البيانات من الخادم"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#4e444e] hover:bg-[#ffe7ff] hover:text-[#291230] transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-[#4a1257]" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() =>
              onNotify(
                pendingCount > 0
                  ? `لديك ${pendingCount} طلبات حساسة أو تحويلات بانتظار المراجعة والاعتماد`
                  : "كافة الأنظمة والفروع تعمل بشكل طبيعي ومستقر"
              )
            }
            title="الإشعارات التنفيذية"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#4e444e] hover:bg-[#ffe7ff] hover:text-[#291230] transition-colors relative cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {pendingCount > 0 && (
              <span className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-[#ba1a1a] animate-ping" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={onGoToSettings}
          className="flex items-center gap-2.5 pr-3 border-r border-[#ffe7ff] cursor-pointer hover:opacity-90 transition-opacity text-right"
        >
          <div className="w-9 h-9 rounded-full bg-[#4a1257] text-[#fee083] flex items-center justify-center shadow-sm font-bold">
            <UserCog className="w-4 h-4" />
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="text-sm text-[#2f003b] font-bold leading-tight">{adminName}</span>
            <span className="text-[11px] text-[#715c08] font-medium">المدير العام والتنفيذي</span>
          </div>
        </button>
      </div>
    </header>
  );
};

