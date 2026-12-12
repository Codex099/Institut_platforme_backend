"use client";

import React, { useState } from "react";
import { 
  ArrowRightLeft, 
  DollarSign, 
  CheckCircle2, 
  Printer, 
  Download, 
  Calendar, 
  Building2, 
  ShieldCheck,
  Send,
  UserCheck,
  X
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";

interface AgentFundHandoverTabProps {
  fundTransfers: any[];
  todayCashTotal: number;
  onSubmitHandover: (payload: any) => Promise<any>;
  onPrintHandover: (data: any) => void;
}

export const AgentFundHandoverTab: React.FC<AgentFundHandoverTabProps> = ({
  fundTransfers,
  todayCashTotal,
  onSubmitHandover,
  onPrintHandover,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [senderName, setSenderName] = useState("سفيان بن عمار");
  const [receiverName, setReceiverName] = useState("أ. كمال بن بوعلي (مدير الفرع)");
  const [handoverAmount, setHandoverAmount] = useState<number>(todayCashTotal || 0);
  const [shift, setShift] = useState("الفترة الصباحية والمسائية");
  const [motif, setMotif] = useState("تسليم الأموال اليومية المحصلة من تسجيلات واشتراكات الطلبة");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmittedRef, setLastSubmittedRef] = useState<string | null>(null);

  const handleOpenModal = () => {
    setHandoverAmount(todayCashTotal || 0);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (handoverAmount <= 0) {
      alert("يرجى إدخال مبلغ عهدة صالح وموجب!");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await onSubmitHandover({
        branch_id: 1,
        branch_name: "الشلف - فرع الشطية",
        sender_name: senderName,
        sender_role: "عون إداري واستقبال",
        receiver_name: receiverName,
        receiver_role: "مدير الفرع المعتمد",
        transfer_type: "handover",
        handover_amount: handoverAmount,
        central_deposit_amount: 0,
        motif: `${motif} (${shift})`,
      });

      const refNum = res?.reference_num || `TRF-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      setLastSubmittedRef(refNum);
      setShowModal(false);

      // Offer print
      onPrintHandover({
        receiptNumber: refNum,
        studentName: `محضر تسليم عهدة نقدية - ${senderName} إلى ${receiverName}`,
        amount: handoverAmount,
        notes: `${motif} - ${shift}`,
        paymentMethod: "نقداً (تسليم مباشر لمدير الفرع)",
      });
    } catch (err: any) {
      alert(err?.message || "حدث خطأ أثناء تسجيل تسليم العهدة");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "الرقم المرجعي",
      "المسلّم (العون الإداري)",
      "المستلم (مدير الفرع)",
      "مبلغ العهدة (دج)",
      "نوع التحويل",
      "البيان والغرض",
      "الحالة",
      "تاريخ وتوقيت التسليم"
    ];

    const rows = fundTransfers.map(t => [
      t.reference_num,
      t.sender_name,
      t.receiver_name,
      t.handover_amount,
      t.transfer_type === 'handover' ? 'تسليم عهدة' : 'إيداع مركزي',
      t.motif || '',
      t.status === 'confirmed' ? 'تم الاستلام والتأكيد' : 'قيد المعالجة',
      t.created_at
    ]);

    downloadCSV("سجل_تسليم_العهدة_لمدير_الفرع", headers, rows);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. الترويسة الرئيسية */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs">
        <div>
          <h2 className="text-lg font-black text-[#2D0C4E] flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-purple-700" />
            <span>تسليم الأموال لمدير الفرع (Préparation des remises de fonds)</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            إعداد محاضر تسليم الصندوق النقدي لمدير الفرع، حصر المقبوضات وإبراء الذمة المالية بنظام رقابي دقيق.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-gray-500" />
            <span>تصدير السجل Excel</span>
          </button>

          <button
            onClick={handleOpenModal}
            className="px-4 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] text-xs font-black shadow-sm flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
          >
            <Send className="w-4 h-4 text-[#F6CF57]" />
            <span>تسليم أموال جديدة +</span>
          </button>
        </div>
      </div>

      {/* 2. بطاقة رصيد العهدة النقدية اليومية الجاهزة للتسليم */}
      <div className="bg-gradient-to-br from-white to-purple-50/50 p-6 rounded-2xl border border-purple-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="px-2.5 py-1 rounded-full text-xs font-black bg-purple-100 text-[#2D0C4E] inline-flex items-center gap-1.5 mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
            صندوق التحصيل اليومي المباشر
          </span>
          <h3 className="text-sm font-bold text-gray-600">المبلغ الإجمالي المحصل اليوم الجاهز للتسليم:</h3>
          <div className="text-3xl font-black text-[#2D0C4E] mt-1 font-mono">
            {todayCashTotal.toLocaleString("ar-DZ")} <span className="text-sm font-bold text-gray-600">دج</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            يشمل كافة وصولات التسجيلات الجديدة وتسديد الأقساط المحصلة بشباك الاستقبال.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleOpenModal}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>تسليم الأموال وتوقيع المحضر</span>
          </button>
        </div>
      </div>

      {/* 3. سجل عمليات تسليم العهدة السابقة */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-purple-100 flex items-center justify-between">
          <h3 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
            <Building2 className="w-4 h-4 text-purple-700" />
            <span>سجل محاضر تسليم العهدة لمدير الفرع</span>
          </h3>
          <span className="text-xs text-gray-500">
            إجمالي المحاضر: {fundTransfers.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#2D0C4E]/5 text-[#2D0C4E] font-black border-b border-purple-100">
              <tr>
                <th className="p-3.5">الرقم المرجعي</th>
                <th className="p-3.5">المسلّم (العون)</th>
                <th className="p-3.5">المستلم (مدير الفرع)</th>
                <th className="p-3.5">مبلغ العهدة</th>
                <th className="p-3.5">البيان والغرض</th>
                <th className="p-3.5">الحالة</th>
                <th className="p-3.5">تاريخ وتوقيت التسليم</th>
                <th className="p-3.5 text-center">طباعة المحضر</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {fundTransfers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">
                    لا توجد محاضر تسليم عهدة سابقة في قاعدة البيانات.
                  </td>
                </tr>
              ) : (
                fundTransfers.map((item) => (
                  <tr key={item.id} className="hover:bg-purple-50/40 transition-colors">
                    <td className="p-3.5 font-mono font-black text-purple-900">
                      {item.reference_num}
                    </td>
                    <td className="p-3.5 font-bold text-gray-900">
                      {item.sender_name}
                      <div className="text-[10px] text-gray-400">{item.sender_role}</div>
                    </td>
                    <td className="p-3.5 font-bold text-[#2D0C4E]">
                      {item.receiver_name}
                      <div className="text-[10px] text-gray-400">{item.receiver_role}</div>
                    </td>
                    <td className="p-3.5 font-mono font-black text-emerald-700 text-sm">
                      {Number(item.handover_amount || 0).toLocaleString("ar-DZ")} دج
                    </td>
                    <td className="p-3.5 text-gray-600 max-w-xs truncate">
                      {item.motif || "تسليم عهدة دورية"}
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        تم التسليم والتأكيد
                      </span>
                    </td>
                    <td className="p-3.5 font-mono text-gray-500 text-[11px]">
                      {item.created_at ? item.created_at.slice(0, 16).replace("T", " ") : "-"}
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => onPrintHandover({
                          receiptNumber: item.reference_num,
                          studentName: `محضر تسليم عهدة نقدية - ${item.sender_name} إلى ${item.receiver_name}`,
                          amount: item.handover_amount,
                          notes: item.motif,
                          paymentMethod: "نقداً (تسليم مباشر لمدير الفرع)",
                          date: item.created_at ? item.created_at.slice(0, 10) : undefined,
                        })}
                        className="px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>طباعة A4</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. نافذة إعداد محضر تسليم العهدة (Handover Modal) */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-purple-100 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="bg-[#2D0C4E] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-[#F6CF57]" />
                <h3 className="text-sm font-black">إعداد محضر تسليم عهدة نقدية للمدير</h3>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">المسلّم (العون الإداري)</label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">المستلم (مدير الفرع)</label>
                  <input
                    type="text"
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">مبلغ العهدة المسلّمة (دج) *</label>
                <input
                  type="number"
                  required
                  value={handoverAmount}
                  onChange={(e) => setHandoverAmount(Number(e.target.value))}
                  className="w-full p-3 rounded-xl border border-emerald-300 font-mono text-lg font-black text-emerald-800 bg-white"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">الفترة والمناوبة</label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 font-bold"
                >
                  <option value="الفترة الصباحية والمسائية">الفترة الصباحية والمسائية (كامل اليوم)</option>
                  <option value="الفترة الصباحية (08:30 - 12:30)">الفترة الصباحية (08:30 - 12:30)</option>
                  <option value="الفترة المسائية (13:30 - 18:30)">الفترة المسائية (13:30 - 18:30)</option>
                </select>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">البيان وملاحظات التسليم</label>
                <textarea
                  value={motif}
                  onChange={(e) => setMotif(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-gray-200 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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
                  <span>{isSubmitting ? "جارٍ التوثيق..." : "تأكيد التسليم وطباعة المحضر"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
