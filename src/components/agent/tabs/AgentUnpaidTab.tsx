"use client";

import React, { useState } from "react";
import { 
  AlertCircle, 
  Search, 
  DollarSign, 
  Printer, 
  Download, 
  CheckCircle2, 
  Phone, 
  Clock,
  X
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";

interface AgentUnpaidTabProps {
  enrollments: any[];
  onPayInstallment: (enrollmentId: number, payload: any) => Promise<any>;
  onPrintReceipt: (data: any) => void;
}

export const AgentUnpaidTab: React.FC<AgentUnpaidTabProps> = ({
  enrollments,
  onPayInstallment,
  onPrintReceipt,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  // Installment form
  const [installmentAmount, setInstallmentAmount] = useState<number>(1500);
  const [installmentMethod, setInstallmentMethod] = useState("cash");
  const [installmentNotes, setInstallmentNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter only unpaid/partially paid students
  const unpaidStudents = enrollments.filter(e => {
    const fee = Number(e.fee_amount) || 0;
    const paid = Number(e.paid_amount) || 0;
    return paid < fee || e.payment_status !== "paid";
  });

  const totalUnpaidDebt = unpaidStudents.reduce((acc, curr) => {
    const fee = Number(curr.fee_amount) || 0;
    const paid = Number(curr.paid_amount) || 0;
    return acc + Math.max(0, fee - paid);
  }, 0);

  const handleOpenInstallmentModal = (student: any) => {
    const fee = Number(student.fee_amount) || 0;
    const paid = Number(student.paid_amount) || 0;
    const remaining = Math.max(0, fee - paid);
    setSelectedStudent(student);
    setInstallmentAmount(remaining > 0 ? remaining : 1000);
    setInstallmentMethod("cash");
    setInstallmentNotes(`تسديد قسط من متبقي رسوم دورة ${student.track_name}`);
  };

  const handleExecuteInstallment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || installmentAmount <= 0) return;

    try {
      setIsSubmitting(true);
      const res = await onPayInstallment(selectedStudent.id, {
        amount: installmentAmount,
        payment_method: installmentMethod,
        cashier_name: "سفيان بن عمار (عون إداري)",
        notes: installmentNotes,
      });

      const remainingAfter = Math.max(0, (selectedStudent.fee_amount || 0) - ((selectedStudent.paid_amount || 0) + installmentAmount));

      setSelectedStudent(null);

      // Print official receipt
      onPrintReceipt({
        receiptNumber: res?.receipt_number || `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        studentName: selectedStudent.full_name,
        studentMatricule: selectedStudent.matricule,
        groupName: `${selectedStudent.track_name} (${selectedStudent.group_code})`,
        amount: installmentAmount,
        totalFee: selectedStudent.fee_amount,
        remainingDebt: remainingAfter,
        paymentMethod: installmentMethod === 'cash' ? 'نقداً (كاش بالصندوق)' : 'بطاقة ذهبية / تحويل',
        notes: `تسديد قسط إضافي - المتبقي: ${remainingAfter} دج`,
      });
    } catch (err: any) {
      alert(err?.message || "حدث خطأ أثناء تسجيل الدفعة");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "رقم القيد",
      "اسم الطالب",
      "الهاتف",
      "هاتف الولي",
      "الفوج والدورة",
      "إجمالي الرسوم (دج)",
      "المسدد سابقاً (دج)",
      "المبلغ المتبقي (دين)",
      "حالة الاشتراك"
    ];

    const rows = filteredStudents.map(s => {
      const remaining = Math.max(0, (s.fee_amount || 0) - (s.paid_amount || 0));
      return [
        s.matricule,
        s.full_name,
        s.student_phone,
        s.parent_phone,
        `${s.track_name} - ${s.group_code}`,
        s.fee_amount,
        s.paid_amount,
        remaining,
        s.payment_status === 'partial' ? 'دفعة جزئية' : 'غير مسدد'
      ];
    });

    downloadCSV("كشف_الديون_والمستحقات_غير_المسددة", headers, rows);
  };

  const filteredStudents = unpaidStudents.filter(s => {
    return searchTerm === "" ||
      s.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.matricule?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.student_phone?.includes(searchTerm);
  });

  return (
    <div className="space-y-6">
      
      {/* 1. الترويسة وبطاقات الإحصائيات */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs">
        <div>
          <h2 className="text-lg font-black text-[#2D0C4E] flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-600" />
            <span>متابعة الديون والمستحقات المعلقة (Consultation des impayés)</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            كشف دقيق بالطلبة الذين لديهم دفعات جزئية أو مبالغ متبقية، مع إمكانية تحصيل الأقساط وإصدار وصولات فورية.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-gray-500" />
          <span>تصدير كشف الديون Excel</span>
        </button>
      </div>

      {/* 2. بطاقات المؤشرات */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">إجمالي الديون المعلقة بالفرع</p>
            <h3 className="text-2xl font-black text-rose-600 mt-1">
              {totalUnpaidDebt.toLocaleString("ar-DZ")} <span className="text-xs font-bold text-gray-500">دج</span>
            </h3>
            <span className="text-[10px] text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md mt-1 inline-block font-bold">
              مستحقات غير محصلة
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">عدد الطلبة المدينين</p>
            <h3 className="text-2xl font-black text-[#2D0C4E] mt-1">
              {unpaidStudents.length} <span className="text-xs font-bold text-gray-500">طالب</span>
            </h3>
            <span className="text-[10px] text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md mt-1 inline-block font-bold">
              بذمتهم دفعات متبقية
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">حالة التحصيل</p>
            <h3 className="text-sm font-black text-gray-800 mt-1">تحصيل بالتقسيط متاح</h3>
            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md mt-1 inline-block font-bold">
              تحديث رصيد الديون فوري
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. شريط البحث */}
      <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث بالاسم، رقم القيد، أو رقم الهاتف..."
            className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-rose-600 bg-gray-50 focus:bg-white"
          />
        </div>
      </div>

      {/* 4. جدول الطلبة المدينين */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-rose-50 text-rose-950 font-black border-b border-rose-100">
              <tr>
                <th className="p-3.5">رقم القيد</th>
                <th className="p-3.5">اسم ولقب الطالب</th>
                <th className="p-3.5">الهاتف والتواصل</th>
                <th className="p-3.5">الفوج والدورة</th>
                <th className="p-3.5">الرسوم الكلية</th>
                <th className="p-3.5">المسدد سابقاً</th>
                <th className="p-3.5">المبلغ المتبقي (الدين)</th>
                <th className="p-3.5 text-center">تحصيل قسط</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">
                    رائع! لا توجد ديون أو اشتراكات معلقة غير مسددة في الفرع حالياً.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const fee = Number(student.fee_amount) || 0;
                  const paid = Number(student.paid_amount) || 0;
                  const remaining = Math.max(0, fee - paid);

                  return (
                    <tr key={student.id} className="hover:bg-rose-50/30 transition-colors">
                      <td className="p-3.5 font-mono font-black text-purple-900">
                        {student.matricule}
                      </td>
                      <td className="p-3.5 font-black text-gray-900">
                        {student.full_name}
                      </td>
                      <td className="p-3.5">
                        <div className="font-mono text-gray-800">{student.student_phone || "-"}</div>
                        {student.parent_phone && (
                          <div className="text-[10px] text-gray-400 font-mono">الولي: {student.parent_phone}</div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-gray-800">{student.track_name}</div>
                        <div className="text-[10px] font-mono text-gray-500">{student.group_code}</div>
                      </td>
                      <td className="p-3.5 font-mono font-bold text-gray-700">
                        {fee.toLocaleString("ar-DZ")} دج
                      </td>
                      <td className="p-3.5 font-mono font-bold text-emerald-700">
                        {paid.toLocaleString("ar-DZ")} دج
                      </td>
                      <td className="p-3.5 font-mono font-black text-rose-600 text-sm">
                        {remaining.toLocaleString("ar-DZ")} دج
                      </td>
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => handleOpenInstallmentModal(student)}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs inline-flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
                        >
                          <DollarSign className="w-3.5 h-3.5" />
                          <span>تسديد دفعة</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. نافذة تسديد قسط / دفعة جديدة (Installment Modal) */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-purple-100 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-emerald-700 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-200" />
                <h3 className="text-sm font-black">تحصيل قسط / دفعة جديدة</h3>
              </div>
              <button 
                onClick={() => setSelectedStudent(null)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteInstallment} className="p-6 space-y-4 text-xs">
              <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                <div className="flex items-center justify-between">
                  <span className="font-black text-gray-900 text-sm">{selectedStudent.full_name}</span>
                  <span className="font-mono text-purple-900 font-bold">{selectedStudent.matricule}</span>
                </div>
                <div className="text-[11px] text-gray-600 mt-1">{selectedStudent.track_name} ({selectedStudent.group_code})</div>
                
                <div className="mt-2 pt-2 border-t border-gray-200 flex items-center justify-between">
                  <span className="text-gray-500 font-bold">المبلغ المتبقي الحالي:</span>
                  <span className="font-black text-rose-600 font-mono text-sm">
                    {Math.max(0, (selectedStudent.fee_amount || 0) - (selectedStudent.paid_amount || 0)).toLocaleString("ar-DZ")} دج
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">المبلغ المراد دفعه الآن (دج) *</label>
                <input
                  type="number"
                  required
                  value={installmentAmount}
                  onChange={(e) => setInstallmentAmount(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-emerald-300 font-mono text-base font-black text-emerald-800 bg-white"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">طريقة الدفع</label>
                <select
                  value={installmentMethod}
                  onChange={(e) => setInstallmentMethod(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 font-bold"
                >
                  <option value="cash">نقداً (كاش بالصندوق)</option>
                  <option value="edahabia">بطاقة ذهبية (TPE)</option>
                  <option value="ccp">حوالة بريدية (CCP)</option>
                </select>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">ملاحظات التحصيل</label>
                <input
                  type="text"
                  value={installmentNotes}
                  onChange={(e) => setInstallmentNotes(e.target.value)}
                  placeholder="بيان الوصل..."
                  className="w-full p-2.5 rounded-xl border border-gray-200"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmitting ? "جارٍ التحصيل..." : "تسجيل الدفعة وطباعة الوصل"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
