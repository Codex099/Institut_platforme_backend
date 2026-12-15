"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Building2, 
  LayoutDashboard,
  UserPlus, 
  Clock, 
  Receipt, 
  AlertCircle, 
  Users, 
  LogOut,
  Sparkles,
  ExternalLink,
  ChevronLeft
} from "lucide-react";
import { PortalMobileDrawer } from "@/components/ui/PortalMobileDrawer";
import { usePortalLanguage } from "@/lib/usePortalLanguage";

export type AgentTab = 
  | "overview"
  | "admissions_create"
  | "pre_registrations"
  | "payments"
  | "unpaid"
  | "groups_availability";

interface AgentSidebarProps {
  activeTab: AgentTab;
  setActiveTab: (tab: AgentTab) => void;
  pendingPreRegsCount?: number;
  unpaidCount?: number;
}

export const AgentSidebar: React.FC<AgentSidebarProps> = ({
  activeTab,
  setActiveTab,
  pendingPreRegsCount = 0,
  unpaidCount = 0,
}) => {
  const { isEN, dir } = usePortalLanguage();
  const [agentName, setAgentName] = useState("");
  const [branchName, setBranchName] = useState("");
  const [branchCity, setBranchCity] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedName = localStorage.getItem("user_full_name") || localStorage.getItem("user_name");
      const storedBranch = localStorage.getItem("user_branch_name");
      if (storedName) setAgentName(storedName);
      if (storedBranch) setBranchName(storedBranch);
    }
  }, []);

  const menuItems = [
    {
      id: "overview" as AgentTab,
      label: isEN ? "Reception Dashboard & KPIs" : "لوحة الاستقبال والمؤشرات",
      icon: LayoutDashboard,
      badge: undefined,
    },
    {
      id: "admissions_create" as AgentTab,
      label: isEN ? "Register New Student" : "تسجيل طالب جديد بالمركز",
      icon: UserPlus,
      badge: isEN ? "Live" : "فوري",
    },
    {
      id: "pre_registrations" as AgentTab,
      label: isEN ? "Pre-Registrations & Bookings" : "طلبات الحجز والتسجيل الأولي",
      icon: Clock,
      badge: pendingPreRegsCount > 0 ? `${pendingPreRegsCount} ${isEN ? "req" : "طلب"}` : undefined,
    },
    {
      id: "payments" as AgentTab,
      label: isEN ? "Finance & Payments" : "المالية والمدفوعات",
      icon: Receipt,
      badge: undefined,
    },
    {
      id: "unpaid" as AgentTab,
      label: isEN ? "Unpaid & Pending Dues" : "متابعة الديون والاشتراكات المعلقة",
      icon: AlertCircle,
      badge: unpaidCount > 0 ? `${unpaidCount} ${isEN ? "unpaid" : "غير مسدد"}` : undefined,
    },
    {
      id: "groups_availability" as AgentTab,
      label: isEN ? "Available Group Seats" : "شواغر ومقاعد الأفواج المتاحة",
      icon: Users,
      badge: undefined,
    },
  ];

  const handleLogout = () => {
    if (confirm(isEN ? "Sign out from Administrative Agent Portal?" : "هل ترغب فعلاً في تسجيل الخروج من فضاء العون الإداري؟")) {
      localStorage.clear();
      window.location.href = "/login";
    }
  };

  return (
    <>
      <PortalMobileDrawer
        title={isEN ? "International Language Institute" : "المعهد الدولي لتعليم اللغات"}
        subtitle={`${branchName || (isEN ? "Branch" : "الفرع")} • ${isEN ? "Reception Desk" : "شباك الاستقبال"}`}
        menuItems={menuItems}
        activeTab={activeTab}
        onSelectTab={(id) => setActiveTab(id as AgentTab)}
        quickTabIds={["overview", "admissions_create", "pre_registrations", "payments"]}
        dir={dir}
        footerContent={
          <div className="space-y-1.5">
            <Link
              href="/"
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-gray-700 hover:bg-purple-100"
            >
              <span>{isEN ? "Institute Home" : "الصفحة الرئيسية للمعهد"}</span>
              <Building2 className="w-4 h-4" />
            </Link>
            <Link
              href="/branch"
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-purple-800 hover:bg-purple-100"
            >
              <span>{isEN ? "Branch Director Portal" : "بوابة مدير الفرع"}</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <span>{isEN ? "Sign Out" : "تسجيل الخروج"}</span>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <aside className={`hidden lg:flex w-72 bg-[#FAF5FC] ${isEN ? "border-r text-left" : "border-l text-right"} border-purple-200/80 p-5 flex-col justify-between shrink-0 min-h-screen select-none shadow-xs`} dir={dir}>
      
      {/* 1. Header & Identity */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-1">
          <div className="w-11 h-11 rounded-2xl overflow-hidden bg-[#2D0C4E] shadow-md border border-purple-300 shrink-0">
            <img src="/logo.jpg" alt="المعهد الدولي لتعليم اللغات" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-sm text-[#2D0C4E]">
                {isEN ? "International Institute of Languages" : "المعهد الدولي لتعليم اللغات"}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-[11px] text-[#8957BD] font-bold">
              {isEN ? "Admin Agent • Reception Desk" : "فضاء العون الإداري • شباك الاستقبال"}
            </p>
          </div>
        </div>

        {/* Current Branch Badge */}
        <div className="bg-white p-3 rounded-2xl border border-purple-100 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400 font-bold text-[10px]">
              {isEN ? "Assigned Branch:" : "الفرع المعتمد:"}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[#2D0C4E] text-[10px] font-black">
              {isEN ? "Active • Live Desk" : "نشط • استقبال حي"}
            </span>
          </div>
          <h4 className="text-xs font-black text-[#2D0C4E] flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-purple-700" />
            <span>{branchName || (isEN ? "Branch" : "الفرع المعتمد")}</span>
          </h4>
        </div>

        {/* 2. Navigation Items */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#2D0C4E] text-white shadow-md font-black"
                    : "text-gray-700 hover:bg-purple-100/70 hover:text-[#2D0C4E]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? "text-[#F6CF57]" : "text-purple-600"}`} />
                  <span>{item.label}</span>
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

      {/* 3. Bottom Agent Profile & Logout */}
      <div className="pt-4 border-t border-purple-200/60 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] font-black flex items-center justify-center text-xs shadow-sm shrink-0">
            {(agentName || "A").slice(0, 2)}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-black text-[#2D0C4E] truncate">
              {agentName || (isEN ? "Admin Agent" : "العون الإداري")}
            </h4>
            <p className="text-[10px] text-gray-500 font-bold truncate">
              {isEN ? "Reception & Admin Agent" : "عون إداري ومسؤول الاستقبال"}
            </p>
          </div>
        </div>

        <div className="space-y-1 pt-1">
          <Link
            href="/"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <span>{isEN ? "Institute Home" : "الصفحة الرئيسية للمعهد"}</span>
            <Building2 className="w-3.5 h-3.5 text-gray-400" />
          </Link>

          <Link
            href="/branch"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-colors"
          >
            <span>{isEN ? "Branch Director Portal" : "بوابة مدير الفرع"}</span>
            <ExternalLink className="w-3.5 h-3.5 text-purple-600" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <span>{isEN ? "Sign Out" : "تسجيل الخروج"}</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </aside>
    </>
  );
};
