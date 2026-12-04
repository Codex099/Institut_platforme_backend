"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { 
  User, 
  GraduationCap, 
  Clock, 
  Building2, 
  FileCheck, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  Phone, 
  Mail, 
  Download, 
  LogOut, 
  Printer, 
  QrCode, 
  Check, 
  Hourglass, 
  CreditCard,
  BookOpen,
  ArrowRight
} from "lucide-react";
import { Lang } from "@/lib/i18n";

export default function StudentDashboardPage() {
  const router = useRouter();
  const [currentLang, setCurrentLang] = useState<Lang>("ar");
  const [loading, setLoading] = useState(true);
  
  // User & Student info
  const [userData, setUserData] = useState<any>({
    full_name: "الطالب المترشح",
    email: "",
    role: "student",
    branch_id: 1,
    branch_name: "فرع الشطية - الشلف",
  });

  const [studentFile, setStudentFile] = useState<any>({
    matricule: "REG-2025-7842",
    reservation_code: "FAS-2025-7842",
    track_name: "دبلوم اللغة الإنجليزية المعتمد (B2 Intermediate)",
    group_code: "GRP-ENG-B2",
    teacher_name: "أ. عبد القادر بن عيسى",
    schedule: "السبت والثلاثاء: 14:00 - 16:30",
    fee_amount: 18500,
    paid_amount: 0,
    payment_status: "unpaid", // unpaid / partial / paid
    doc_status: "under_review", // pending_upload / under_review / approved / rejected
    docs: [
      { name: "بطاقة التعريف الوطنية البيومترية", status: "submitted", label: "تم الإيداع (قيد التدقيق الإداري)" },
      { name: "الصورة الشمسية الرسمية", status: "submitted", label: "تم الإيداع (قيد التدقيق الإداري)" },
      { name: "الشهادة المدرسية / الدبلوم", status: "submitted", label: "تم الإيداع (قيد التدقيق الإداري)" },
      { name: "ترخيص الولي القانوني (إن وجد)", status: "optional", label: "مستوفى" }
    ]
  });

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("token");
    const storedName = localStorage.getItem("user_full_name");
    const storedEmail = localStorage.getItem("user_email");
    const storedBranch = localStorage.getItem("user_branch_name");
    const storedBranchId = localStorage.getItem("user_branch_id");
    const rawRole = localStorage.getItem("user_role_raw");

    if (storedName) {
      setUserData((prev: any) => ({
        ...prev,
        full_name: storedName,
        email: storedEmail || "",
        branch_name: storedBranch || prev.branch_name,
        branch_id: storedBranchId ? parseInt(storedBranchId) : prev.branch_id
      }));
    }

    // Try fetching me from API
    if (token) {
      fetch("/api/v1/auth/me", {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data && data.full_name) {
          setUserData(data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_full_name");
    localStorage.removeItem("user_role");
    localStorage.removeItem("user_role_raw");
    router.push("/login");
  };

  const printBon = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D0C4E] flex flex-col font-sans" dir="rtl">
      {/* Header */}
      <div className="no-print">
        <Header currentLang={currentLang} onLanguageChange={setCurrentLang} onOpenTestModal={() => {}} />
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-6">
        
        {/* Top Student Banner */}
        <div className="bg-gradient-to-r from-[#2D0C4E] to-[#4A1578] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 no-print">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#F6CF57] text-[#2D0C4E] flex items-center justify-center font-black text-2xl shadow-lg shrink-0">
              <User className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[#F6CF57] text-xs font-black">
                  فضاء الطالب الأكاديمي
                </span>
                <span className="text-xs text-purple-200 font-mono">
                  معرّف الملف: {studentFile.matricule}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black mt-1">
                مرحباً بك، {userData.full_name}
              </h1>
              <p className="text-xs text-purple-200 mt-1 flex items-center gap-2">
                <Building2 className="w-3.5 h-3.5" />
                <span>الفرع المعتمد: {userData.branch_name || "معهد الفصاحة الدولي"}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={printBon}
              className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-2 border border-white/20 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#F6CF57]" />
              <span>طباعة وصل الحجز (Bon)</span>
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-bold text-xs flex items-center gap-1.5 border border-rose-400/30 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        {/* 1. Suivi d'avancement de traitement de dossier (Stepper) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-6 no-print">
          <div className="border-b border-purple-100 pb-3">
            <h2 className="text-base sm:text-lg font-black text-[#2D0C4E] flex items-center gap-2">
              <Hourglass className="w-5 h-5 text-[#8957BD]" />
              <span>مخطط متابعة تقدّم معالجة الملف الأكاديمي (Traitement de dossier)</span>
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              تتبّع مراحل اعتماد ملفك الإداري لحظة بلحظة مع إدارة الفرع
            </p>
          </div>

          {/* Stepper Progress Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
            
            {/* Step 1: Completed */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  <Check className="w-4 h-4" />
                </span>
                <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  مكتمل 100%
                </span>
              </div>
              <h3 className="text-xs font-black text-emerald-950">1. التسجيل الأولي وOTP</h3>
              <p className="text-[11px] text-emerald-800 leading-relaxed font-medium">
                تم ملء الاستمارة والتحقق من الهوية الرقمية عبر البريد الإلكتروني بنجاح.
              </p>
            </div>

            {/* Step 2: Under Review (Current) */}
            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 shadow-xs space-y-2 relative">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-xs animate-pulse">
                  2
                </span>
                <span className="text-[10px] font-black text-amber-900 bg-amber-200 px-2 py-0.5 rounded-full animate-bounce">
                  قيد المعالجة ⏳
                </span>
              </div>
              <h3 className="text-xs font-black text-amber-950">2. تدقيق الوثائق بالإدارة</h3>
              <p className="text-[11px] text-amber-900 leading-relaxed font-medium">
                ملفك قيد المراجعة والتدقيق لدى أمانة الفرع لمطابقة الوثائق الرسمية.
              </p>
            </div>

            {/* Step 3: Upcoming */}
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 opacity-85">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center font-bold text-xs">
                  3
                </span>
                <span className="text-[10px] font-bold text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">
                  في الانتظار
                </span>
              </div>
              <h3 className="text-xs font-black text-gray-800">3. تسوية الرسوم (الفرع / بريدي)</h3>
              <p className="text-[11px] text-gray-600 leading-relaxed font-medium">
                سداد مصاريف الدورة لدى شباك الخزينة بالفرع أو عبر BaridiMob.
              </p>
            </div>

            {/* Step 4: Upcoming */}
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 opacity-85">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center font-bold text-xs">
                  4
                </span>
                <span className="text-[10px] font-bold text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">
                  في الانتظار
                </span>
              </div>
              <h3 className="text-xs font-black text-gray-800">4. استلام البطاقة والانطلاق</h3>
              <p className="text-[11px] text-gray-600 leading-relaxed font-medium">
                استلام بطاقة الطالب الممغنطة والانضمام لحصص الفوج المقررة.
              </p>
            </div>

          </div>

          {/* Admin alert banner */}
          <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
            <div className="text-xs text-purple-950 space-y-1">
              <div className="font-black">حالة الوثائق الإدارية المودعة:</div>
              <p className="leading-relaxed">
                تم استلام ملفك الإلكتروني لدى <strong>{userData.branch_name || "إدارة الفرع"}</strong> وهو قيد التحقق من طرف العون الإداري ومدير الفرع. ستصلك رسالة تأكيد رسمية فور انتهاء المعالجة.
              </p>
            </div>
          </div>
        </div>

        {/* 2. Compact Registration Slip ("Bon d'inscription") - Printable & Displayed */}
        <div className="bg-white rounded-3xl border-2 border-purple-200/90 shadow-md p-6 sm:p-7 space-y-5 print:border-none print:shadow-none print:p-0">
          
          <div className="flex items-center justify-between border-b border-purple-100 pb-3 no-print">
            <div>
              <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full">
                بطاقة الحجز المرجعية (Bon)
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#2D0C4E] mt-1">
                وصل الحجز المبدئي المصغر (Bon de Pré-inscription)
              </h3>
            </div>
            <button
              onClick={printBon}
              className="px-4 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black text-xs flex items-center gap-2 cursor-pointer shadow-sm transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تحميل وطباعة الوصل</span>
            </button>
          </div>

          {/* Actual Compact Voucher Card */}
          <div className="max-w-xl mx-auto bg-[#FCFAFD] border-2 border-purple-300 rounded-2xl p-5 shadow-xs text-xs space-y-4 print:max-w-none print:border-black print:rounded-none">
            
            {/* Header Voucher */}
            <div className="flex items-center justify-between border-b-2 border-purple-200 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#2D0C4E] text-[#F6CF57] flex items-center justify-center font-black text-lg">
                  ف
                </div>
                <div>
                  <h4 className="font-black text-sm text-[#2D0C4E]">معهد الفصاحة الدولي</h4>
                  <p className="text-[10px] text-gray-500 font-bold">{userData.branch_name || "فرع الشطية - الشلف"}</p>
                </div>
              </div>
              <div className="text-left">
                <span className="px-2.5 py-1 rounded-lg bg-[#2D0C4E] text-[#F6CF57] font-mono font-black text-xs block">
                  #{studentFile.reservation_code}
                </span>
                <span className="text-[10px] text-gray-500 block mt-0.5">صلاحية: 48 ساعة</span>
              </div>
            </div>

            {/* Candidate & Course Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs py-1">
              <div>
                <span className="text-[10px] text-gray-500 block">اسم الطالب:</span>
                <strong className="text-xs font-black text-[#2D0C4E] block">{userData.full_name}</strong>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">رقم التسجيل:</span>
                <strong className="text-xs font-mono font-black text-[#2D0C4E] block">{studentFile.matricule}</strong>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">الدورة والمستوى:</span>
                <strong className="text-xs font-bold text-purple-900 block">{studentFile.track_name}</strong>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">الفوج والمؤطر:</span>
                <strong className="text-xs font-bold text-gray-800 block">{studentFile.group_code} • {studentFile.teacher_name}</strong>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">التوقيت الأسبوعي:</span>
                <strong className="text-xs font-medium text-gray-700 block">{studentFile.schedule}</strong>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">المبلغ الإجمالي المستحق:</span>
                <strong className="text-xs font-mono font-black text-emerald-800 block">{studentFile.fee_amount.toLocaleString()} دج</strong>
              </div>
            </div>

            {/* QR Code & Barcode Compact Bar */}
            <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-purple-200">
              <div className="flex items-center gap-3">
                <QrCode className="w-12 h-12 text-[#2D0C4E]" />
                <div>
                  <span className="font-mono font-bold text-xs text-[#2D0C4E] block">{studentFile.reservation_code}</span>
                  <span className="text-[10px] text-gray-500 block">يقدم لشباك الاستقبال لتأكيد التسجيل النهائي</span>
                </div>
              </div>
              <div className="text-left text-[10px] text-emerald-800 font-bold bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                الحساب مفعّل ✓
              </div>
            </div>

            {/* Compact note without oversized signature spaces */}
            <div className="text-[10px] text-gray-500 text-center border-t border-purple-100 pt-2 font-medium">
              * هذا الوصل يعد إثباتاً رسمياً لحجز المقعد المبدئي، يرجى التوجه لفرع المعهد المختار لتثبيته ودفع المستحقات.
            </div>

          </div>

        </div>

        {/* 3. Action Cards (Contact Branch, Documents Uploaded) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 no-print">
          
          {/* Branch Contact Details */}
          <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-3">
            <h4 className="font-black text-sm text-[#2D0C4E] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-purple-700" />
              <span>معلومات التواصل مع فرعك المعتمد</span>
            </h4>
            <div className="text-xs space-y-2 text-gray-700 font-medium">
              <div className="flex items-center gap-2">
                <Building2 className="w-3.5 h-3.5 text-gray-500" />
                <span>المقر: {userData.branch_name || "فرع الشطية - الشلف"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-gray-500" />
                <span>الهاتف المباشر: <span className="font-mono font-bold">027 77 88 99 / 0550 12 34 56</span></span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-gray-500" />
                <span>أوقات الاستقبال: من السبت إلى الخميس (08:00 - 18:30)</span>
              </div>
            </div>
          </div>

          {/* Dossier Documents Status */}
          <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-3">
            <h4 className="font-black text-sm text-[#2D0C4E] flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-purple-700" />
              <span>الوثائق المرفوعة في الملف</span>
            </h4>
            <div className="space-y-1.5 text-xs">
              {studentFile.docs.map((doc: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-purple-50/50">
                  <span className="font-bold text-gray-800">{doc.name}</span>
                  <span className="text-[10px] font-black text-blue-900 bg-blue-100 px-2 py-0.5 rounded-md">
                    {doc.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </main>

      {/* Footer */}
      <div className="no-print">
        <Footer currentLang={currentLang} />
      </div>

    </div>
  );
}
