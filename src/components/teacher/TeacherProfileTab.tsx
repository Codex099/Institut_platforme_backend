"use client";

import React, { useState, useEffect } from "react";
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
  Wallet
} from "lucide-react";

export const TeacherProfileTab: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<"personal" | "settings" | "career" | "notifications" | "security">("personal");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State
  const [arabicName, setArabicName] = useState("د. هانز كريستيان شنايدر");
  const [latinName, setLatinName] = useState("Dr. Hans Christian Schneider");
  const [email, setEmail] = useState("hans.schneider@gmail.com");
  const [phone, setPhone] = useState("+213 551 098 23 15");
  const [jobTitle, setJobTitle] = useState("رئيس قسم الدراسات الألمانية والترجمة الدبلوماسية المقارنة - فرع الجزائر العاصمة");
  const [bio, setBio] = useState(
    "دكتوراه في اللسانيات المقارنة والترجمة الدبلوماسية من جامعة هايدلبرغ (ألمانيا)، خبير معتمد لدى الهيئات المختلفة، متخصص في تهيئة الدبلوماسيين الجزائريين واجتياز اختبارات الكفاءة اللغوية الألمانية C1 و C2 وإتقان بروتوكولات التفاوض الدولي."
  );

  // General & Teacher Specific Settings State
  const [dashboardLang, setDashboardLang] = useState<"ar" | "en">("ar");
  const [teacherUsername, setTeacherUsername] = useState("h.schneider");
  const [ccpAccount, setCcpAccount] = useState("0012345678");
  const [ccpKey, setCcpKey] = useState("45");
  const [ripNumber, setRipNumber] = useState("007 99999 0012345678 45");
  const [baridiMobPhone, setBaridiMobPhone] = useState("0551 09 82 31");
  const [specialties, setSpecialties] = useState("اللغة الألمانية المكثفة للدراسة والعمل (فيزا ألمانيا) (A1 - C2)");
  const [consultationHours, setConsultationHours] = useState("الإثنين والأربعاء: 14:00 إلى 16:00 (قاعة الأساتذة / عبر Zoom)");
  const [dbOffers, setDbOffers] = useState<Array<{ id: number; title: string; levels: string; certifications: string }>>([]);

  useEffect(() => {
    fetch("/api/v1/public/offers")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setDbOffers(data);
      })
      .catch(() => {});

    const saved = localStorage.getItem("teacher_dashboard_lang");
    if (saved === "ar" || saved === "en") setDashboardLang(saved);
  }, []);

  const handleTeacherLangSelect = (newLang: "ar" | "en") => {
    setDashboardLang(newLang);
    localStorage.setItem("teacher_dashboard_lang", newLang);
    window.dispatchEvent(new Event("teacher_lang_changed"));
    showToast(newLang === "en" ? "Dashboard language switched to English! 🌐" : "تم ضبط لغة لوحة التحكم إلى العربية بنجاح! 🌐");
  };

  // Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSaveProfile = () => {
    showToast("تم تحديث وحفظ بيانات الملف الشخصي والأكاديمي بنجاح! ✅");
  };

  const handleSaveSettings = () => {
    if (newPassword && newPassword !== confirmPassword) {
      alert("كلمة المرور الجديدة وتأكيدها غير متطابقين!");
      return;
    }
    showToast("تم حفظ جميع الإعدادات العامة والخاصة بالأستاذ بنجاح! ✅");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const certifications = [
    {
      title: "دكتوراه الدولة في اللسانيات المقارنة",
      issuer: "جامعة هايدلبرغ - ألمانيا (Heidelberg University)",
      year: "2014",
      regNumber: "DOC-HD-GER-2014/88",
      color: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      title: "رخصة فاحص وممتحن معتمد لشهادات Goethe الدولية",
      issuer: "معهد غوته المركزي - ميونيخ (Goethe-Institut München)",
      year: "2018",
      regNumber: "GOE-EXAM-C2-4410",
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      title: "اعتماد الترجمة المحلفة لدى المحاكم والممثليات الدبلوماسية",
      issuer: "وزارة العدل والترجمة الدبلوماسية المعتمدة",
      year: "2021",
      regNumber: "TR-DIP-DZ-16/092",
      color: "bg-amber-50 text-amber-800 border-amber-200",
    },
    {
      title: "رخصة إقامة وبطاقة كفاءة لغوية أوروبية حديثة (CEFR C2)",
      issuer: "الإطار المرجعي الأوروبي المشترك للغات (CEFR Mastery)",
      year: "2024",
      regNumber: "CEFR-C2-MASTERY-09",
      color: "bg-purple-50 text-purple-800 border-purple-200",
    },
  ];

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-5 h-5 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Purple Hero Banner */}
      <div className="bg-[#2D0C4E] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5 mb-5">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-[#F6CF57] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>سجل الرتبة التدريسية المعتمدة • رقم القيد الأكاديمي: FAS-2024-GER-01</span>
            </span>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              الملف الأكاديمي والإعدادات البيداغوجية
            </h1>
            <p className="text-xs text-purple-200/90 leading-relaxed font-medium">
              إدارة بيانات التدريس، توثيق الاعتمادات الدولية (فرع حيدرة)، وتخصيص تفاصيل الدفع وساعات الاستقبال والإشعارات.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center">
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#F6CF57] text-xs font-black">
              دورة 2024 / 2025 • نشط بيداغوجياً
            </span>
            <button
              type="button"
              onClick={handleSaveProfile}
              className="px-4 py-2 rounded-full bg-[#F6CF57] hover:bg-[#e4be42] text-[#2D0C4E] text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95"
            >
              <Save className="w-3.5 h-3.5" />
              <span>تحديث وحفظ التغييرات</span>
            </button>
          </div>
        </div>

        {/* 2. Teacher Bio Card */}
        <div className="bg-white/5 rounded-2xl p-5 border border-white/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-right">
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-amber-200 via-amber-100 to-amber-300 text-[#2D0C4E] border-2 border-[#F6CF57] shadow-lg flex items-center justify-center font-black text-xl sm:text-2xl select-none">
                د.هـ.ش
              </div>
              <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#2D0C4E]" title="نشط الآن" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-black text-white">
                  {arabicName}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F6CF57] text-[#2D0C4E] text-[10px] font-black">
                  مشرف مسار اللغة الألمانية
                </span>
              </div>
              <p className="text-xs text-purple-200 font-mono" dir="ltr">
                {latinName}
              </p>
              <p className="text-xs text-purple-100/90 font-medium">
                {jobTitle}
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-4 text-xs text-purple-300 pt-1 flex-wrap">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-[#F6CF57]" />
                  <span className="font-mono">{email}</span>
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#F6CF57]" />
                  <span className="font-mono">{phone}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. شريط التنقل بين التبويبات الفرعية */}
      <div className="bg-white rounded-2xl p-2 border border-purple-100 shadow-sm flex items-center gap-2 overflow-x-auto">
        {[
          { id: "personal", label: "البيانات والمؤهلات الأكاديمية" },
          { id: "settings", label: "الإعدادات (عامة وخاصة بالأستاذ)" },
          { id: "career", label: "المسار المهني والمشاركات" },
          { id: "notifications", label: "الإشعارات وتنبيهات الطوارئ" },
          { id: "security", label: "الأمان وكلمة المرور" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSubTab(tab.id as typeof activeSubTab)}
            className={`flex-1 min-w-[150px] py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer text-center ${
              activeSubTab === tab.id
                ? "bg-[#2D0C4E] text-[#F6CF57] shadow-md"
                : "text-gray-600 hover:bg-purple-50 hover:text-[#2D0C4E]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SUBTAB: PERSONAL */}
      {activeSubTab === "personal" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm space-y-5">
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-[#2D0C4E]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">الاسم واللقب بالإنجليزية:</label>
                <input
                  type="text"
                  value={latinName}
                  onChange={(e) => setLatinName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold text-gray-900"
                  dir="ltr"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">البريد الإلكتروني المهني:</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold text-gray-900"
                  dir="ltr"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">رقم الهاتف للتواصل:</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold text-gray-900"
                  dir="ltr"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-gray-700 block">المسمى الوظيفي والأكاديمي:</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-gray-900"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-gray-700 block">النبذة الأكاديمية والمهنية:</label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-medium text-gray-900 leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Certifications column */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-purple-100">
              <Award className="w-5 h-5 text-[#2D0C4E]" />
              <h3 className="font-black text-base text-[#2D0C4E]">الشهادات والاعتمادات الرسمية</h3>
            </div>

            <div className="space-y-3">
              {certifications.map((cert, idx) => (
                <div key={idx} className={`p-3.5 rounded-2xl border ${cert.color} space-y-1.5`}>
                  <div className="flex items-start justify-between">
                    <h4 className="font-black text-xs leading-snug">{cert.title}</h4>
                    <span className="text-[10px] font-mono font-black opacity-80">{cert.year}</span>
                  </div>
                  <p className="text-[11px] opacity-90 leading-tight">{cert.issuer}</p>
                  <span className="inline-block text-[9px] font-mono font-bold opacity-70">
                    رقم الاعتماد: {cert.regNumber}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: SETTINGS (عامة وخاصة بالأستاذ) */}
      {activeSubTab === "settings" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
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
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-3 border-b border-purple-100">
            <Briefcase className="w-5 h-5 text-[#2D0C4E]" />
            <h3 className="font-black text-base text-[#2D0C4E]">
              المسار المهني، المناصب السابقة والمشاركات الأكاديمية
            </h3>
          </div>
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
              <span className="font-mono text-purple-900 font-bold">2022 - الآن</span>
              <h4 className="font-black text-sm text-[#2D0C4E]">مشرف مسار اللغة الألمانية والترجمة الدبلوماسية</h4>
              <p className="text-gray-600">معهد الفصاحة الدولي - إدارة البرامج المتقدمة والامتحانات الرسمية لفرع الجزائر العاصمة - حيدرة.</p>
            </div>
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
              <span className="font-mono text-purple-900 font-bold">2018 - 2022</span>
              <h4 className="font-black text-sm text-[#2D0C4E]">أستاذ زائر وخبير ترجمة فورية معتمد</h4>
              <p className="text-gray-600">جامعة الجزائر 2 (بوزريعة) - قسم الترجمة واللساني التطبيقي.</p>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: NOTIFICATIONS */}
      {activeSubTab === "notifications" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-3 border-b border-purple-100">
            <Bell className="w-5 h-5 text-[#2D0C4E]" />
            <h3 className="font-black text-base text-[#2D0C4E]">
              إعدادات الإشعارات وقنوات التواصل الفوري
            </h3>
          </div>
          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 border border-gray-100 cursor-pointer">
              <span className="font-bold text-gray-800">إشعارات الرسائل والقرارات الإدارية العاجلة عبر SMS</span>
              <input type="checkbox" defaultChecked className="rounded text-[#2D0C4E] focus:ring-[#2D0C4E] w-4 h-4" />
            </label>
            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 border border-gray-100 cursor-pointer">
              <span className="font-bold text-gray-800">تنبيهات الغياب المبرر للطلبة عبر البريد الإلكتروني</span>
              <input type="checkbox" defaultChecked className="rounded text-[#2D0C4E] focus:ring-[#2D0C4E] w-4 h-4" />
            </label>
          </div>
        </div>
      )}

      {/* SUBTAB: SECURITY */}
      {activeSubTab === "security" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-3 border-b border-purple-100">
            <Lock className="w-5 h-5 text-[#2D0C4E]" />
            <h3 className="font-black text-base text-[#2D0C4E]">
              الأمان، كلمة المرور والمصادقة الثنائية (2FA)
            </h3>
          </div>
          <div className="space-y-4 max-w-md text-xs">
            <div>
              <label className="font-bold text-gray-700 block mb-1">كلمة المرور الحالية:</label>
              <input type="password" placeholder="••••••••" className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-right" />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">كلمة المرور الجديدة:</label>
              <input type="password" placeholder="••••••••" className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-right" />
            </div>
            <button
              type="button"
              onClick={() => showToast("تم تحديث كلمة المرور وتأمين الحساب بنجاح! ✅")}
              className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black cursor-pointer shadow-md"
            >
              تحديث كلمة المرور
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
