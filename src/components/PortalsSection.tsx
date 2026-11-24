"use client";

import React from "react";
import Link from "next/link";
import { 
  GraduationCap, 
  Building2, 
  Receipt, 
  Sparkles, 
  ArrowLeft, 
  ArrowRight,
  ShieldCheck,
  Users,
  CalendarCheck2,
  Wallet,
  Clock
} from "lucide-react";
import { Lang } from "@/lib/i18n";

interface PortalsSectionProps {
  currentLang: Lang;
}

export const PortalsSection: React.FC<PortalsSectionProps> = ({ currentLang }) => {
  const isRTL = currentLang === "ar";
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section className="py-16 md:py-20 bg-gradient-to-b from-white via-[#FAF5FC] to-white border-y border-purple-100/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100/80 text-[#2D0C4E] text-xs font-black">
            <Sparkles className="w-3.5 h-3.5 text-[#F6CF57]" />
            <span>{isRTL ? "المنظومة الرقمية الموحدة للمعهد" : "Unified Digital Ecosystem"}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#2D0C4E] tracking-tight">
            {isRTL ? "بوابات الدخول المهنية وفضاءات العمل" : "Professional Access Portals & Workspaces"}
          </h2>

          <p className="text-xs sm:text-sm text-[#735987] font-medium leading-relaxed">
            {isRTL 
              ? "بيئة رقمية متكاملة تتيح للأساتذة والإدارة المركزية وشؤون الطلبة متابعة الحصص، رصد الحضور اللحظي، التحصيل المالي، وإدارة الفروع بدقة وكفاءة."
              : "An integrated digital environment enabling teachers, branch directors, and admissions to manage sessions, live roll call, and finances."}
          </p>
        </div>

        {/* 3 Main Portal Entrance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* 1. Espace Professeur (بوابة الأستاذ) */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden">
            <div className="absolute top-0 right-0 left-0 h-1.5 bg-[#2D0C4E]" />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                  <GraduationCap className="w-7 h-7" />
                </div>
                <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
                  {isRTL ? "فضاء الأستاذ" : "Faculty Portal"}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-black text-[#2D0C4E] group-hover:text-purple-900 transition-colors">
                  {isRTL ? "بوابة الأستاذ (Espace Professeur)" : "Teacher Workspace"}
                </h3>
                <p className="text-xs text-gray-500 font-medium mt-1">
                  {isRTL ? "المتابعة البيداغوجية والتدريس الأكاديمي" : "Pedagogical follow-up & academic teaching"}
                </p>
              </div>

              <ul className="space-y-2 text-xs font-medium text-gray-600 border-t border-purple-50 pt-3">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F6CF57]" />
                  <span>لوحة الحصص اليومية ورصد الحضور اللحظي (Live Roll Call)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F6CF57]" />
                  <span>إدارة الأفواج والطلبة وتوزيع الكفاءات اللغوية (CEFR)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F6CF57]" />
                  <span>سجل الغيابات والتبريرات الرسمية والشهادات الطبية</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F6CF57]" />
                  <span>المراسلات الإدارية وكشف المستحقات والأجور (CCP)</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <Link
                href="/teacher"
                className="w-full py-3 px-4 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-98"
              >
                <span>{isRTL ? "دخول بوابة الأستاذ (Espace Professeur)" : "Access Teacher Portal"}</span>
                <ArrowIcon className="w-4 h-4 text-[#F6CF57]" />
              </Link>
            </div>
          </div>

          {/* 2. Espace Directeur (فضاء المدير وإدارة الفرع) */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden">
            <div className="absolute top-0 right-0 left-0 h-1.5 bg-[#8957BD]" />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-purple-100 text-[#2D0C4E] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                  <Building2 className="w-7 h-7 text-[#2D0C4E]" />
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                  {isRTL ? "فضاء الإدارة" : "Director Portal"}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-black text-[#2D0C4E] group-hover:text-purple-900 transition-colors">
                  {isRTL ? "فضاء المدير (Espace Directeur)" : "Branch Director Workspace"}
                </h3>
                <p className="text-xs text-gray-500 font-medium mt-1">
                  {isRTL ? "الإشراف الإداري والميداني للفروع" : "Administrative branch management & oversight"}
                </p>
              </div>

              <ul className="space-y-2 text-xs font-medium text-gray-600 border-t border-purple-50 pt-3">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
                  <span>لوحة الإشراف الإداري للفرع والعد التنازلي للقاعات</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
                  <span>رصد تحصيل الصندوق والسيولة النقدية اليومية (Espèce & BaridiMob)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
                  <span>الجدول الأسبوعي للقاعات وتسكين الأفواج التدريسية</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
                  <span>إدارة الصلاحيات والأمان الأكاديمي (RBAC)</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <Link
                href="/branch"
                className="w-full py-3 px-4 rounded-2xl bg-[#5C248B] hover:bg-[#431475] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-98"
              >
                <span>{isRTL ? "دخول فضاء المدير (Espace Directeur)" : "Access Director Portal"}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 3. Espace Admissions & Inscription (شباك القبول والتسجيل) */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-amber-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden">
            <div className="absolute top-0 right-0 left-0 h-1.5 bg-[#F6CF57]" />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-900 border border-amber-200 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                  <Receipt className="w-7 h-7 text-amber-700" />
                </div>
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
                  {isRTL ? "القبول والتسجيل" : "Admissions & Desk"}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-black text-[#2D0C4E] group-hover:text-purple-900 transition-colors">
                  {isRTL ? "شباك القبول والتحصيل (Caisse)" : "Admissions & Cashier Desk"}
                </h3>
                <p className="text-xs text-gray-500 font-medium mt-1">
                  {isRTL ? "تثبيت المقاعد وإصدار وصولات الاستلام الفورية" : "Seat reservation & receipt generation"}
                </p>
              </div>

              <ul className="space-y-2 text-xs font-medium text-gray-600 border-t border-purple-50 pt-3">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>شباك التحصيل الفوري وإصدار الوصل المرجعي (PDF & WhatsApp)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>طابور التسجيلات النشطة وتتبع مهلة الـ 48 ساعة</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>متابعة الطاقة الاستيعابية للأفواج المفتوحة والمقاعد الشاغرة</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>بوابة حجز المقعد الأكاديمي الرقمية للطلبة الجدد</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <Link
                href="/branch?tab=registrations"
                className="w-full py-3 px-4 rounded-2xl bg-[#F6CF57] hover:bg-[#e4be42] text-[#2D0C4E] font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-98"
              >
                <span>{isRTL ? "دخول شباك التحصيل والتسجيل" : "Access Admissions Desk"}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
