"use client";

import React, { useState } from "react";
import { CalendarCheck2, CheckCircle2, Clock, AlertCircle, Send } from "lucide-react";

interface StudentAttendanceTabProps {
  attendanceRecords: any[];
  onToast: (msg: string) => void;
}

export const StudentAttendanceTab: React.FC<StudentAttendanceTabProps> = ({
  attendanceRecords,
  onToast,
}) => {
  const [excuseReason, setExcuseReason] = useState("");
  const [excuseDate, setExcuseDate] = useState("");
  const [excuseNote, setExcuseNote] = useState("");
  const [submittedExcuses, setSubmittedExcuses] = useState<
    { id: number; date: string; reason: string; status: string }[]
  >([]);

  const total = attendanceRecords.length;
  const presentCount = attendanceRecords.filter((a) => a.status === "present").length;
  const lateCount = attendanceRecords.filter((a) => a.status === "late").length;
  const absentCount = attendanceRecords.filter((a) => a.status === "absent").length;
  const rate = total > 0 ? Math.round((presentCount / total) * 100) : 100;

  const handleSubmitExcuse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!excuseDate || !excuseReason.trim()) return;
    setSubmittedExcuses((prev) => [
      {
        id: Date.now(),
        date: excuseDate,
        reason: excuseReason.trim(),
        status: "قيد المراجعة",
      },
      ...prev,
    ]);
    setExcuseDate("");
    setExcuseReason("");
    setExcuseNote("");
    onToast("تم إرسال تبرير الغياب إلى إدارة الفرع والأستاذ للمراجعة");
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* 1. Discipline Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#ffe7ff] shadow-sm">
          <span className="text-xs font-bold text-[#4e444e]">نسبة الحضور الإجمالية</span>
          <div className="text-2xl font-extrabold text-[#2f003b] mt-1 font-mono">{rate}%</div>
          <span className="text-[11px] font-bold text-emerald-700">
            {rate >= 85 ? "ممتاز ✓" : "يرجى المواظبة"}
          </span>
        </div>

        <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-200 shadow-sm">
          <span className="text-xs font-bold text-emerald-800">حصص الحضور</span>
          <div className="text-2xl font-extrabold text-emerald-900 mt-1 font-mono">{presentCount}</div>
          <span className="text-[11px] font-bold text-emerald-700">حصة مسجلة</span>
        </div>

        <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200 shadow-sm">
          <span className="text-xs font-bold text-amber-800">حالات التأخر</span>
          <div className="text-2xl font-extrabold text-amber-900 mt-1 font-mono">{lateCount}</div>
          <span className="text-[11px] font-bold text-amber-700">تأخر مسجل</span>
        </div>

        <div className="bg-[#ffdad6]/50 rounded-2xl p-5 border border-[#ba1a1a]/20 shadow-sm">
          <span className="text-xs font-bold text-[#ba1a1a]">حالات الغياب</span>
          <div className="text-2xl font-extrabold text-[#ba1a1a] mt-1 font-mono">{absentCount}</div>
          <span className="text-[11px] font-bold text-[#ba1a1a]">غياب مسجل</span>
        </div>
      </div>

      {/* 2. Attendance History Table */}
      <div className="bg-white rounded-3xl border border-[#ffe7ff] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#ffe7ff] bg-[#ffeffd]/60 flex items-center gap-2.5">
          <CalendarCheck2 className="w-5 h-5 text-[#4a1257]" />
          <h2 className="text-base font-extrabold text-[#2f003b]">
            سجل الحضور والغياب التفصيلي ({total})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
              <tr>
                <th className="py-3.5 px-5">التاريخ</th>
                <th className="py-3.5 px-4">الفوج / الحصة</th>
                <th className="py-3.5 px-4">الحالة</th>
                <th className="py-3.5 px-5">الملاحظة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffe7ff]">
              {attendanceRecords.map((a, idx) => (
                <tr key={a.id || idx} className="hover:bg-[#fff7fb]">
                  <td className="py-3.5 px-5 font-mono text-[#4e444e]">
                    {a.session_date || a.created_at?.split("T")[0] || "—"}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-[#2f003b]">
                    {a.group_name || `حصة #${a.session_id || idx + 1}`}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                        a.status === "present"
                          ? "bg-emerald-100 text-emerald-800"
                          : a.status === "late"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-[#ffdad6] text-[#ba1a1a]"
                      }`}
                    >
                      {a.status === "present" ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : a.status === "late" ? (
                        <Clock className="w-3.5 h-3.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {a.status === "present" ? "حاضر" : a.status === "late" ? "متأخر" : "غائب"}
                      </span>
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-[#4e444e]">{a.note || "—"}</td>
                </tr>
              ))}
              {attendanceRecords.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-[#80737f]">
                    لا توجد سجلات حضور أو غياب مسجلة حتى الآن.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Submit Absence Excuse */}
      <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-4">
        <h3 className="text-base font-extrabold text-[#2f003b]">تقديم تبرير غياب للإدارة</h3>
        <form onSubmit={handleSubmitExcuse} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs font-bold">
          <input
            type="date"
            required
            value={excuseDate}
            onChange={(e) => setExcuseDate(e.target.value)}
            className="p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
          />
          <input
            type="text"
            required
            value={excuseReason}
            onChange={(e) => setExcuseReason(e.target.value)}
            placeholder="سبب الغياب (مرضي، جامعي، عائلي...)"
            className="p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
          />
          <input
            type="text"
            value={excuseNote}
            onChange={(e) => setExcuseNote(e.target.value)}
            placeholder="تفاصيل إضافية (اختياري)"
            className="p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>إرسال التبرير</span>
          </button>
        </form>

        {submittedExcuses.length > 0 && (
          <div className="space-y-2 pt-2">
            {submittedExcuses.map((ex) => (
              <div
                key={ex.id}
                className="p-3 rounded-xl bg-[#ffeffd] border border-[#ffe7ff] flex items-center justify-between text-xs"
              >
                <span className="font-bold text-[#2f003b]">
                  {ex.date} • {ex.reason}
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-[#fee083] text-[#231b00] font-bold">
                  {ex.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

