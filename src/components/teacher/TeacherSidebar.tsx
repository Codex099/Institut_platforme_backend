"use client";

import React from "react";
import Link from "next/link";
import { 
  GraduationCap, 
  LayoutDashboard, 
  CalendarCheck2, 
  Users, 
  FileCheck2,
  Mail,
  Wallet, 
  UserCircle2,
  ArrowRight,
  ExternalLink,
  LogOut
} from "lucide-react";
import { PortalMobileDrawer } from "@/components/ui/PortalMobileDrawer";

export type TeacherTab = 
  | "dashboard" 
  | "attendance" 
  | "groups" 
  | "justifications" 
  | "messages"
  | "payroll" 
  | "profile";

interface TeacherSidebarProps {
  activeTab: TeacherTab;
  setActiveTab: (tab: TeacherTab) => void;
  isRTL?: boolean;
  teacherName?: string;
  specialization?: string;
}

export const TeacherSidebar: React.FC<TeacherSidebarProps> = ({
  activeTab,
  setActiveTab,
  teacherName = "د. هانز شنايدر",
  specialization = "مشرف مسار اللغة الألمانية",
}) => {
  const [lang, setLang] = React.useState<"ar" | "en">("ar");

  React.useEffect(() => {
    const saved = localStorage.getItem("teacher_dashboard_lang");
    if (saved === "ar" || saved === "en") setLang(saved);

    const onLangChange = () => {
      const current = localStorage.getItem("teacher_dashboard_lang");
      if (current === "ar" || current === "en") setLang(current);
    };
    window.addEventListener("teacher_lang_changed", onLangChange);
    return () => window.removeEventListener("teacher_lang_changed", onLangChange);
  }, []);

  const isEN = lang === "en";

  const menuItems: { id: TeacherTab; label: string; icon: React.ElementType; badge?: string }[] = [
    {
      id: "dashboard",
      label: isEN ? "Daily Sessions Schedule" : "لوحة الحصص اليومية",
      icon: LayoutDashboard,
    },
    {
      id: "attendance",
      label: isEN ? "Attendance & Roll Call" : "كشف الحضور والغياب",
      icon: CalendarCheck2,
      badge: isEN ? "Live" : "حي",
    },
    {
      id: "groups",
      label: isEN ? "Classes & Students" : "إدارة الأفواج والطلبة",
      icon: Users,
    },
    {
      id: "justifications",
      label: isEN ? "Absences & Excuses" : "سجل الغيابات والمبررات",
      icon: FileCheck2,
      badge: isEN ? "02 review" : "02 قيد التدقيق",
    },
    {
      id: "messages",
      label: isEN ? "Pedagogical Messages" : "المراسلات الإدارية والبيداغوجية",
      icon: Mail,
      badge: isEN ? "02 new" : "02 جديد",
    },
    {
      id: "payroll",
      label: isEN ? "Hours & Compensation" : "كشف المستحقات والأجور",
      icon: Wallet,
    },
    {
      id: "profile",
      label: isEN ? "Academic Dossier & Settings" : "الملف الشخصي والمهني",
      icon: UserCircle2,
    },
  ];

  return (
    <>
      <PortalMobileDrawer
        title="المعهد الدولي لتعليم اللغات"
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
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-gray-700 hover:bg-purple-100"
            >
              <span>العودة للرئيسية</span>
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
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <span>تسجيل الخروج</span>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <aside className="hidden lg:flex w-72 bg-[#FAF5FC] border-l border-purple-100 flex-col justify-between shrink-0 h-screen sticky top-0 py-6 px-4 select-none">
      
      {/* 1. شعار المعهد */}
      <div>
        <div className="flex items-center gap-3 px-3 py-2 mb-6 border-b border-purple-200/60 pb-5">
          <div className="w-11 h-11 rounded-2xl bg-[#2D0C4E] text-white flex items-center justify-center shadow-md">
            <GraduationCap className="w-6 h-6 text-[#F6CF57]" />
          </div>
          <div>
            <h1 className="text-base font-black text-[#2D0C4E] leading-tight">
              معهد الفصاحة الدولي
            </h1>
            <p className="text-[11px] font-bold text-purple-700/80">
              بوابة الأساتذة والتدريس الأكاديمي
            </p>
          </div>
        </div>

        {/* 2. عناصر القائمة */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#2D0C4E] text-white shadow-md font-black"
                    : "text-gray-700 hover:bg-purple-100/70 hover:text-[#2D0C4E]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? "text-[#F6CF57]" : "text-purple-600"}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                      isActive
                        ? "bg-[#F6CF57] text-[#2D0C4E]"
                        : "bg-purple-200/80 text-purple-900"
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

      {/* 3. بطاقة حساب الأستاذ وزر الخروج */}
      <div className="pt-4 border-t border-purple-200/60 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2D0C4E] to-[#5C248B] text-[#F6CF57] font-black flex items-center justify-center text-xs shadow-sm">
            {teacherName.replace(/^د\.?\s*|^أ\.?\s*/i, "").trim().slice(0, 2) || "أس"}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-black text-[#2D0C4E] truncate">
              {teacherName}
            </h4>
            <p className="text-[10px] text-gray-500 font-bold truncate">
              {specialization}
            </p>
          </div>
        </div>

        {/* زر العودة للرئيسية وتسجيل الخروج */}
        <div className="space-y-1 pt-1">
          <Link
            href="/"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <span>العودة للرئيسية</span>
            <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
          </Link>

          <button
            type="button"
            onClick={() => {
              if (confirm("هل ترغب فعلاً في تسجيل الخروج من بوابة الأستاذ؟")) {
                localStorage.clear();
                window.location.href = "/login";
              }
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <span>تسجيل الخروج</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </aside>
    </>
  );
};
