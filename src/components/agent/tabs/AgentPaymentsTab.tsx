"use client";

import React, { useState } from "react";
import { 
  Receipt, 
  Search, 
  Printer, 
  Download, 
  Plus, 
  DollarSign, 
  CheckCircle2, 
  Calendar,
  CreditCard,
  Building,
  X
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";

interface AgentPaymentsTabProps {
  transactions: any[];
  onRecordPayment: (payload: any) => Promise<any>;
  onPrintReceipt: (data: any) => void;
}

export const AgentPaymentsTab: React.FC<AgentPaymentsTabProps> = ({
  transactions,
  onRecordPayment,
  onPrintReceipt,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("ALL");
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [studentName, setStudentName] = useState("");
  const [courseTitle, setCourseTitle] = useState("اللغة الإنجليزية للكبار B1");
  const [amount, setAmount] = useState<number>(3500);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Totals
  const totalAmount = transactions.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const totalCount = transactions.length;

  const handleRecordNewPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || amount <= 0) {
      alert("يرجى ملء بيانات الطالب والمبلغ بشكل صحيح!");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await onRecordPayment({
        branch_id: 1,
        student_name: studentName,
        course_title: courseTitle,
        cashier_name: "سفيان بن عمار (عون إداري)",
        amount,
        payment_method: paymentMethod,
        type: "manual_receipt",
        status: "verified",
        notes: notes || "قبض مباشر بشباك الصندوق والاستقبال",
      });

      setShowAddModal(false);
      setStudentName("");
      setNotes("");

      // Trigger instant print
      onPrintReceipt({
        receiptNumber: res?.receipt_number || `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        studentName,
        courseTitle,
        amount,
        totalFee: amount,
        remainingDebt: 0,
        paymentMethod: paymentMethod === 'cash' ? 'نقداً (كاش بالصندوق)' : 'بطاقة ذهبية / تحويل',
        notes: notes || 'وصل رسمي صادر عن شباك القبض',
      });
    } catch (err: any) {
      alert(err?.message || "حدث خطأ أثناء تسجيل القبض");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "رقم الوصل",
      "اسم الطالب",
      "المسار / الدورة",
      "أمين الصندوق",
      "المبلغ (دج)",
      "طريقة الدفع",
      "نوع الحركة",
      "التاريخ والتوقيت",
      "ملاحظات"
    ];

    const rows = filteredTransactions.map(tx => [
      tx.receipt_number,
      tx.student_name,
      tx.course_title,
      tx.cashier_name,
      tx.amount,
      tx.payment_method === 'cash' ? 'نقداً' : (tx.payment_method === 'edahabia' ? 'بطاقة ذهبية' : 'CCP'),
      tx.type || 'new_enrollment',
      tx.created_at,
      tx.notes || ''
    ]);

    downloadCSV("سجل_مقبوضات_شباك_الاستقبال", headers, rows);
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchSearch = searchTerm === "" ||
      tx.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.receipt_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.course_title?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchMethod = selectedMethod === "ALL" || tx.payment_method === selectedMethod;
    return matchSearch && matchMethod;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. ترويسة الصفحة وبطاقات المؤشرات */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs">
        <div>
          <h2 className="text-lg font-black text-[#2D0C4E] flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-600" />
            <span>شباك القبض وإصدار الوصولات الرسمية A4 (Enregistrement des paiements)</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            تسجيل المقبوضات النقدية، استخراج وصولات القبض الرسمية الصادرة باسم فرع الشلف - الشطية.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-gray-500" />
            <span>تصدير Excel</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>قبض وصل جديد +</span>
          </button>
        </div>
      </div>

      {/* 2. بطاقات إحصائيات المقبوضات الحية */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">إجمالي المبالغ المحصلة</p>
            <h3 className="text-xl font-black text-emerald-600 mt-0.5">
              {totalAmount.toLocaleString("ar-DZ")} <span className="text-xs font-bold text-gray-500">دج</span>
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">عدد الوصولات المصدرة</p>
            <h3 className="text-xl font-black text-[#2D0C4E] mt-0.5">
              {totalCount} <span className="text-xs font-bold text-gray-500">وصل</span>
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">أمين الصندوق المناوب</p>
            <h3 className="text-sm font-black text-gray-800 mt-0.5">سفيان بن عمار</h3>
            <span className="text-[10px] text-emerald-600 font-bold">جلسة تحصيل نشطة ومحمية</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. شريط البحث والتصفية */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-4 rounded-xl border border-purple-100 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث برقم الوصل (REC-...)، اسم الطالب، أو الدورة..."
            className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-600 bg-gray-50 focus:bg-white"
          />
        </div>

        <div>
          <select
            value={selectedMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-600 bg-gray-50 focus:bg-white font-medium"
          >
            <option value="ALL">جميع طرق الدفع</option>
            <option value="cash">نقداً (كاش)</option>
            <option value="edahabia">بطاقة ذهبية (TPE)</option>
            <option value="ccp">حوالة بريدية (CCP)</option>
          </select>
        </div>
      </div>

      {/* 4. جدول حركات القبض والوصولات */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#2D0C4E]/5 text-[#2D0C4E] font-black border-b border-purple-100">
              <tr>
                <th className="p-3.5">رقم الوصل الرسمي</th>
                <th className="p-3.5">اسم الطالب</th>
                <th className="p-3.5">الدورة / البيان</th>
                <th className="p-3.5">المبلغ المقبوض</th>
                <th className="p-3.5">طريقة القبض</th>
                <th className="p-3.5">أمين الصندوق</th>
                <th className="p-3.5">التوقيت والتاريخ</th>
                <th className="p-3.5 text-center">طباعة A4</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">
                    لا توجد عمليات قبض مطابقة لمعايير البحث في قاعدة البيانات.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-purple-50/40 transition-colors">
                    <td className="p-3.5 font-mono font-black text-purple-900">
                      {tx.receipt_number}
                    </td>
                    <td className="p-3.5 font-black text-gray-900">
                      {tx.student_name}
                    </td>
                    <td className="p-3.5 text-gray-700 font-medium">
                      {tx.course_title}
                    </td>
                    <td className="p-3.5 font-mono font-black text-emerald-700 text-sm">
                      {Number(tx.amount).toLocaleString("ar-DZ")} دج
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-800">
                        {tx.payment_method === 'cash' ? 'نقداً (كاش)' : (tx.payment_method === 'edahabia' ? 'بطاقة ذهبية' : 'CCP')}
                      </span>
                    </td>
                    <td className="p-3.5 text-gray-600">
                      {tx.cashier_name || "شباك القبض"}
                    </td>
                    <td className="p-3.5 text-gray-500 font-mono text-[11px]">
                      {tx.created_at ? tx.created_at.slice(0, 16).replace("T", " ") : "-"}
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => onPrintReceipt({
                          receiptNumber: tx.receipt_number,
                          studentName: tx.student_name,
                          courseTitle: tx.course_title,
                          amount: tx.amount,
                          totalFee: tx.amount,
                          remainingDebt: 0,
                          paymentMethod: tx.payment_method === 'cash' ? 'نقداً (كاش بالصندوق)' : 'بطاقة ذهبية / تحويل',
                          notes: tx.notes || 'وصل رسمي صادر عن شباك القبض',
                          date: tx.created_at ? tx.created_at.slice(0, 10) : undefined,
                        })}
                        className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-black text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer border border-emerald-200"
                        title="طباعة وصل القبض المالي A4"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>طباعة الوصل</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. نافذة تسجيل قبض جديد (Add Payment Modal) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-purple-100 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-[#2D0C4E] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-[#F6CF57]" />
                <h3 className="text-sm font-black">تسجيل قبض وصل رسمي</h3>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordNewPayment} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-black text-gray-700 mb-1">اسم الطالب المسدد *</label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="الاسم الكامل للطالب"
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">المسار / الدورة أو البيان *</label>
                <input
                  type="text"
                  required
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">المبلغ المقبوض (دج) *</label>
                <input
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-emerald-300 font-mono text-base font-black text-emerald-800 bg-white"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">طريقة الدفع</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 font-bold"
                >
                  <option value="cash">نقداً (كاش بالصندوق)</option>
                  <option value="edahabia">بطاقة ذهبية (TPE)</option>
                  <option value="ccp">حوالة بريدية (CCP)</option>
                </select>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">ملاحظات الوصل</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="تفاصيل الاشتراك، رقم القيد..."
                  className="w-full p-2.5 rounded-xl border border-gray-200"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Receipt className="w-4 h-4" />
                  <span>{isSubmitting ? "جارٍ الإصدار..." : "إصدار الوصل والطباعة"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
