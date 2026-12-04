"use client";

import React, { useState } from "react";
import { 
  Clock, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Plus, 
  Download, 
  DollarSign, 
  Phone, 
  Calendar,
  AlertTriangle,
  X,
  FileCheck,
  UserCheck
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";

interface AgentPreRegistrationsTabProps {
  preRegistrations: any[];
  availableSlots: any[];
  onConfirmPreRegistration: (preId: number, payload: any) => Promise<any>;
  onCreatePreRegistration: (payload: any) => Promise<any>;
  onDeletePreRegistration: (preId: number) => Promise<any>;
  onPrintReceipt: (data: any) => void;
}

export const AgentPreRegistrationsTab: React.FC<AgentPreRegistrationsTabProps> = ({
  preRegistrations,
  availableSlots,
  onConfirmPreRegistration,
  onCreatePreRegistration,
  onDeletePreRegistration,
  onPrintReceipt,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmingItem, setConfirmingItem] = useState<any>(null);

  // New Pre-registration state
  const [newStudentName, setNewStudentName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newParentPhone, setNewParentPhone] = useState("");
  const [newTrackName, setNewTrackName] = useState("اللغة الإنجليزية للكبار B1");
  const [newGroupCode, setNewGroupCode] = useState(availableSlots[0]?.group_code || "ENG-B1-G1");
  const [newFeeAmount, setNewFeeAmount] = useState<number>(3500);
  const [newNotes, setNewNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Confirmation state
  const [confirmPaidAmount, setConfirmPaidAmount] = useState<number>(3500);
  const [confirmPaymentMethod, setConfirmPaymentMethod] = useState("cash");
  const [confirmGender, setConfirmGender] = useState("ذكر");
  const [confirmLevel, setConfirmLevel] = useState("ثانوي");

  const handleOpenConfirm = (item: any) => {
    setConfirmingItem(item);
    setConfirmPaidAmount(item.fee_amount || 3500);
    setConfirmPaymentMethod("cash");
  };

  const handleExecuteConfirmation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmingItem) return;

    try {
      setIsSubmitting(true);
      const res = await onConfirmPreRegistration(confirmingItem.id, {
        paid_amount: confirmPaidAmount,
        payment_method: confirmPaymentMethod,
        cashier_name: "سفيان بن عمار (عون إداري)",
        gender: confirmGender,
        school_level: confirmLevel,
        notes: `تأكيد حجز مسبق ${confirmingItem.pre_code}`,
      });

      setConfirmingItem(null);

      // Print official receipt
      if (confirmPaidAmount > 0) {
        onPrintReceipt({
          receiptNumber: res?.receipt_number || `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          studentName: confirmingItem.student_name,
          studentMatricule: res?.matricule || "EDU-2026",
          groupName: `${confirmingItem.track_name} (${confirmingItem.group_code})`,
          amount: confirmPaidAmount,
          totalFee: confirmingItem.fee_amount || confirmPaidAmount,
          remainingDebt: Math.max(0, (confirmingItem.fee_amount || 3500) - confirmPaidAmount),
          paymentMethod: confirmPaymentMethod === 'cash' ? 'نقداً (كاش)' : 'بطاقة ذهبية / تحويل',
          notes: `تأكيد تسجيل بعد تسديد الرسوم للحجز رقم ${confirmingItem.pre_code}`,
        });
      }
    } catch (err: any) {
      alert(err?.message || "حدث خطأ أثناء تأكيد الحجز");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreatePreReg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) {
      alert("يرجى إدخال اسم الطالب!");
      return;
    }

    try {
      setIsSubmitting(true);
      await onCreatePreRegistration({
        branch_id: 1,
        student_name: newStudentName,
        phone: newPhone,
        parent_phone: newParentPhone,
        track_name: newTrackName,
        group_code: newGroupCode,
        fee_amount: newFeeAmount,
        notes: newNotes || "حجز أولي عبر الهاتف / شباك الاستقبال - مهلة 48 ساعة",
      });

      setShowAddModal(false);
      setNewStudentName("");
      setNewPhone("");
      setNewParentPhone("");
      setNewNotes("");
    } catch (err: any) {
      alert(err?.message || "حدث خطأ أثناء إضافة الحجز");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: any) => {
    if (confirm(`هل ترغب فعلاً في إلغاء الحجز الأولي للطالب "${item.student_name}"؟`)) {
      await onDeletePreRegistration(item.id);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "رمز الحجز",
      "اسم الطالب",
      "رقم الهاتف",
      "هاتف الولي",
      "المسار والفوج",
      "الرسوم (دج)",
      "حالة الحجز",
      "تاريخ الحجز",
      "تاريخ انتهاء المهلة (48h)"
    ];

    const rows = filteredList.map(item => [
      item.pre_code,
      item.student_name,
      item.phone,
      item.parent_phone,
      `${item.track_name} - ${item.group_code}`,
      item.fee_amount,
      item.status === 'confirmed' ? 'مؤكد ومسجل' : (item.status === 'cancelled' ? 'ملغى' : 'قيد الحجز 48h'),
      item.created_at,
      item.expires_at
    ]);

    downloadCSV("سجل_الحجوزات_الأولية_48h", headers, rows);
  };

  const filteredList = preRegistrations.filter(item => {
    const matchSearch = searchTerm === "" ||
      item.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.pre_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone?.includes(searchTerm);
    
    const matchStatus = selectedStatus === "ALL" || item.status === selectedStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. الترويسة والتوضيح الإداري */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs">
        <div>
          <h2 className="text-lg font-black text-[#2D0C4E] flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-600" />
            <span>إدارة الحجوزات الأولية 48h (Gestion des préinscriptions)</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            متابعة الحجوزات الواردة عبر الهاتف أو الموقع، تثبيت التسجيل عند قبض الرسوم، أو إلغاء الحجز بعد انقضاء مهلة 48 ساعة.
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
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black shadow-sm flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>إضافة حجز أولي جديد +</span>
          </button>
        </div>
      </div>

      {/* 2. شريط البحث والتصفية */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-4 rounded-xl border border-purple-100 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث باسم الطالب، رمز الحجز (PRE-...)، أو الهاتف..."
            className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-amber-600 bg-gray-50 focus:bg-white"
          />
        </div>

        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-amber-600 bg-gray-50 focus:bg-white font-medium"
          >
            <option value="ALL">جميع حالات الحجز</option>
            <option value="pending">قيد الانتظار (مهلة 48 ساعة نشطة)</option>
            <option value="confirmed">تم الدفع والتأكيد النهائي</option>
            <option value="cancelled">ملغى / منتهي الصلاحية</option>
          </select>
        </div>
      </div>

      {/* 3. جدول الحجوزات */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-amber-50 text-amber-950 font-black border-b border-amber-100">
              <tr>
                <th className="p-3.5">رمز الحجز</th>
                <th className="p-3.5">اسم الطالب</th>
                <th className="p-3.5">الهاتف والتواصل</th>
                <th className="p-3.5">الفوج والمسار</th>
                <th className="p-3.5">رسوم الدورة</th>
                <th className="p-3.5">المهلة والحالة</th>
                <th className="p-3.5">ملاحظات الحجز</th>
                <th className="p-3.5 text-center">الإجراء المباشر</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">
                    لا توجد حجوزات أولية مطابقة لمعايير البحث.
                  </td>
                </tr>
              ) : (
                filteredList.map((item) => {
                  const isConfirmed = item.status === "confirmed";
                  const isCancelled = item.status === "cancelled";
                  const isPending = item.status === "pending";

                  return (
                    <tr key={item.id} className="hover:bg-amber-50/30 transition-colors">
                      <td className="p-3.5 font-mono font-black text-amber-900">
                        {item.pre_code}
                      </td>
                      <td className="p-3.5 font-black text-gray-900">
                        {item.student_name}
                      </td>
                      <td className="p-3.5">
                        <div className="font-mono text-gray-800">{item.phone || "-"}</div>
                        {item.parent_phone && (
                          <div className="text-[10px] text-gray-400 font-mono">الولي: {item.parent_phone}</div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-gray-800">{item.track_name}</div>
                        <div className="text-[10px] font-mono text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded inline-block">
                          {item.group_code}
                        </div>
                      </td>
                      <td className="p-3.5 font-mono font-black text-gray-900">
                        {Number(item.fee_amount || 0).toLocaleString("ar-DZ")} دج
                      </td>
                      <td className="p-3.5">
                        {isConfirmed && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            مؤكد ومسدد
                          </span>
                        )}
                        {isPending && (
                          <div>
                            <span className="inline-flex items-center gap-1 text-[10px] font-black bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200">
                              <Clock className="w-3 h-3 text-amber-600" />
                              مهلة 48h نشطة
                            </span>
                            <div className="text-[9px] text-gray-400 mt-0.5">
                              حجز في: {item.created_at ? item.created_at.slice(0, 10) : ""}
                            </div>
                          </div>
                        )}
                        {isCancelled && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full border border-rose-200">
                            <XCircle className="w-3 h-3 text-rose-600" />
                            ملغى
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-gray-500 text-[11px] max-w-xs truncate">
                        {item.notes || "-"}
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center justify-center gap-2">
                          {isPending && (
                            <>
                              <button
                                onClick={() => handleOpenConfirm(item)}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1 shadow-xs cursor-pointer active:scale-95"
                                title="تأكيد التسجيل بعد استلام الرسوم"
                              >
                                <DollarSign className="w-3.5 h-3.5" />
                                <span>تأكيد وقبض</span>
                              </button>

                              <button
                                onClick={() => handleDelete(item)}
                                className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer"
                                title="إلغاء الحجز"
                              >
                                <XCircle className="w-4 h-4 text-rose-600" />
                              </button>
                            </>
                          )}

                          {isConfirmed && (
                            <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              مسجل بالفرع
                            </span>
                          )}

                          {isCancelled && (
                            <button
                              onClick={() => handleDelete(item)}
                              className="text-[10px] text-gray-400 hover:text-rose-600 underline cursor-pointer"
                            >
                              حذف السجل
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. نافذة تأكيد الحجز بعد الدفع (Confirm Modal) */}
      {confirmingItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-purple-100 shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-emerald-700 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-200" />
                <h3 className="text-sm font-black">تثبيت وتأكيد التسجيل بعد الدفع</h3>
              </div>
              <button 
                onClick={() => setConfirmingItem(null)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteConfirmation} className="p-6 space-y-4 text-xs">
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                <div className="font-black text-emerald-950 text-sm">{confirmingItem.student_name}</div>
                <div className="text-[11px] text-emerald-800 mt-0.5">
                  الفوج: {confirmingItem.track_name} ({confirmingItem.group_code})
                </div>
                <div className="text-[10px] font-mono text-emerald-700 mt-1">
                  رمز الحجز: {confirmingItem.pre_code}
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">المبلغ المقبوض الآن (دج) *</label>
                <input
                  type="number"
                  required
                  value={confirmPaidAmount}
                  onChange={(e) => setConfirmPaidAmount(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-emerald-300 font-mono text-base font-black text-emerald-800 bg-white"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">طريقة الدفع</label>
                <select
                  value={confirmPaymentMethod}
                  onChange={(e) => setConfirmPaymentMethod(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 font-bold"
                >
                  <option value="cash">نقداً (كاش بالصندوق)</option>
                  <option value="edahabia">بطاقة ذهبية (TPE)</option>
                  <option value="ccp">حوالة بريدية (CCP)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">الجنس</label>
                  <select
                    value={confirmGender}
                    onChange={(e) => setConfirmGender(e.target.value)}
                    className="w-full p-2 rounded-lg border border-gray-200"
                  >
                    <option value="ذكر">ذكر</option>
                    <option value="أنثى">أنثى</option>
                  </select>
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">المستوى الدراسي</label>
                  <select
                    value={confirmLevel}
                    onChange={(e) => setConfirmLevel(e.target.value)}
                    className="w-full p-2 rounded-lg border border-gray-200"
                  >
                    <option value="ابتدائي">ابتدائي</option>
                    <option value="متوسط">متوسط</option>
                    <option value="ثانوي">ثانوي</option>
                    <option value="جامعي">جامعي</option>
                    <option value="تكوين حر">تكوين حر</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setConfirmingItem(null)}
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
                  <span>{isSubmitting ? "جارٍ المعالجة..." : "تأكيد التسجيل وطباعة الوصل"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. نافذة إضافة حجز أولي جديد (Add Pre-reg Modal) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-purple-100 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="bg-amber-700 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-200" />
                <h3 className="text-sm font-black">إضافة حجز أولي جديد (مهلة 48 ساعة)</h3>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePreReg} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-black text-gray-700 mb-1">اسم ولقب الطالب *</label>
                <input
                  type="text"
                  required
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="الاسم الكامل للطالب"
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-amber-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">هاتف الطالب</label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="05 / 06 / 07..."
                    className="w-full p-2.5 rounded-xl border border-gray-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-black text-gray-700 mb-1">هاتف الولي</label>
                  <input
                    type="tel"
                    value={newParentPhone}
                    onChange={(e) => setNewParentPhone(e.target.value)}
                    placeholder="هاتف الولي للتأكيد"
                    className="w-full p-2.5 rounded-xl border border-gray-200 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">المسار / الدورة</label>
                  <input
                    type="text"
                    value={newTrackName}
                    onChange={(e) => setNewTrackName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">الفوج المختار</label>
                  <select
                    value={newGroupCode}
                    onChange={(e) => {
                      setNewGroupCode(e.target.value);
                      const s = availableSlots.find(slot => slot.group_code === e.target.value);
                      if (s?.subject_name) setNewTrackName(s.subject_name);
                    }}
                    className="w-full p-2.5 rounded-xl border border-gray-200 font-bold"
                  >
                    {availableSlots.map(s => (
                      <option key={s.id} value={s.group_code}>
                        {s.group_code} ({s.enrolled_students || 0}/{s.max_capacity || 16})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">رسوم الدورة (دج)</label>
                <input
                  type="number"
                  value={newFeeAmount}
                  onChange={(e) => setNewFeeAmount(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-gray-200 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">ملاحظات الحجز الأولي</label>
                <textarea
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="تفاصيل الاتصال، موعد الحضور للفرع..."
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-gray-200 resize-none"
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
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "جارٍ الحفظ..." : "حفظ الحجز وتفعيل مهلة 48h"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
