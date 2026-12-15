"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  CalendarCheck2,
  WalletCards,
  Settings,
  ArrowRight,
  LogOut,
  BookOpen,
} from "lucide-react";
import { PortalMobileDrawer } from "@/components/ui/PortalMobileDrawer";
import { usePortalLanguage } from "@/lib/usePortalLanguage";

export type StudentTab = "courses" | "attendance" | "payments" | "settings";

interface StudentSidebarProps {
  activeTab: StudentTab;
  setActiveTab: (tab: StudentTab) => void;
  studentName: string;
  studentCode?: string;
  branchName?: string;
  onLogout: () => void;
}

export const StudentSidebar: React.FC<StudentSidebarProps> = ({
  activeTab,
  setActiveTab,
  studentName,
  studentCode = "DF-2025",
  branchName = "المعهد الدولي لتعليم اللغات",
  onLogout,
}) => {
  const { isEN, dir } = usePortalLanguage();
  const menuItems: { id: StudentTab; label: string; icon: React.ElementType }[] = [
    { id: "courses", label: isEN ? "My Groups & Courses" : "أفواجي وتكويناتي", icon: GraduationCap },
    { id: "attendance", label: isEN ? "Attendance Log" : "سجل الحضور والغياب", icon: CalendarCheck2 },
    { id: "payments", label: isEN ? "Payments & Dues" : "المدفوعات والديون", icon: WalletCards },
    { id: "settings", label: isEN ? "Settings & Documents" : "الإعدادات والوثائق", icon: Settings },
  ];

  const initials =
    studentName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0))
      .join(".") || "ط";

  return (
    <>
      <PortalMobileDrawer
        title={isEN ? "Student Portal" : "بوابة الطالب"}
        subtitle={`${studentName} • ${branchName}`}
        menuItems={menuItems}
        activeTab={activeTab}
        onSelectTab={(id) => setActiveTab(id as StudentTab)}
        quickTabIds={["courses", "attendance", "payments", "settings"]}
        dir={dir}
        footerContent={
          <div className="space-y-1.5">
            <Link
              href="/"
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#291230] hover:bg-[#fddfff]"
            >
              <span>{isEN ? "Back to Main Site" : "العودة للموقع الرئيسي"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#ba1a1a] hover:bg-[#ffdad6] cursor-pointer"
            >
              <span>{isEN ? "Sign Out" : "تسجيل الخروج"}</span>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <aside className={`hidden lg:flex w-72 bg-[#ffeffd] ${isEN ? "border-r" : "border-l"} border-[#d1c2cf]/30 flex-col justify-between shrink-0 h-screen sticky top-0 select-none shadow-[0_1px_8px_rgba(34,11,41,0.04)]`}>
        <div className="flex flex-col">
          {/* Brand Header */}
          <div className="h-20 px-6 flex items-center gap-3 bg-[#ffeffd] border-b border-[#d1c2cf]/30">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#4a1257] border border-[#fee083]/60 shadow-md shrink-0">
              <img src="/logo.jpg" alt="المعهد الدولي لتعليم اللغات" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-base font-extrabold text-[#2f003b] leading-tight truncate">
                {isEN ? "International Institute of Languages" : "المعهد الدولي لتعليم اللغات"}
              </span>
              <span className="text-[11px] text-[#715c08] font-semibold truncate">
                {isEN ? "Student Space" : "فضاء الطالب"} • {branchName}
              </span>
            </div>
          </div>

          {/* Nav Links */}
          <div className="px-4 py-5">
            <span className="text-[11px] font-bold text-[#80737f] px-3 block mb-3">
              {isEN ? "STUDENT ACADEMIC PORTAL" : "البوابة الأكاديمية للطالب"}
            </span>
            <nav className="flex flex-col gap-1.5">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                      isEN ? "text-left" : "text-right"
                    } ${
                      isActive
                        ? "bg-[#4a1257] text-white font-bold shadow-sm"
                        : "text-[#4e444e] hover:bg-[#fddfff] hover:text-[#291230] font-semibold"
                    }`}
                  >
                    <Icon
                      className={`w-[18px] h-[18px] ${
                        isActive ? "text-[#fee083]" : "text-[#4a1257]"
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Footer Student Card */}
        <div className="p-4 space-y-2.5">
          <div className="p-4 rounded-2xl bg-[#fbd7ff]/80 border border-[#d1c2cf]/30 flex flex-col gap-2.5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#2f003b] flex items-center justify-center text-[#fee083] font-extrabold text-xs shrink-0">
                {initials}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold text-[#2f003b] truncate">
                  {studentName}
                </span>
                <span className="text-[11px] text-[#715c08] font-mono font-bold truncate" dir="ltr">
                  {studentCode}
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-[#d1c2cf]/40 flex items-center justify-between text-[11px] text-[#4e444e]">
              <span className="truncate">{branchName}</span>
              <span className="px-2 py-0.5 rounded-full bg-[#fee083] text-[#231b00] font-bold text-[10px]">
                {isEN ? "Active" : "نشط"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[#4e444e] hover:bg-[#fddfff] transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>{isEN ? "Home" : "الرئيسية"}</span>
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[#ba1a1a] hover:bg-[#ffdad6] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isEN ? "Logout" : "خروج"}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

