"use client";

import React, { useState, useEffect } from "react";
import { 
  Building2, 
  UserPlus, 
  Receipt, 
  LogOut, 
  Calendar,
  Sparkles,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";
import { AgentTab } from "./AgentSidebar";
import { PortalLanguageToggle } from "@/components/PortalLanguageToggle";
import { usePortalLanguage } from "@/lib/usePortalLanguage";

interface AgentTopBarProps {
  onQuickAdmission: () => void;
  onQuickPayment: () => void;
}

export const AgentTopBar: React.FC<AgentTopBarProps> = ({
  onQuickAdmission,
  onQuickPayment,
}) => {
  const { isEN } = usePortalLanguage();
  const [agentName, setAgentName] = useState("");
  const [branchName, setBranchName] = useState("");
  const [currentDateStr, setCurrentDateStr] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedName = localStorage.getItem("user_full_name") || localStorage.getItem("user_name");
      const storedBranch = localStorage.getItem("user_branch_name");
      if (storedName) setAgentName(storedName);
      if (storedBranch) setBranchName(storedBranch);

      const now = new Date();
      const options: Intl.DateTimeFormatOptions = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      };
      setCurrentDateStr(now.toLocaleDateString(isEN ? 'en-US' : 'ar-DZ', options));
    }
  }, [isEN]);

  const handleLogout = () => {
    if (confirm(isEN ? "Sign out and return to login page?" : "هل ترغب فعلاً في تسجيل الخروج والعودة لصفحة الدخول؟")) {
      localStorage.clear();
      window.location.href = "/login";
    }
  };

  return (
    <header className="min-h-16 sm:min-h-[72px] py-2 px-3 sm:px-6 bg-white border-b border-purple-100 flex flex-wrap items-center justify-between gap-2 sticky top-0 z-30 shadow-xs">
      
      {/* Agent Info */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
        <div className="relative shrink-0">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-[#2D0C4E] to-[#601a97] text-white flex items-center justify-center font-black text-sm sm:text-base shadow-sm border border-purple-200">
            {(agentName || "A").slice(0, 1).toUpperCase()}
          </div>
          <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" title={isEN ? "Online Now" : "متصل الآن"} />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-xs sm:text-sm font-black text-[#2D0C4E] truncate">
              {agentName || (isEN ? "Admin Agent" : "العون الإداري")}
            </h2>
            <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-50 text-blue-800 border border-blue-200 items-center gap-1 shrink-0">
              <ShieldCheck className="w-3 h-3 text-blue-600" />
              {isEN ? "Reception & Admin Agent" : "عون إداري واستقبال"}
            </span>
            <span className="hidden md:inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
              {isEN ? "Authorized Access" : "صلاحيات معتمدة"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-medium text-gray-500 mt-0.5">
            <span className="text-purple-900 font-bold flex items-center gap-1 truncate">
              <Building2 className="w-3 h-3 text-purple-700 shrink-0" />
              <span className="truncate">{branchName || (isEN ? "Certified Branch" : "الفرع المعتمد")}</span>
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:flex text-gray-500 items-center gap-1 shrink-0">
              <Calendar className="w-3 h-3 text-gray-400" />
              <span>{currentDateStr || (isEN ? "Today" : "اليوم الدراسي الحالي")}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center gap-2.5">
        <PortalLanguageToggle compact />
        <button
          type="button"
          onClick={onQuickAdmission}
          className="px-3.5 py-2 rounded-xl bg-purple-900 hover:bg-purple-800 text-[#F6CF57] text-xs font-black shadow-sm flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 border border-purple-800"
        >
          <UserPlus className="w-4 h-4 text-[#F6CF57]" />
          <span className="hidden sm:inline">{isEN ? "Register New Student" : "تسجيل طالب جديد"}</span>
          <span className="sm:hidden">{isEN ? "Register" : "تسجيل"}</span>
        </button>

        <button
          type="button"
          onClick={onQuickPayment}
          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
        >
          <Receipt className="w-4 h-4 text-emerald-200" />
          <span className="hidden sm:inline">{isEN ? "Collect Payment" : "قبض وصل"}</span>
          <span className="sm:hidden">{isEN ? "Collect" : "قبض"}</span>
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
          title={isEN ? "Sign Out" : "تسجيل الخروج والعودة للبوابة الرئيسية"}
        >
          <LogOut className="w-4 h-4 text-rose-600" />
          <span className="hidden md:inline">{isEN ? "Sign Out" : "خروج"}</span>
        </button>
      </div>
    </header>
  );
};
