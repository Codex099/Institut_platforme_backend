"use client";

import React, { useState } from "react";
import { 
  FileText, 
  Download, 
  CreditCard, 
  Clock, 
  DollarSign, 
  CheckCircle2, 
  AlertCircle, 
  Printer, 
  Edit3, 
  Calendar, 
  ShieldCheck,
  Building,
  HelpCircle,
  Plus,
  Trash2,
  X
} from "lucide-react";
import { 
  TEACHER_GROUPS_BREAKDOWN, 
  TEACHER_PAYROLL_HISTORY,
  GroupBreakdown,
  TeacherPayrollItem
} from "@/lib/portal-data";

export const TeacherPayrollTab: React.FC = () => {
  const [breakdowns, setBreakdowns] = useState<GroupBreakdown[]>(TEACHER_GROUPS_BREAKDOWN);
  const [history, setHistory] = useState<TeacherPayrollItem[]>(TEACHER_PAYROLL_HISTORY);

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewSent, setReviewSent] = useState(false);

  // Add hours modal
  const [showAddHoursModal, setShowAddHoursModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupLevel, setNewGroupLevel] = useState("B2");
  const [newHours, setNewHours] = useState(24);
  const [newSchedule, setNewSchedule] = useState("الأحد والثلاثاء 10:00 - 12:00");
  const [newRoom, setNewRoom] = useState("القاعة 04");

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSendReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewNote.trim()) return;
    setReviewSent(true);
    setTimeout(() => {
      setReviewSent(false);
      setShowReviewModal(false);
      setReviewNote("");
      showToast("تم إرسال طلب المراجعة لإدارة المالية بنجاح.");
    }, 2000);
  };

  // Add hours breakdown
  const handleAddHours = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    const hourlyRate = 1000;
    const item: GroupBreakdown = {
      id: `breakdown-${Date.now()}`,
      name: newGroupName.trim(),
      level: newGroupLevel,
      room: newRoom,
      schedule: newSchedule,
      completedHours: Number(newHours) || 0,
      hourlyRate,
      totalAmount: (Number(newHours) || 0) * hourlyRate
    };

    setBreakdowns(prev => [...prev, item]);
    setShowAddHoursModal(false);
    setNewGroupName("");
    showToast("تم تسجيل الساعات المعتمدة بنجاح.");
  };

  const handleDeleteBreakdown = (id: string, name: string) => {
    if (window.confirm(`هل أنت متأكد من حذف الساعات المقيدة للفوج "${name}"؟`)) {
      setBreakdowns(prev => prev.filter(b => b.id !== id));
      showToast("تم حذف السجل بنجاح.");
    }
  };

  // Calculations
  const totalHours = breakdowns.reduce((sum, g) => sum + g.completedHours, 0);
  const hourlyRate = 1000;
  const earnedFromHours = totalHours * hourlyRate;
  const bonus = totalHours > 0 ? 5000 : 0;
  const netTotal = earnedFromHours + bonus;

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. ترويسة الصفحة الرسمية */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
              الجمهورية الجزائرية الديمقراطية الشعبية
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
              حساب أكاديمي معتمد
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
              دورة 2025
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            كشف المستحقات والأجور التدريسية
          </h2>
          <p className="text-xs sm:text-sm text-[#705886] font-medium mt-1">
            متابعة الحجم الساعي المنجز، المستحقات الشهرية ومحاضر التسوية المالية للأستاذ د. هانز شنايدر بمعهد الفصاحة الدولي بالجزائر
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAddHoursModal(true)}
            className="px-4 py-2.5 rounded-full bg-[#F6CF57] hover:bg-[#e4be42] text-[#2D0C4E] text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>تسجيل ساعات منجزة</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-white text-xs font-black shadow-md flex items-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <Download className="w-3.5 h-3.5 text-[#F6CF57]" />
            <span>كشف الحساب (PDF)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowReviewModal(true)}
            className="px-4 py-2.5 rounded-full border border-purple-200 bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>طلب مراجعة</span>
          </button>
        </div>
      </div>

      {/* 2. بطاقات مؤشرات الأجور الـ 5 (Dynamic Calculations) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        
        {/* الساعات المنجزة */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold text-gray-600">الساعات المنجزة</span>
            <Clock className="w-4 h-4 text-purple-600" />
          </div>
          <span className="text-2xl font-black text-[#2D0C4E] font-mono block">
            {totalHours} ساعة
          </span>
          <span className="text-[10px] text-gray-400 font-bold block mt-1">
            {breakdowns.length} أفواج مقيدة
          </span>
        </div>

        {/* تسعيرة الساعة */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold text-gray-600">تسعيرة الساعة</span>
            <Building className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-2xl font-black text-[#2D0C4E] font-mono block">
            1,000 دج
          </span>
          <span className="text-[10px] text-purple-700 font-bold block mt-1">
            عقد تدريس معتمد • ثابت
          </span>
        </div>

        {/* مستحق الساعات */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold text-gray-600">مستحق الساعات</span>
            <FileText className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-black text-[#2D0C4E] font-mono block">
            {earnedFromHours.toLocaleString()} دج
          </span>
          <span className="text-[10px] text-emerald-700 font-bold block mt-1">
            احتساب ساعات التدريس
          </span>
        </div>

        {/* منحة المواظبة */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold text-gray-600">منحة المواظبة</span>
            <ShieldCheck className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-2xl font-black text-amber-600 font-mono block">
            +{bonus.toLocaleString()} دج
          </span>
          <span className="text-[10px] text-amber-700 font-bold block mt-1">
            {totalHours > 0 ? "انضباط تدريسي تام" : "تمنح عند إنجاز الساعات"}
          </span>
        </div>

        {/* الصافي للدفع (البطاقة الكبيرة الغامقة) */}
        <div className="col-span-2 sm:col-span-1 bg-[#2D0C4E] rounded-3xl p-5 text-white shadow-md">
          <div className="flex items-center justify-between text-purple-200 mb-2">
            <span className="text-xs font-black text-[#F6CF57]">الصافي للدفع</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl font-black text-white font-mono block">
            {netTotal.toLocaleString()} دج
          </span>
          <span className="text-[10px] text-purple-200 font-bold block mt-1">
            {netTotal > 0 ? "جاهز للتسوية المصرفية" : "بانتظار اعتماد الساعات"}
          </span>
        </div>

      </div>

      {/* 3. شريط تسعيرة الساعة المعتمدة */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-2xl px-5 py-3 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          <span>نوع وصيغة احتساب الحقوق المالية: <strong>تسعيرة بالساعة الثابتة (1,000 دج / ساعة)</strong> • معتمد من الإدارة</span>
        </div>
        <span className="text-[11px] text-gray-500 font-medium">
          تعديل صيغة التسديد يقتصر على المدير العام
        </span>
      </div>

      {/* 4. تفاصيل الحجم الساعي والبيانات المصرفية */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* صندوق اليمين: تفصيل الحجم الساعي حسب الأفواج */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-purple-100">
            <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#8957BD]" />
              <span>تفصيل الحجم الساعي حسب الأفواج</span>
            </h4>
            <button
              type="button"
              onClick={() => setShowAddHoursModal(true)}
              className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer bg-purple-50 px-2.5 py-1 rounded-xl"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة ساعات</span>
            </button>
          </div>

          {breakdowns.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-purple-100 rounded-2xl bg-[#FAF5FC]/40 space-y-2">
              <Clock className="w-8 h-8 text-purple-300 mx-auto" />
              <p className="text-xs text-gray-500 font-bold">لا توجد ساعات تدريسية معتمدة لهذا الشهر حالياً (0.00 دج)</p>
              <button
                type="button"
                onClick={() => setShowAddHoursModal(true)}
                className="text-xs font-bold text-[#2D0C4E] underline cursor-pointer"
              >
                + تسجيل ساعات فوج الآن
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {breakdowns.map((grp) => (
                <div
                  key={grp.id}
                  className="p-4 rounded-2xl bg-[#FAF5FC]/60 border border-purple-100 flex items-center justify-between gap-4 group hover:border-purple-200 transition-all"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-md bg-[#2D0C4E] text-[#F6CF57] font-mono text-[10px] font-black">
                        {grp.level}
                      </span>
                      <h5 className="text-xs font-black text-[#2D0C4E]">{grp.name}</h5>
                    </div>
                    <span className="text-[11px] text-gray-500 font-medium block">
                      {grp.room} • {grp.schedule}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-left shrink-0 font-mono">
                      <span className="text-xs text-gray-500 block">
                        {grp.completedHours} ساعة معتمدة
                      </span>
                      <span className="text-sm font-black text-[#2D0C4E]">
                        {grp.totalAmount.toLocaleString()} دج
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteBreakdown(grp.id, grp.name)}
                      className="text-gray-400 hover:text-rose-600 p-1.5 rounded-lg transition-colors cursor-pointer"
                      title="حذف السجل"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* خلاصة الحساب المالي الإجمالي */}
              <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-xs font-bold text-[#2D0C4E] flex items-center justify-between">
                <span>المجموع التقديري: {totalHours} ساعة × 1,000 دج {bonus > 0 ? `+ منحة (${bonus.toLocaleString()} دج)` : ""}</span>
                <span className="text-base font-black text-[#2D0C4E] font-mono">
                  المجموع: {netTotal.toLocaleString()} دج
                </span>
              </div>
            </div>
          )}
        </div>

        {/* صندوق اليسار: البيانات المصرفية BaridiMob */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-purple-100 mb-4">
              <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#8957BD]" />
                <span>البيانات المصرفية الرسمية</span>
              </h4>
              <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                بريد الجزائر
              </span>
            </div>

            {/* بطاقة BaridiMob */}
            <div className="bg-gradient-to-br from-[#1E112A] to-[#3B195C] text-white p-5 rounded-3xl shadow-lg relative overflow-hidden space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black tracking-wider text-amber-300">
                  ALGÉRIE POSTE • BARIDIMOB
                </span>
                <span className="text-[10px] font-mono bg-white/10 px-2 py-0.5 rounded-full">
                  حساب جاري مفعّل
                </span>
              </div>

              <div>
                <span className="text-[10px] text-purple-200 block mb-1">
                  رقم الحساب الجاري البريدي (CCP):
                </span>
                <span className="font-mono text-lg font-black tracking-widest block text-[#F6CF57]">
                  0014892341 / المفتاح 45
                </span>
              </div>

              <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[9px] text-purple-300 block">المستفيد:</span>
                  <span className="font-bold">د. هانز شنايدر</span>
                </div>
                <div className="text-left font-mono">
                  <span className="text-[9px] text-purple-300 block">RIP:</span>
                  <span className="text-[11px] text-amber-200">00799999001489234145</span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3.5 bg-gray-50 rounded-2xl border text-xs text-gray-600 leading-relaxed font-medium space-y-1">
              <span className="font-bold text-[#2D0C4E] block">موعد الصرف الدوري:</span>
              <p className="text-[11px]">
                يتم تحويل المستحقات الشهرية بين 01 و 05 من كل شهر ميلادي مباشرة بالتنسيق مع مصلحة المالية بمعهد الفصاحة الدولي.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowReviewModal(true)}
            className="w-full py-2.5 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 text-[#2D0C4E] text-xs font-bold transition-colors cursor-pointer text-center"
          >
            تحديث أو تعديل بيانات الحساب
          </button>
        </div>

      </div>

      {/* 5. سجل كشوفات الرواتب والمدفوعات السابقة */}
      <div className="bg-white rounded-3xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-purple-100 flex items-center justify-between">
          <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#8957BD]" />
            <span>سجل كشوفات الرواتب والمدفوعات السابقة</span>
          </h4>
          <span className="text-xs text-gray-500 font-medium">أرشيف المستحقات المالية للموسم الحالي</span>
        </div>

        {history.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <FileText className="w-10 h-10 text-purple-300 mx-auto" />
            <h5 className="text-sm font-bold text-gray-600">لا توجد كشوفات أجور سابقة مسجلة (0 كشوفات)</h5>
            <p className="text-xs text-gray-400">ستظهر كشوفات الرواتب هنا تلقائياً بمجرد صرف المستحقات من قبل الإدارة المالية.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#FAF5FC] text-[#553B6E] font-black border-b border-purple-100">
                <tr>
                  <th className="py-3.5 px-5">الشهر والفترة التدريسية</th>
                  <th className="py-3.5 px-5 text-center">الحجم الساعي المنجز</th>
                  <th className="py-3.5 px-5 text-center">المبلغ الصافي</th>
                  <th className="py-3.5 px-5 text-center">طريقة الصرف</th>
                  <th className="py-3.5 px-5 text-center">حالة المعاملة</th>
                  <th className="py-3.5 px-5 text-center">وصل الراتب</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-purple-50">
                {history.map((item, idx) => (
                  <tr key={idx} className="hover:bg-purple-50/30 transition-colors">
                    <td className="py-3.5 px-5 font-black text-[#2D0C4E]">
                      {item.month} {item.year}
                    </td>
                    <td className="py-3.5 px-5 text-center font-mono font-bold text-gray-700">
                      {item.certifiedHours} ساعة معتمدة
                    </td>
                    <td className="py-3.5 px-5 text-center font-mono font-black text-emerald-700">
                      {item.netAmount.toLocaleString()} دج
                    </td>
                    <td className="py-3.5 px-5 text-center font-medium text-gray-600">
                      {item.method}
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      <span className="px-3 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                        تم الصرف (مسدد)
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-purple-200 text-[#2D0C4E] hover:bg-purple-100 font-bold transition-colors cursor-pointer text-xs"
                      >
                        <Download className="w-3 h-3 text-[#8957BD]" />
                        <span>تحميل الوصل</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* مودال طلب مراجعة المستحقات أو تعديل الحساب */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in" dir="rtl">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-purple-100 space-y-4 text-right">
            <h4 className="text-base font-black text-[#2D0C4E] pb-2 border-b border-purple-100">
              طلب مراجعة المستحقات المالية
            </h4>

            {reviewSent ? (
              <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-800 text-xs font-bold text-center">
                تم إرسال طلب المراجعة لإدارة المالية بنجاح وسيتم الرد خلال 24 ساعة.
              </div>
            ) : (
              <form onSubmit={handleSendReview} className="space-y-3">
                <p className="text-xs text-gray-600 font-medium leading-relaxed">
                  يمكنك هنا تدوين أي استفسار بخصوص الساعات المنجزة، أو طلب تعديل رقم الحساب الجاري البريدي (CCP/RIP):
                </p>

                <textarea
                  rows={4}
                  required
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="اكتب ملاحظتك هنا..."
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs font-medium text-right focus:ring-2 focus:ring-[#2D0C4E]"
                />

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#2D0C4E] text-white text-xs font-bold hover:bg-[#431475] cursor-pointer"
                  >
                    إرسال الطلب
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* مودال تسجيل ساعات منجزة جديدة */}
      {showAddHoursModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in" dir="rtl">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-purple-100 space-y-4 text-right">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <h4 className="text-base font-black text-[#2D0C4E] flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#8957BD]" />
                <span>تسجيل ساعات تدريسية منجزة</span>
              </h4>
              <button 
                type="button"
                onClick={() => setShowAddHoursModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddHours} className="space-y-3 text-xs font-bold text-gray-700">
              <div>
                <label className="block mb-1">اسم الفوج التدريسي *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: فوج الألمانية المتقدمة B2"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 text-right bg-gray-50 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">المستوى</label>
                  <select
                    value={newGroupLevel}
                    onChange={(e) => setNewGroupLevel(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 text-right bg-gray-50 cursor-pointer"
                  >
                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                    <option value="C1">C1</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1">عدد الساعات المعتمدة *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newHours}
                    onChange={(e) => setNewHours(Number(e.target.value))}
                    className="w-full p-3 rounded-xl border border-gray-200 text-right font-mono bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1">القاعة والمواعيد</label>
                <input
                  type="text"
                  value={newSchedule}
                  onChange={(e) => setNewSchedule(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 text-right bg-gray-50 focus:bg-white"
                />
              </div>

              <div className="p-3 bg-purple-50 rounded-xl text-purple-900 font-medium">
                المبلغ المقدر: <strong className="font-mono text-[#2D0C4E]">{((Number(newHours) || 0) * 1000).toLocaleString()} دج</strong> (على أساس 1,000 دج / ساعة)
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddHoursModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black hover:bg-[#431475] cursor-pointer shadow-md"
                >
                  حفظ الساعات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
