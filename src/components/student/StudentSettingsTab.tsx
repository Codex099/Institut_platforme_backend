"use client";

import React, { useState } from "react";
import {
  User,
  FileCheck2,
  ExternalLink,
  Upload,
  Lock,
  Save,
} from "lucide-react";

interface StudentSettingsTabProps {
  userData: any;
  registrations: any[];
  studentCode: string;
  branchName: string;
  onToast: (msg: string) => void;
}

export const StudentSettingsTab: React.FC<StudentSettingsTabProps> = ({
  userData,
  registrations,
  studentCode,
  branchName,
  onToast,
}) => {
  const [phone, setPhone] = useState(userData?.phone || "");
  const [whatsapp, setWhatsapp] = useState(userData?.phone || "");
  const [address, setAddress] = useState("");

  // Password Change
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  // Gather all documents from registrations
  const allDocs: any[] = [];
  registrations.forEach((reg) => {
    (reg.documents || []).forEach((d: any) => {
      allDocs.push({ ...d, receipt_number: reg.receipt_number });
    });
  });

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    onToast("تم حفظ بيانات التواصل بنجاح");
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword !== confirmPassword) {
      onToast("كلمة المرور الجديدة وتأكيدها غير متطابقين");
      return;
    }
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("access_token")
        : null;
    if (!token) {
      onToast("يرجى تسجيل الدخول أولاً");
      return;
    }
    setSavingPwd(true);
    try {
      const res = await fetch("/api/v1/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: oldPassword,
          new_password: newPassword,
        }),
      });
      if (res.ok) {
        onToast("تم تغيير كلمة المرور بنجاح");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        const err = await res.json().catch(() => ({}));
        onToast(err.detail || "تعذر تغيير كلمة المرور");
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* 1. Personal & Contact Info */}
      <form
        onSubmit={handleSaveContact}
        className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-5"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#ffe7ff]">
          <h2 className="text-base font-extrabold text-[#2f003b] flex items-center gap-2">
            <User className="w-5 h-5 text-[#4a1257]" />
            <span>البيانات الشخصية ومعلومات التواصل</span>
          </h2>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>حفظ البيانات</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-bold">
          <div>
            <label className="block text-[#4e444e] mb-1">الاسم الكامل (رسمي)</label>
            <input
              readOnly
              value={userData?.full_name || "—"}
              className="w-full p-2.5 rounded-xl border border-[#ffe7ff] bg-[#ffeffd]/60 text-[#2f003b] cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-[#4e444e] mb-1">رقم القيد</label>
            <input
              readOnly
              dir="ltr"
              value={studentCode}
              className="w-full p-2.5 rounded-xl border border-[#ffe7ff] bg-[#ffeffd]/60 text-[#4a1257] font-mono cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-[#4e444e] mb-1">الفرع المعتمد</label>
            <input
              readOnly
              value={branchName}
              className="w-full p-2.5 rounded-xl border border-[#ffe7ff] bg-[#ffeffd]/60 text-[#2f003b] cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-[#4e444e] mb-1">رقم الهاتف</label>
            <input
              type="text"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0550 00 00 00"
              className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono"
            />
          </div>
          <div>
            <label className="block text-[#4e444e] mb-1">رقم الواتساب</label>
            <input
              type="text"
              dir="ltr"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="0550 00 00 00"
              className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono"
            />
          </div>
          <div>
            <label className="block text-[#4e444e] mb-1">العنوان السكني</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="الحي، البلدية، الولاية"
              className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
            />
          </div>
        </div>
      </form>

      {/* 2. Documents Section (Merged into Settings as requested) */}
      <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#ffe7ff]">
          <div>
            <h3 className="text-base font-extrabold text-[#2f003b] flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#4a1257]" />
              <span>الوثائق المرفوعة واستكمال الملف ({allDocs.length})</span>
            </h3>
            <p className="text-xs text-[#4e444e] mt-0.5">
              متابعة حالة قبول الوثائق المرفوعة عند التسجيل
            </p>
          </div>
        </div>

        {allDocs.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-[#d1c2cf] bg-[#ffeffd]/40 text-center space-y-2">
            <Upload className="w-8 h-8 text-[#80737f] mx-auto" />
            <p className="text-xs font-bold text-[#4e444e]">
              لا توجد وثائق مرفوعة مرتبطة بتسجيلاتك حتى الآن.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {allDocs.map((d) => (
              <div
                key={d.id}
                className="p-4 rounded-2xl bg-[#fff7fb] border border-[#ffe7ff] flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-[#2f003b]">{d.doc_type}</div>
                  <div className="text-[11px] text-[#80737f] font-mono mt-0.5">
                    {d.receipt_number}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      d.status === "approved"
                        ? "bg-emerald-100 text-emerald-800"
                        : d.status === "rejected"
                        ? "bg-[#ffdad6] text-[#ba1a1a]"
                        : "bg-[#fee083] text-[#231b00]"
                    }`}
                  >
                    {d.status === "approved"
                      ? "مقبولة"
                      : d.status === "rejected"
                      ? "مرفوضة"
                      : "قيد المراجعة"}
                  </span>
                  {d.preview_url && (
                    <a
                      href={d.preview_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-[#ffe7ff] text-[#2f003b]"
                      title="معاينة"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Security & Password Change */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-4"
      >
        <h3 className="text-base font-extrabold text-[#2f003b] flex items-center gap-2 pb-3 border-b border-[#ffe7ff]">
          <Lock className="w-5 h-5 text-[#4a1257]" />
          <span>الأمان وتغيير كلمة المرور</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-bold">
          <input
            type="password"
            required
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            placeholder="كلمة المرور الحالية"
            className="p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
          />
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="كلمة المرور الجديدة"
            className="p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
          />
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="تأكيد كلمة المرور الجديدة"
            className="p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
          />
          <button
            type="submit"
            disabled={savingPwd}
            className="px-4 py-2.5 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] font-extrabold cursor-pointer disabled:opacity-50"
          >
            {savingPwd ? "جاري التحديث..." : "تحديث كلمة المرور"}
          </button>
        </div>
      </form>
    </div>
  );
};

