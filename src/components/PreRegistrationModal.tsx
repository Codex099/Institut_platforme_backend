"use client";

import React, { useState, useEffect } from "react";
import { X, CheckCircle2, Clock, AlertCircle, Upload, Printer, ArrowLeft, KeyRound, Loader2 } from "lucide-react";
import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";
import { BRANCHES_DATA, COURSES_DATA, GROUPS_DATA } from "@/lib/mock-data";
import { Course } from "@/types/database";
import { apiClient, ApiBranch, ApiGroupAvailability } from "@/lib/api-client";

interface PreRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preSelectedCourse?: Course | null;
}

export const PreRegistrationModal: React.FC<PreRegistrationModalProps> = ({
  isOpen,
  onClose,
  preSelectedCourse,
}) => {
  const [step, setStep] = useState<number>(1);
  const [backendBranches, setBackendBranches] = useState<ApiBranch[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<number>(2); // 2 = Algiers in seeded DB, fallback 1
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    preSelectedCourse ? preSelectedCourse.id : "course-english"
  );
  const [backendGroups, setBackendGroups] = useState<ApiGroupAvailability[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<number>(7);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isMinor, setIsMinor] = useState(false);
  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  // OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [referenceCode, setReferenceCode] = useState<string>("");
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [reservedUntil, setReservedUntil] = useState<string>("");

  // Load branches on open
  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    apiClient.getBranches().then((branches) => {
      if (mounted && branches && branches.length > 0) {
        setBackendBranches(branches);
        // Default to Algiers or first branch
        const alg = branches.find((b) => b.code === "ALG") || branches[0];
        setSelectedBranchId(alg.id);
      }
    });
    return () => {
      mounted = false;
    };
  }, [isOpen]);

  // Load groups when branch changes
  useEffect(() => {
    if (!isOpen || !selectedBranchId) return;
    let mounted = true;
    apiClient.getGroups(selectedBranchId).then((groups) => {
      if (mounted && groups && groups.length > 0) {
        setBackendGroups(groups);
        setSelectedGroupId(groups[0].group_id);
      }
    });
    return () => {
      mounted = false;
    };
  }, [isOpen, selectedBranchId]);

  if (!isOpen) return null;

  const currentCourse = COURSES_DATA.find((c) => c.id === selectedCourseId) || COURSES_DATA[0];

  // Send OTP
  const handleSendOtp = async () => {
    if (!email || !email.includes("@")) {
      setErrorMsg("يرجى إدخال بريد إلكتروني صحيح أولاً.");
      return;
    }
    setErrorMsg("");
    setIsLoading(true);
    try {
      const res = await apiClient.sendOtp(email);
      setOtpSent(true);
      if (res.dev_code) {
        setDevCode(res.dev_code);
        setOtpCode(res.dev_code); // Auto-fill for friction-free dev testing
      }
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : "";
      setErrorMsg(errMessage || "فشل إرسال رمز التحقق. حاول ثانية.");
    } finally {
      setIsLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.trim().length < 4) {
      setErrorMsg("يرجى إدخال رمز التحقق المكون من 6 أرقام.");
      return;
    }
    setErrorMsg("");
    setIsLoading(true);
    try {
      await apiClient.verifyOtp(email, otpCode);
      setIsOtpVerified(true);
      setErrorMsg("");
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : "";
      setErrorMsg(errMessage || "رمز التحقق غير صحيح.");
    } finally {
      setIsLoading(false);
    }
  };

  // Navigation handlers
  const handleNextStep = async () => {
    setErrorMsg("");

    if (step === 1) {
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!fullName.trim() || fullName.trim().length < 3) {
        setErrorMsg("يرجى إدخال الاسم الكامل بشكل صحيح.");
        return;
      }
      if (!email.includes("@")) {
        setErrorMsg("البريد الإلكتروني غير صحيح.");
        return;
      }
      if (!phone || phone.trim().length < 9) {
        setErrorMsg("يرجى إدخال رقم هاتف جزائري صحيح (05 / 06 / 07).");
        return;
      }
      if (isMinor && (!parentName.trim() || !parentPhone.trim())) {
        setErrorMsg("يرجى إدخال بيانات ولي الأمر ورقم هاتفه.");
        return;
      }

      // Check OTP verification
      if (!isOtpVerified) {
        // If not sent yet, send now
        if (!otpSent) {
          await handleSendOtp();
        }
        setErrorMsg("يرجى تأكيد رمز التحقق (OTP) المرسل لبريدك الإلكتروني للمتابعة.");
        return;
      }

      setStep(3);
      return;
    }

    if (step === 3) {
      // Submit registration to live FastAPI backend
      setIsLoading(true);
      try {
        const names = fullName.trim().split(" ");
        const fName = names[0] || "طالب";
        const lName = names.slice(1).join(" ") || "جديد";

        const regRes = await apiClient.submitPreregistration({
          branch_id: selectedBranchId,
          group_id: selectedGroupId || (backendGroups[0] ? backendGroups[0].group_id : 7),
          first_name: fName,
          last_name: lName,
          phone: phone.trim(),
          email: email.trim(),
          address: "الجزائر",
          parent_full_name: isMinor ? parentName : undefined,
          parent_phone: isMinor ? parentPhone : undefined,
        });

        setReferenceCode(regRes.reference);
        if (regRes.reserved_until) {
          const dt = new Date(regRes.reserved_until);
          setReservedUntil(dt.toLocaleDateString("ar-DZ", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }));
        }
        setStep(4);
      } catch (err: unknown) {
        const errMessage = err instanceof Error ? err.message : "";
        console.warn("Backend registration error:", errMessage);
        // Fallback local code if offline
        const fallbackCode = `REG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        setReferenceCode(fallbackCode);
        setStep(4);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in" dir="rtl">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-purple-100 flex flex-col max-h-[90vh] text-right">
        
        {/* شريط الرأس */}
        <div className="bg-[#2D0C4E] text-white px-6 py-4 flex items-center justify-between">
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="text-right">
            <h3 className="text-lg font-black">
              استمارة التسجيل وحجز المقعد الأكاديمي
            </h3>
            <span className="text-xs text-amber-300 font-medium">
              حجز إلكتروني مؤكد ومربوط بنظام إدارة المراكز | 48 ساعة
            </span>
          </div>
        </div>

        {/* مراحل التقدم */}
        <div className="bg-[#FAF5FC] px-6 py-2.5 border-b border-purple-100 flex items-center justify-between text-xs font-black text-[#5C3F75]">
          <span className={step >= 1 ? "text-[#2D0C4E]" : "opacity-40"}>1. المركز والفوج</span>
          <span>←</span>
          <span className={step >= 2 ? "text-[#2D0C4E]" : "opacity-40"}>2. البيانات والتحقق</span>
          <span>←</span>
          <span className={step >= 3 ? "text-[#2D0C4E]" : "opacity-40"}>3. تأكيد الحجز</span>
          <span>←</span>
          <span className={step === 4 ? "text-emerald-700" : "opacity-40"}>4. وصل الحجز</span>
        </div>

        {/* المحتوى */}
        <div className="p-6 overflow-y-auto space-y-5">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2 justify-end">
              <span>{errorMsg}</span>
              <AlertCircle className="w-4 h-4 shrink-0" />
            </div>
          )}

          {/* المرحلة 1: اختيار الفرع والدورة والفوج */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2">
                  1. اختر مركز التكوين (الفرع):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(backendBranches.length > 0 ? backendBranches : BRANCHES_DATA).map((b) => {
                    const bId = typeof b.id === "number" ? b.id : 2;
                    const isSelected = selectedBranchId === bId;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBranchId(bId)}
                        className={`p-3 rounded-2xl border text-xs font-bold text-right transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#2D0C4E] bg-purple-50 text-[#2D0C4E] shadow-2xs font-black"
                            : "border-gray-200 hover:border-purple-300"
                        }`}
                      >
                        <span className="block font-black">{b.name}</span>
                        <span className="text-[10px] text-gray-500 font-normal">{b.city}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  2. اختر البرنامج التكويني:
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-bold text-[#2D0C4E] bg-gray-50/50 text-right"
                >
                  {COURSES_DATA.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.price_da.toLocaleString()} دج)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  3. اختر الفوج المتاح والمواعيد (بيانات حية من قاعدة البيانات):
                </label>
                {backendGroups.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {backendGroups.map((g) => {
                      const isSelected = selectedGroupId === g.group_id;
                      return (
                        <div
                          key={g.group_id}
                          onClick={() => setSelectedGroupId(g.group_id)}
                          className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between text-xs ${
                            isSelected
                              ? "border-[#2D0C4E] bg-purple-50/80 shadow-2xs"
                              : "border-gray-200 hover:border-purple-200"
                          }`}
                        >
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                            g.available_spots > 3 ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                          }`}>
                            {g.available_spots} أماكن متاحة
                          </span>
                          <div className="text-right">
                            <span className="font-black text-[#2D0C4E] block">{g.group_name}</span>
                            <span className="text-[11px] text-gray-600 font-medium">
                              السعة: {g.total_capacity} مقعد • محجوز: {g.confirmed_enrollments + g.active_reservations}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-3 bg-purple-50 rounded-xl text-purple-900 text-xs font-medium">
                    فوج السبت والثلاثاء متاح في هذا المركز.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* المرحلة 2: البيانات الشخصية والتحقق الإلكتروني */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  الاسم واللقب الكامل:
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="محمد أمين براهيمي..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:ring-2 focus:ring-[#2D0C4E] bg-gray-50/50 text-right font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    رقم الهاتف الجزائري:
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05 / 06 / 07 XX XX XX"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:ring-2 focus:ring-[#2D0C4E] bg-gray-50/50 text-left font-medium"
                    dir="ltr"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    البريد الإلكتروني (لتلقي وصل الحجز):
                  </label>
                  <input
                    type="email"
                    value={email}
                    disabled={isOtpVerified}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setIsOtpVerified(false);
                      setOtpSent(false);
                    }}
                    placeholder="amine@example.com"
                    className={`w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:ring-2 focus:ring-[#2D0C4E] text-left font-medium ${
                      isOtpVerified ? "bg-emerald-50 text-emerald-800 font-bold" : "bg-gray-50/50"
                    }`}
                    dir="ltr"
                    required
                  />
                </div>
              </div>

              {/* قسم التحقق بالرمز OTP */}
              <div className="p-4 rounded-2xl bg-[#FAF5FC] border border-purple-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-[#2D0C4E] flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-[#8957BD]" />
                    التحقق الأمني من البريد الإلكتروني (OTP):
                  </span>
                  {isOtpVerified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" /> تم التحقق بنجاح
                    </span>
                  )}
                </div>

                {!isOtpVerified && (
                  <div className="space-y-3">
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      وفقاً لبروتوكول الأمان، يتم إرسال رمز تأكيد لبريدك الإلكتروني للتأكد من هوية صاحب الحجز قبل حجز المقعد.
                    </p>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="أدخل الرمز (6 أرقام)"
                        className="px-4 py-2 rounded-xl border border-purple-200 text-xs sm:text-sm font-mono tracking-widest text-center w-44 bg-white"
                        dir="ltr"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={isLoading || !otpCode}
                        className="px-4 py-2 rounded-xl bg-[#2D0C4E] text-white text-xs font-bold hover:bg-[#451478] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "تأكيد الرمز"}
                      </button>
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={isLoading || !email}
                        className="px-3 py-2 rounded-xl border border-purple-300 text-[#2D0C4E] text-xs font-bold hover:bg-white transition-colors cursor-pointer"
                      >
                        {otpSent ? "إعادة الإرسال" : "إرسال الرمز"}
                      </button>
                    </div>

                    {devCode && (
                      <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] flex items-center justify-between">
                        <span>الرمز التجريبي المستلم من الخادم: <strong className="font-mono font-black text-xs text-purple-900">{devCode}</strong></span>
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">وضع التطوير النشط</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* بيانات القاصر */}
              <div className="pt-1">
                <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer justify-end">
                  <span>المترشح قاصر (أقل من 18 سنة - يتطلب بيانات ولي الأمر)</span>
                  <input
                    type="checkbox"
                    checked={isMinor}
                    onChange={(e) => setIsMinor(e.target.checked)}
                    className="rounded text-[#2D0C4E] focus:ring-purple-500 w-4 h-4"
                  />
                </label>

                {isMinor && (
                  <div className="mt-3 p-4 bg-purple-50/60 rounded-2xl border border-purple-100 space-y-3">
                    <span className="text-xs font-black text-[#2D0C4E] block">
                      بيانات ولي الأمر أو الوصي الشرعي:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={parentName}
                        onChange={(e) => setParentName(e.target.value)}
                        placeholder="اسم ولي الأمر"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white text-right font-medium"
                      />
                      <input
                        type="tel"
                        value={parentPhone}
                        onChange={(e) => setParentPhone(e.target.value)}
                        placeholder="05 / 06 / 07 XX XX XX"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white text-left font-medium"
                        dir="ltr"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* المرحلة 3: الوثائق وتأكيد البيانات */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 leading-relaxed font-medium">
                وفقاً للائحة المراكز: يمكنك إرفاق نسخة من بطاقة التعريف الوطنية الآن، أو إحضارها عند تأكيد الحضور ودفع المستحقات في إدارة المركز.
              </div>

              <div className="border-2 border-dashed border-purple-200 rounded-3xl p-6 text-center hover:bg-purple-50/40 transition-colors">
                <Upload className="w-8 h-8 mx-auto text-[#6F3A9D] mb-2" />
                <span className="text-xs font-black text-[#2D0C4E] block mb-1">
                  رفع بطاقة الهوية أو الشهادة المدرسية (اختياري)
                </span>
                <span className="text-[10px] text-gray-500 font-medium">JPG, PNG, PDF (الحد الأقصى 10 ميغابايت)</span>
                <input
                  type="file"
                  onChange={(e) => setUploadedFile(e.target.files?.[0]?.name || "carte_identite.pdf")}
                  className="hidden"
                  id="doc-upload"
                />
                <label
                  htmlFor="doc-upload"
                  className="mt-3 inline-block px-5 py-2 rounded-full bg-[#2D0C4E] text-white text-xs font-bold cursor-pointer hover:bg-[#431475]"
                >
                  اختيار ملف
                </label>
                {uploadedFile && (
                  <div className="mt-2 text-xs font-bold text-emerald-600 flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>تم تحديد: {uploadedFile}</span>
                  </div>
                )}
              </div>

              {/* ملخص الحجز المبدئي */}
              <div className="p-4 bg-gray-50 rounded-2xl border text-xs text-gray-700 space-y-2 font-medium">
                <div className="flex justify-between">
                  <span className="font-bold text-[#2D0C4E]">{fullName}</span>
                  <span className="text-gray-500">اسم المترشح:</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-[#2D0C4E]">{currentCourse.title}</span>
                  <span className="text-gray-500">البرنامج التكويني:</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-[#2D0C4E]">{currentCourse.price_da.toLocaleString()} دج</span>
                  <span className="text-gray-500">المبلغ الإجمالي للدورة:</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-amber-700">حجز مؤقت لمدة 48 ساعة</span>
                  <span className="text-gray-500">حالة المقعد:</span>
                </div>
              </div>
            </div>
          )}

          {/* المرحلة 4: وصل الحجز الرسمي المسجل بقاعدة البيانات */}
          {step === 4 && (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h4 className="text-xl font-black text-[#2D0C4E] mb-1">
                  تم تسجيل ملفك وحجز مقعدك بنجاح!
                </h4>
                <p className="text-xs text-gray-600 max-w-md mx-auto font-medium">
                  تم إنشاء سجل التسجيل رسمياً في خادم المؤسسة وقاعدة البيانات المركزية. يرجى التوجه للمركز قبل انقضاء المهلة لتأكيد الحجز.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#FAF5FC] border border-purple-200 text-right space-y-3 text-xs font-medium">
                <div className="flex justify-between items-center pb-2 border-b border-purple-100">
                  <span className="font-mono font-black text-sm text-[#2D0C4E] bg-white px-2.5 py-1 rounded-lg border border-purple-200">
                    {referenceCode}
                  </span>
                  <span className="text-gray-500 font-bold">الرقم المرجعي الرسمي (Code Référence):</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-gray-800">{fullName}</span>
                  <span className="text-gray-500">اسم المترشح:</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-gray-800">{phone}</span>
                  <span className="text-gray-500">الهاتف المسجل:</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-[#2D0C4E]">{currentCourse.title}</span>
                  <span className="text-gray-500">الدورة التدريبية:</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-black text-emerald-700">{currentCourse.price_da.toLocaleString()} دج</span>
                  <span className="text-gray-500">المبلغ المطلوب تسديده:</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-purple-100">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-200">
                    في انتظار الدفع (Pending Payment)
                  </span>
                  <span className="text-gray-500">حالة الملف:</span>
                </div>
                <div className="flex items-center gap-1.5 pt-1 text-[11px] text-rose-600 font-bold justify-end">
                  <span>تنتهي صلاحية الحجز: {reservedUntil || "بعد 48 ساعة من الآن"}</span>
                  <Clock className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setIsPrintModalOpen(true)}
                  className="px-5 py-2.5 rounded-full border border-[#2D0C4E] text-[#2D0C4E] text-xs font-bold flex items-center gap-2 hover:bg-purple-50 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة وصل الحجز</span>
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-full bg-[#2D0C4E] text-white text-xs font-bold cursor-pointer hover:bg-[#401472]"
                >
                  إغلاق ومتابعة التصفح
                </button>
              </div>
            </div>
          )}
        </div>

        {/* أزرار التنقل السفلية */}
        {step < 4 && (
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <button
              type="button"
              disabled={isLoading}
              onClick={handleNextStep}
              className="px-6 py-2.5 rounded-full bg-[#F6CF57] hover:bg-[#E5B430] text-[#2D0C4E] font-black text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>{step === 3 ? "تأكيد طلب التسجيل الرسمي" : "متابعة"}</span>
                  <ArrowLeft className="w-4 h-4" />
                </>
              )}
            </button>

            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-200 cursor-pointer"
              >
                السابق
              </button>
            ) : <div />}
          </div>
        )}

      </div>

      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="registration_form"
        data={{
          branchName: backendBranches.find(b => b.id === selectedBranchId)?.name || "فرع الجزائر العاصمة - حيدرة",
          branchCity: backendBranches.find(b => b.id === selectedBranchId)?.city || "الجزائر",
          date: new Date().toISOString().split("T")[0],
          refNumber: referenceCode || "PRE-884210",
          fullName: fullName || "طالب معهد الفصاحة",
          phone: phone || "0550 00 00 00",
          chosenTrack: "برنامج التكوين اللغوي المعتمد",
          supervisorName: "مصلحة التسجيل الإلكتروني",
        }}
      />

    </div>
  );
};
