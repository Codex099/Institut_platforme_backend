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
  FolderCheck, 
  Users, 
  ArrowRightLeft, 
  History, 
  LogOut,
  Sparkles,
  ExternalLink,
  ChevronLeft
} from "lucide-react";
import { PortalMobileDrawer } from "@/components/ui/PortalMobileDrawer";

export type AgentTab = 
  | "overview"
  | "admissions_create"
  | "pre_registrations"
  | "payments"
  | "unpaid"
  | "students_files"
  | "groups_availability"
  | "fund_handover"
  | "agent_history";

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
  const [agentName, setAgentName] = useState("سفيان بن عمار");
  const [branchName, setBranchName] = useState("فرع الشلف - الشطية");
  const [branchCity, setBranchCity] = useState("الشلف");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedName = localStorage.getItem("user_full_name");
      const storedBranch = localStorage.getItem("user_branch_name");
      if (storedName) setAgentName(storedName);
      if (storedBranch) setBranchName(storedBranch);
    }
  }, []);

  const menuItems = [
    {
      id: "overview" as AgentTab,
      label: "لوحة الاستقبال والمؤشرات",
      icon: LayoutDashboard,
      badge: undefined,
    },
    {
      id: "admissions_create" as AgentTab,
      label: "تسجيل طالب جديد بالمركز",
      icon: UserPlus,
      badge: "فوري",
    },
    {
      id: "pre_registrations" as AgentTab,
      label: "طلبات الحجز والتسجيل الأولي",
      icon: Clock,
      badge: pendingPreRegsCount > 0 ? `${pendingPreRegsCount} طلب` : undefined,
    },
    {
      id: "payments" as AgentTab,
      label: "شباك القبض والوصولات A4",
      icon: Receipt,
      badge: undefined,
    },
    {
      id: "unpaid" as AgentTab,
      label: "متابعة الديون والاشتراكات المعلقة",
      icon: AlertCircle,
      badge: unpaidCount > 0 ? `${unpaidCount} غير مسدد` : undefined,
    },
    {
      id: "students_files" as AgentTab,
      label: "متابعة ملفات ووثائق الطلبة",
      icon: FolderCheck,
      badge: undefined,
    },
    {
      id: "groups_availability" as AgentTab,
      label: "شواغر ومقاعد الأفواج المتاحة",
      icon: Users,
      badge: undefined,
    },
    {
      id: "fund_handover" as AgentTab,
      label: "تسليم العهدة لمدير الفرع",
      icon: ArrowRightLeft,
      badge: "Cahier 5.5",
    },
    {
      id: "agent_history" as AgentTab,
      label: "سجل عمليات العون الإداري",
      icon: History,
      badge: undefined,
    },
  ];

  const handleLogout = () => {
    if (confirm("هل ترغب فعلاً في تسجيل الخروج من فضاء العون الإداري؟")) {
      localStorage.clear();
      window.location.href = "/login";
    }
  };

  return (
    <>
      <PortalMobileDrawer
        title="المعهد الدولي لتعليم اللغات"
        subtitle={`${branchName} • شباك الاستقبال`}
        menuItems={menuItems}
        activeTab={activeTab}
        onSelectTab={(id) => setActiveTab(id as AgentTab)}
        quickTabIds={["overview", "admissions_create", "pre_registrations", "payments"]}
        dir="rtl"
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
              href="/branch"
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-purple-800 hover:bg-purple-100"
            >
              <span>بوابة مدير الفرع</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <span>تسجيل الخروج</span>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <aside className="hidden lg:flex w-72 bg-[#FAF5FC] border-l border-purple-200/80 p-5 flex-col justify-between shrink-0 min-h-screen text-right select-none shadow-xs" dir="rtl">
      
      {/* 1. Header & Identity */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-1">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2D0C4E] to-[#5C248B] flex items-center justify-center text-[#F6CF57] font-black text-xl shadow-md border border-purple-300">
            ف
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-sm text-[#2D0C4E]">معهد الفصاحة الدولي</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-[11px] text-[#8957BD] font-bold">
              فضاء العون الإداري • شباك الاستقبال
            </p>
          </div>
        </div>

        {/* Current Branch Badge */}
        <div className="bg-white p-3 rounded-2xl border border-purple-100 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400 font-bold text-[10px]">الفرع المعتمد:</span>
            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[#2D0C4E] text-[10px] font-black">
              نشط • استقبال حي
            </span>
          </div>
          <h4 className="text-xs font-black text-[#2D0C4E] flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-purple-700" />
            <span>{branchName}</span>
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
            {agentName.slice(0, 2)}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-black text-[#2D0C4E] truncate">
              {agentName}
            </h4>
            <p className="text-[10px] text-gray-500 font-bold truncate">
              عون إداري ومسؤول الاستقبال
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
            href="/branch"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-colors"
          >
            <span>بوابة مدير الفرع</span>
            <ExternalLink className="w-3.5 h-3.5 text-purple-600" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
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
