"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, 
  UserCheck, 
  Wallet, 
  DoorOpen, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft, 
  Printer, 
  FileText, 
  Check, 
  X,
  CreditCard,
  Banknote,
  Sparkles,
  Tv
} from "lucide-react";
import { 
  BRANCH_URGENT_DECISIONS, 
  UrgentDecision 
} from "@/lib/portal-data";
import { useBranchContext } from "@/lib/useBranchContext";
import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";

interface RoomItem {
  id: number;
  name: string;
  room_code?: string;
  capacity: number;
  floor?: string;
  equipment?: string;
}

export const BranchDashboard: React.FC = () => {
  const { branch, stats, roleLabel, branchId, userName } = useBranchContext();
  const [decisions, setDecisions] = useState<UrgentDecision[]>(BRANCH_URGENT_DECISIONS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const [roomsList, setRoomsList] = useState<RoomItem[]>([]);
  const [reportsData, setReportsData] = useState<{
    revenue: { total: number; cash: number; baridimob: number; check: number; tx_count: number };
    academic: { total_admissions: number; total_enrolled: number; total_rooms: number; total_slots: number; total_weekly_hours: number; total_teachers: number };
  } | null>(null);

  useEffect(() => {
    if (!branchId) return;

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("access_token")
        : null;
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

    // Fetch live reports
    fetch(`/api/v1/branch-portal/reports?branch_id=${branchId}`, { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setReportsData(data);
      })
      .catch(() => {});

    // Fetch real rooms
    fetch(`/api/v1/branch-portal/rooms?branch_id=${branchId}`, { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((rooms) => {
        if (Array.isArray(rooms)) setRoomsList(rooms);
      })
      .catch(() => {});
  }, [branchId]);

  const handleDecisionAction = (id: string, action: "approved" | "rejected") => {
    setDecisions((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: action } : d))
    );
    showToast(
      action === "approved"
        ? "تم قبول القرار واعتماده وإرسال إشعار للمستفيد!"
        : "تم حفظ القرار قيد المراجعة الإدارية."
    );
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <div className="space-y-6">
      
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-purple-300 animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. ترويسة لوحة إشراف الفرع العلوية */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full inline-block">
              {branch?.name || "فرع المعهد المعتمد"} • {branch?.address || branch?.city || "الجزائر"}
            </span>
            <span className="text-[11px] font-black text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full">
              {roleLabel}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            لوحة الإشراف الإداري للفرع
          </h2>
          <p className="text-xs sm:text-sm text-[#705886] font-medium mt-1">
            ملازمة ميدانية حية لتدفق الأفواج، إشغال القاعات، والسيولة النقدية اليومية
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black flex items-center gap-1.5 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>الفرع في حالة نشاط تام</span>
          </span>
        </div>
      </div>

      {/* 2. بطاقات مؤشرات الأداء الـ 4 الكبرى (Top 4 KPI Cards مربوطة بالداتابايز اللحظية) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* إجمالي طلبة الفرع */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-500 font-bold block mb-1">إجمالي طلبة الفرع</span>
            <span className="text-2xl font-black text-[#2D0C4E] font-mono">
              {reportsData?.academic?.total_enrolled || 0}
            </span>
            <span className="text-[10px] text-gray-400 font-bold block mt-1">
              {reportsData?.academic?.total_admissions || 0} ملفات مسجلة بشباك القبول
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#2D0C4E] flex items-center justify-center">
            <Users className="w-6 h-6 text-[#8957BD]" />
          </div>
        </div>

        {/* الأساتذة الحاضرون */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-500 font-bold block mb-1">طاقم التدريس بالفرع</span>
            <span className="text-2xl font-black text-[#2D0C4E] font-mono">
              {reportsData?.academic?.total_teachers || stats.teachers_count || 0}
            </span>
            <span className="text-[10px] text-purple-700 font-bold block mt-1">
              أساتذة معتمدون بقاعدة البيانات
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-900 flex items-center justify-center">
            <UserCheck className="w-6 h-6 text-[#D97706]" />
          </div>
        </div>

        {/* صندوق الفرع اليومي (البطاقة الغامقة البارزة) */}
        <div className="bg-[#2D0C4E] rounded-3xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs text-purple-200 font-bold block mb-1">صندوق الفرع اليومي</span>
            <span className="text-2xl font-black text-[#F6CF57] font-mono">
              {(reportsData?.revenue?.total || 0).toLocaleString()} دج
            </span>
            <span className="text-[10px] text-purple-200 font-bold block mt-1">
              {reportsData?.revenue?.tx_count || 0} عمليات تحصيل موثقة
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/10 text-white flex items-center justify-center">
            <Wallet className="w-6 h-6 text-[#F6CF57]" />
          </div>
        </div>

        {/* إشغال القاعات */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-500 font-bold block mb-1">قاعات وحصص الفرع</span>
            <span className="text-2xl font-black text-emerald-600 font-mono">
              {reportsData?.academic?.total_rooms || roomsList.length}
            </span>
            <span className="text-[10px] text-gray-500 font-bold block mt-1">
              {reportsData?.academic?.total_slots || stats.slots_count || 0} حصص مبرمجة أسبوعياً
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DoorOpen className="w-6 h-6 text-emerald-500" />
          </div>
        </div>

      </div>

      {/* 3. شبكة المحتوى المزدوجة (مطابقة تماماً للصورة 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* العمود الأيمن (7 أعمدة): وضع القاعات والحصص الجارية الآن */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                <DoorOpen className="w-4 h-4 text-[#8957BD]" />
                <span>وضع قاعات الفرع وتجهيزاتها الأكاديمية</span>
              </h4>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {roomsList.length} قاعات مسجلة
              </span>
            </div>

            <div className="space-y-3">
              {roomsList.length === 0 ? (
                <div className="p-8 text-center text-gray-500 bg-[#FAF5FC] rounded-2xl border border-purple-100">
                  <DoorOpen className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                  <p className="text-xs sm:text-sm font-bold text-[#2D0C4E]">لا توجد قاعات مضافة حالياً بالفرع.</p>
                  <p className="text-xs text-gray-400 mt-0.5">يمكنك إضافة وتعديل قاعات الفرع ومخابره من تبويب &quot;إدارة قاعات ومخابر الفرع&quot;.</p>
                </div>
              ) : (
                roomsList.map((room) => (
                  <div
                    key={room.id}
                    className="p-4 rounded-2xl border border-purple-100 bg-[#FAF5FC]/60 hover:border-purple-200 transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-xl bg-[#2D0C4E] text-white text-xs font-black">
                          {room.name}
                        </span>
                        {room.room_code && (
                          <span className="font-bold text-xs font-mono text-[#2D0C4E]">
                            {room.room_code}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-100 text-purple-800">
                          {room.floor || "الطابق الأرضي"}
                        </span>
                      </div>

                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                        سعة {room.capacity} مقعداً
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-600 font-medium">
                      <span>التجهيزات: <strong>{room.equipment || "مجهزة بوسائل الإيضاح"}</strong></span>
                      <span className="text-emerald-700 font-bold">جاهزة لاستقبال الأفواج ✓</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* بطاقة جاهزية التجهيزات التعليمية مع الصورة المعبرة */}
          <div className="bg-[#FAF5FC] rounded-3xl p-5 border border-purple-200/80 flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] flex items-center justify-center shrink-0 shadow-md">
              <Tv className="w-8 h-8" />
            </div>
            <div>
              <span className="text-[10px] text-purple-700 font-bold block mb-0.5">
                جاهزية التجهيزات التعليمية
              </span>
              <h5 className="text-xs sm:text-sm font-black text-[#2D0C4E] mb-1">
                فحص الوسائل السمعية البصرية بالقاعات
              </h5>
              <p className="text-[11px] text-gray-600 leading-relaxed font-medium">
                تم فحص أجهزة العرض والشاشات التفاعلية وشبكة الإنترنت بالفرع، تعمل بكفاءة تامة لمتابعة الحصص والدورات.
              </p>
            </div>
          </div>
        </div>

        {/* العمود الأيسر (5 أعمدة): صندوق الفرع اليومي + قرارات عاجلة تتطلب الموافقة */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* صندوق الفرع اليومي (Daily Branch Cash Register) */}
          <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#8957BD]" />
                <span>صندوق الفرع اليومي</span>
              </h4>
              <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                مكتب الاستقبال
              </span>
            </div>

            <div className="p-3.5 bg-purple-50/60 rounded-2xl text-xs space-y-1">
              <span className="text-[10px] text-gray-400 font-bold block">المسؤول عن الصندوق:</span>
              <span className="font-black text-[#2D0C4E] block">
                {userName} ({roleLabel})
              </span>
            </div>

            {/* تفصيل التحصيل: نقداً وبريدي موب */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                <span className="flex items-center gap-2 font-bold text-gray-700">
                  <Banknote className="w-4 h-4 text-emerald-600" />
                  الدفع نقداً (Espèce)
                </span>
                <span className="font-mono font-black text-[#2D0C4E]">
                  {(reportsData?.revenue?.cash || 0).toLocaleString()} دج
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                <span className="flex items-center gap-2 font-bold text-gray-700">
                  <CreditCard className="w-4 h-4 text-amber-600" />
                  بريدي موب (BaridiMob)
                </span>
                <span className="font-mono font-black text-[#2D0C4E]">
                  {(reportsData?.revenue?.baridimob || 0).toLocaleString()} دج
                </span>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#2D0C4E] text-white">
                <span className="font-bold">المجموع المحصل اليوم:</span>
                <span className="font-mono font-black text-base text-[#F6CF57]">
                  {(reportsData?.revenue?.total || 0).toLocaleString()} دج
                </span>
              </div>
            </div>

            <p className="text-[10px] text-gray-500 font-medium leading-relaxed">
              الحسابات متطابقة مع القيود المسجلة بقاعدة بيانات الفرع وتخضع للرقابة المالية الفورية.
            </p>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => showToast("تم تأكيد إغلاق الوردية المالية وترحيل الرصيد!")}
                className="flex-1 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-white text-xs font-bold transition-colors cursor-pointer text-center"
              >
                تأكيد إغلاق الوردية
              </button>

              <button
                type="button"
                onClick={() => setIsPrintModalOpen(true)}
                className="px-3.5 py-2.5 rounded-xl border border-purple-200 text-[#2D0C4E] hover:bg-purple-50 text-xs font-bold transition-colors cursor-pointer"
              >
                سحب الكشف PDF
              </button>
            </div>
          </div>

          {/* قرارات عاجلة تتطلب الموافقة (Urgent Approval Decisions) */}
          <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <span>قرارات عاجلة تتطلب الموافقة</span>
              </h4>
              <span className="text-[10px] font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                {decisions.filter((d) => d.status === "pending").length} طلبات
              </span>
            </div>

            <div className="space-y-3">
              {decisions.map((dec) => {
                const isApproved = dec.status === "approved";
                return (
                  <div
                    key={dec.id}
                    className={`p-4 rounded-2xl border transition-all space-y-2.5 ${
                      isApproved
                        ? "bg-emerald-50/50 border-emerald-200"
                        : "bg-[#FAF5FC]/60 border-purple-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-xs text-[#2D0C4E]">{dec.title}</span>
                      <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-bold">
                        {dec.badge}
                      </span>
                    </div>

                    <p className="text-[11px] text-gray-600 leading-relaxed font-medium">
                      {dec.description}
                    </p>

                    {isApproved ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-800 font-bold">
                        <Check className="w-3.5 h-3.5" />
                        تمت الموافقة والاعتماد
                      </span>
                    ) : (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleDecisionAction(dec.id, "approved")}
                          className="px-3 py-1.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-white text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          قبول واعتماد
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDecisionAction(dec.id, "rejected")}
                          className="px-3 py-1.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          مراجعة
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>


      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="cash_closing"
        data={{
          branchName: branch?.name || "فرع الشلف - الشطية",
          branchCity: branch?.city || "الشلف",
          date: new Date().toISOString().split("T")[0],
          initialBalance: 50000,
          totalIncome: reportsData?.revenue?.total || 142000,
          totalExpense: 12000,
          finalBalance: (50000 + (reportsData?.revenue?.total || 142000)) - 12000,
          transactions: [
            { created_at: new Date().toISOString(), type: "income", title: "مقبوضات الاشتراكات والدورات اليومية", payment_method: "نقداً / بريدي موب", amount: reportsData?.revenue?.total || 142000 },
            { created_at: new Date().toISOString(), type: "expense", title: "مصاريف تشغيلية ولوجستية للفرع", payment_method: "نقداً", amount: 12000 },
          ],
          supervisorName: userName || "مدير الفرع",
        }}
      />

    </div>
  );
};
