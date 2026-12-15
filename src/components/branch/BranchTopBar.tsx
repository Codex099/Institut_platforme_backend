"use client";

import React from "react";
import { Plus, Calendar, FileText, Building2, ChevronDown, Sparkles, LogOut } from "lucide-react";
import { PortalLanguageToggle } from "@/components/PortalLanguageToggle";
import { useBranchContext } from "@/lib/useBranchContext";
import { usePortalLanguage } from "@/lib/usePortalLanguage";

interface BranchTopBarProps {
  onOpenNewGroup?: () => void;
  onOpenReports?: () => void;
}

export const BranchTopBar: React.FC<BranchTopBarProps> = ({
  onOpenNewGroup,
  onOpenReports,
}) => {
  const { branch, userName, roleLabel, isSupervisor } = useBranchContext();
  const { isEN } = usePortalLanguage();

  return (
    <header className="h-16 sm:h-20 px-4 sm:px-8 bg-[#fff7fb]/95 backdrop-blur-md border-b border-[#ffe7ff] flex items-center justify-between sticky top-0 z-30 shadow-xs">
      
      {/* 1. اليمين (في RTL): ترحيب وبيانات مدير الفرع الحية من قاعدة البيانات */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative shrink-0">
          <div className="w-10 h-10 rounded-full bg-[#4a1257] text-[#fee083] flex items-center justify-center font-black text-sm shadow-sm">
            {userName ? userName.slice(0, 1).toUpperCase() : "م"}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-xs sm:text-sm font-black text-[#2f003b] truncate">
              {userName || (isEN ? "Branch Director" : "مدير الفرع المعتمد")}
            </h2>
            <span className={`hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
              isSupervisor
                ? "bg-[#fee083] text-[#231b00] border-[#fee083]"
                : "bg-[#ffeffd] text-[#2f003b] border-[#ffe7ff]"
            }`}>
              {roleLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-medium text-[#4e444e] mt-0.5">
            <span className="text-[#4a1257] font-bold flex items-center gap-1 truncate">
              <Building2 className="w-3 h-3 shrink-0" />
              <span className="truncate">{branch?.name || (isEN ? "Certified Branch" : "الفرع المعتمد")}</span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. Actions */}
      <div className="flex items-center gap-2.5">
        <PortalLanguageToggle compact />
        <div className="hidden md:flex items-center gap-1.5 bg-purple-50 px-3.5 py-1.5 rounded-xl border border-purple-200 text-xs font-black text-[#2D0C4E]">
          <Building2 className="w-3.5 h-3.5 text-purple-700" />
          <span>{branch?.name || (isEN ? "Branch" : "الفرع")}</span>
        </div>

        <button
          type="button"
          onClick={onOpenNewGroup}
          className="px-4 py-2 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] text-xs font-black shadow-md flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4 text-[#F6CF57]" />
          <span>{isEN ? "Open New Group" : "فتح فوج جديد"}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (confirm(isEN ? "Are you sure you want to sign out?" : "هل ترغب فعلاً في تسجيل الخروج؟")) {
              localStorage.clear();
              window.location.href = "/login";
            }
          }}
          className="p-2 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          title={isEN ? "Sign Out" : "تسجيل الخروج"}
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

    </header>
  );
};
