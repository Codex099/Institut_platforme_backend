"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LevelTestModal } from "@/components/LevelTestModal";
import { Lang } from "@/lib/i18n";
import { 
  GraduationCap, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowLeft, 
  ArrowRight, 
  User, 
  MapPin, 
  BookOpen, 
  Check, 
  Sparkles, 
  Phone, 
  Mail, 
  Calendar, 
  Building2, 
  HelpCircle, 
  CreditCard, 
  AlertCircle,
  Users,
  UploadCloud,
  FileCheck,
  Printer,
  Download,
  Share2,
  QrCode,
  FileText,
  ShieldCheck
} from "lucide-react";

export default function StudentRegisterPage() {
  const [currentLang, setCurrentLang] = useState<Lang>("ar");
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Countdown timer for 48 hours (47:59:29)
  const [timeLeft, setTimeLeft] = useState({
    hours: 47,
    minutes: 59,
    seconds: 29,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Form State
  const [arabicName, setArabicName] = useState("");
  const [latinName, setLatinName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [academicLevel, setAcademicLevel] = useState("طالب جامعي / ليسانس أو ماستر");
  const [mainGoal, setMainGoal] = useState("الدراسة والتحضير لمنحة دراسية / امتحان دولي (Goethe / Cambridge / DELF)");
  
  // Minor / Guardian
  const [guardianName, setGuardianName] = useState("");
  const [guardianRelation, setGuardianRelation] = useState("الأب");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");

  // Step 2, 3 & 4 State
  const [selectedBranch, setSelectedBranch] = useState("فرع حيدرة - مجمع سيدي يحيى (الجزائر العاصمة)");
  const [selectedLanguage, setSelectedLanguage] = useState("اللغة الألمانية (Deutsch)");
  const [selectedTrack, setSelectedTrack] = useState("مسار المحادثة المكثفة والترجمة الدبلوماسية");
  const [selectedLevel, setSelectedLevel] = useState("B2 - المستوى المتقدم والأعمال");
  const [selectedSchedule, setSelectedSchedule] = useState("الأحد والثلاثاء | 14:00 - 16:30");
  const [selectedGroupName, setSelectedGroupName] = useState("فوج الألمانية المكثف B2 (GER-B2-02)");
  const [candidateId, setCandidateId] = useState("REG-2025-0812");
  const [reservationCode, setReservationCode] = useState("FAS-2025-0812");
  const [totalFee, setTotalFee] = useState("30,400 دج");

  // Document Uploads State (Step 3)
  const [docIdUploaded, setDocIdUploaded] = useState(true);
  const [docPhotoUploaded, setDocPhotoUploaded] = useState(true);
  const [docDiplomaUploaded, setDocDiplomaUploaded] = useState(false);
  const [docGuardianUploaded, setDocGuardianUploaded] = useState(false);

  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleNextStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!arabicName.trim() || !latinName.trim() || !phone.trim() || !email.trim()) {
      showToast("يرجى ملء جميع الحقول الإلزامية الأساسية للمتابعة.");
      return;
    }
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCompleteRegistration = () => {
    setIsSubmitted(true);
    showToast("تهانينا! تم تسجيل حجزك المبدئي بنجاح وتوليد رمز الحجز الرسمي.");
  };

  return (
    <div className="min-h-screen bg-[#FAF5FC] text-right font-sans selection:bg-[#F6CF57] selection:text-[#2D0C4E]" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. الشريط العلوي الكامل الموحد - نفس شريط الصفحة الرئيسية تماماً */}
      <Header
        currentLang={currentLang}
        onLanguageChange={(lang) => setCurrentLang(lang)}
        onOpenTestModal={() => setIsTestModalOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        
        {/* 2. Hero Banner (مطابقة تماماً للصورة 5) */}
        <div className="bg-gradient-to-r from-[#2D0C4E] to-[#4A1578] rounded-3xl p-6 sm:p-9 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-[#F6CF57] text-[#2D0C4E] text-xs font-black shadow-xs">
                بوابة التسجيل والالتحاق 2024 / 2025
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-bold">
                دورة الفوج المكثف • تشرين 2025
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              حجز المقعد الأكاديمي والالتحاق بالمعهد الدولي
            </h1>

            <p className="text-xs sm:text-sm text-purple-200 max-w-2xl leading-relaxed font-medium">
              استمارة التسجيل الرسمي في البرامج الأكاديمية للدبلومات الدولية المعتمدة للغات الحية والترجمة (CEFR / Cambridge / Goethe / DELE)
            </p>

            <div className="pt-2 flex items-center gap-3 text-xs text-[#F6CF57] font-bold">
              <Sparkles className="w-4 h-4" />
              <span>المقاعد المتبقية في هذه الدورة: 14 مقعداً فقط</span>
            </div>
          </div>
        </div>

        {/* 3. تنبيه هام وقاعدة إدارية قطعية (48h Countdown Banner - مطابقة تماماً للصورة 5) */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-black text-sm sm:text-base text-amber-950">
                  تنبيه هام وقاعدة إدارية قطعية
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-black">
                  مدة الصلاحية: 48 ساعة
                </span>
              </div>
              <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed font-medium">
                فترة حجز المقعد المؤقت محددة بـ **48 ساعة** من لحظة إتمام التسجيل. يعد الحجز المبدئي ملغى تلقائياً ويتاح المقعد لقوائم الانتظار ما لم يتم تثبيته بتسوية مصاريف الدراسة بفرع المعهد المختار، أو استكماله والدفع عن بعد عبر BaridiMob وتأكيد الوصل المالي.
              </p>
            </div>
          </div>

          {/* Active Countdown Box */}
          <div className="bg-white rounded-2xl p-4 border border-amber-200 text-center shrink-0 shadow-xs w-full md:w-auto">
            <span className="text-[10px] text-gray-500 font-bold block mb-1">
              المهلة المتبقية لتأكيد الحجز
            </span>
            <div className="text-2xl sm:text-3xl font-black text-amber-600 font-mono tracking-wider" dir="ltr">
              {String(timeLeft.hours).padStart(2, "0")}:{String(timeLeft.minutes).padStart(2, "0")}:{String(timeLeft.seconds).padStart(2, "0")}
            </div>
          </div>
        </div>

        {/* 4. 4-Step Registration Stepper (مطابقة تماماً للصورة 5) */}
        <div className="bg-white rounded-2xl p-2 border border-purple-100 shadow-sm grid grid-cols-2 md:grid-cols-4 gap-2">
          
          {/* الخطوة 1 */}
          <button
            type="button"
            onClick={() => setCurrentStep(1)}
            className={`py-3 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              currentStep === 1
                ? "bg-[#2D0C4E] text-[#F6CF57] shadow-md"
                : "text-gray-600 hover:bg-purple-50"
            }`}
          >
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
              currentStep === 1 ? "bg-[#F6CF57] text-[#2D0C4E]" : "bg-gray-200 text-gray-700"
            }`}>
              1
            </span>
            <span>بيانات الطالب الشخصية</span>
          </button>

          {/* الخطوة 2 */}
          <button
            type="button"
            onClick={() => setCurrentStep(2)}
            className={`py-3 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              currentStep === 2
                ? "bg-[#2D0C4E] text-[#F6CF57] shadow-md"
                : "text-gray-600 hover:bg-purple-50"
            }`}
          >
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
              currentStep === 2 ? "bg-[#F6CF57] text-[#2D0C4E]" : "bg-gray-200 text-gray-700"
            }`}>
              2
            </span>
            <span>الفرع، الفوج والمستوى</span>
          </button>

          {/* الخطوة 3 (مطابقة للصورة 1) */}
          <button
            type="button"
            onClick={() => setCurrentStep(3)}
            className={`py-3 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              currentStep === 3
                ? "bg-[#2D0C4E] text-[#F6CF57] shadow-md"
                : "text-gray-600 hover:bg-purple-50"
            }`}
          >
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
              currentStep === 3 ? "bg-[#F6CF57] text-[#2D0C4E]" : "bg-gray-200 text-gray-700"
            }`}>
              3
            </span>
            <span>رفع وتثبيت الوثائق</span>
          </button>

          {/* الخطوة 4 (مطابقة للصورة 2) */}
          <button
            type="button"
            onClick={() => setCurrentStep(4)}
            className={`py-3 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              currentStep === 4
                ? "bg-[#2D0C4E] text-[#F6CF57] shadow-md"
                : "text-gray-600 hover:bg-purple-50"
            }`}
          >
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
              currentStep === 4 ? "bg-[#F6CF57] text-[#2D0C4E]" : "bg-gray-200 text-gray-700"
            }`}>
              4
            </span>
            <span>وصل الحجز والتأكيد</span>
          </button>

        </div>

        {/* 5. نموذج المرحلة الأولى: إدخال البيانات الشخصية والأكاديمية للطالب (مطابقة تماماً للصورة 5) */}
        {currentStep === 1 && (
          <form onSubmit={handleNextStep1} className="bg-white rounded-3xl p-6 sm:p-9 border border-purple-100 shadow-sm space-y-7">
            
            <div className="pb-4 border-b border-purple-100">
              <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full inline-block mb-1">
                المرحلة الأولى • استمارة التسجيل المبدئي
              </span>
              <h2 className="text-lg sm:text-xl font-black text-[#2D0C4E]">
                المرحلة الأولى: إدخال البيانات الشخصية والأكاديمية للطالب
              </h2>
            </div>

            {/* القسم 1: بيانات الهوية الشخصية */}
            <div className="space-y-3">
              <h3 className="font-black text-xs sm:text-sm text-[#2D0C4E] flex items-center gap-2">
                <User className="w-4 h-4 text-[#8957BD]" />
                <span>بيانات الهوية الشخصية</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">
                    الاسم واللقب باللغة العربية: <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={arabicName}
                    onChange={(e) => setArabicName(e.target.value)}
                    placeholder="مثال: عبد الرحمن بن علي"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-xs font-medium text-right focus:ring-2 focus:ring-[#2D0C4E]"
                  />
                  <span className="text-[10px] text-gray-400 block">يرجى كتابة الاسم الثلاثي كما يظهر في بطاقة الهوية الوطنية</span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">
                    الاسم واللقب بالحروف اللاتينية (كما في جواز السفر): <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={latinName}
                    onChange={(e) => setLatinName(e.target.value)}
                    placeholder="Ex: ABDERRAHMANE BENALI"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-xs font-mono font-medium focus:ring-2 focus:ring-[#2D0C4E]"
                    dir="ltr"
                  />
                  <span className="text-[10px] text-gray-400 block">مهم جداً لإصدار الشهادات المعتمدة دولياً بدقة</span>
                </div>
              </div>
            </div>

            {/* القسم 2: معلومات التواصل والميلاد */}
            <div className="space-y-3 pt-2">
              <h3 className="font-black text-xs sm:text-sm text-[#2D0C4E] flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#8957BD]" />
                <span>معلومات التواصل والميلاد</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">
                    تاريخ الميلاد: <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-xs font-mono text-gray-800 focus:ring-2 focus:ring-[#2D0C4E]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">
                    رقم هاتف الطالب النقال: <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05 / 06 / 07 XX XX XX"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-xs font-mono text-gray-800 focus:ring-2 focus:ring-[#2D0C4E]"
                    dir="ltr"
                  />
                  <span className="text-[10px] text-gray-400 block">لاستلام رسائل التأكيد ورموز التحقق SMS</span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">
                    البريد الإلكتروني للطالب: <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.dz"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-xs font-mono text-gray-800 focus:ring-2 focus:ring-[#2D0C4E]"
                    dir="ltr"
                  />
                  <span className="text-[10px] text-gray-400 block">لاستلام استدعاء الامتحان ورابط الحصص</span>
                </div>
              </div>
            </div>

            {/* القسم 3: المسار التعليمي والوضعية الأكاديمية */}
            <div className="space-y-3 pt-2">
              <h3 className="font-black text-xs sm:text-sm text-[#2D0C4E] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#8957BD]" />
                <span>المسار التعليمي والوضعية الأكاديمية</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">
                    المستوى الأكاديمي أو التخصص الحالي:
                  </label>
                  <select
                    value={academicLevel}
                    onChange={(e) => setAcademicLevel(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-gray-800 text-right"
                  >
                    <option value="طالب جامعي / ليسانس أو ماستر">طالب جامعي (ليسانس / ماستر / دكتوراه)</option>
                    <option value="تلميذ ثانوي / تحضير البكالوريا">تلميذ ثانوي (مقبل على البكالوريا)</option>
                    <option value="إطار أو موظف بالقطاع العام / الخاص">إطار مهني / موظف قطاع عام أو خاص</option>
                    <option value="مهندس أو طبيب أو ممارس حر">مهندس / طبيب / ممارس حر</option>
                    <option value="باحث عن عمل أو تطوير ذاتي">راغب في تطوير الطلاقة اللغوية</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">
                    الهدف الأساسي من دورة اللغات:
                  </label>
                  <select
                    value={mainGoal}
                    onChange={(e) => setMainGoal(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-gray-800 text-right"
                  >
                    <option value="الدراسة والتحضير لمنحة دراسية / امتحان دولي">الدراسة والتحضير لمنحة بالخارج (Goethe / DELF / IELTS)</option>
                    <option value="الهجرة والملف الدبلوماسي">إجراءات الهجرة والإقامة والملف الدبلوماسي</option>
                    <option value="الترقية المهنية في العمل">الترقية المهنية ومراسلات العمل والشركات</option>
                    <option value="المحادثة والطلاقة والتخلص من حاجز الخوف">المحادثة والطلاقة والتخلص من حاجز الخوف</option>
                  </select>
                </div>
              </div>
            </div>

            {/* القسم 4: استمارة ولي الأمر الشرعي (مطلوبة للطلبة دون 18 سنة - مطابقة للصورة 5) */}
            <div className="bg-amber-50/60 rounded-3xl p-5 border border-amber-200/80 space-y-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-700" />
                <div>
                  <h4 className="font-black text-xs sm:text-sm text-amber-950">
                    استمارة ولي الأمر الشرعي (مطلوبة للطلبة دون 18 سنة)
                  </h4>
                  <p className="text-[11px] text-amber-800 font-medium">
                    يرجى ملء هذه الخانة بدقة إذا كان عمر الطالب أقل من 18 سنة عند التسجيل للاتصال المباشر والموافقة الأبوية
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">
                    الاسم واللقب لولي الأمر:
                  </label>
                  <input
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    placeholder="مثال: أحمد بن علي"
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs text-right"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">
                    صلة القرابة بالمتعلم:
                  </label>
                  <select
                    value={guardianRelation}
                    onChange={(e) => setGuardianRelation(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-right"
                  >
                    <option value="الأب">الأب</option>
                    <option value="الأم">الأم</option>
                    <option value="الولي الشرعي أو الكفيل">الولي الشرعي أو الكفيل</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">
                    رقم هاتف ولي الأمر:
                  </label>
                  <input
                    type="tel"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    placeholder="05 / 06 / 07 XX XX XX"
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono"
                    dir="ltr"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">
                    البريد الإلكتروني لولي الأمر:
                  </label>
                  <input
                    type="email"
                    value={guardianEmail}
                    onChange={(e) => setGuardianEmail(e.target.value)}
                    placeholder="guardian@example.dz"
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            {/* Checkbox التعهد والمتابعة */}
            <div className="pt-2 space-y-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="rounded text-[#2D0C4E] focus:ring-[#2D0C4E] w-4 h-4"
                />
                <span className="text-xs font-bold text-gray-700">
                  أتعهد بصحة البيانات المدخلة وباطلاعي على شروط التسجيل ومهلة الـ 48 ساعة لتثبيت الحجز
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] text-sm sm:text-base font-black shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
              >
                <span>متابعة: اختيار الفرع والمسار اللغوي والفوج الدراسي</span>
                <ArrowLeft className="w-5 h-5 text-[#F6CF57]" />
              </button>
            </div>

          </form>
        )}

        {/* الخطوة 2: اختيار الفرع والمسار */}
        {currentStep === 2 && (
          <div className="bg-white rounded-3xl p-6 sm:p-9 border border-purple-100 shadow-sm space-y-6">
            <div className="pb-4 border-b border-purple-100">
              <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full inline-block mb-1">
                المرحلة الثانية • الفرع والمسار
              </span>
              <h2 className="text-lg sm:text-xl font-black text-[#2D0C4E]">
                المرحلة الثانية: تحديد فرع المعهد والمسار اللغوي المطلوب
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-2">
                  اختر فرع المعهد الأقرب إليك:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    "مجمع سيدي يحيى (الجزائر العاصمة)",
                    "فرع حيدرة الرئيسي (الجزائر العاصمة)",
                    "فرع وهران - حي العقيد لطفي",
                    "فرع قسنطينة - سيدي مبروك"
                  ].map((branch) => (
                    <button
                      key={branch}
                      type="button"
                      onClick={() => setSelectedBranch(branch)}
                      className={`p-4 rounded-2xl border text-right font-bold text-xs transition-all cursor-pointer ${
                        selectedBranch === branch
                          ? "bg-[#2D0C4E] text-white border-[#2D0C4E] shadow-sm"
                          : "bg-gray-50 border-gray-200 text-gray-800 hover:border-purple-300"
                      }`}
                    >
                      <MapPin className="w-4 h-4 text-[#F6CF57] mb-1" />
                      <div>{branch}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-2">
                  اللغة المطلوبة:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {["الألمانية (Deutsch)", "الإنجليزية (English)", "الفرنسية (Français)", "الإسبانية (Español)"].map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setSelectedLanguage(lang)}
                      className={`p-3 rounded-xl border text-center font-black text-xs transition-all cursor-pointer ${
                        selectedLanguage === lang
                          ? "bg-[#F6CF57] text-[#2D0C4E] border-[#F6CF57] shadow-sm"
                          : "bg-gray-50 text-gray-700 border-gray-200"
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-2">
                  المستوى المطلوب والأفواج المتاحة:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { lvl: "B2 - المستوى المتقدم والأعمال", group: "فوج الألمانية المكثف B2 (GER-B2-02)", fee: "30,400 دج" },
                    { lvl: "B1 - المستوى المتوسط المستقل", group: "فوج الألمانية B1 التواصلي (GER-B1-01)", fee: "28,000 دج" },
                    { lvl: "A2 - المستوى الأساسي", group: "فوج المبتدئين A2 (GER-A2-03)", fee: "25,000 دج" },
                  ].map((item) => (
                    <button
                      key={item.lvl}
                      type="button"
                      onClick={() => {
                        setSelectedLevel(item.lvl);
                        setSelectedGroupName(item.group);
                        setTotalFee(item.fee);
                      }}
                      className={`p-3.5 rounded-2xl border text-right font-bold text-xs transition-all cursor-pointer ${
                        selectedLevel === item.lvl
                          ? "bg-[#2D0C4E] text-[#F6CF57] border-[#2D0C4E] shadow-sm"
                          : "bg-gray-50 text-gray-800 border-gray-200 hover:border-purple-300"
                      }`}
                    >
                      <div className="font-black">{item.lvl}</div>
                      <div className="text-[10px] opacity-80 mt-1">{item.group}</div>
                      <div className="text-[11px] font-mono mt-1 font-black">{item.fee}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-2">
                  التوقيت الأسبوعي المفضل للحصص:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    "الأحد والثلاثاء | 14:00 - 16:30 (فترة مسائية)",
                    "الإثنين والأربعاء | 10:00 - 12:30 (فترة صباحية)",
                    "السبت عطلة نهاية الأسبوع | 09:00 - 14:00 (مكثف)",
                    "المسار الليلي للموظفين | 18:00 - 20:30"
                  ].map((sch) => (
                    <button
                      key={sch}
                      type="button"
                      onClick={() => setSelectedSchedule(sch)}
                      className={`p-3.5 rounded-2xl border text-right font-bold text-xs transition-all cursor-pointer ${
                        selectedSchedule === sch
                          ? "bg-purple-100 text-[#2D0C4E] border-[#2D0C4E] font-black"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:border-purple-300"
                      }`}
                    >
                      <Clock className="w-4 h-4 text-purple-600 mb-1" />
                      <div>{sch}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-5 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold"
                >
                  العودة للبيانات
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentStep(3);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="px-6 py-2.5 rounded-full bg-[#2D0C4E] text-[#F6CF57] text-xs font-black shadow-md cursor-pointer"
                >
                  متابعة إلى رفع وتثبيت الوثائق (المرحلة 3) ←
                </button>
              </div>
            </div>
          </div>
        )}

        {/* الخطوة 3: رفع الوثائق وتثبيتها (مطابقة تماماً للصورة 1) */}
        {currentStep === 3 && (
          <div className="bg-white rounded-3xl p-6 sm:p-9 border border-purple-100 shadow-sm space-y-6">
            <div className="pb-4 border-b border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full inline-block mb-1">
                  المرحلة الثالثة • رفع وتثبيت الوثائق الرسمية
                </span>
                <h2 className="text-lg sm:text-xl font-black text-[#2D0C4E]">
                  المرحلة الثالثة: رفع الوثائق وتثبيتها
                </h2>
                <p className="text-xs text-gray-500 font-medium">
                  إرفاق الوثائق الرسمية المطلوبة لإتمام الملف الإداري والتسجيل النهائي
                </p>
              </div>
              <div className="px-3.5 py-1.5 rounded-xl bg-purple-100 text-[#2D0C4E] text-xs font-mono font-black shrink-0">
                قيد معالجة الملف: {candidateId}
              </div>
            </div>

            {/* Candidate Summary Card (مطابقة للصورة 1) */}
            <div className="bg-[#FAF5FC] rounded-2xl p-4 sm:p-5 border border-purple-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] flex items-center justify-center font-black text-lg shadow-md shrink-0">
                  <User className="w-6 h-6" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-sm sm:text-base text-[#2D0C4E]">
                      {arabicName || "عبد الرحمن بن علي"} ({latinName || "ABDERRAHMANE BENALI"})
                    </h3>
                    <span className="px-2 py-0.5 rounded-md bg-[#2D0C4E] text-[#F6CF57] font-mono font-black text-[10px]">
                      {candidateId}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-purple-900">
                    {selectedGroupName} • {selectedBranch}
                  </p>
                </div>
              </div>

              <div className="text-left bg-white px-4 py-2.5 rounded-xl border border-purple-100 shadow-2xs shrink-0">
                <div className="text-[10px] text-gray-500 font-bold">الرسوم الأكاديمية المقررة:</div>
                <div className="text-base sm:text-lg font-black font-mono text-emerald-800">{totalFee}</div>
              </div>
            </div>

            {/* 4 Upload Cards (مطابقة للصورة 1) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* 1. بطاقة التعريف البيومترية أو جواز السفر */}
              <div className="p-5 rounded-2xl border-2 border-dashed border-purple-200 hover:border-[#2D0C4E] bg-white transition-all space-y-3">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#2D0C4E] flex items-center justify-center font-black">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                    docIdUploaded ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                  }`}>
                    {docIdUploaded ? "تم التحقق ✓" : "مطلوب إلزامي *"}
                  </span>
                </div>
                <div>
                  <h4 className="font-black text-xs sm:text-sm text-[#2D0C4E]">
                    بطاقة التعريف البيومترية أو جواز السفر
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    نسخة ممسوحة ضوئياً للوجهين بوضوح عالي (PDF, JPG, PNG - الحجم الأقصى 5 ميغابايت)
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <label className="px-4 py-2 rounded-xl bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] font-bold text-xs flex items-center gap-2 cursor-pointer border border-purple-200 transition-colors">
                    <UploadCloud className="w-3.5 h-3.5 text-purple-700" />
                    <span>{docIdUploaded ? "استبدال الملف" : "اختيار ملف من الجهاز"}</span>
                    <input type="file" className="hidden" onChange={() => { setDocIdUploaded(true); showToast("تم رفع بطاقة التعريف بنجاح"); }} />
                  </label>
                  {docIdUploaded && (
                    <span className="text-emerald-700 text-xs font-bold font-mono">CIN_Benali.pdf (1.8 MB)</span>
                  )}
                </div>
              </div>

              {/* 2. الصورة الشمسية الرسمية الحديثة */}
              <div className="p-5 rounded-2xl border-2 border-dashed border-purple-200 hover:border-[#2D0C4E] bg-white transition-all space-y-3">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#2D0C4E] flex items-center justify-center font-black">
                    <User className="w-5 h-5" />
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                    docPhotoUploaded ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                  }`}>
                    {docPhotoUploaded ? "تم الرفع ✓" : "مطلوب إلزامي *"}
                  </span>
                </div>
                <div>
                  <h4 className="font-black text-xs sm:text-sm text-[#2D0C4E]">
                    الصورة الشمسية الرسمية الحديثة
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    صورة شمسية حديثة ملونة بخلفية بيضاء (35x45 ملم) لإصدار بطاقة الطالب
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <label className="px-4 py-2 rounded-xl bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] font-bold text-xs flex items-center gap-2 cursor-pointer border border-purple-200 transition-colors">
                    <UploadCloud className="w-3.5 h-3.5 text-purple-700" />
                    <span>{docPhotoUploaded ? "استبدال الصورة" : "اختيار صورة"}</span>
                    <input type="file" className="hidden" onChange={() => { setDocPhotoUploaded(true); showToast("تم رفع الصورة الشمسية بنجاح"); }} />
                  </label>
                  {docPhotoUploaded && (
                    <span className="text-emerald-700 text-xs font-bold font-mono">Photo_ID.jpg (840 KB)</span>
                  )}
                </div>
              </div>

              {/* 3. الشهادة المدرسية أو كشف النقاط */}
              <div className="p-5 rounded-2xl border-2 border-dashed border-purple-200 hover:border-[#2D0C4E] bg-white transition-all space-y-3">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#2D0C4E] flex items-center justify-center font-black">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                    docDiplomaUploaded ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"
                  }`}>
                    {docDiplomaUploaded ? "تم الرفع ✓" : "مستحسن لإثبات المستوى"}
                  </span>
                </div>
                <div>
                  <h4 className="font-black text-xs sm:text-sm text-[#2D0C4E]">
                    الشهادة المدرسية أو كشف النقاط أو الدبلوم الجامعي
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    شهادة المستوى الدراسي، شهادة البكالوريا أو آخر دبلوم أكاديمي محصل عليه
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <label className="px-4 py-2 rounded-xl bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] font-bold text-xs flex items-center gap-2 cursor-pointer border border-purple-200 transition-colors">
                    <UploadCloud className="w-3.5 h-3.5 text-purple-700" />
                    <span>{docDiplomaUploaded ? "استبدال الملف" : "رفع الشهادة أو الكشف"}</span>
                    <input type="file" className="hidden" onChange={() => { setDocDiplomaUploaded(true); showToast("تم رفع الشهادة المدرسية بنجاح"); }} />
                  </label>
                  {docDiplomaUploaded && (
                    <span className="text-emerald-700 text-xs font-bold font-mono">Diploma_2024.pdf (2.1 MB)</span>
                  )}
                </div>
              </div>

              {/* 4. ترخيص الولي القانوني */}
              <div className="p-5 rounded-2xl border-2 border-dashed border-purple-200 hover:border-[#2D0C4E] bg-white transition-all space-y-3">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#2D0C4E] flex items-center justify-center font-black">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                    docGuardianUploaded ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                  }`}>
                    {docGuardianUploaded ? "تم الرفع ✓" : "للقصر أقل من 18 سنة"}
                  </span>
                </div>
                <div>
                  <h4 className="font-black text-xs sm:text-sm text-[#2D0C4E]">
                    ترخيص الولي القانوني والتعهد الشرفي
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    موافقة الولي الشرعي للقصر والتعهد بالالتزام بالنظام الداخلي للمعهد
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <label className="px-4 py-2 rounded-xl bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] font-bold text-xs flex items-center gap-2 cursor-pointer border border-purple-200 transition-colors">
                    <UploadCloud className="w-3.5 h-3.5 text-purple-700" />
                    <span>{docGuardianUploaded ? "استبدال الترخيص" : "إرفاق الترخيص"}</span>
                    <input type="file" className="hidden" onChange={() => { setDocGuardianUploaded(true); showToast("تم إرفاق ترخيص الولي"); }} />
                  </label>
                  {docGuardianUploaded && (
                    <span className="text-emerald-700 text-xs font-bold font-mono">Autorisation_Tuteur.pdf</span>
                  )}
                </div>
              </div>

            </div>

            {/* Academic warning alert banner */}
            <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 text-xs font-bold text-amber-900 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-black text-amber-950">تنبيه أكاديمي وإداري هام:</div>
                <p className="text-[11px] font-normal leading-relaxed text-amber-900">
                  يرجى التأكد من وضوح المسح الضوئي للوثائق لتفادي تأخر دراسة الملف من قبل أمانة الفرع. يمكنك إحضار النسخ الورقية الأصلية للمطابقة عند الحضور لمكتب القبول والتسجيل النهائي.
                </p>
              </div>
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-purple-100">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-5 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
              >
                العودة لتعديل الفوج والمستوى
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentStep(4);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="px-8 py-3.5 rounded-full bg-[#2D0C4E] hover:bg-[#431475] active:scale-95 text-[#F6CF57] text-xs sm:text-sm font-black shadow-xl flex items-center gap-2 cursor-pointer transition-all"
              >
                <span>تأكيد رفع الملف ومتابعة التأكيد الرسمي</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* الخطوة 4: مراجعة وتأكيد الحجز الأكاديمي (مطابقة تماماً للصورة 2) */}
        {currentStep === 4 && (
          <div className="space-y-6">
            
            {/* Header Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full inline-block mb-1">
                  المرحلة الرابعة والأخيرة • مراجعة وتأكيد الحجز الأكاديمي
                </span>
                <h2 className="text-lg sm:text-2xl font-black text-[#2D0C4E]">
                  المرحلة الرابعة: مراجعة وتأكيد الحجز الأكاديمي
                </h2>
                <p className="text-xs text-gray-500 font-medium mt-0.5">
                  معاينة تفاصيل الحجز، طباعة وصل الحجز الإلكتروني والتعليمات البنكية للتسديد
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-xs font-black text-emerald-800">حجز معتمد برقم: {reservationCode}</span>
              </div>
            </div>

            {/* The Official Temporary Reservation Voucher (مطابقة تامة للصورة 2) */}
            <div className="bg-white rounded-3xl border-2 border-purple-200/90 shadow-xl overflow-hidden print:border-none print:shadow-none">
              
              {/* Voucher Header with Institute Branding & Seal */}
              <div className="bg-gradient-to-r from-[#2D0C4E] to-[#4A1578] text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-purple-300/40">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#F6CF57] text-[#2D0C4E] flex items-center justify-center font-black text-2xl shadow-lg">
                    ف
                  </div>
                  <div>
                    <h3 className="font-black text-base sm:text-lg text-white">
                      معهد الفصاحة الدولي للغات الحية والترجمة
                    </h3>
                    <p className="text-xs text-purple-200 font-medium">
                      المرجع الأكاديمي المعتمد • وصل حجز مقعد دراسي إلكتروني (Temporary Voucher)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-1.5 rounded-full bg-[#F6CF57] text-[#2D0C4E] font-black text-xs font-mono shadow-md">
                    #{reservationCode}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/20 text-white font-bold text-xs">
                    صالح لمدة 48 ساعة
                  </span>
                </div>
              </div>

              {/* Voucher Body Details */}
              <div className="p-6 sm:p-8 space-y-6">
                
                {/* QR Code + Candidate Info Bar */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pb-6 border-b border-purple-100">
                  
                  <div className="md:col-span-8 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-gray-500 font-bold block mb-1">اسم المترشح الكامل:</span>
                        <span className="font-black text-[#2D0C4E] text-base block">{arabicName || "عبد الرحمن بن علي"}</span>
                        <span className="font-mono text-gray-500 font-bold text-xs">{latinName || "ABDERRAHMANE BENALI"}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 font-bold block mb-1">المسار الأكاديمي والفوج:</span>
                        <span className="font-black text-purple-900 text-sm block">{selectedGroupName}</span>
                        <span className="text-gray-600 text-xs">الأستاذ المشرف: د. هانز كريستيان شنايدر</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                      <div>
                        <span className="text-gray-500 font-bold block mb-1">فرع الحجز والتأكيد:</span>
                        <span className="font-bold text-[#2D0C4E] text-xs block">{selectedBranch}</span>
                        <span className="text-gray-500 text-[11px]">حي سيدي يحيى، عمارة الفصاحة رقم 14</span>
                      </div>
                      <div>
                        <span className="text-gray-500 font-bold block mb-1">التوقيت الأسبوعي:</span>
                        <span className="font-bold text-gray-800 text-xs block">{selectedSchedule}</span>
                      </div>
                    </div>
                  </div>

                  {/* QR Code and barcode box */}
                  <div className="md:col-span-4 bg-[#FAF5FC] p-4 rounded-2xl border border-purple-200 text-center space-y-2 flex flex-col items-center justify-center">
                    <div className="w-28 h-28 bg-white p-2 rounded-xl shadow-xs border border-purple-100 flex items-center justify-center">
                      <QrCode className="w-24 h-24 text-[#2D0C4E]" />
                    </div>
                    <div className="font-mono font-black text-xs text-[#2D0C4E] tracking-widest">{reservationCode}</div>
                    <div className="text-[10px] text-gray-500">مسح ضوئي فوري لدى شباك الاستقبال</div>
                  </div>

                </div>

                {/* Pricing & Deadline Row */}
                <div className="bg-[#FAF5FC] rounded-2xl p-5 border border-purple-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-gray-600 font-bold">المبلغ الإجمالي المستحق للدورة:</div>
                    <div className="text-2xl font-black font-mono text-emerald-800">{totalFee}</div>
                    <div className="text-[11px] text-gray-500 font-medium">يشمل المواد البيداغوجية، بطاقة الطالب، والتحضير للامتحان الدولي</div>
                  </div>

                  <div className="bg-white px-5 py-3 rounded-xl border border-amber-200 shadow-2xs space-y-1">
                    <div className="text-[10px] font-black text-amber-800 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>مهلة تثبيت الحجز (قاعدة الـ 48 ساعة):</span>
                    </div>
                    <div className="text-sm font-mono font-black text-amber-600" dir="ltr">
                      {String(timeLeft.hours).padStart(2, "0")}:{String(timeLeft.minutes).padStart(2, "0")}:{String(timeLeft.seconds).padStart(2, "0")}
                    </div>
                  </div>
                </div>

                {/* Action Buttons for Voucher */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => showToast("جاري تحميل وصل الحجز الإلكتروني بصيغة PDF...")}
                      className="px-5 py-2.5 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black text-xs flex items-center gap-2 shadow-md cursor-pointer transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>تحميل وصل الحجز (PDF)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const text = `مرحباً عبد الرحمن! وصل حجزك الأكاديمي بمعهد الفصاحة: ${reservationCode} - المبلغ: ${totalFee}`;
                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
                      }}
                      className="px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs cursor-pointer transition-all"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>إرسال عبر WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-4 py-2.5 rounded-full border border-gray-300 hover:bg-gray-100 text-gray-700 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>طباعة الوصل</span>
                    </button>
                  </div>

                  <div className="text-xs text-purple-900 font-bold">
                    فرع سيدي يحيى • هاتف: <span className="font-mono">0550 12 34 56</span>
                  </div>
                </div>

              </div>

            </div>

            {/* 4-Step Checklist: ماذا بعد إصدار وصل الحجز الإلكتروني؟ (مطابقة للصورة 2) */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-5">
              <div className="pb-3 border-b border-purple-100">
                <h3 className="text-base sm:text-lg font-black text-[#2D0C4E]">
                  ماذا بعد إصدار وصل الحجز الإلكتروني؟
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  الخطوات الأربع الأساسية لاستكمال تسجيلك النهائي والبدء في الدراسة
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { step: "01", title: "التوجه إلى خزينة الفرع", desc: "التوجه إلى فرع حيدرة - سيدي يحيى مصحوباً برمز الحجز والوثائق الورقية للمطابقة.", icon: Building2 },
                  { step: "02", title: "سداد الرسوم الأكاديمية", desc: "تسوية المبلغ (30,400 دج) نقداً لدى شباك الصندوق أو عبر بطاقة TPE أو تطبيق BaridiMob.", icon: CreditCard },
                  { step: "03", title: "استلام بطاقة الطالب", desc: "استلام بطاقة الطالب الممغنطة، دليل الطالب، والجدول الزمني النهائي المعتمد.", icon: GraduationCap },
                  { step: "04", title: "الانضمام لفوج التدريب", desc: "تفعيل حسابك في المنصة الرقمية والانضمام لمجموعة الفوج مع الأستاذ المشرف د. شنايدر.", icon: Users },
                ].map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-[#FAF5FC] border border-purple-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-lg text-[#F6CF57] bg-[#2D0C4E] w-8 h-8 rounded-xl flex items-center justify-center shadow-xs">
                        {item.step}
                      </span>
                      <item.icon className="w-5 h-5 text-purple-700" />
                    </div>
                    <h4 className="font-black text-xs text-[#2D0C4E]">{item.title}</h4>
                    <p className="text-[11px] text-gray-600 leading-relaxed font-medium">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-purple-100">
                <Link
                  href="/"
                  className="px-6 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold"
                >
                  العودة إلى الصفحة الرئيسية
                </Link>
                <Link
                  href="/login"
                  className="px-7 py-3 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] text-xs font-black shadow-md flex items-center gap-1.5"
                >
                  <span>الدخول إلى فضاء الطالب الأكاديمي</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>

            </div>

          </div>
        )}

        {/* 6. Footer Info Cards (مواقيت العمل، طرق الدفع، المساعدة - مطابقة للصورة 5) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          
          <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-2xs space-y-1">
            <span className="font-black text-xs text-[#2D0C4E] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#8957BD]" />
              <span>مواقيت عمل مكاتب التأطير:</span>
            </span>
            <p className="text-[11px] text-gray-600 leading-relaxed font-medium">
              استقبال الطلبة يومياً بالمقر من 08:00 إلى 18:30 ما عدا الجمعة، لتقديم الاستشارات وإجراء امتحانات تحديد المستوى.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-2xs space-y-1">
            <span className="font-black text-xs text-[#2D0C4E] flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <span>طرق الدفع المقبولة بالمقر:</span>
            </span>
            <p className="text-[11px] text-gray-600 leading-relaxed font-medium">
              الدفع نقداً بالصندوق، الدفع عن بعد عبر تطبيق BaridiMob، التحويل عبر الحساب الجاري CCP أو الصكوك البنكية.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-2xs space-y-1">
            <span className="font-black text-xs text-[#2D0C4E] flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-amber-600" />
              <span>المساعدة والاستفسارات الأكاديمية:</span>
            </span>
            <p className="text-[11px] text-gray-600 leading-relaxed font-medium font-mono" dir="ltr">
              +213 21 69 00 11 / contact@fasaha-institute.dz
            </p>
          </div>

        </div>

      </main>

      {/* التذييل الكامل الموحد - نفس تذييل الصفحة الرئيسية */}
      <Footer currentLang={currentLang} />

      {/* نافذة اختبار تحديد المستوى */}
      <LevelTestModal
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
        onStartEnrollment={() => setIsTestModalOpen(false)}
      />

    </div>
  );
}
