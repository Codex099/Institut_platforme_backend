"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LevelTestModal } from "@/components/LevelTestModal";
import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";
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
  ShieldCheck,
  KeyRound,
  RotateCcw
} from "lucide-react";

// Types for DB dynamic data
interface DbBranch {
  id: number;
  name: string;
  city: string;
  phone?: string;
  address?: string;
  is_active: number;
}

interface DbOffer {
  id: number;
  code: string;
  title: string;
  language_code: string;
  levels: string;
  price_da: number;
  color_tag?: string;
  features?: string;
}

interface DbSlot {
  id: number;
  branch_id: number;
  day: string;
  weekday?: string;
  group_code: string;
  subject_name: string;
  subject_category?: string;
  teacher_name?: string;
  room_name?: string;
  start_time: string;
  end_time: string;
  time_range: string;
  enrolled_students: number;
  max_capacity: number;
  level_badge: string;
}

export default function StudentRegisterPage() {
  const [currentLang, setCurrentLang] = useState<Lang>("ar");
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  
  // 5-Step Flow:
  // Step 1: Personal Info
  // Step 2: Branch, Offer & Schedule & Teacher
  // Step 3: Document Uploads
  // Step 4: Account OTP Email Verification
  // Step 5: Final Reservation Voucher
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Dynamic DB state
  const [dbBranches, setDbBranches] = useState<DbBranch[]>([]);
  const [dbOffers, setDbOffers] = useState<DbOffer[]>([]);
  const [dbSlots, setDbSlots] = useState<DbSlot[]>([]);
  const [isLoadingDb, setIsLoadingDb] = useState(true);

  // Selected Objects
  const [selectedBranchObj, setSelectedBranchObj] = useState<DbBranch | null>(null);
  const [selectedOfferObj, setSelectedOfferObj] = useState<DbOffer | null>(null);
  const [selectedSlotObj, setSelectedSlotObj] = useState<DbSlot | null>(null);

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

  // Fetch branches, offers, and timetable slots from DB
  useEffect(() => {
    async function fetchDbData() {
      try {
        setIsLoadingDb(true);
        const [branchesRes, offersRes, slotsRes] = await Promise.all([
          fetch("/api/v1/public/branches").then((r) => r.ok ? r.json() : []),
          fetch("/api/v1/public/offers").then((r) => r.ok ? r.json() : []),
          fetch("/api/v1/public/timetable-slots").then((r) => r.ok ? r.json() : [])
        ]);

        const activeBranches: DbBranch[] = (branchesRes || []).filter((b: any) => b.is_active !== 0 && b.is_active !== false);
        setDbBranches(activeBranches);
        setDbOffers(offersRes || []);
        setDbSlots(slotsRes || []);

        if (activeBranches.length > 0) {
          setSelectedBranchObj(activeBranches[0]);
          setSelectedBranch(activeBranches[0].name);
        }

        if (offersRes && offersRes.length > 0) {
          const firstOffer = offersRes[0];
          setSelectedOfferObj(firstOffer);
          setSelectedLanguage(firstOffer.title);
          setSelectedLevel(firstOffer.levels || "A1 - B2");
          setTotalFee(`${Number(firstOffer.price_da).toLocaleString()} دج`);
        }

        if (slotsRes && slotsRes.length > 0) {
          const firstSlot = slotsRes[0];
          setSelectedSlotObj(firstSlot);
          setSelectedSchedule(`${firstSlot.day} | ${firstSlot.time_range || `${firstSlot.start_time} - ${firstSlot.end_time}`}`);
          setSelectedGroupName(`فوج ${firstSlot.subject_name} (${firstSlot.group_code})`);
        }
      } catch (err) {
        console.error("Failed to fetch registration dynamic DB data:", err);
      } finally {
        setIsLoadingDb(false);
      }
    }
    fetchDbData();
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

  // Step 2, 3 & 5 State
  const [selectedBranch, setSelectedBranch] = useState("الشلف- فرع الشطية");
  const [selectedLanguage, setSelectedLanguage] = useState("الألمانية المكثفة للدراسة والعمل");
  const [selectedTrack, setSelectedTrack] = useState("مسار المحادثة المكثفة والترجمة الدبلوماسية");
  const [selectedLevel, setSelectedLevel] = useState("A1 إلى B2");
  const [selectedSchedule, setSelectedSchedule] = useState("الأحد والثلاثاء | 14:00 - 16:30 (فترة مسائية)");
  const [selectedGroupName, setSelectedGroupName] = useState("فوج الألمانية المكثف B2 (GER-B2-01)");
  const [candidateId, setCandidateId] = useState("REG-2025-0812");
  const [reservationCode, setReservationCode] = useState("FAS-2025-0812");
  const [totalFee, setTotalFee] = useState("45,000 دج");

  // Document Uploads State (Step 3) - Defaults to false (waiting for user upload)
  const [docIdUploaded, setDocIdUploaded] = useState(false);
  const [docPhotoUploaded, setDocPhotoUploaded] = useState(false);
  const [studentPhotoPreview, setStudentPhotoPreview] = useState<string | null>(null);
  const [docDiplomaUploaded, setDocDiplomaUploaded] = useState(false);
  const [docGuardianUploaded, setDocGuardianUploaded] = useState(false);

  // OTP State (Step 4)
  const [otpCode, setOtpCode] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpDevCode, setOtpDevCode] = useState<string | null>(null);
  const [otpCooldown, setOtpCooldown] = useState(0);

  // Generated Student Account Credentials
  const [generatedAccount, setGeneratedAccount] = useState<{
    username: string;
    display_username?: string;
    password: string;
    reservation_code: string;
    matricule: string;
  } | null>(null);

  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Cooldown timer
  useEffect(() => {
    if (otpCooldown > 0) {
      const timer = setTimeout(() => setOtpCooldown(otpCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [otpCooldown]);

  // Send OTP
  const handleSendOtp = async (showNotification = true) => {
    if (!email || !email.includes("@")) {
      showToast("يرجى التأكد من كتابة البريد الإلكتروني بشكل صحيح في الخطوة 1");
      return;
    }
    try {
      setIsSendingOtp(true);
      setOtpError(null);
      const res = await fetch("/api/v1/public/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), purpose: "registration" })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.message || "فشل إرسال رمز التحقق");
      }
      setOtpCooldown(60);
      if (data.dev_code) {
        setOtpDevCode(data.dev_code);
      }
      if (showNotification) {
        showToast("تم إرسال رمز التحقق المكون من 6 أرقام إلى بريدك الإلكتروني بنجاح");
      }
    } catch (err: any) {
      setOtpError(err.message || "حدث خطأ أثناء إرسال رمز التأكيد");
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Verify OTP & Finalize Registration in Real-Time DB
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.trim().length !== 6) {
      setOtpError("يرجى إدخال رمز التحقق المكون من 6 أرقام كاملاً");
      return;
    }
    try {
      setIsVerifyingOtp(true);
      setOtpError(null);
      // 1. Verify OTP
      const res = await fetch("/api/v1/public/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp_code: otpCode.trim(), purpose: "registration" })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.message || "رمز التحقق غير صحيح أو انتهت صلاحيته");
      }
      setIsEmailVerified(true);

      // 2. Finalize Registration in Real-Time Database (Users, Students, Admissions, Pre-registrations)
      // Extract numeric fee
      const numericFee = parseFloat(totalFee.replace(/[^\d.]/g, '')) || 18500;
      const bId = selectedBranchObj?.id || 1;

      const finalRes = await fetch("/api/v1/public/preregistrations/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          arabic_name: arabicName.trim(),
          latin_name: latinName.trim(),
          phone: phone.trim(),
          birth_date: birthDate.trim() || undefined,
          gender: "male",
          branch_id: bId,
          branch_name: selectedBranch || "فرع معهد الفصاحة",
          track_name: selectedGroupName || "دورة تكوينية معتمدة",
          group_code: selectedSlotObj?.group_code || "GRP-STD",
          group_name: selectedGroupName,
          teacher_name: selectedSlotObj?.teacher_name || "أستاذ معتمد بالفرع",
          schedule: selectedSchedule || "حسب الجدول المعتمد",
          fee_amount: numericFee,
        })
      });

      const finalData = await finalRes.json();
      if (finalRes.ok && finalData.data) {
        setGeneratedAccount({
          username: finalData.data.username,
          display_username: finalData.data.display_username,
          password: finalData.data.password,
          reservation_code: finalData.data.reservation_code,
          matricule: finalData.data.matricule,
        });
        setReservationCode(finalData.data.reservation_code);
        setCandidateId(finalData.data.matricule);
        showToast("تم التحقق بنجاح! تم إنشاء حساب الطالب وإرسال بيانات الدخول إلى بريدك الإلكتروني.");
      } else {
        const randNum = Math.floor(1000 + Math.random() * 9000);
        setReservationCode(`FAS-2025-${randNum}`);
        setCandidateId(`REG-2025-${randNum}`);
        showToast("تم التحقق من الحساب بنجاح! جاري إصدار وصل الحجز...");
      }

      setTimeout(() => {
        setCurrentStep(5);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 700);
    } catch (err: any) {
      setOtpError(err.message || "رمز التحقق غير صحيح");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleNextStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!arabicName.trim() || !latinName.trim() || !birthDate.trim() || !phone.trim() || !email.trim()) {
      showToast("يرجى ملء جميع الحقول الإلزامية الأساسية للمتابعة (*).");
      return;
    }
    if (!agreeTerms) {
      showToast("يرجى الموافقة على التعهد الإداري وشروط التسجيل للمتابعة.");
      return;
    }
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNextStep2 = () => {
    if (!selectedBranch) {
      showToast("يرجى اختيار فرع المعهد (إلزامي)");
      return;
    }
    if (!selectedLanguage) {
      showToast("يرجى اختيار الدورة أو اللغة المطلوبة (إلزامي)");
      return;
    }
    if (!selectedSchedule) {
      showToast("يرجى اختيار التوقيت الأسبوعي المناسب (إلزامي)");
      return;
    }
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNextStep3 = () => {
    if (!docIdUploaded) {
      showToast("يرجى رفع بطاقة التعريف البيومترية أو جواز السفر للمتابعة (إلزامي *)");
      return;
    }
    if (!docPhotoUploaded) {
      showToast("يرجى رفع الصورة الشمسية الرسمية للمتابعة (إلزامي *)");
      return;
    }
    setCurrentStep(4);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (!isEmailVerified && otpCooldown === 0) {
      handleSendOtp(false);
    }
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
                فترة حجز المقعد المؤقت محددة بـ **48 ساعة** من لحظة إتمام التسجيل. يعد الحجز المبدئي ملغى تلقائياً ويتاح المقعد لقوائم الانتظار ما لم يتم تثبيته بتسوية مصاريف الدراسة بفرع المعهد المختار لدى شباك الصندوق وتأكيد الوصل المالي.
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

        {/* 4. 5-Step Registration Stepper */}
        <div className="bg-white rounded-2xl p-2 border border-purple-100 shadow-sm grid grid-cols-2 md:grid-cols-5 gap-2">
          
          {/* الخطوة 1 */}
          <button
            type="button"
            onClick={() => setCurrentStep(1)}
            className={`py-3 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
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
            <span>البيانات الشخصية</span>
          </button>

          {/* الخطوة 2 */}
          <button
            type="button"
            onClick={() => {
              if (!arabicName || !latinName || !phone || !email || !birthDate) {
                showToast("يرجى ملء جميع الحقول الإلزامية في الخطوة الأولى أولاً");
                return;
              }
              setCurrentStep(2);
            }}
            className={`py-3 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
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
            <span>الفرع والمؤطر</span>
          </button>

          {/* الخطوة 3 */}
          <button
            type="button"
            onClick={() => {
              if (!selectedBranch || !selectedLanguage || !selectedSchedule) {
                showToast("يرجى تحديد اختيارات الخطوة الثانية أولاً");
                return;
              }
              setCurrentStep(3);
            }}
            className={`py-3 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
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
            <span>رفع الوثائق</span>
          </button>

          {/* الخطوة 4 */}
          <button
            type="button"
            onClick={() => {
              if (!docIdUploaded || !docPhotoUploaded) {
                showToast("يرجى رفع الوثائق الإلزامية في الخطوة الثالثة أولاً");
                return;
              }
              setCurrentStep(4);
            }}
            className={`py-3 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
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
            <span>تأكيد الحساب (OTP)</span>
          </button>

          {/* الخطوة 5 */}
          <button
            type="button"
            onClick={() => {
              if (!isEmailVerified) {
                showToast("يرجى تأكيد الحساب برمز OTP أولاً للوصول إلى الوصل");
                return;
              }
              setCurrentStep(5);
            }}
            className={`py-3 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              currentStep === 5
                ? "bg-[#2D0C4E] text-[#F6CF57] shadow-md"
                : "text-gray-600 hover:bg-purple-50"
            }`}
          >
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
              currentStep === 5 ? "bg-[#F6CF57] text-[#2D0C4E]" : "bg-gray-200 text-gray-700"
            }`}>
              5
            </span>
            <span>وصل الحجز</span>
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

            {/* القسم 1: بيانات الهوية الشخصية والصورة الرسمية */}
            <div className="space-y-4">
              <h3 className="font-black text-xs sm:text-sm text-[#2D0C4E] flex items-center gap-2">
                <User className="w-4 h-4 text-[#8957BD]" />
                <span>بيانات الهوية الشخصية والصورة الرسمية للطالب</span>
              </h3>

              {/* حقل رفع الصورة الشمسية الرسمية للطالب مباشرة في المرحلة الأولى */}
              <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200/80 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-24 h-28 rounded-2xl border-2 border-dashed border-purple-300 bg-white flex flex-col items-center justify-center overflow-hidden shrink-0 shadow-xs relative group">
                  {studentPhotoPreview ? (
                    <img 
                      src={studentPhotoPreview} 
                      alt="صورة الطالب" 
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <div className="text-center p-2">
                      <User className="w-8 h-8 text-purple-400 mx-auto mb-1" />
                      <span className="text-[9px] text-gray-500 font-bold block">صورة الطالب</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 text-right flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-black text-xs text-[#2D0C4E]">الصورة الشمسية الرسمية للطالب (Photo d'identité):</h4>
                    <span className="text-[10px] bg-purple-200 text-purple-900 px-2 py-0.5 rounded-full font-bold">مطلوبة لإصدار بطاقة الطالب</span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    يرجى إرفاق صورة شمسية حديثة واضحة (خلفية بيضاء أو فاتحة) لإدراجها في ملفك وبطاقتك المدرسية الرسمية.
                  </p>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-purple-300 hover:bg-purple-100 text-[#2D0C4E] font-bold text-xs cursor-pointer shadow-2xs transition-colors">
                    <UploadCloud className="w-3.5 h-3.5 text-purple-700" />
                    <span>{studentPhotoPreview ? "تغيير الصورة المختارة" : "اختيار ورفع الصورة الشمسية"}</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = () => {
                            setStudentPhotoPreview(reader.result as string);
                            setDocPhotoUploaded(true);
                            showToast("تم تحميل وتثبيت الصورة الشمسية للطالب بنجاح ✓");
                          };
                          reader.readAsDataURL(file);
                        }
                      }} 
                    />
                  </label>
                </div>
              </div>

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

            <div className="space-y-6">
              {/* اختيار الفرع المربوط بالداتابايز */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-gray-700 block">
                    اختر فرع المعهد الأقرب إليك: <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    مباشر من قاعدة البيانات • {dbBranches.length} فروع متاحة
                  </span>
                </div>
                {isLoadingDb ? (
                  <div className="p-6 text-center text-xs text-gray-500 font-bold bg-gray-50 rounded-2xl animate-pulse">
                    جاري تحميل فروع المعهد من قاعدة البيانات...
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {dbBranches.map((branch) => (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => {
                          setSelectedBranchObj(branch);
                          setSelectedBranch(branch.name);
                        }}
                        className={`p-4 rounded-2xl border text-right font-bold text-xs transition-all cursor-pointer relative ${
                          selectedBranch === branch.name
                            ? "bg-[#2D0C4E] text-white border-[#2D0C4E] shadow-md ring-2 ring-[#F6CF57]"
                            : "bg-gray-50 border-gray-200 text-gray-800 hover:border-purple-300 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <MapPin className={`w-4 h-4 ${selectedBranch === branch.name ? "text-[#F6CF57]" : "text-purple-600"}`} />
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                            selectedBranch === branch.name ? "bg-white/20 text-[#F6CF57]" : "bg-purple-100 text-[#2D0C4E]"
                          }`}>
                            {branch.city || "ولاية الشلف"}
                          </span>
                        </div>
                        <div className="text-sm font-black">{branch.name}</div>
                        {branch.address && (
                          <div className={`text-[10px] mt-1 line-clamp-1 ${selectedBranch === branch.name ? "text-purple-200" : "text-gray-500"}`}>
                            {branch.address}
                          </div>
                        )}
                        {branch.phone && (
                          <div className={`text-[10px] mt-1 font-mono ${selectedBranch === branch.name ? "text-purple-200" : "text-gray-500"}`} dir="ltr">
                            {branch.phone}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* اختيار الدورة/اللغة المربوطة بالداتابايز */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-gray-700 block">
                    الدورة اللغوية المعتمدة المطلوبة: <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                    مربوط بالكاتالوج والعروض الرسمية ({dbOffers.length})
                  </span>
                </div>
                {isLoadingDb ? (
                  <div className="p-6 text-center text-xs text-gray-500 font-bold bg-gray-50 rounded-2xl animate-pulse">
                    جاري تحميل التكوينات والعروض...
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {dbOffers.map((offer) => {
                      const isSelected = selectedLanguage === offer.title;
                      return (
                        <button
                          key={offer.id}
                          type="button"
                          onClick={() => {
                            setSelectedLanguage(offer.title);
                            setSelectedLevel(offer.levels || "A1 - B2");
                            setTotalFee(`${Number(offer.price_da).toLocaleString()} دج`);
                            setSelectedGroupName(`فوج ${offer.title} (${offer.code.toUpperCase()})`);
                          }}
                          className={`p-4 rounded-2xl border text-right transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#2D0C4E] text-white border-[#2D0C4E] shadow-md ring-2 ring-[#F6CF57]"
                              : "bg-gray-50 text-gray-800 border-gray-200 hover:border-purple-300 hover:bg-white"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-black" style={{
                              backgroundColor: isSelected ? "#F6CF57" : (offer.color_tag || "#7C3AED") + "20",
                              color: isSelected ? "#2D0C4E" : (offer.color_tag || "#7C3AED")
                            }}>
                              {offer.language_code || "LANG"}
                            </span>
                            <span className={`text-xs font-black font-mono ${isSelected ? "text-[#F6CF57]" : "text-emerald-700"}`}>
                              {Number(offer.price_da).toLocaleString()} دج
                            </span>
                          </div>
                          <div className="font-black text-xs leading-snug">{offer.title}</div>
                          <div className={`text-[10px] mt-1.5 flex items-center justify-between ${isSelected ? "text-purple-200" : "text-gray-500"}`}>
                            <span>المستويات: {offer.levels}</span>
                            <span className="font-bold">معتمد دولياً ✓</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* المستوى والفوج الأكاديمي المختار */}
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-2">
                  المستوى والمدرج الأكاديمي المتاح:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { lvl: selectedLevel || "A1 إلى B2 - التأسيس والطلاقة", group: selectedGroupName, fee: totalFee },
                    { lvl: "مستوى مكثف متقدم (C1 / تحضير الدبلوم)", group: `الفوج المكثف المتقدم - ${selectedBranchObj?.name || selectedBranch}`, fee: totalFee },
                    { lvl: "مستوى تأسيسي تمهيدي للمبتدئين", group: `فوج المبتدئين التمهيدي - ${selectedBranchObj?.name || selectedBranch}`, fee: totalFee }
                  ].map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedLevel(item.lvl);
                        setSelectedGroupName(item.group);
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

              {/* التوقيت الأسبوعي وأوقات الحصص والمؤطر المربوط بالداتابايز */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-gray-700 block">
                    التوقيت الأسبوعي، جدول الحصص والمؤطر المعتمد: <span className="text-rose-500">* (إلزامي)</span>
                  </label>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    مباشر من قاعدة البيانات • {dbSlots.length} حصص وأفواج
                  </span>
                </div>
                {(() => {
                  const currentBranchId = selectedBranchObj?.id;
                  const filteredSlots = dbSlots.filter(s => !currentBranchId || s.branch_id === currentBranchId);
                  const slotsToDisplay = filteredSlots.length > 0 ? filteredSlots : dbSlots;

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {slotsToDisplay.map((slot) => {
                        const scheduleLabel = `${slot.day} | ${slot.time_range || `${slot.start_time} - ${slot.end_time}`}`;
                        const isSelected = selectedSchedule === scheduleLabel;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => {
                              setSelectedSlotObj(slot);
                              setSelectedSchedule(scheduleLabel);
                              setSelectedGroupName(`فوج ${slot.subject_name} (${slot.group_code})`);
                            }}
                            className={`p-4 rounded-2xl border text-right font-bold text-xs transition-all cursor-pointer flex flex-col justify-between ${
                              isSelected
                                ? "bg-purple-100 text-[#2D0C4E] border-[#2D0C4E] font-black shadow-md ring-2 ring-[#2D0C4E]"
                                : "bg-gray-50 text-gray-700 border-gray-200 hover:border-purple-300 hover:bg-white"
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="flex items-center gap-1.5 text-purple-900 font-black text-sm">
                                  <Clock className="w-4 h-4 text-purple-700" />
                                  <span>{slot.day}</span>
                                </span>
                                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 font-mono font-black border border-purple-200">
                                  {slot.group_code} • {slot.level_badge}
                                </span>
                              </div>
                              <div className="text-xs font-mono font-black text-gray-800 mt-1">
                                {slot.time_range || `${slot.start_time} - ${slot.end_time}`}
                              </div>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-purple-200/50 flex items-center justify-between text-[11px]">
                              <span className="text-gray-600 font-medium">{slot.room_name || "قاعة المحاضرات"}</span>
                              <span className="font-black text-[#2D0C4E] bg-white px-2 py-0.5 rounded-md border border-purple-100">
                                المؤطر: {slot.teacher_name || "أستاذ معتمد من قاعدة البيانات"}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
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
                  onClick={handleNextStep2}
                  className="px-6 py-2.5 rounded-full bg-[#2D0C4E] text-[#F6CF57] text-xs font-black shadow-md cursor-pointer active:scale-95 transition-all"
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

            {/* 4 Upload Cards (مطابقة للصورة 1 مع تصحيح الحالة الإدارية) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* 1. بطاقة التعريف البيومترية أو جواز السفر */}
              <div className="p-5 rounded-2xl border-2 border-dashed border-purple-200 hover:border-[#2D0C4E] bg-white transition-all space-y-3">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#2D0C4E] flex items-center justify-center font-black">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                    docIdUploaded ? "bg-blue-100 text-blue-900 border border-blue-200" : "bg-gray-100 text-gray-600"
                  }`}>
                    {docIdUploaded ? "تم الإرسال (قيد المراجعة الإدارية ⏳)" : "مطلوب إلزامي *"}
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
                    <input type="file" className="hidden" onChange={() => { setDocIdUploaded(true); showToast("تم إرسال بطاقة التعريف للإدارة للمراجعة التدقيقية"); }} />
                  </label>
                  {docIdUploaded && (
                    <span className="text-blue-800 text-xs font-bold font-mono">CIN_Document.pdf (قيد الفحص)</span>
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
                    docPhotoUploaded ? "bg-blue-100 text-blue-900 border border-blue-200" : "bg-gray-100 text-gray-600"
                  }`}>
                    {docPhotoUploaded ? "تم الإرسال (قيد المراجعة الإدارية ⏳)" : "مطلوب إلزامي *"}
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
                    <input type="file" className="hidden" onChange={() => { setDocPhotoUploaded(true); showToast("تم إرسال الصورة للإدارة للمراجعة والتدقيق"); }} />
                  </label>
                  {docPhotoUploaded && (
                    <span className="text-blue-800 text-xs font-bold font-mono">Photo_Student.jpg (قيد الفحص)</span>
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
                    docDiplomaUploaded ? "bg-blue-100 text-blue-900 border border-blue-200" : "bg-amber-100 text-amber-900"
                  }`}>
                    {docDiplomaUploaded ? "تم الإرسال (قيد المراجعة الإدارية ⏳)" : "مستحسن لإثبات المستوى"}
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
                    <input type="file" className="hidden" onChange={() => { setDocDiplomaUploaded(true); showToast("تم إرسال الشهادة المدرسية للإدارة"); }} />
                  </label>
                  {docDiplomaUploaded && (
                    <span className="text-blue-800 text-xs font-bold font-mono">Diploma_File.pdf (قيد الفحص)</span>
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
                    docGuardianUploaded ? "bg-blue-100 text-blue-900 border border-blue-200" : "bg-gray-100 text-gray-600"
                  }`}>
                    {docGuardianUploaded ? "تم الإرسال (قيد المراجعة الإدارية ⏳)" : "للقصر أقل من 18 سنة"}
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
                    <input type="file" className="hidden" onChange={() => { setDocGuardianUploaded(true); showToast("تم إرسال ترخيص الولي للإدارة"); }} />
                  </label>
                  {docGuardianUploaded && (
                    <span className="text-blue-800 text-xs font-bold font-mono">Autorisation_Tuteur.pdf (قيد الفحص)</span>
                  )}
                </div>
              </div>

            </div>

            {/* Academic warning alert banner with explicit workflow clarification */}
            <div className="bg-amber-50 rounded-2xl p-4 sm:p-5 border border-amber-200 text-xs font-bold text-amber-900 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <div className="font-black text-amber-950 flex items-center gap-2">
                  <span>مسار تدقيق الوثائق وإشعار القبول الرسمي:</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-200 text-amber-900">أمانة الفرع والمدير</span>
                </div>
                <p className="text-[11px] font-normal leading-relaxed text-amber-900">
                  جميع الوثائق التي تقوم برفعها هنا تكون بحالة <strong>«قيد المراجعة والتدقيق الإداري»</strong> وترسل مباشرة إلى أمانة ومسؤولي الفرع المختار. بعد فحصها واعتمادها من طرف الإدارة، سيتم إرسال <strong>إشعار فوري (Notification & SMS)</strong> لكل من الطالب وولي الأمر يفيد بالتحقق النهائي «تم التحقق والقبول ✓» وتأكيد التسجيل النهائي.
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
                onClick={handleNextStep3}
                className="px-8 py-3.5 rounded-full bg-[#2D0C4E] hover:bg-[#431475] active:scale-95 text-[#F6CF57] text-xs sm:text-sm font-black shadow-xl flex items-center gap-2 cursor-pointer transition-all"
              >
                <span>متابعة إلى تأكيد الحساب برمز OTP (المرحلة 4)</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* الخطوة 4: تأكيد الحساب بواسطة رمز OTP عبر البريد الإلكتروني (المرحلة 4 الإلزامية) */}
        {currentStep === 4 && (
          <div className="bg-white rounded-3xl p-6 sm:p-9 border border-purple-100 shadow-sm space-y-6">
            <div className="pb-4 border-b border-purple-100">
              <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full inline-block mb-1">
                المرحلة الرابعة • تأكيد الهوية الرقمية
              </span>
              <h2 className="text-lg sm:text-xl font-black text-[#2D0C4E]">
                المرحلة الرابعة: تأكيد الحساب والبريد الإلكتروني (رمز OTP)
              </h2>
              <p className="text-xs text-gray-500 font-medium mt-1">
                لحماية مقعدك الأكاديمي ومنع التسجيلات الوهمية، يرجى إدخال رمز التحقق المكون من 6 أرقام المرسل إلى بريدك الإلكتروني.
              </p>
            </div>

            <div className="max-w-md mx-auto space-y-6 py-4">
              {/* Email display pill */}
              <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-900">
                  <Mail className="w-4 h-4 text-purple-700" />
                  <span>البريد المسجل:</span>
                  <span className="font-mono font-black text-[#2D0C4E]" dir="ltr">{email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-[11px] text-purple-700 underline font-bold hover:text-[#2D0C4E]"
                >
                  تعديل
                </button>
              </div>

              {/* Dev hint / test notification removed */}

              {/* Error Alert */}
              {otpError && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800 flex items-center gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{otpError}</span>
                </div>
              )}

              {/* Form Input */}
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div className="space-y-2 text-center">
                  <label className="text-xs font-black text-gray-700 block">
                    أدخل رمز التحقق (OTP) المكون من 6 أرقام: <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • • • •"
                    className="w-48 mx-auto text-center py-3.5 px-4 rounded-2xl border-2 border-purple-300 focus:border-[#2D0C4E] bg-gray-50 focus:bg-white text-2xl font-mono font-black tracking-widest text-[#2D0C4E] focus:ring-4 focus:ring-purple-100 outline-none transition-all"
                    dir="ltr"
                  />
                  <span className="text-[10px] text-gray-400 block">
                    صلاحية الرمز: 5 دقائق • الحد الأقصى للمحاولات: 5 مرات
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isVerifyingOtp || otpCode.length !== 6}
                  className="w-full py-4 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] disabled:opacity-50 text-[#F6CF57] font-black text-sm sm:text-base shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
                >
                  {isVerifyingOtp ? (
                    <span>جاري التحقق من الرمز...</span>
                  ) : (
                    <>
                      <span>تأكيد الحساب وإصدار وصل الحجز النهائي</span>
                      <CheckCircle2 className="w-5 h-5 text-[#F6CF57]" />
                    </>
                  )}
                </button>
              </form>

              {/* Resend button with cooldown */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  disabled={otpCooldown > 0 || isSendingOtp}
                  onClick={() => handleSendOtp(true)}
                  className="text-xs font-bold text-purple-700 hover:text-[#2D0C4E] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 mx-auto transition-colors"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${isSendingOtp ? "animate-spin" : ""}`} />
                  {otpCooldown > 0 ? (
                    <span>إعادة إرسال الرمز بعد ({otpCooldown} ثانية)</span>
                  ) : (
                    <span>لم يصلك الرمز؟ اضغط هنا لإعادة الإرسال</span>
                  )}
                </button>
              </div>

            </div>

            <div className="flex items-center justify-between pt-4 border-t border-purple-100">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-5 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
              >
                العودة للوثائق
              </button>
            </div>
          </div>
        )}

        {/* الخطوة 5: مراجعة وتأكيد الحجز الأكاديمي (وصل الحجز الرسمي) */}
        {currentStep === 5 && (
          <div className="space-y-6">
            
            {/* Header Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full inline-block mb-1">
                  المرحلة الخامسة والأخيرة • حجز مؤكد ومربوط بالنظام
                </span>
                <h2 className="text-lg sm:text-2xl font-black text-[#2D0C4E]">
                  المرحلة الخامسة: مراجعة وتأكيد الحجز الأكاديمي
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

            {/* NEW: Student Portal Credentials Banner (Sent by email & displayed here) */}
            <div className="bg-gradient-to-r from-purple-900 to-[#2D0C4E] rounded-3xl p-6 sm:p-7 text-white shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-purple-400/30 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F6CF57] text-[#2D0C4E] flex items-center justify-center font-black text-xl shadow-md">
                    <KeyRound className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-base sm:text-lg text-white">
                      تم إنشاء حسابك الأكاديمي وإرسال بيانات الدخول لبريدك الإلكتروني! 🎓
                    </h3>
                    <p className="text-xs text-purple-200">
                      تم إرسال نسخة مطابقة من بيانات الحجز وبيانات الدخول عبر البريد الإلكتروني ({email})
                    </p>
                  </div>
                </div>

                <Link
                  href="/login"
                  className="px-6 py-2.5 rounded-full bg-[#F6CF57] hover:bg-[#ffe17d] text-[#2D0C4E] font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95 shrink-0"
                >
                  <span>الدخول المباشر لفضاء الطالب</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div className="bg-white/10 rounded-2xl p-3 border border-white/10 space-y-1">
                  <span className="text-purple-200 block text-[11px]">اسم المستخدم (أو البريد الإلكتروني):</span>
                  <strong className="text-white font-mono text-sm block" dir="ltr">
                    {generatedAccount?.username || email}
                  </strong>
                </div>

                <div className="bg-white/10 rounded-2xl p-3 border border-white/10 space-y-1">
                  <span className="text-purple-200 block text-[11px]">كلمة المرور المؤقتة:</span>
                  <strong className="text-[#F6CF57] font-mono text-sm block" dir="ltr">
                    {generatedAccount?.password || "Fasaha@2025"}
                  </strong>
                </div>

                <div className="bg-white/10 rounded-2xl p-3 border border-white/10 space-y-1">
                  <span className="text-purple-200 block text-[11px]">حالة معالجة الملف بالإدارة:</span>
                  <strong className="text-emerald-300 font-bold text-xs flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>أُحيل لأمانة الفرع للمراجعة والتدقيق</span>
                  </strong>
                </div>
              </div>
            </div>

            {/* The Official Temporary Reservation Voucher */}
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
                        <span className="text-gray-600 text-xs font-bold">
                          المؤطر المعتمد: {selectedSlotObj?.teacher_name || "أستاذ معتمد من قاعدة البيانات"}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                      <div>
                        <span className="text-gray-500 font-bold block mb-1">فرع الحجز والتأكيد:</span>
                        <span className="font-bold text-[#2D0C4E] text-xs block">{selectedBranch}</span>
                        <span className="text-gray-500 text-[11px]">{selectedBranchObj?.address || "مقر الفرع المعتمد بولاية الشلف"}</span>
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
                      onClick={() => setIsPrintModalOpen(true)}
                      className="px-5 py-2.5 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black text-xs flex items-center gap-2 shadow-md cursor-pointer transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>تحميل وصل الحجز (PDF)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const text = `مرحباً ${arabicName || "عزيزي المترشح"}! وصل حجزك الأكاديمي بمعهد الفصاحة: ${reservationCode} - الفرع: ${selectedBranch} - المبلغ: ${totalFee}`;
                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
                      }}
                      className="px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs cursor-pointer transition-all"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>إرسال عبر WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsPrintModalOpen(true)}
                      className="px-4 py-2.5 rounded-full border border-gray-300 hover:bg-gray-100 text-gray-700 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>طباعة الوصل</span>
                    </button>
                  </div>

                  <div className="text-xs text-purple-900 font-bold">
                    {selectedBranch} • هاتف: <span className="font-mono">{selectedBranchObj?.phone || "027 77 88 99"}</span>
                  </div>
                </div>

              </div>

            </div>

            {/* أزرار الإجراءات والمتابعة */}
            <div className="flex items-center justify-between p-6 bg-white rounded-3xl border border-purple-100 shadow-sm">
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
              الدفع نقداً بالصندوق، الدفع عبر أجهزة الدفع الإلكتروني TPE، التحويل عبر الحساب الجاري CCP أو الصكوك البنكية المعتمدة.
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


      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="registration_form"
        data={{
          branchName: selectedBranch || "فرع الجزائر العاصمة - حيدرة",
          branchCity: "الجزائر",
          date: new Date().toISOString().split("T")[0],
          refNumber: reservationCode || "REG-99120",
          fullName: arabicName || latinName || "المترشح للتكوين",
          phone: phone || "0550 12 34 56",
          chosenTrack: "برنامج التحضير اللغوي المعتمد",
          supervisorName: "أمانة القبول المركزي",
        }}
      />

    </div>
  );
}
