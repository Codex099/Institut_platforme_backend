"use client";

import React from "react";
import { 
  Users, 
  Receipt, 
  Clock, 
  AlertCircle, 
  DollarSign, 
  UserPlus, 
  ArrowRightLeft,
  Calendar,
  CheckCircle2,
  TrendingUp,
  FileCheck
} from "lucide-react";
import { AgentTab } from "../AgentSidebar";

interface AgentOverviewTabProps {
  onNavigateTab: (tab: AgentTab) => void;
  stats: {
    totalStudents: number;
    todayAdmissionsCount: number;
    todayCashTotal: number;
    pendingPreRegsCount: number;
    unpaidCount: number;
    unpaidTotal: number;
  };
  recentTransactions: any[];
  recentPreRegs: any[];
  onOpenReceipt: (tx: any) => void;
}

export const AgentOverviewTab: React.FC<AgentOverviewTabProps> = ({
  onNavigateTab,
  stats,
  recentTransactions,
  recentPreRegs,
  onOpenReceipt,
}) => {
  return (
    <div className="space-y-6">
      
      {/* 1. ترحيب وتوجيه العون الإداري */}
      <div className="bg-gradient-to-l from-[#2D0C4E] to-[#4A1570] rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-[#F6CF57] text-[#2D0C4E]">
                مكتب الاستقبال والتسجيلات
              </span>
              <span className="text-purple-200 text-xs">مربوط بقاعدة البيانات الحية 100%</span>
            </div>
            <h1 className="text-2xl font-black">أهلاً بك في فضاء العون الإداري والاستقبال</h1>
            <p className="text-purple-100 text-xs mt-1 max-w-xl">
              إدارة التسجيلات، معالجة الحجوزات الأولية، تحصيل المبالغ وإصدار وصولات القبض الرسمية وتسليم العهدة لمدير الفرع.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onNavigateTab("admissions_create")}
              className="px-4 py-2.5 rounded-xl bg-[#F6CF57] hover:bg-[#ebd553] text-[#2D0C4E] text-xs font-black flex items-center gap-2 shadow-sm cursor-pointer transition-transform active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>تسجيل طالب جديد</span>
            </button>
            <button
              onClick={() => onNavigateTab("pre_registrations")}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
            >
              <Clock className="w-4 h-4 text-[#F6CF57]" />
              <span>مراجعة الحجوزات (48h)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. مؤشرات الأداء الحية (KPI Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* إجمالي المقبوضات اليومية */}
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">مقبوضات الصندوق اليوم</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">
              {stats.todayCashTotal.toLocaleString("ar-DZ")} <span className="text-xs font-bold text-gray-600">دج</span>
            </h3>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md mt-2">
              <TrendingUp className="w-3 h-3" />
              تم التوثيق والتحصيل
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* الحجوزات الأولية المعلقة 48h */}
        <div 
          onClick={() => onNavigateTab("pre_registrations")}
          className="bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs flex items-center justify-between cursor-pointer hover:border-amber-300 transition-all"
        >
          <div>
            <p className="text-xs font-bold text-gray-500">حجوزات 48h بانتظار التأكيد</p>
            <h3 className="text-2xl font-black text-amber-600 mt-1">
              {stats.pendingPreRegsCount} <span className="text-xs font-bold text-gray-600">حجز معلّق</span>
            </h3>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md mt-2">
              <Clock className="w-3 h-3 text-amber-600" />
              مهلة 48 ساعة للتأكيد
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* إجمالي الطلبة المسجلين بالفرع */}
        <div 
          onClick={() => onNavigateTab("students_files")}
          className="bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs flex items-center justify-between cursor-pointer hover:border-purple-300 transition-all"
        >
          <div>
            <p className="text-xs font-bold text-gray-500">إجمالي الطلبة المسجلين</p>
            <h3 className="text-2xl font-black text-[#2D0C4E] mt-1">
              {stats.totalStudents} <span className="text-xs font-bold text-gray-600">طالب</span>
            </h3>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md mt-2">
              <CheckCircle2 className="w-3 h-3 text-purple-600" />
              ملفات نشطة بالفرع
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-[#2D0C4E] flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* المستحقات والديون المتبقية */}
        <div 
          onClick={() => onNavigateTab("unpaid")}
          className="bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs flex items-center justify-between cursor-pointer hover:border-rose-300 transition-all"
        >
          <div>
            <p className="text-xs font-bold text-gray-500">اشتراكات معلقة / متبقية</p>
            <h3 className="text-2xl font-black text-rose-600 mt-1">
              {stats.unpaidCount} <span className="text-xs font-bold text-gray-600">طالب</span>
            </h3>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md mt-2">
              <AlertCircle className="w-3 h-3 text-rose-600" />
              متبقي: {stats.unpaidTotal.toLocaleString("ar-DZ")} دج
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. الإجراءات السريعة للعون الإداري */}
      <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs">
        <h3 className="text-sm font-black text-[#2D0C4E] mb-3 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-purple-700" />
          <span>الإجراءات الإدارية المباشرة (شباك الاستقبال)</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => onNavigateTab("admissions_create")}
            className="p-4 rounded-xl border border-purple-200 hover:border-purple-600 hover:bg-purple-50/50 flex flex-col items-center justify-center text-center gap-2 transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#2D0C4E] flex items-center justify-center group-hover:scale-110 transition-transform">
              <UserPlus className="w-5 h-5" />
            </div>
            <span className="text-xs font-black text-gray-800">تسجيل طالب جديد</span>
            <span className="text-[10px] text-gray-500">إنشاء الملف والقيد الفوري</span>
          </button>

          <button
            onClick={() => onNavigateTab("pre_registrations")}
            className="p-4 rounded-xl border border-purple-200 hover:border-amber-500 hover:bg-amber-50/50 flex flex-col items-center justify-center text-center gap-2 transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-xs font-black text-gray-800">معالجة الحجوزات 48h</span>
            <span className="text-[10px] text-gray-500">تأكيد التسجيل بعد الدفع</span>
          </button>

          <button
            onClick={() => onNavigateTab("payments")}
            className="p-4 rounded-xl border border-purple-200 hover:border-emerald-500 hover:bg-emerald-50/50 flex flex-col items-center justify-center text-center gap-2 transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Receipt className="w-5 h-5" />
            </div>
            <span className="text-xs font-black text-gray-800">شباك القبض والوصولات</span>
            <span className="text-[10px] text-gray-500">إصدار وصل A4 رسمي</span>
          </button>

          <button
            onClick={() => onNavigateTab("fund_handover")}
            className="p-4 rounded-xl border border-purple-200 hover:border-blue-500 hover:bg-blue-50/50 flex flex-col items-center justify-center text-center gap-2 transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <span className="text-xs font-black text-gray-800">تسليم العهدة للمدير</span>
            <span className="text-[10px] text-gray-500">محضر تسليم الصندوق اليومي</span>
          </button>
        </div>
      </div>

      {/* 4. جداول النشاط الحديث: آخر الوصولات + آخر الحجوزات */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* آخر عمليات القبض */}
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-600" />
              <span>آخر عمليات القبض والوصولات</span>
            </h3>
            <button
              onClick={() => onNavigateTab("payments")}
              className="text-xs font-bold text-purple-700 hover:underline cursor-pointer"
            >
              عرض الكل &larr;
            </button>
          </div>

          <div className="space-y-2.5">
            {recentTransactions.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">لا توجد عمليات قبض مسجلة اليوم حتى الآن.</p>
            ) : (
              recentTransactions.slice(0, 5).map((tx) => (
                <div key={tx.id} className="p-3 rounded-xl bg-gray-50 hover:bg-purple-50/50 border border-gray-100 flex items-center justify-between transition-colors">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-gray-900">{tx.student_name}</span>
                      <span className="text-[10px] font-mono text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded">
                        {tx.receipt_number}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">{tx.course_title}</p>
                  </div>
                  <div className="text-left flex items-center gap-2">
                    <div>
                      <p className="text-xs font-black text-emerald-700">{Number(tx.amount).toLocaleString("ar-DZ")} دج</p>
                      <p className="text-[10px] text-gray-400">{tx.created_at ? tx.created_at.slice(11, 16) : ""}</p>
                    </div>
                    <button
                      onClick={() => onOpenReceipt(tx)}
                      className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                      title="طباعة الوصل"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* آخر الحجوزات الأولية */}
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>الحجوزات الأولية الحديثة (48h)</span>
            </h3>
            <button
              onClick={() => onNavigateTab("pre_registrations")}
              className="text-xs font-bold text-purple-700 hover:underline cursor-pointer"
            >
              إدارة الحجوزات &larr;
            </button>
          </div>

          <div className="space-y-2.5">
            {recentPreRegs.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">لا توجد حجوزات أولية معلقة حالياً.</p>
            ) : (
              recentPreRegs.slice(0, 5).map((pre) => (
                <div key={pre.id} className="p-3 rounded-xl bg-gray-50 hover:bg-amber-50/50 border border-gray-100 flex items-center justify-between transition-colors">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-gray-900">{pre.student_name}</span>
                      <span className="text-[10px] font-mono text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                        {pre.pre_code}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">{pre.track_name} ({pre.group_code})</p>
                  </div>
                  <div className="text-left">
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                      pre.status === 'confirmed' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {pre.status === 'confirmed' ? 'مؤكد ومسجل' : 'بانتظار التأكيد'}
                    </span>
                    <p className="text-[10px] text-gray-400 mt-0.5">{pre.phone}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
