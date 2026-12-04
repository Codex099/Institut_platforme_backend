"use client";

import React from "react";
import { Plus, Calendar, FileText, Building2, ChevronDown, Sparkles, LogOut } from "lucide-react";
import { useBranchContext } from "@/lib/useBranchContext";

interface BranchTopBarProps {
  onOpenNewGroup?: () => void;
  onOpenReports?: () => void;
}

export const BranchTopBar: React.FC<BranchTopBarProps> = ({
  onOpenNewGroup,
  onOpenReports,
}) => {
  const { branch, userName, roleLabel, isDirector, isSupervisor, allBranches, branchId, switchBranch, userRole } = useBranchContext();

  const isSuperAdmin = userRole === "super_admin";

  return (
    <header className="h-18 px-6 bg-white border-b border-purple-100 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
      
      {/* 1. اليمين (في RTL): ترحيب وبيانات مدير الفرع الحية من قاعدة البيانات */}
      <div className="flex items-center gap-3.5">
        <div className="relative">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2D0C4E] to-[#4F1A77] text-white flex items-center justify-center font-black text-base shadow-sm border border-purple-200">
            {userName ? userName.slice(0, 1).toUpperCase() : "م"}
          </div>
          <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-black text-[#2D0C4E]">
              {userName || "مدير الفرع المعتمد"}
            </h2>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
              isSupervisor
                ? "bg-amber-100 text-amber-900 border-amber-200"
                : "bg-purple-100 text-[#2D0C4E] border-purple-200"
            }`}>
              {roleLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-medium text-gray-500 mt-0.5">
            <span className="text-purple-900 font-bold flex items-center gap-1">
              <Building2 className="w-3 h-3 text-purple-700" />
              <span>{branch?.name || "فرع الشلف - الشطية"}</span>
            </span>
            <span>•</span>
            <span className="text-emerald-700 font-bold">الفترة الصباحية والمسائية نشطة</span>
          </div>
        </div>
      </div>

      {/* 2. اليسار (في RTL): وسم الفرع المعتمد + أزرار الإجراءات السريعة للمدير */}
      <div className="flex items-center gap-2.5">
        {/* وسم الفرع الرسمي (خاص بفرع المدير حصراً بدون أي قائمة منسدلة) */}
        <div className="hidden md:flex items-center gap-1.5 bg-purple-50 px-3.5 py-1.5 rounded-xl border border-purple-200 text-xs font-black text-[#2D0C4E]">
          <Building2 className="w-3.5 h-3.5 text-purple-700" />
          <span>{branch?.name || "فرع الشطية"}</span>
        </div>

        <button
          type="button"
          onClick={onOpenNewGroup}
          className="px-4 py-2 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] text-xs font-black shadow-md flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4 text-[#F6CF57]" />
          <span>فتح فوج جديد</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (confirm("هل ترغب فعلاً في تسجيل الخروج؟")) {
              localStorage.clear();
              window.location.href = "/login";
            }
          }}
          className="p-2 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          title="تسجيل الخروج"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

    </header>
  );
};
