"use client";

import React from "react";
import { 
  Printer, 
  X, 
  CheckCircle2, 
  FileText, 
  Calendar, 
  Clock, 
  Building2, 
  Users, 
  Award, 
  DollarSign,
  Download
} from "lucide-react";

export type PrintTemplateType = 
  | "attendance" 
  | "group_roster" 
  | "student_receipt" 
  | "timetable" 
  | "cash_closing" 
  | "payroll_slip" 
  | "justifications_register" 
  | "registration_form";

export interface UniversalPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  templateType: PrintTemplateType;
  data: any;
}

export const UniversalPrintModal: React.FC<UniversalPrintModalProps> = ({
  isOpen,
  onClose,
  templateType,
  data,
}) => {
  if (!isOpen || !data) return null;

  const handlePrint = () => {
    window.print();
  };

  const branchName = data.branchName || "الشلف- فرع الشطية";
  const branchCity = data.branchCity || "الشلف";
  const currentDate = data.date || new Date().toISOString().split("T")[0];

  return (
    <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto print-modal-container">
      
      {/* Modal Container */}
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-purple-100 flex flex-col max-h-[95vh] overflow-hidden animate-in fade-in zoom-in-95 text-right print-modal-container" dir="rtl">
        
        {/* Modal Top Control Bar (Hidden on print) */}
        <div className="p-4 sm:px-6 bg-[#2D0C4E] text-white flex items-center justify-between shrink-0 no-print">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-[#F6CF57]">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm sm:text-base">
                معاينة الوثيقة الرسمية المعتمدة للطباعة (Format A4)
              </h3>
              <p className="text-[11px] text-purple-200">
                قالب طباعة مؤسساتي مخصص • يتم طبع الوثيقة المحددة فقط بدون واجهة الموقع
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-[#F6CF57] hover:bg-[#e4be42] text-[#2D0C4E] font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>تأكيد والطباعة الآن (A4)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title="إغلاق المعاينة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Paper Preview */}
        <div className="p-4 sm:p-8 overflow-y-auto bg-gray-100/80 flex justify-center">
          
          {/* THE OFFICIAL TARGETED A4 DOCUMENT (Target of #printable-document in @media print) */}
          <div 
            id="printable-document" 
            className="bg-white p-6 sm:p-10 shadow-lg border border-gray-300 w-full max-w-[850px] min-h-[1050px] text-black font-sans leading-normal"
            style={{ fontFamily: "'Cairo', 'Arial', sans-serif" }}
          >
            
            {/* 1. Official Algerian Institutional Header */}
            <div className="border-b-2 border-[#2f003b] pb-3.5 mb-5 text-center">
              <div className="flex items-center justify-between text-[11px] font-bold text-gray-800">
                <div className="text-right space-y-0.5">
                  <p className="font-black text-xs text-black">الجمهورية الجزائرية الديمقراطية الشعبية</p>
                  <p className="text-[10px] text-gray-600">وزارة التكوين والتعليم المهني / وزارة التربية الوطنية</p>
                  <p className="text-[#2f003b] font-black text-xs">المعهد الدولي لتعليم اللغات</p>
                  <p className="text-[10px] text-gray-700">الفرع المعتمد: <strong>{branchName}</strong> ({branchCity})</p>
                </div>
                
                <div className="flex flex-col items-center">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden bg-[#2f003b] shadow-xs border-2 border-[#D9BD64]">
                    <img src="/logo.jpg" alt="المعهد الدولي لتعليم اللغات" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[8px] font-mono tracking-widest text-[#715c08] font-bold uppercase mt-1">INT. LANGUAGES INST.</span>
                </div>

                <div className="text-left space-y-0.5" dir="ltr">
                  <p className="font-bold text-xs text-black">R.A.D.P</p>
                  <p className="text-[10px] text-gray-600">International Institute of Languages</p>
                  <p className="font-black text-xs text-[#2f003b]">Direction Régionale - {branchCity}</p>
                  <p className="text-[10px] text-gray-700">Date d&apos;émission: <strong>{currentDate}</strong></p>
                </div>
              </div>
            </div>

            {/* 2. DYNAMIC TEMPLATE CONTENT BASED ON templateType */}
            
            {/* =========================================================================
                TEMPLATE 1: Attendance Sheet (ورقة المناداة وكشف الحضور الرسمي)
               ========================================================================= */}
            {templateType === "attendance" && (
              <div className="space-y-4">
                <div className="text-center py-2 bg-gray-100 border border-black/40 rounded-lg">
                  <h2 className="text-base font-black text-black">
                    ورقة المناداة وكشف الحضور الميداني للحصة (Feuille d&apos;Appel Officielle)
                  </h2>
                  <p className="text-[11px] text-gray-600 font-bold">
                    السنة التدريبية 2025/2026 • المتابعة البيداغوجية الدورية
                  </p>
                </div>

                {/* Metadata Box */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-gray-50 border border-gray-300 rounded-lg text-xs">
                  <div>
                    <span className="text-gray-500 block text-[10px]">الفوج / المقرر:</span>
                    <strong className="text-black font-black">{data.groupName || data.groupCode || "الفوج العام"}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">الأستاذ المؤطر:</span>
                    <strong className="text-black font-black">{data.teacherName || "الأستاذ المشرف"}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">القاعة والتوقيت:</span>
                    <strong className="text-black font-black">{data.room || "القاعة 01"} • {data.timeRange || "10:00 - 12:00"}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">تاريخ ورقم الحصة:</span>
                    <strong className="text-black font-black">{currentDate} (الحصة #{data.sessionNumber || 1})</strong>
                  </div>
                </div>

                {/* Students Table */}
                <table className="w-full border-collapse border border-black text-xs text-right mt-2">
                  <thead>
                    <tr className="bg-gray-200 text-black font-black border-b border-black">
                      <th className="border border-black p-1.5 text-center w-8">#</th>
                      <th className="border border-black p-1.5 w-28">رقم القيد (Matricule)</th>
                      <th className="border border-black p-1.5">اسم ولقب الطالب</th>
                      <th className="border border-black p-1.5 w-24">الهاتف</th>
                      <th className="border border-black p-1.5 text-center w-20">الحالة</th>
                      <th className="border border-black p-1.5 w-32">الملاحظات والتوقيع</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(!data.students || data.students.length === 0) ? (
                      <tr>
                        <td colSpan={6} className="border border-black p-4 text-center text-gray-500">
                          لا يوجد طلبة مسجلين في هذا الكشف
                        </td>
                      </tr>
                    ) : (
                      data.students.map((std: any, i: number) => (
                        <tr key={i} className="border-b border-gray-300">
                          <td className="border border-black p-1 text-center font-bold">{i + 1}</td>
                          <td className="border border-black p-1 font-mono text-[11px] font-bold" dir="ltr">{std.studentNumber || std.matricule || "-"}</td>
                          <td className="border border-black p-1 font-bold">{std.name || std.full_name}</td>
                          <td className="border border-black p-1 font-mono text-[11px]" dir="ltr">{std.phone || std.student_phone || "-"}</td>
                          <td className="border border-black p-1 text-center font-black">
                            {std.status === "present" && <span className="text-black">حاضر</span>}
                            {std.status === "late" && <span className="text-black">متأخر</span>}
                            {std.status === "absent" && <span className="text-black">غائب</span>}
                            {(!std.status || std.status === "regular") && <span className="text-black">حاضر</span>}
                          </td>
                          <td className="border border-black p-1 text-[10px] text-gray-700">{std.note || std.remarks || ""}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>

                {/* Summary Strip */}
                <div className="flex items-center justify-between p-2.5 bg-gray-100 border border-black text-xs font-bold">
                  <span>إجمالي المقيدين: {data.students?.length || 0}</span>
                  <span>حاضر: {data.students?.filter((s: any) => s.status === "present" || !s.status).length || 0}</span>
                  <span>متأخر: {data.students?.filter((s: any) => s.status === "late").length || 0}</span>
                  <span>غائب: {data.students?.filter((s: any) => s.status === "absent").length || 0}</span>
                </div>
              </div>
            )}

            {/* =========================================================================
                TEMPLATE 2: Group Roster (القائمة الاسمية المعتمدة لطلبة الفوج)
               ========================================================================= */}
            {templateType === "group_roster" && (
              <div className="space-y-4">
                <div className="text-center py-2 bg-gray-100 border border-black/40 rounded-lg">
                  <h2 className="text-base font-black text-black">
                    القائمة الاسمية الرسمية لطلبة الفوج الأكاديمي (Liste des Étudiants Inscrits)
                  </h2>
                  <p className="text-[11px] text-gray-600 font-bold">
                    سجل التمدرس والقبول النهائي • فرع {branchName}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-gray-50 border border-gray-300 rounded-lg text-xs">
                  <div>
                    <span className="text-gray-500 block text-[10px]">رمز واسم الفوج:</span>
                    <strong className="text-black font-black">{data.groupName || data.groupCode}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">الأستاذ المؤطر:</span>
                    <strong className="text-black font-black">{data.teacherName || "أستاذ المادة"}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">المستوى والقاعة:</span>
                    <strong className="text-black font-black">{data.level || "B1"} • {data.room || "القاعة 01"}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">التوقيت الأسبوعي:</span>
                    <strong className="text-black font-black">{data.schedule || "حصة منتظمة"}</strong>
                  </div>
                </div>

                <table className="w-full border-collapse border border-black text-xs text-right mt-2">
                  <thead>
                    <tr className="bg-gray-200 text-black font-black border-b border-black">
                      <th className="border border-black p-1.5 text-center w-8">#</th>
                      <th className="border border-black p-1.5 w-28">رقم القيد (Matricule)</th>
                      <th className="border border-black p-1.5">اسم ولقب الطالب</th>
                      <th className="border border-black p-1.5">المستوى الدراسي</th>
                      <th className="border border-black p-1.5 w-24">الهاتف</th>
                      <th className="border border-black p-1.5 text-center w-24">الوضعية المالية</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(!data.students || data.students.length === 0) ? (
                      <tr>
                        <td colSpan={6} className="border border-black p-4 text-center text-gray-500">
                          لا يوجد طلبة مسجلين في هذا الفوج حالياً
                        </td>
                      </tr>
                    ) : (
                      data.students.map((std: any, i: number) => (
                        <tr key={i} className="border-b border-gray-300">
                          <td className="border border-black p-1 text-center font-bold">{i + 1}</td>
                          <td className="border border-black p-1 font-mono text-[11px] font-bold" dir="ltr">{std.matricule || std.studentNumber || "-"}</td>
                          <td className="border border-black p-1 font-bold">{std.full_name || std.name}</td>
                          <td className="border border-black p-1">{std.school_level || "مستوى عام"}</td>
                          <td className="border border-black p-1 font-mono text-[11px]" dir="ltr">{std.student_phone || std.phone || "-"}</td>
                          <td className="border border-black p-1 text-center font-bold">
                            {std.payment_status === "paid" || std.paymentStatus === "paid" ? "مسدد بالكامل" : "قيد التسديد"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* =========================================================================
                TEMPLATE 3: Student Payment Receipt (وصل سداد ورسوم تسجيل رسمي)
               ========================================================================= */}
            {(templateType === "student_receipt") && (() => {
              const totalFee = Number(data.feeAmount || data.fee_amount || 3500);
              const paidFee = Number(data.paidAmount || data.paid_amount || totalFee);
              const remainingFee = Math.max(0, totalFee - paidFee);
              const rawRec = String(data.receiptNumber || Date.now().toString().slice(-6));
              const formattedRec = rawRec.startsWith("REC-") || rawRec.startsWith("PRE-") || rawRec.startsWith("#") ? rawRec : `REC-${rawRec}`;
              return (
              <div className="space-y-4">
                <div className="h-1 w-full bg-gradient-to-r from-[#2f003b] via-[#D9BD64] to-[#2f003b] rounded-full" />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 bg-[#ffeffd]/60 border border-[#2f003b]/30 rounded-xl">
                  <div>
                    <h2 className="text-base font-black text-[#2f003b]">
                      وصل تسديد رسوم التسجيل والتكوين (Reçu de Paiement Officiel)
                    </h2>
                    <p className="text-[11px] text-[#4e444e] font-semibold mt-0.5">
                      وثيقة مالية رسمية صادرة عن شباك الاستقبال والمحاسبة
                    </p>
                  </div>
                  <div className="text-left shrink-0 space-y-1">
                    <div className="inline-block px-3 py-1 rounded-lg bg-[#2f003b] text-[#fee083] font-mono font-black text-xs" dir="ltr">
                      {formattedRec}
                    </div>
                    <div className="text-[10px] font-bold text-emerald-700 flex items-center justify-end gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>مسدد وموثق رقمياً</span>
                    </div>
                  </div>
                </div>

                {/* Student & Enrollment Identity Grid */}
                <div className="border border-[#d1c2cf] p-4 rounded-xl bg-[#fff7fb]/50 space-y-3 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pb-3 border-b border-dashed border-[#d1c2cf]">
                    <div>
                      <span className="text-[#4e444e] block text-[10px]">اسم ولقب الطالب:</span>
                      <strong className="text-sm font-black text-[#2f003b]">{data.studentName || data.full_name || "طالب معتمد"}</strong>
                    </div>
                    <div>
                      <span className="text-[#4e444e] block text-[10px]">رقم القيد الأكاديمي (Matricule):</span>
                      <strong className="text-xs font-mono font-black text-[#2f003b]" dir="ltr">{data.studentMatricule || data.matricule || "STU-2026-001"}</strong>
                    </div>
                    <div>
                      <span className="text-[#4e444e] block text-[10px]">رقم هاتف الطالب / الولي:</span>
                      <strong className="font-mono font-bold text-black" dir="ltr">{data.phone || data.student_phone || "—"}</strong>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[#4e444e] block text-[10px]">المسار / الفوج الدراسي:</span>
                      <strong className="font-black text-[#2f003b]">{data.trackName || data.groupName || data.group_code || "دورة لغات عامة"}</strong>
                    </div>
                    <div>
                      <span className="text-[#4e444e] block text-[10px]">تاريخ الإصدار:</span>
                      <strong className="font-mono font-bold text-black" dir="ltr">{currentDate}</strong>
                    </div>
                  </div>

                  {/* Financial Breakdown Table */}
                  <table className="w-full border-collapse border border-[#2f003b]/40 text-xs text-right bg-white">
                    <thead>
                      <tr className="bg-[#ffeffd] text-[#2f003b] font-black">
                        <th className="border border-[#d1c2cf] p-2.5">البيان والتفاصيل (Désignation)</th>
                        <th className="border border-[#d1c2cf] p-2.5 w-28 text-center">المبلغ الإجمالي</th>
                        <th className="border border-[#d1c2cf] p-2.5 w-28 text-center">المبلغ المدفوع</th>
                        <th className="border border-[#d1c2cf] p-2.5 w-28 text-center">المتبقي</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-[#d1c2cf] p-2.5 font-bold text-[#291230]">
                          رسوم التسجيل والتأطير الأكاديمي لدورة {data.trackName || data.group_code || "التكوين المعتمد"}
                        </td>
                        <td className="border border-[#d1c2cf] p-2.5 text-center font-mono font-bold">{totalFee.toLocaleString("ar-DZ")} دج</td>
                        <td className="border border-[#d1c2cf] p-2.5 text-center font-mono font-black text-emerald-700">{paidFee.toLocaleString("ar-DZ")} دج</td>
                        <td className="border border-[#d1c2cf] p-2.5 text-center font-mono font-bold text-[#ba1a1a]">
                          {remainingFee.toLocaleString("ar-DZ")} دج
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {/* Net Paid Highlight Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#2f003b] text-white">
                    <div className="flex items-center gap-4 text-[11px]">
                      <span>طريقة السداد: <strong className="text-[#fee083]">{data.paymentMethod === "cash" ? "نقداً (Espèces)" : data.paymentMethod || "نقداً بالصندوق"}</strong></span>
                      <span>أمين الصندوق: <strong className="text-[#fee083]">{data.cashierName || "شباك القبول المالي"}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#fddfff]">المبلغ الصافي المسدد:</span>
                      <span className="text-lg font-mono font-black text-[#fee083]">{paidFee.toLocaleString("ar-DZ")} د.ج</span>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 bg-[#fee083]/25 border border-[#D9BD64] rounded-lg text-[10px] text-[#291230] leading-relaxed">
                  * يعتبر هذا الوصل وثيقة رسمية تثبت سداد المستحقات والتسجيل النهائي. لا يقبل استرداد الرسوم بعد انطلاق الحصص بأكثر من 48 ساعة وفق القانون الداخلي للمعهد.
                </div>
              </div>
              );
            })()}

            {/* =========================================================================
                TEMPLATE 4: Timetable (جدول التوقيت واستعمال الزمن الأسبوعي)
               ========================================================================= */}
            {templateType === "timetable" && (
              <div className="space-y-4">
                <div className="text-center py-2 bg-gray-100 border border-black/40 rounded-lg">
                  <h2 className="text-base font-black text-black">
                    جدول التوقيت واستعمال الزمن وتوزيع القاعات (Emploi du Temps Hebdomadaire)
                  </h2>
                  <p className="text-[11px] text-gray-600 font-bold">
                    المخطط الأسبوعي العام للفرع • {branchName}
                  </p>
                </div>

                <table className="w-full border-collapse border border-black text-xs text-right mt-2">
                  <thead>
                    <tr className="bg-gray-200 text-black font-black border-b border-black">
                      <th className="border border-black p-1.5 w-20 text-center">اليوم</th>
                      <th className="border border-black p-1.5 w-28 text-center">التوقيت</th>
                      <th className="border border-black p-1.5">الفوج والمقرر الدراسي</th>
                      <th className="border border-black p-1.5">الأستاذ المشرف</th>
                      <th className="border border-black p-1.5 w-24 text-center">القاعة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(!data.slots || data.slots.length === 0) ? (
                      <tr>
                        <td colSpan={5} className="border border-black p-4 text-center text-gray-500">
                          لا توجد حصص مبرمجة في الجدول حالياً
                        </td>
                      </tr>
                    ) : (
                      data.slots.map((s: any, i: number) => (
                        <tr key={i} className="border-b border-gray-300">
                          <td className="border border-black p-1.5 text-center font-black">{s.day}</td>
                          <td className="border border-black p-1.5 text-center font-mono font-bold" dir="ltr">{s.timeRange || `${s.start_time} - ${s.end_time}`}</td>
                          <td className="border border-black p-1.5 font-bold">{s.subjectName || s.subject_name || s.groupCode || s.group_code}</td>
                          <td className="border border-black p-1.5">{s.teacherName || s.teacher_name}</td>
                          <td className="border border-black p-1.5 text-center font-bold">{s.room || s.room_name}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* =========================================================================
                TEMPLATE 5: Cash Register Closing (محضر إغلاق الصندوق اليومي)
               ========================================================================= */}
            {templateType === "cash_closing" && (
              <div className="space-y-4">
                <div className="text-center py-2 bg-gray-100 border border-black/40 rounded-lg">
                  <h2 className="text-base font-black text-black">
                    محضر الجرد والإغلاق المالي للصندوق اليومي (Procès-Verbal de Caisse)
                  </h2>
                  <p className="text-[11px] text-gray-600 font-bold">
                    شباك التحصيل والصندوق المالي • {branchName} • تاريخ الجرد: {currentDate}
                  </p>
                </div>

                {/* Summary Table */}
                <div className="grid grid-cols-4 gap-2 border border-black p-3 bg-gray-50 rounded-lg text-xs text-center">
                  <div>
                    <span className="text-[10px] text-gray-500 block">الرصيد الافتتاحي</span>
                    <strong className="font-mono text-sm font-black">{(data.initialBalance || 0).toLocaleString()} دج</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block">إجمالي المقبوضات (+)</span>
                    <strong className="font-mono text-sm font-black text-black">{(data.totalIncome || 0).toLocaleString()} دج</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block">إجمالي المصروفات (-)</span>
                    <strong className="font-mono text-sm font-black text-black">{(data.totalExpense || 0).toLocaleString()} دج</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block">صافي الرصيد الختامي</span>
                    <strong className="font-mono text-sm font-black text-black">{(data.finalBalance || 0).toLocaleString()} دج</strong>
                  </div>
                </div>

                {/* Transactions Table */}
                <table className="w-full border-collapse border border-black text-xs text-right mt-2">
                  <thead>
                    <tr className="bg-gray-200 text-black font-black border-b border-black">
                      <th className="border border-black p-1.5 w-16 text-center">الوقت</th>
                      <th className="border border-black p-1.5 w-24 text-center">النوع</th>
                      <th className="border border-black p-1.5">البيان / المستفيد</th>
                      <th className="border border-black p-1.5 w-24 text-center">طريقة الدفع</th>
                      <th className="border border-black p-1.5 w-28 text-center">المبلغ (دج)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(!data.transactions || data.transactions.length === 0) ? (
                      <tr>
                        <td colSpan={5} className="border border-black p-4 text-center text-gray-500">
                          لا توجد معاملات مسجلة في هذا الصندوق اليوم
                        </td>
                      </tr>
                    ) : (
                      data.transactions.map((tx: any, i: number) => (
                        <tr key={i} className="border-b border-gray-300">
                          <td className="border border-black p-1 text-center font-mono text-[11px]">{tx.created_at ? tx.created_at.slice(11, 16) : "12:00"}</td>
                          <td className="border border-black p-1 text-center font-bold">
                            {tx.type === "income" ? "مقبوضات (+)" : "مصروفات (-)"}
                          </td>
                          <td className="border border-black p-1 font-bold">{tx.title || tx.description || "-"}</td>
                          <td className="border border-black p-1 text-center">{tx.payment_method || "نقداً"}</td>
                          <td className="border border-black p-1 text-center font-mono font-black">
                            {Number(tx.amount || 0).toLocaleString()} دج
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* =========================================================================
                TEMPLATE 6: Teacher Payroll Slip (كشف تصفية مستحقات الأستاذ)
               ========================================================================= */}
            {templateType === "payroll_slip" && (
              <div className="space-y-4">
                <div className="text-center py-2 bg-gray-100 border border-black/40 rounded-lg">
                  <h2 className="text-base font-black text-black">
                    كشف تصفية المستحقات الشهرية وساعات التدريس (Bulletin de Décompte des Honoraires)
                  </h2>
                  <p className="text-[11px] text-gray-600 font-bold">
                    مصلحة المالية والموارد البشرية • معهد الفصاحة الدولي • شهر {data.month || "نوفمبر 2026"}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-gray-50 border border-gray-300 rounded-lg text-xs">
                  <div>
                    <span className="text-gray-500 block text-[10px]">الأستاذ المعني:</span>
                    <strong className="text-black font-black">{data.teacherName || "د. هانز كريستيان شنايدر"}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">المسار / التخصص:</span>
                    <strong className="text-black font-black">{data.specialties || "اللغات الحية والترجمة"}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">رقم الحساب البريدي CCP:</span>
                    <strong className="text-black font-mono font-bold" dir="ltr">{data.ccpAccount || "0012345678 45"}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">سعر الساعة الرسمي:</span>
                    <strong className="text-black font-mono font-black">{(data.hourlyRate || 3000).toLocaleString()} دج / س</strong>
                  </div>
                </div>

                <table className="w-full border-collapse border border-black text-xs text-right mt-2">
                  <thead>
                    <tr className="bg-gray-200 text-black font-black border-b border-black">
                      <th className="border border-black p-1.5">الفوج والمقرر التدريسي</th>
                      <th className="border border-black p-1.5 w-20 text-center">المستوى</th>
                      <th className="border border-black p-1.5 w-24 text-center">الساعات المنجزة</th>
                      <th className="border border-black p-1.5 w-28 text-center">سعر الساعة</th>
                      <th className="border border-black p-1.5 w-32 text-center">الإجمالي الخام</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(!data.breakdowns || data.breakdowns.length === 0) ? (
                      <tr>
                        <td colSpan={5} className="border border-black p-4 text-center text-gray-500">
                          لا توجد ساعات منجزة مسجلة في هذا الشهر
                        </td>
                      </tr>
                    ) : (
                      data.breakdowns.map((b: any, i: number) => (
                        <tr key={i} className="border-b border-gray-300">
                          <td className="border border-black p-1.5 font-bold">{b.name}</td>
                          <td className="border border-black p-1.5 text-center font-bold">{b.level}</td>
                          <td className="border border-black p-1.5 text-center font-mono font-bold">{b.completedHours} س</td>
                          <td className="border border-black p-1.5 text-center font-mono">{b.hourlyRate?.toLocaleString() || "3,000"} دج</td>
                          <td className="border border-black p-1.5 text-center font-mono font-black">{b.totalAmount?.toLocaleString()} دج</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>

                {/* Net Total Box */}
                <div className="flex items-center justify-between p-3 bg-gray-100 border-2 border-black rounded-lg text-xs font-black">
                  <span>إجمالي الحجم الساعي: {data.totalHours || 0} ساعة</span>
                  <span>المكافأة التشجيعية: {(data.bonus || 5000).toLocaleString()} دج</span>
                  <span className="text-sm">صافي المستحقات للتحويل: {(data.netTotal || 0).toLocaleString()} دج</span>
                </div>
              </div>
            )}

            {/* =========================================================================
                TEMPLATE 7: Justifications Register (سجل تبريرات الغياب والشهادات الطبية)
               ========================================================================= */}
            {templateType === "justifications_register" && (
              <div className="space-y-4">
                <div className="text-center py-2 bg-gray-100 border border-black/40 rounded-lg">
                  <h2 className="text-base font-black text-black">
                    سجل متابعة تبريرات الغياب والشهادات الطبية (Registre des Justifications)
                  </h2>
                  <p className="text-[11px] text-gray-600 font-bold">
                    المصلحة البيداغوجية وشؤون التمدرس • {branchName}
                  </p>
                </div>

                <table className="w-full border-collapse border border-black text-xs text-right mt-2">
                  <thead>
                    <tr className="bg-gray-200 text-black font-black border-b border-black">
                      <th className="border border-black p-1.5 text-center w-8">#</th>
                      <th className="border border-black p-1.5">اسم ولقب الطالب</th>
                      <th className="border border-black p-1.5">الفوج والمقرر</th>
                      <th className="border border-black p-1.5 w-24 text-center">تاريخ الحصة</th>
                      <th className="border border-black p-1.5 w-28 text-center">نوع التبرير</th>
                      <th className="border border-black p-1.5 w-24 text-center">القرار</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(!data.justifications || data.justifications.length === 0) ? (
                      <tr>
                        <td colSpan={6} className="border border-black p-4 text-center text-gray-500">
                          لا توجد طلبات تبرير مسجلة حالياً
                        </td>
                      </tr>
                    ) : (
                      data.justifications.map((j: any, i: number) => (
                        <tr key={i} className="border-b border-gray-300">
                          <td className="border border-black p-1 text-center font-bold">{i + 1}</td>
                          <td className="border border-black p-1 font-bold">{j.studentName}</td>
                          <td className="border border-black p-1">{j.groupName}</td>
                          <td className="border border-black p-1 text-center font-mono">{j.missedSessionDate}</td>
                          <td className="border border-black p-1 text-center">{j.typeLabel || "شهادة طبية"}</td>
                          <td className="border border-black p-1 text-center font-bold">
                            {j.status === "approved" ? "معتمد ومقبول" : j.status === "rejected" ? "مرفوض" : "قيد المعالجة"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* =========================================================================
                TEMPLATE 8: Pre-Registration Voucher (وصل حجز مقعد دراسي مصغر - Bon d'inscription)
               ========================================================================= */}
            {templateType === "registration_form" && (
              <div className="space-y-4 max-w-xl mx-auto border-2 border-dashed border-gray-400 p-5 rounded-2xl bg-white">
                {/* Header Bon */}
                <div className="flex items-center justify-between border-b-2 border-black pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#2f003b] border border-[#D9BD64] shrink-0">
                      <img src="/logo.jpg" alt="المعهد الدولي لتعليم اللغات" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h2 className="text-sm font-black text-black">
                        المعهد الدولي لتعليم اللغات
                      </h2>
                      <p className="text-[10px] text-gray-700 font-bold">
                        وصل حجز مبدئي مصغر (Bon de Pré-inscription) • {branchName}
                      </p>
                    </div>
                  </div>
                  <div className="text-left font-mono">
                    <span className="text-xs font-black text-black block">#{data.refNumber || "REG-99120"}</span>
                    <span className="text-[9px] text-gray-600 block">{currentDate}</span>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-3 text-xs py-1">
                  <div>
                    <span className="text-gray-500 block text-[10px]">اسم المترشح:</span>
                    <strong className="text-xs font-black text-black block">{data.fullName || "المترشح للتكوين"}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">رقم الهاتف:</span>
                    <strong className="text-xs font-mono font-black text-black block" dir="ltr">{data.phone || "-"}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">المسار / الدورة:</span>
                    <strong className="text-xs font-bold text-black block">{data.chosenTrack || "برنامج لغات معتمد"}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">الفرع المعتمد:</span>
                    <strong className="text-xs font-bold text-black block">{branchName}</strong>
                  </div>
                </div>

                {/* Status & Instructions */}
                <div className="bg-gray-100 p-3 rounded-xl border border-gray-300 text-[11px] space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span>حالة الحجز المبدئي:</span>
                    <span className="text-emerald-800">مؤكد عبر البريد الإلكتروني (OTP) ✓</span>
                  </div>
                  <div className="text-[10px] text-gray-700">
                    * صلاحية المقعد المؤقت: <strong>48 ساعة</strong> من تاريخ الإصدار. يرجى التوجه لمقر الفرع لتسوية الرسوم واستلام بطاقة الطالب.
                  </div>
                </div>

                {/* Simple Stamp Placeholder */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-300 text-[10px] text-gray-600">
                  <span>ختم وإمضاء أمانة الفرع: ....................</span>
                  <span className="font-mono">معرف التحقق: {data.refNumber || "VERIFIED"}</span>
                </div>
              </div>
            )}

            {/* 3. Official Signatures & Stamps Footer (Present on general official print documents, hidden for small Bon) */}
            {templateType !== "registration_form" && (
              <div className="flex items-start justify-between mt-10 pt-4 border-t-2 border-[#2f003b] text-xs font-bold text-gray-900 page-break-inside-avoid">
                <div className="text-center w-48 space-y-12">
                  <p className="font-black">
                    {templateType === "student_receipt" || templateType === "cash_closing"
                      ? "توقيع الطالب / المعني بالأمر"
                      : "توقيع الأستاذ / المؤطر"}
                  </p>
                  <div className="h-10 border-b border-dotted border-gray-500"></div>
                </div>

                <div className="text-center w-48 space-y-12">
                  <p className="font-black">
                    {templateType === "student_receipt" || templateType === "cash_closing"
                      ? "توقيع أمين الصندوق / المحصل"
                      : "تأشيرة مصلحة التمدرس والقبول"}
                  </p>
                  <div className="h-10 border-b border-dotted border-gray-500"></div>
                </div>

                <div className="text-center w-48 space-y-12">
                  <p className="font-black">خاتم وتأشيرة مدير الفرع</p>
                  <div className="h-10 border-b border-dotted border-gray-500"></div>
                </div>
              </div>
            )}

            {/* Bottom Official Accreditation Verification Line */}
            <div className="mt-6 pt-2 border-t border-gray-200 text-center text-[9px] text-gray-500 font-mono flex items-center justify-between">
              <span>EL FASSAHA INSTITUTE • OFFICIAL ACCREDITED DOCUMENT</span>
              <span>VERIFICATION CODE: {Math.random().toString(36).substring(2, 10).toUpperCase()}</span>
              <span>PAGE 1 / 1</span>
            </div>

          </div>

        </div>

        {/* Modal Bottom Action Bar (Hidden on print) */}
        <div className="p-3.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between shrink-0 no-print">
          <span className="text-xs text-gray-500 font-bold">
            💡 نصيحة: يمكنك حفظ الوثيقة مباشرة كـ PDF أو إرسالها للطابعة عبر نافذة الطباعة المنبثقة.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-bold cursor-pointer"
            >
              إلغاء وإغلاق
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-5 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة الوثيقة الآن (A4)</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
