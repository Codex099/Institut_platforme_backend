"use client";

import React from "react";
import Link from "next/link";
import { 
  Building2, 
  BarChart3, 
  Users2, 
  UserCheck, 
  WalletCards, 
  DoorOpen, 
  Clock, 
  Palette, 
  FileSpreadsheet, 
  ShieldAlert, 
  ExternalLink,
  Receipt,
  KeyRound,
  Sparkles,
  ClipboardCheck,
  Users,
  GraduationCap,
  LogOut
} from "lucide-react";
import { useBranchContext } from "@/lib/useBranchContext";
import { PortalMobileDrawer } from "@/components/ui/PortalMobileDrawer";

export type BranchTab = 
  | "overview" 
  | "rooms"
  | "groups" 
  | "sessions"
  | "subjects_colors"
  | "students_enrollments"
  | "student_attendance"
  | "exams"
  | "agents"
  | "teachers" 
  | "teacher_accounts"
  | "cash" 
  | "registrations" 
  | "reports" 
  | "settings";

interface BranchSidebarProps {
  activeTab: BranchTab;
  setActiveTab: (tab: BranchTab) => void;
}

export const BranchSidebar: React.FC<BranchSidebarProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const { branch, userName, roleLabel, stats } = useBranchContext();
  const [lang, setLang] = React.useState<"ar" | "en">("ar");

  React.useEffect(() => {
    const saved = localStorage.getItem("branch_dashboard_lang");
    if (saved === "ar" || saved === "en") setLang(saved);

    const onLangChange = () => {
      const current = localStorage.getItem("branch_dashboard_lang");
      if (current === "ar" || current === "en") setLang(current);
    };
    window.addEventListener("branch_lang_changed", onLangChange);
    return () => window.removeEventListener("branch_lang_changed", onLangChange);
  }, []);

  const isEN = lang === "en";

  const menuItems = [
    { id: "overview", label: isEN ? "Overview & KPIs" : "لوحة المؤشرات العامة", icon: BarChart3 },
    { id: "rooms", label: isEN ? "Branch Classrooms" : "إدارة قاعات ومخابر الفرع", icon: DoorOpen, badge: stats.rooms_count > 0 ? `${stats.rooms_count} قاعات` : undefined },
    { id: "groups", label: isEN ? "Weekly Timetable" : "الجدول الأسبوعي والأفواج", icon: Users2 },
    { id: "sessions", label: isEN ? "Sessions & Time Slots" : "برمجة وتعديل الحصص الأكاديمية", icon: Clock, badge: isEN ? "Flexible" : "مرن ⏰" },
    { id: "subjects_colors", label: isEN ? "Subject Colors & Themes" : "ألوان وتصنيفات المواد", icon: Palette, badge: "ألوان 🎨" },
    { id: "students_enrollments", label: isEN ? "Student Group Inscriptions" : "تسجيلات واشتراكات الطلبة", icon: Users, badge: "الطلبة 👥" },
    { id: "student_attendance", label: isEN ? "Student Attendance Sheets" : "إدارة الحضور والغياب للطلبة", icon: ClipboardCheck, badge: "مناداة 📋" },
    { id: "exams", label: isEN ? "Exams & Results Tracking" : "متابعة الامتحانات والنتائج", icon: GraduationCap, badge: "امتحانات 🎓" },
    { id: "agents", label: isEN ? "Branch Reception & Agents" : "أعوان الاستقبال والعمليات", icon: Users2, badge: "الاستقبال 🛎️" },
    { id: "registrations", label: isEN ? "Admissions Desk & Tuition" : "شباك القبول والتحصيل المالي", icon: Receipt },
    { id: "cash", label: isEN ? "Daily Cash Register" : "رصد تحصيل الصندوق اليومي", icon: WalletCards },
    { id: "teacher_accounts", label: isEN ? "Faculty Accounts & Credentials" : "حسابات الأساتذة وكلمات المرور", icon: KeyRound, badge: isEN ? "New 🔑" : "جديد 🔑" },
    { id: "teachers", label: isEN ? "Faculty Attendance Log" : "حضور وغياب الأساتذة", icon: UserCheck },
    { id: "reports", label: isEN ? "Branch Reports & Budget" : "تقارير الفرع والموازنات", icon: FileSpreadsheet },
    { id: "settings", label: isEN ? "Branch Settings & Security" : "الإعدادات والصلاحيات", icon: ShieldAlert },
  ];

  return (
    <>
      <PortalMobileDrawer
        title={branch?.name || "المعهد الدولي لتعليم اللغات"}
        subtitle={branch?.city ? `فرع ولاية ${branch.city}` : "إدارة الفرع"}
        menuItems={menuItems}
        activeTab={activeTab}
        onSelectTab={(id) => setActiveTab(id as BranchTab)}
        quickTabIds={["overview", "registrations", "groups", "cash"]}
        dir={isEN ? "ltr" : "rtl"}
        footerContent={
          <div className="space-y-1.5">
            <Link
              href="/"
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-gray-700 hover:bg-purple-100"
            >
              <span>الصفحة الرئيسية للمعهد</span>
              <Building2 className="w-4 h-4" />
            </Link>
            <Link
              href="/agent"
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-purple-800 hover:bg-purple-100"
            >
              <span>شباك الاستقبال</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => {
                if (confirm("هل ترغب فعلاً في تسجيل الخروج من فضاء الفرع؟")) {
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
      
      {/* 1. شعار الفرع الديناميكي */}
      <div>
        <div className="flex items-center gap-3 px-3 py-2 mb-6 border-b border-purple-200/60 pb-5">
          <div className="w-11 h-11 rounded-2xl bg-[#2D0C4E] text-white flex items-center justify-center shadow-md">
            <Building2 className="w-6 h-6 text-[#F6CF57]" />
          </div>
          <div className="overflow-hidden">
            <h1 className="text-base font-black text-[#2D0C4E] leading-tight truncate">
              {branch?.name || "معهد الفصاحة"}
            </h1>
            <p className="text-[11px] font-bold text-purple-700/80 truncate">
              {branch?.city ? `فرع ولاية ${branch.city}` : "الفرع المعتمد"}
            </p>
          </div>
        </div>

        {/* 2. عناصر القائمة */}
        <nav className="space-y-1 overflow-y-auto max-h-[calc(100vh-250px)] pr-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as BranchTab)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#2D0C4E] text-white shadow-md font-black"
                    : "text-gray-700 hover:bg-purple-100/70 hover:text-[#2D0C4E]"
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#F6CF57]" : "text-purple-600"}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-black shrink-0 ${
                      isActive
                        ? "bg-[#F6CF57] text-[#2D0C4E]"
                        : "bg-purple-200 text-purple-900"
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

      {/* 3. بطاقة الفرع والروابط السريعة المربوطة بالداتابايز */}
      <div className="pt-4 border-t border-purple-200/60 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] font-black flex items-center justify-center text-xs shadow-sm shrink-0">
            {branch?.city ? branch.city.slice(0, 2) : "ش.ف"}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-black text-[#2D0C4E] truncate">
              {branch?.name || "فرع الشلف - الشطية"}
            </h4>
            <p className="text-[10px] text-gray-500 font-bold truncate">
              {roleLabel}: {branch?.director_name || userName}
            </p>
          </div>
        </div>

        <div className="space-y-1 pt-1">
          <Link
            href="/"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <span>الصفحة الرئيسية للمعهد</span>
            <Building2 className="w-3.5 h-3.5 text-gray-400" />
          </Link>

          <Link
            href="/agent"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-colors"
          >
            <span>شباك الاستقبال (Espace Agent)</span>
            <ExternalLink className="w-3.5 h-3.5 text-purple-600" />
          </Link>

          <button
            type="button"
            onClick={() => {
              if (confirm("هل ترغب فعلاً في تسجيل الخروج من فضاء الفرع؟")) {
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
