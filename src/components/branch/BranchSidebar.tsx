"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarDays,
  UserCog,
  WalletCards,
  Settings,
  LogOut,
} from "lucide-react";
import { useBranchContext } from "@/lib/useBranchContext";
import { PortalMobileDrawer } from "@/components/ui/PortalMobileDrawer";

export type BranchTab =
  | "overview"
  | "students"
  | "subjects"
  | "timetables"
  | "workers"
  | "finance"
  | "settings";

interface BranchSidebarProps {
  activeTab: BranchTab;
  setActiveTab: (tab: BranchTab) => void;
}

export const BranchSidebar: React.FC<BranchSidebarProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const { branch, userName, roleLabel } = useBranchContext();
  const [lang, setLang] = React.useState<"ar" | "en">("ar");

  React.useEffect(() => {
    const saved = localStorage.getItem("user_selected_lang") || localStorage.getItem("branch_dashboard_lang");
    if (saved === "ar" || saved === "en") setLang(saved);

    const onSiteLang = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === "ar" || detail === "en") setLang(detail);
    };
    const onBranchLang = () => {
      const current = localStorage.getItem("user_selected_lang") || localStorage.getItem("branch_dashboard_lang");
      if (current === "ar" || current === "en") setLang(current);
    };
    window.addEventListener("site_lang_changed", onSiteLang);
    window.addEventListener("branch_lang_changed", onBranchLang);
    return () => {
      window.removeEventListener("site_lang_changed", onSiteLang);
      window.removeEventListener("branch_lang_changed", onBranchLang);
    };
  }, []);

  const isEN = lang === "en";

  const menuItems: { id: BranchTab; label: string; icon: React.ElementType; badge?: string }[] = [
    { id: "overview", label: isEN ? "Branch Overview" : "لوحة مؤشرات الفرع", icon: LayoutDashboard },
    { id: "students", label: isEN ? "Students & Enrollments" : "التلاميذ والاشتراكات", icon: Users },
    { id: "subjects", label: isEN ? "Academic Subjects" : "المواد الدراسية", icon: BookOpen },
    { id: "timetables", label: isEN ? "Timetables & Groups" : "الجداول والأفواج", icon: CalendarDays },
    { id: "workers", label: isEN ? "Branch Staff & Teachers" : "فريق العمل بالفرع", icon: UserCog },
    { id: "finance", label: isEN ? "Branch Cash & Finance" : "المالية وخزينة الفرع", icon: WalletCards },
    { id: "settings", label: isEN ? "Branch Settings" : "إعدادات الفرع", icon: Settings },
  ];

  const handleLogout = () => {
    if (confirm(isEN ? "Sign out from Branch Portal?" : "هل ترغب في إنهاء الجلسة وتسجيل الخروج؟")) {
      localStorage.clear();
      window.location.href = "/login";
    }
  };

  return (
    <>
      <PortalMobileDrawer
        title={branch?.name || "المعهد الدولي لتعليم اللغات"}
        subtitle={branch?.city ? `فرع ولاية ${branch.city}` : "إدارة الفرع"}
        menuItems={menuItems}
        activeTab={activeTab}
        onSelectTab={(id) => setActiveTab(id as BranchTab)}
        quickTabIds={["overview", "students", "timetables", "finance"]}
        dir={isEN ? "ltr" : "rtl"}
        footerContent={
          <div className="space-y-1.5">
            <Link
              href="/"
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#4e444e] hover:bg-[#ffeffd]"
            >
              <span>الصفحة الرئيسية للمعهد</span>
              <Building2 className="w-4 h-4 text-[#4a1257]" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#ba1a1a] hover:bg-red-50 cursor-pointer"
            >
              <span>تسجيل الخروج</span>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <aside className="hidden lg:flex w-[280px] bg-white border-l border-[#ffe7ff] flex-col justify-between p-5 shrink-0 shadow-xs lg:sticky lg:top-0 lg:h-screen overflow-y-auto">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center gap-3 px-1">
            <div className="w-11 h-11 rounded-full overflow-hidden border border-[#fee083] bg-white shrink-0 shadow-xs">
              <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold text-[#2f003b] truncate">
                {branch?.name || "إدارة الفرع"}
              </h1>
              <p className="text-[11px] font-bold text-[#715c08] truncate">
                {branch?.city ? `ولاية ${branch.city}` : "المعهد الدولي لتعليم اللغات"}
              </p>
            </div>
          </div>

          {/* Nav Menu (7 Clean Items matching Stitch) */}
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#2f003b] text-white shadow-sm"
                      : "text-[#4e444e] hover:bg-[#ffeffd] hover:text-[#2f003b]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#fee083]" : "text-[#4a1257]"}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#ffe7ff] space-y-3">
          <div className="flex items-center gap-3 px-1">
            <div className="w-9 h-9 rounded-full bg-[#4a1257] text-[#fee083] font-extrabold flex items-center justify-center text-xs shrink-0">
              {(userName || "م").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#2f003b] truncate">
                {userName || "مدير الفرع"}
              </div>
              <div className="text-[10px] font-bold text-[#715c08] truncate">{roleLabel}</div>
            </div>
          </div>

          <div className="space-y-1">
            <Link
              href="/"
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#4e444e] hover:bg-[#ffeffd]"
            >
              <span>الموقع الإلكتروني</span>
              <Building2 className="w-3.5 h-3.5 text-[#4a1257]" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#ba1a1a] hover:bg-red-50 cursor-pointer"
            >
              <span>إنهاء الجلسة وخروج</span>
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
