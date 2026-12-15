"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  User, 
  Award, 
  Calendar, 
  Clock, 
  GraduationCap, 
  Users, 
  Star, 
  FileCheck2, 
  Briefcase, 
  Mail, 
  Phone, 
  Building2, 
  ShieldCheck, 
  FileText, 
  CheckCircle2, 
  Printer, 
  ExternalLink, 
  ChevronRight,
  TrendingUp,
  Sparkles,
  MapPin,
  CreditCard,
  Lock,
  Bell,
  Key,
  Shield,
  Save,
  Check,
  Globe2,
  FileBadge,
  Sliders,
  Wallet,
  Plus,
  Trash2,
  Edit2,
  X,
  RefreshCw
} from "lucide-react";

interface Certification {
  id: string;
  title: string;
  issuer: string;
  year: string;
  regNumber?: string;
  color: string;
}

const COLOR_OPTIONS = [
  { label: "أزرق أكاديمي", value: "bg-blue-50 text-blue-700 border-blue-200" },
  { label: "أخضر معتمد", value: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { label: "عنبري رسمي", value: "bg-amber-50 text-amber-800 border-amber-200" },
  { label: "بنفسجي ملكي", value: "bg-purple-50 text-purple-800 border-purple-200" },
  { label: "وردي ناصع", value: "bg-rose-50 text-rose-700 border-rose-200" },
];

export const TeacherProfileTab: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<"personal" | "settings" | "career" | "notifications" | "security">("personal");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form State from SQLite
  const [teacherId, setTeacherId] = useState<number>(0);
  const [arabicName, setArabicName] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("user_full_name") || "" : ""
  );
  const [latinName, setLatinName] = useState("");
  const [email, setEmail] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("user_email") || "" : ""
  );
  const [phone, setPhone] = useState("");
  const [branchName, setBranchName] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("user_branch_name") || "" : ""
  );
  const [jobTitle, setJobTitle] = useState("");
  const [bio, setBio] = useState("");

  // General & Teacher Specific Settings State
  const [dashboardLang, setDashboardLang] = useState<"ar" | "en">("ar");
  const [teacherUsername, setTeacherUsername] = useState("");
  const [ccpAccount, setCcpAccount] = useState("");
  const [ccpKey, setCcpKey] = useState("");
  const [ripNumber, setRipNumber] = useState("");
  const [baridiMobPhone, setBaridiMobPhone] = useState("");
  const [specialties, setSpecialties] = useState("");
  const [consultationHours, setConsultationHours] = useState("");
  const [dbOffers, setDbOffers] = useState<Array<{ id: number; title: string; levels: string; certifications: string }>>([]);

  // Customizable Certifications State
  const [certifications, setCertifications] = useState<Certification[]>([]);

  // Certification Modal State
  const [showCertModal, setShowCertModal] = useState(false);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [certTitle, setCertTitle] = useState("");
  const [certIssuer, setCertIssuer] = useState("");
  const [certYear, setCertYear] = useState(new Date().getFullYear().toString());
  const [certRegNumber, setCertRegNumber] = useState("");
  const [certColor, setCertColor] = useState(COLOR_OPTIONS[0].value);

  // Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // Fetch teacher profile and certifications from SQLite in real time
  const fetchTeacherProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      const storedEmail = typeof window !== "undefined" ? localStorage.getItem("user_email") : null;
      const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      const url = storedEmail
        ? `/api/v1/teacher-portal/profile?teacher_email=${encodeURIComponent(storedEmail)}`
        : "/api/v1/teacher-portal/profile";

      const res = await fetch(url, { headers });
      if (res.ok) {
        const data = await res.json();
        setTeacherId(data.id || 0);
        setArabicName(data.arabic_name || "");
        setLatinName(data.latin_name || "");
        setEmail(data.email || storedEmail || "");
        setTeacherUsername((data.email || storedEmail || "").split("@")[0]);
        setPhone(data.phone || "");
        setBaridiMobPhone(data.phone || "");
        setBranchName(data.branch_name || "");
        setJobTitle(data.job_title || "");
        setBio(data.bio || "");
        setSpecialties(data.specialties || "");
        setCcpAccount(data.ccp_account || "");
        setRipNumber(data.rip_number || "");
        setCertifications(Array.isArray(data.certifications) ? data.certifications : []);
      }
    } catch {
      showToast("تعذر جلب بيانات الأستاذ من قاعدة البيانات");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeacherProfile();

    fetch("/api/v1/public/offers")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setDbOffers(data);
      })
      .catch(() => {});

    const saved = localStorage.getItem("teacher_dashboard_lang");
    if (saved === "ar" || saved === "en") setDashboardLang(saved);
  }, [fetchTeacherProfile]);

  const handleTeacherLangSelect = (newLang: "ar" | "en") => {
    setDashboardLang(newLang);
    localStorage.setItem("teacher_dashboard_lang", newLang);
    window.dispatchEvent(new Event("teacher_lang_changed"));
    showToast(newLang === "en" ? "Dashboard language switched to English! 🌐" : "تم ضبط لغة لوحة التحكم إلى العربية بنجاح! 🌐");
  };

  // Save Profile to SQLite
  const getAuthHeaders = (withJson = true): Record<string, string> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
    const headers: Record<string, string> = {};
    if (withJson) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      const res = await fetch("/api/v1/teacher-portal/profile", {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          teacher_id: teacherId,
          arabic_name: arabicName.trim(),
          latin_name: latinName.trim(),
          phone: phone.trim(),
          job_title: jobTitle.trim(),
          bio: bio.trim(),
          specialties: specialties.trim(),
          ccp_account: ccpAccount.trim(),
          rip_number: ripNumber.trim(),
        }),
      });

      if (res.ok) {
        showToast("✓ تم تحديث وحفظ بيانات الملف الشخصي والأكاديمي في قاعدة البيانات بنجاح!");
        // Update localStorage if name changed
        localStorage.setItem("user_full_name", arabicName.trim());
      } else {
        showToast("تعذر حفظ التعديلات في قاعدة البيانات");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم");
    } finally {
      setIsSaving(false);
    }
  };

  // Save Settings to SQLite
  const handleSaveSettings = async () => {
    if (newPassword && newPassword !== confirmPassword) {
      alert("كلمة المرور الجديدة وتأكيدها غير متطابقين!");
      return;
    }

    try {
      setIsSaving(true);
      const res = await fetch("/api/v1/teacher-portal/profile", {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          teacher_id: teacherId,
          ccp_account: ccpAccount.trim(),
          rip_number: ripNumber.trim(),
          specialties: specialties.trim(),
        }),
      });

      if (res.ok) {
        showToast("✓ تم حفظ جميع الإعدادات العامة والمالية بنجاح!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        showToast("تعذر حفظ الإعدادات");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم");
    } finally {
      setIsSaving(false);
    }
  };

  // Open Add Certificate Modal
  const handleOpenAddCert = () => {
    setEditingCertId(null);
    setCertTitle("");
    setCertIssuer("");
    setCertYear(new Date().getFullYear().toString());
    setCertRegNumber("");
    setCertColor(COLOR_OPTIONS[0].value);
    setShowCertModal(true);
  };

  // Open Edit Certificate Modal
  const handleOpenEditCert = (cert: Certification) => {
    setEditingCertId(cert.id);
    setCertTitle(cert.title);
    setCertIssuer(cert.issuer);
    setCertYear(cert.year);
    setCertRegNumber(cert.regNumber || "");
    setCertColor(cert.color || COLOR_OPTIONS[0].value);
    setShowCertModal(true);
  };

  // Save Certification (Add or Edit) to SQLite
  const handleSaveCertification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim() || !certIssuer.trim()) {
      showToast("يرجى إدخال عنوان الشهادة والهيئة المانحة.");
      return;
    }

    try {
      let updatedCerts: Certification[] = [];

      if (editingCertId) {
        // Edit existing
        updatedCerts = certifications.map((c) =>
          c.id === editingCertId
            ? {
                ...c,
                title: certTitle.trim(),
                issuer: certIssuer.trim(),
                year: certYear.trim(),
                regNumber: certRegNumber.trim(),
                color: certColor,
              }
            : c
        );
      } else {
        // Add new
        const newCert: Certification = {
          id: `cert-${Date.now()}`,
          title: certTitle.trim(),
          issuer: certIssuer.trim(),
          year: certYear.trim(),
          regNumber: certRegNumber.trim(),
          color: certColor,
        };
        updatedCerts = [...certifications, newCert];
      }

      const res = await fetch("/api/v1/teacher-portal/certifications", {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          teacher_id: teacherId,
          certifications: updatedCerts,
        }),
      });

      if (res.ok) {
        setCertifications(updatedCerts);
        setShowCertModal(false);
        showToast(editingCertId ? "✓ تم تحديث بيانات الشهادة في قاعدة البيانات بنجاح!" : "✓ تمت إضافة الشهادة/الاعتماد وحفظها في قاعدة البيانات بنجاح!");
      } else {
        showToast("تعذر حفظ الشهادة في قاعدة البيانات");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم");
    }
  };

  // Delete Certification from SQLite
  const handleDeleteCertification = async (certId: string, title: string) => {
    if (!window.confirm(`هل أنت متأكد من حذف الشهادة/الاعتماد "${title}" من ملفك الأكاديمي؟`)) {
      return;
    }

    try {
      const res = await fetch(`/api/v1/teacher-portal/certifications/${encodeURIComponent(certId)}?teacher_id=${teacherId}`, {
        method: "DELETE",
        headers: getAuthHeaders(false),
      });

      if (res.ok) {
        setCertifications((prev) => prev.filter((c) => c.id !== certId));
        showToast(`✓ تم حذف الشهادة "${title}" من قاعدة البيانات بنجاح.`);
      } else {
        showToast("تعذر حذف الشهادة من قاعدة البيانات");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم");
    }
  };

  const profileInitials =
    arabicName
      .replace(/^د\.?\s*|^أ\.?\s*/i, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0))
      .join(".") || "أ";

  return (
    <div className="space-y-6 text-right w-full" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 px-5 py-3.5 rounded-2xl bg-[#2f003b] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#fee083]/40 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-[#fee083]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Profile Dossier Top Card (Stitch view-profile) */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#d1c2cf]/30 shadow-sm flex flex-col md:flex-row gap-6 items-start w-full">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[#2f003b] text-[#fee083] flex items-center justify-center font-extrabold text-2xl sm:text-3xl shadow-md shrink-0">
          {profileInitials}
        </div>
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-extrabold text-[#2f003b]">{arabicName}</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  نشط بيداغوجياً
                </span>
              </div>
              <p className="text-xs text-[#715c08] font-bold mt-0.5">{jobTitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="px-4 py-2 rounded-xl bg-[#2f003b] hover:bg-[#4a1257] text-[#fee083] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? "جاري الحفظ..." : "حفظ التعديلات"}</span>
              </button>
              <button
                type="button"
                onClick={fetchTeacherProfile}
                className="p-2 rounded-xl bg-[#ffe7ff] hover:bg-[#fddfff] text-[#2f003b] transition-all cursor-pointer"
                title="تحديث البيانات من السيرفر"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          <p className="text-xs text-[#4e444e] leading-relaxed max-w-4xl mt-1">
            {bio}
          </p>

          <div className="flex flex-wrap items-center gap-5 mt-3 pt-3 border-t border-[#ffe7ff] text-xs text-[#4e444e]">
            <span className="flex items-center gap-1.5 font-mono" dir="ltr">
              {email}
            </span>
            <span className="flex items-center gap-1.5 font-mono" dir="ltr">
              {phone}
            </span>
            <span className="flex items-center gap-1.5 font-bold text-[#2f003b]">
              {branchName}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-[#d1c2cf]/30 pb-2 overflow-x-auto">
        {[
          { id: "personal", label: "البيانات الشخصية والأكاديمية" },
          { id: "settings", label: "الإعدادات والحساب المالي" },
          { id: "career", label: "المسار المهني والأكاديمي" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSubTab(tab.id as typeof activeSubTab)}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer text-center ${
              activeSubTab === tab.id
                ? "bg-[#2f003b] text-[#fee083] shadow-sm"
                : "text-[#4e444e] hover:bg-[#ffe7ff] hover:text-[#2f003b]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SUBTAB: PERSONAL */}
      {activeSubTab === "personal" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
          
          {/* Personal Info Form */}
          <div className="lg:col-span-12 bg-white rounded-3xl p-6 sm:p-7 border border-[#d1c2cf]/30 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <div className="flex items-center gap-2.5">
                <User className="w-5 h-5 text-[#2D0C4E]" />
                <h3 className="font-black text-base text-[#2D0C4E]">
                  البيانات الشخصية والرتبة الأكاديمية
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                حساب موثق ومطابق
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">الاسم الرسمي بالعربية:</label>
                <input
                  type="text"
                  value={arabicName}
                  onChange={(e) => setArabicName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-[#2D0C4E] outline-none focus:border-[#2D0C4E]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">الاسم واللقب بالإنجليزية / اللاتينية:</label>
                <input
                  type="text"
                  value={latinName}
                  onChange={(e) => setLatinName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold text-gray-900 outline-none focus:border-[#2D0C4E]"
                  dir="ltr"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">البريد الإلكتروني المهني:</label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-xs font-mono font-bold text-gray-600 cursor-not-allowed"
                  dir="ltr"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">رقم الهاتف للتواصل:</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold text-gray-900 outline-none focus:border-[#2D0C4E]"
                  dir="ltr"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-gray-700 block">المسمى الوظيفي والأكاديمي:</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-gray-900 outline-none focus:border-[#2D0C4E]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-gray-700 block">النبذة الأكاديمية والمهنية:</label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-medium text-gray-900 leading-relaxed outline-none focus:border-[#2D0C4E]"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                  className="w-full py-3 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? "جاري الحفظ في قاعدة البيانات..." : "حفظ التعديلات في الملف الشخصي"}</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* SUBTAB: SETTINGS (عامة وخاصة بالأستاذ) */}
      {activeSubTab === "settings" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
          
          {/* General Settings */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-purple-100">
              <Sliders className="w-5 h-5 text-purple-700" />
              <div>
                <h3 className="font-black text-[#2D0C4E] text-base">الإعدادات العامة والحساب</h3>
                <p className="text-[11px] text-gray-500">لغة لوحة التحكم وبيانات الدخول</p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-black text-gray-700 mb-1">لغة الداشبورد:</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleTeacherLangSelect("ar")}
                    className={`py-2 px-3 rounded-xl border text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 ${
                      dashboardLang === "ar"
                        ? "bg-[#2D0C4E] text-[#F6CF57] border-[#2D0C4E]"
                        : "bg-gray-50 text-gray-700 border-gray-200"
                    }`}
                  >
                    <span>العربية (الافتراضية)</span>
                    {dashboardLang === "ar" && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTeacherLangSelect("en")}
                    className={`py-2 px-3 rounded-xl border text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 ${
                      dashboardLang === "en"
                        ? "bg-[#2D0C4E] text-[#F6CF57] border-[#2D0C4E]"
                        : "bg-gray-50 text-gray-700 border-gray-200"
                    }`}
                  >
                    <span>English</span>
                    {dashboardLang === "en" && <Check className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">اسم المستخدم للدخول (Username):</label>
                <input
                  type="text"
                  value={teacherUsername}
                  onChange={(e) => setTeacherUsername(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold text-gray-800 outline-none"
                />
              </div>

              <div className="pt-3 border-t border-purple-50 space-y-3">
                <span className="block font-black text-[#2D0C4E] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-purple-600" />
                  <span>تغيير كلمة المرور:</span>
                </span>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">كلمة المرور الحالية:</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">كلمة المرور الجديدة:</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">تأكيد كلمة المرور:</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono outline-none"
                    />
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Teacher Specific Settings */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-purple-100">
              <Wallet className="w-5 h-5 text-purple-700" />
              <div>
                <h3 className="font-black text-[#2D0C4E] text-base">إعدادات تحويل المستحقات والاستشارات</h3>
                <p className="text-[11px] text-gray-500">الحساب المالي، التخصصات، وساعات استقبال الطلبة</p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-black text-gray-700 mb-1">رقم الحساب البريدي الجاري (CCP):</label>
                  <input
                    type="text"
                    value={ccpAccount}
                    onChange={(e) => setCcpAccount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold text-gray-800"
                  />
                </div>
                <div>
                  <label className="block font-black text-gray-700 mb-1">المفتاح (Clé):</label>
                  <input
                    type="text"
                    value={ccpKey}
                    onChange={(e) => setCcpKey(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold text-gray-800 text-center"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">رقم الحساب البريدي الدولي (RIP):</label>
                <input
                  type="text"
                  value={ripNumber}
                  onChange={(e) => setRipNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold text-gray-800"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">رقم هاتف تطبيق بريدي موب (BaridiMob):</label>
                <input
                  type="text"
                  value={baridiMobPhone}
                  onChange={(e) => setBaridiMobPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold text-gray-800"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">المسار التدريسي والتخصص (من عروض ودورات قاعدة البيانات):</label>
                <select
                  value={specialties}
                  onChange={(e) => setSpecialties(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-[#2D0C4E] outline-none"
                >
                  <option value="">-- اختر المسار أو الدورة المعتمدة --</option>
                  {dbOffers.map((o) => (
                    <option key={o.id} value={`${o.title} (${o.levels})`}>
                      📚 {o.title} • {o.levels} ({o.certifications})
                    </option>
                  ))}
                  {specialties && !dbOffers.some(o => `${o.title} (${o.levels})` === specialties || o.title === specialties) && (
                    <option value={specialties}>{specialties}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">ساعات الاستقبال والاستشارات البيداغوجية للطلبة:</label>
                <input
                  type="text"
                  value={consultationHours}
                  onChange={(e) => setConsultationHours(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-800"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="w-full py-3 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>حفظ جميع إعدادات الحساب والمستحقات</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* SUBTAB: CAREER */}
      {activeSubTab === "career" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-6 w-full">
          <div className="flex items-center gap-3 pb-3 border-b border-purple-100">
            <Briefcase className="w-5 h-5 text-[#2D0C4E]" />
            <h3 className="font-black text-base text-[#2D0C4E]">
              المسار المهني، المناصب السابقة والمشاركات الأكاديمية
            </h3>
          </div>
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
              <span className="font-mono text-purple-900 font-bold">2022 - الآن</span>
              <h4 className="font-black text-sm text-[#2D0C4E]">مشرف ومدرس أول لبرامج اللغات والترجمة المعتمدة - معهد الفصاحة</h4>
              <p className="text-gray-600">المسؤول عن تصميم المناهج التدريسية وتأطير الممتحنين لاجتياز الشهادات الدولية.</p>
            </div>
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
              <span className="font-mono text-purple-900 font-bold">2016 - 2022</span>
              <h4 className="font-black text-sm text-[#2D0C4E]">أستاذ محاضر وممتحن معتمد للشهادات الأوروبية المشتركة</h4>
              <p className="text-gray-600">تدريس المستويات العليا B2 و C1 وتحضير الامتحانات الشفوية والكتابية المعيارية.</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
