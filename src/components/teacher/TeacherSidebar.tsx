"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  LayoutDashboard,
  CalendarCheck2,
  Users,
  Wallet,
  UserCircle2,
  ArrowRight,
  LogOut,
} from "lucide-react";
import { PortalMobileDrawer } from "@/components/ui/PortalMobileDrawer";

export type TeacherTab =
  | "dashboard"
  | "attendance"
  | "groups"
  | "payroll"
  | "profile";

interface TeacherSidebarProps {
  activeTab: TeacherTab;
  setActiveTab: (tab: TeacherTab) => void;
  isRTL?: boolean;
  teacherName?: string;
  specialization?: string;
  branchName?: string;
}

export const TeacherSidebar: React.FC<TeacherSidebarProps> = ({
  activeTab,
  setActiveTab,
  teacherName = "أ. محمد قادري",
  specialization = "أستاذ اللغات الحية",
  branchName = "الجزائر العاصمة",
}) => {
  const [lang, setLang] = React.useState<"ar" | "en">("ar");

  React.useEffect(() => {
    const saved = localStorage.getItem("user_selected_lang") || localStorage.getItem("teacher_dashboard_lang");
    if (saved === "ar" || saved === "en") setLang(saved);

    const onSiteLang = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === "ar" || detail === "en") setLang(detail);
    };
    const onTeacherLang = () => {
      const current = localStorage.getItem("user_selected_lang") || localStorage.getItem("teacher_dashboard_lang");
      if (current === "ar" || current === "en") setLang(current);
    };
    window.addEventListener("site_lang_changed", onSiteLang);
    window.addEventListener("teacher_lang_changed", onTeacherLang);
    return () => {
      window.removeEventListener("site_lang_changed", onSiteLang);
      window.removeEventListener("teacher_lang_changed", onTeacherLang);
    };
  }, []);

  const isEN = lang === "en";

  const menuItems: { id: TeacherTab; label: string; icon: React.ElementType; badge?: string }[] = [
    {
      id: "dashboard",
      label: isEN ? "Teacher Dashboard" : "الرئيسية (لوحة الأستاذ)",
      icon: LayoutDashboard,
    },
    {
      id: "attendance",
      label: isEN ? "Daily Attendance" : "تسجيل الحضور اليومي",
      icon: CalendarCheck2,
      badge: isEN ? "Live" : "حي",
    },
    {
      id: "groups",
      label: isEN ? "Groups & Students" : "قائمة الأفواج والطلبة",
      icon: Users,
    },
    {
      id: "payroll",
      label: isEN ? "Hours & Payroll" : "كشف المستحقات والأجور",
      icon: Wallet,
    },
    {
      id: "profile",
      label: isEN ? "Academic Profile" : "الملف الشخصي والمهني",
      icon: UserCircle2,
    },
  ];

  const initials =
    teacherName
      .replace(/^د\.?\s*|^أ\.?\s*/i, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0))
      .join(".") || "أ";

  return (
    <>
      <PortalMobileDrawer
        title={isEN ? "International Institute of Languages" : "المعهد الدولي لتعليم اللغات"}
        subtitle={`${teacherName} • بوابة الأساتذة`}
        menuItems={menuItems}
        activeTab={activeTab}
        onSelectTab={(id) => setActiveTab(id as TeacherTab)}
        quickTabIds={["dashboard", "attendance", "groups", "payroll"]}
        dir={isEN ? "ltr" : "rtl"}
        footerContent={
          <div className="space-y-1.5">
            <Link
              href="/"
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#291230] hover:bg-[#fddfff]"
            >
              <span>{isEN ? "Back to Home" : "العودة للرئيسية"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => {
                if (confirm("هل ترغب فعلاً في تسجيل الخروج من بوابة الأستاذ؟")) {
                  localStorage.clear();
                  window.location.href = "/login";
                }
              }}
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#ba1a1a] hover:bg-[#ffdad6] cursor-pointer"
            >
              <span>{isEN ? "Sign Out" : "تسجيل الخروج"}</span>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <aside className="hidden lg:flex w-72 bg-[#ffeffd] border-l border-[#d1c2cf]/30 flex-col justify-between shrink-0 h-screen sticky top-0 select-none shadow-[0_1px_8px_rgba(34,11,41,0.04)]">
        {/* Top Section: Brand + Navigation */}
        <div className="flex flex-col">
          {/* Institute Brand Header */}
          <div className="h-20 px-6 flex items-center gap-3 bg-[#ffeffd] border-b border-[#d1c2cf]/30">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#4a1257] border border-[#fee083]/60 shadow-md shrink-0">
              <img src="/logo.jpg" alt="المعهد الدولي لتعليم اللغات" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-base font-extrabold text-[#2f003b] leading-tight truncate">
                {isEN ? "International Institute of Languages" : "المعهد الدولي لتعليم اللغات"}
              </span>
              <span className="text-[11px] text-[#715c08] font-semibold truncate">
                ESPACE PROF • {branchName}
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="px-4 py-5">
            <span className="text-[11px] font-bold text-[#80737f] px-3 block mb-3 tracking-wider">
              {isEN ? "ACADEMIC TEACHING" : "لوحة التدريس الأكاديمي"}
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
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#4a1257] text-white font-bold shadow-sm"
                        : "text-[#4e444e] hover:bg-[#fddfff] hover:text-[#291230] font-semibold"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-[18px] h-[18px] ${
                          isActive ? "text-[#fee083]" : "text-[#4a1257]"
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                          isActive
                            ? "bg-[#fee083] text-[#2f003b]"
                            : "bg-[#fbd7ff] text-[#4a1257]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Instructor Card in Sidebar Footer */}
        <div className="p-4 space-y-2.5">
          <div className="p-4 rounded-2xl bg-[#fbd7ff]/80 border border-[#d1c2cf]/30 flex flex-col gap-2.5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#2f003b] flex items-center justify-center text-[#fee083] font-extrabold text-xs shrink-0">
                {initials}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold text-[#2f003b] truncate">
                  {teacherName}
                </span>
                <span className="text-[11px] text-[#715c08] font-semibold truncate">
                  {specialization}
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-[#d1c2cf]/40 flex items-center justify-between text-[11px] text-[#4e444e]">
              <span className="font-semibold">{branchName}</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                نشط بيداغوجياً
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[#4e444e] hover:bg-[#fddfff] hover:text-[#291230] transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>{isEN ? "Home" : "الرئيسية"}</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                if (confirm("هل ترغب فعلاً في تسجيل الخروج من بوابة الأستاذ؟")) {
                  localStorage.clear();
                  window.location.href = "/login";
                }
              }}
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
