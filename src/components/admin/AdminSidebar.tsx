"use client";

import React from "react";
import Link from "next/link";
import {
  Landmark,
  LayoutDashboard,
  Building2,
  Users,
  ClipboardCheck,
  BookOpen,
  Tag,
  WalletCards,
  CalendarDays,
  UserCog,
  ShieldAlert,
  FileEdit,
  Settings,
  Receipt,
  Eye,
  LogOut,
  ArrowRight,
  X,
} from "lucide-react";
import { PortalMobileDrawer } from "@/components/ui/PortalMobileDrawer";
import { AdminTab } from "./types";

interface AdminSidebarProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  isCollapsed: boolean;
  setIsCollapsed: (v: boolean) => void;
  onOpenReceiptPreview: () => void;
  counts: {
    branches: number;
    students: number;
    enrollments: number;
    subjects: number;
    pricing: number;
    pendingTransfers: number;
    workers: number;
    pendingApprovals: number;
  };
  isEN?: boolean;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed,
  onOpenReceiptPreview,
  counts,
  isEN = false,
}) => {
  const menuItems: {
    id: AdminTab;
    label: string;
    icon: React.ElementType;
    badge?: string;
    badgeTone?: "default" | "gold" | "purple" | "pulse";
  }[] = [
    {
      id: "overview",
      label: isEN ? "Executive Overview" : "لوحة التحكم والقيادة المركزية",
      icon: LayoutDashboard,
      badgeTone: "pulse",
    },
    {
      id: "branches",
      label: isEN ? "BRANCHE" : "فروع",
      icon: Building2,
      badge: `${counts.branches} ${isEN ? "" : "فروع"}`.trim(),
    },
    {
      id: "students",
      label: isEN ? "Students" : "التلاميذ",
      icon: Users,
      badge: `${counts.students} ${isEN ? "" : "طلاب"}`.trim(),
    },
    {
      id: "enrollments",
      label: isEN ? "Enrollments & Catalog" : "التسجيلات والاشتراكات",
      icon: ClipboardCheck,
      badge: `${counts.enrollments} ${isEN ? "" : "اشتراك"}`.trim(),
      badgeTone: "gold",
    },
    {
      id: "subjects",
      label: isEN ? "Academic Subjects" : "المواد الدراسية",
      icon: BookOpen,
      badge: `${counts.subjects} ${isEN ? "" : "مادة"}`.trim(),
    },
    {
      id: "pricing",
      label: isEN ? "Courses & Pricing" : "تسعيرة المواد والأفواج",
      icon: Tag,
      badge: `${counts.pricing} ${isEN ? "" : "بنود"}`.trim(),
      badgeTone: "gold",
    },
    {
      id: "finance",
      label: isEN ? "Finance & Payments" : "المالية والمدفوعات",
      icon: WalletCards,
      badge: counts.pendingTransfers > 0 ? `${counts.pendingTransfers} ${isEN ? "req" : "طلبات"}` : undefined,
      badgeTone: "purple",
    },
    {
      id: "timetables",
      label: isEN ? "Timetables" : "الجداول الزمنية",
      icon: CalendarDays,
    },
    {
      id: "workers",
      label: isEN ? "Workers & Roles" : "إدارة العمال والصلاحيات",
      icon: UserCog,
      badge: `${counts.workers}`,
    },
    {
      id: "approvals",
      label: isEN ? "Sensitive Approvals" : "العمليات الحساسة",
      icon: ShieldAlert,
      badge: counts.pendingApprovals > 0 ? `${counts.pendingApprovals}` : undefined,
      badgeTone: "gold",
    },
    {
      id: "cms",
      label: isEN ? "Website CMS" : "محرر محتوى الموقع",
      icon: FileEdit,
    },
    {
      id: "settings",
      label: isEN ? "Settings" : "الإعدادات",
      icon: Settings,
    },
  ];

  const handleLogout = () => {
    if (confirm(isEN ? "Sign out from General Director Portal?" : "هل ترغب في إنهاء الجلسة الآمنة وتسجيل الخروج؟")) {
      localStorage.clear();
      window.location.href = "/login";
    }
  };

  return (
    <>
      <PortalMobileDrawer
        title={isEN ? "International Institute of Languages" : "المعهد الدولي لتعليم اللغات"}
        subtitle={isEN ? "Central Executive Portal" : "الجزائر • الإدارة العامة المركزية"}
        menuItems={menuItems}
        activeTab={activeTab}
        onSelectTab={(id) => setActiveTab(id as AdminTab)}
        quickTabIds={["overview", "branches", "students", "finance"]}
        dir={isEN ? "ltr" : "rtl"}
        footerContent={
          <div className="space-y-1.5">
            <Link
              href="/"
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#291230] hover:bg-[#fddfff]"
            >
              <span>{isEN ? "Public Website" : "العودة للموقع العام"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#ba1a1a] hover:bg-[#ffdad6] cursor-pointer"
            >
              <span>{isEN ? "Sign Out" : "إنهاء الجلسة الآمنة"}</span>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <aside
        dir={isEN ? "ltr" : "rtl"}
        className={`hidden lg:flex flex-col justify-between bg-white ${
          isEN ? "border-r" : "border-l"
        } border-[#ffe7ff] shadow-md h-screen sticky top-0 shrink-0 select-none transition-all duration-300 z-40 ${
          isCollapsed ? "w-0 overflow-hidden border-l-0 border-r-0" : "w-72"
        }`}
      >
        {/* Top Section */}
        <div className="flex flex-col min-h-0 flex-1">
          {/* Institute Brand Header */}
          <div className="h-20 flex items-center px-5 gap-3 border-b border-[#ffe7ff]/80 shrink-0">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#4a1257] border border-[#fee083]/60 shadow-sm shrink-0">
              <img src="/logo.jpg" alt="المعهد الدولي لتعليم اللغات" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-[#2f003b] text-sm leading-tight truncate">
                {isEN ? "International Institute of Languages" : "المعهد الدولي لتعليم اللغات"}
              </span>
              <span className="text-[11px] text-[#715c08] font-semibold truncate">
                {isEN ? "Algeria • Central General Directorate" : "الجزائر • الإدارة العامة المركزية"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsCollapsed(true)}
              title={isEN ? "Collapse sidebar" : "طي القائمة الجانبية"}
              className={`${isEN ? "ml-auto" : "mr-auto"} w-8 h-8 rounded-lg bg-[#ffe7ff] text-[#2f003b] flex items-center justify-center hover:bg-[#fddfff] transition-colors cursor-pointer shrink-0`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-1 px-3 py-3 overflow-y-auto flex-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] transition-all cursor-pointer ${
                    isEN ? "text-left" : "text-right"
                  } ${
                    isActive
                      ? "bg-[#4a1257] text-white font-bold shadow-sm"
                      : "text-[#4e444e] hover:bg-[#fddfff] hover:text-[#291230] font-semibold"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isActive ? "text-[#fee083]" : "text-[#4a1257]"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badgeTone === "pulse" ? (
                    <span className="w-2 h-2 rounded-full bg-[#fee083] animate-pulse shrink-0" />
                  ) : item.badge ? (
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                        isActive
                          ? "bg-[#fee083] text-[#231b00]"
                          : item.badgeTone === "gold"
                          ? "bg-[#fee083] text-[#231b00]"
                          : item.badgeTone === "purple"
                          ? "bg-[#fed6ff] text-[#2f003b]"
                          : "bg-[#ffe7ff] text-[#2f003b]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}

            <div className="my-1.5 border-t border-[#ffe7ff]" />

            {/* Quick Action: Receipt Simulation Preview */}
            <button
              type="button"
              onClick={onOpenReceiptPreview}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[#4e444e] hover:bg-[#fddfff] hover:text-[#291230] transition-all font-semibold text-xs ${
                isEN ? "text-left" : "text-right"
              } cursor-pointer`}
            >
              <div className="flex items-center gap-2.5">
                <Receipt className="w-4 h-4 text-[#715c08]" />
                <span>{isEN ? "Receipt Pricing Preview" : "محاكاة تعميم التسعيرة على الوصل"}</span>
              </div>
              <Eye className="w-3.5 h-3.5 text-[#715c08]" />
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3.5 flex flex-col gap-2 border-t border-[#ffe7ff] shrink-0">
          <div className="bg-[#ffeffd] p-2.5 rounded-xl border border-[#ffe7ff] flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#715c08] animate-ping shrink-0" />
            <div className="flex flex-col text-[11px]">
              <span className="text-[#2f003b] font-bold">{isEN ? "Central Servers Online" : "اتصال الخوادم المركزية"}</span>
              <span className="text-[#80737f]">{isEN ? "Live sync secured 100%" : "الربط اللحظي مؤمن 100%"}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              className="flex-1 flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold text-[#4e444e] hover:bg-[#fddfff] transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>{isEN ? "Website" : "الموقع"}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold text-[#ba1a1a] hover:bg-[#ffdad6] transition-colors cursor-pointer"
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

