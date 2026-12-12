"use client";

import React from "react";
import { WalletCards, CheckCircle2, AlertTriangle, Printer, Download } from "lucide-react";

interface StudentPaymentsTabProps {
  registrations: any[];
  payments: any[];
  installments: any[];
}

export const StudentPaymentsTab: React.FC<StudentPaymentsTabProps> = ({
  registrations,
  payments,
  installments,
}) => {
  const totalDueFromRegs = registrations.reduce(
    (sum, r) => sum + Number(r.total_amount || 0),
    0
  );
  const totalPaidFromPayments = payments.reduce(
    (sum, p) => sum + Number(p.amount || 0),
    0
  );
  const remainingDebt = Math.max(0, totalDueFromRegs - totalPaidFromPayments);

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* 1. 3 Financial Cards (from Stitch screenshot) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-[#4e444e]">إجمالي الرسوم المستحقة</span>
            <div className="text-2xl font-extrabold text-[#2f003b] mt-1 font-mono">
              {totalDueFromRegs.toLocaleString("ar-DZ")} د.ج
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#ffe7ff] text-[#4a1257] flex items-center justify-center">
            <WalletCards className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-[#4e444e]">المبلغ المدفوع</span>
            <div className="text-2xl font-extrabold text-emerald-700 mt-1 font-mono">
              {totalPaidFromPayments.toLocaleString("ar-DZ")} د.ج
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#ffdad6]/40 rounded-2xl p-5 border border-[#ba1a1a]/20 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-[#ba1a1a]">الرصيد المتبقي (الديون)</span>
            <div className="text-2xl font-extrabold text-[#ba1a1a] mt-1 font-mono">
              {remainingDebt.toLocaleString("ar-DZ")} د.ج
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 2. Upcoming Installments */}
      {installments.length > 0 && (
        <div className="bg-white rounded-3xl border border-[#ffe7ff] shadow-sm overflow-hidden">
          <div className="p-5 border-b border-[#ffe7ff] bg-[#ffeffd]/60">
            <h3 className="text-base font-extrabold text-[#2f003b]">جدول الأقساط المستحقة</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
                <tr>
                  <th className="py-3 px-5">تاريخ الاستحقاق</th>
                  <th className="py-3 px-4">المبلغ</th>
                  <th className="py-3 px-4">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ffe7ff]">
                {installments.map((inst, idx) => (
                  <tr key={inst.id || idx} className="hover:bg-[#fff7fb]">
                    <td className="py-3 px-5 font-mono">{inst.due_date || "—"}</td>
                    <td className="py-3 px-4 font-mono font-bold text-[#2f003b]">
                      {Number(inst.amount || 0).toLocaleString("ar-DZ")} د.ج
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#fee083] text-[#231b00] font-bold">
                        {inst.status || "مجدول"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Payments & Receipts History */}
      <div className="bg-white rounded-3xl border border-[#ffe7ff] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#ffe7ff] bg-[#ffeffd]/60 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#2f003b]">سجل المدفوعات والوصولات</h3>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-1.5 rounded-xl bg-[#4a1257] text-[#fee083] text-xs font-bold flex items-center gap-1.5 cursor-pointer no-print"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة الكشف</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
              <tr>
                <th className="py-3.5 px-5">المرجع</th>
                <th className="py-3.5 px-4">التاريخ</th>
                <th className="py-3.5 px-4">المبلغ</th>
                <th className="py-3.5 px-4">الطريقة</th>
                <th className="py-3.5 px-5 text-center">الوصل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffe7ff]">
              {payments.map((p, idx) => (
                <tr key={p.id || idx} className="hover:bg-[#fff7fb]">
                  <td className="py-3.5 px-5 font-mono font-bold text-[#4a1257]">
                    {p.receipt_number || `PAY-${p.id || idx + 1}`}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#4e444e]">
                    {p.paid_at?.split("T")[0] || p.created_at?.split("T")[0] || "—"}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-extrabold text-emerald-700">
                    {Number(p.amount || 0).toLocaleString("ar-DZ")} د.ج
                  </td>
                  <td className="py-3.5 px-4">{p.payment_method || "نقدي"}</td>
                  <td className="py-3.5 px-5 text-center">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-2.5 py-1 rounded-lg bg-[#ffe7ff] text-[#2f003b] font-bold text-[11px] cursor-pointer"
                    >
                      طباعة
                    </button>
                  </td>
                </tr>
              ))}
              {registrations.map((reg) =>
                reg.pdf_url ? (
                  <tr key={`reg-pdf-${reg.registration_id}`} className="hover:bg-[#fff7fb]">
                    <td className="py-3.5 px-5 font-mono font-bold text-[#4a1257]">
                      {reg.receipt_number}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#4e444e]">تسجيل رسمي</td>
                    <td className="py-3.5 px-4 font-mono font-extrabold text-[#2f003b]">
                      {Number(reg.total_amount || 0).toLocaleString("ar-DZ")} د.ج
                    </td>
                    <td className="py-3.5 px-4">{reg.mode === "online" ? "أونلاين" : "حضوري"}</td>
                    <td className="py-3.5 px-5 text-center">
                      <a
                        href={reg.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px]"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </a>
                    </td>
                  </tr>
                ) : null
              )}
              {payments.length === 0 && registrations.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#80737f]">
                    لا توجد مدفوعات مسجلة حتى الآن.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

