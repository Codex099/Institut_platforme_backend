"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import {
  Mail,
  MailCheck,
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Send,
  RotateCcw,
  Lock,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Lang, applyDocumentLanguage, getStoredLanguage } from "@/lib/i18n";

export default function ForgotPasswordPage() {
  const [currentLang, setCurrentLang] = useState<Lang>("ar");
  const [step, setStep] = useState<"email" | "verify" | "done">("email");
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    const saved = getStoredLanguage();
    setCurrentLang(saved);
    applyDocumentLanguage(saved);

    const onLangChanged = (e: Event) => {
      const detail = (e as CustomEvent<Lang>).detail;
      if (detail) setCurrentLang(detail);
    };
    window.addEventListener("site_lang_changed", onLangChanged);
    return () => window.removeEventListener("site_lang_changed", onLangChanged);
  }, []);

  const isRTL = currentLang === "ar";
  const isEN = currentLang === "en";
  const ArrowIcon = isRTL ? ArrowRight : ArrowLeft;

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email.trim()) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/v1/auth/forgot-password/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || data.details || "تعذر إرسال رمز التحقق");
      }
      setInfoMsg(
        isEN
          ? "A 6-digit verification code has been sent to your email."
          : data.message || "تم إرسال رمز التحقق المكون من 6 أرقام إلى بريدك الإلكتروني."
      );
      setStep("verify");
    } catch (err: any) {
      setErrorMsg(err?.message || "تعذر إرسال رمز التحقق");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (otpCode.trim().length !== 6) {
      setErrorMsg(isEN ? "Please enter the 6-digit OTP code." : "يرجى إدخال رمز التحقق المكون من 6 أرقام.");
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg(isEN ? "Password must be at least 6 characters." : "كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(isEN ? "Passwords do not match." : "كلمتا المرور غير متطابقتين.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/v1/auth/forgot-password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp_code: otpCode.trim(),
          new_password: newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || data.details || "رمز التحقق غير صحيح أو منتهي الصلاحية");
      }
      setStep("done");
    } catch (err: any) {
      setErrorMsg(err?.message || "تعذر تغيير كلمة المرور");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#FAF8FC] text-[#1F0B36] flex flex-col"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <Header
        currentLang={currentLang}
        onLanguageChange={(lang) => {
          setCurrentLang(lang);
          applyDocumentLanguage(lang);
        }}
      />

      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-md bg-white rounded-3xl border border-purple-100 shadow-xl p-6 sm:p-8 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {step === "email" && (
            <>
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-[#F4EFFA] text-[#2D0C4E] border border-purple-200 flex items-center justify-center mx-auto mb-3 shadow-xs">
                  <KeyRound className="w-7 h-7 text-[#5C248B]" />
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1F0B36]">
                  {isEN ? "Forgot Your Password?" : "نسيت كلمة المرور؟"}
                </h1>
                <p className="text-xs sm:text-sm text-[#5B4670] font-medium leading-relaxed">
                  {isEN
                    ? "Enter your registered email to receive a 6-digit OTP verification code."
                    : "أدخل بريدك الإلكتروني المسجل وسنرسل لك رمز تحقق (OTP) مكوناً من 6 أرقام لتغيير كلمة المرور."}
                </p>
              </div>

              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label htmlFor="reset-email" className="text-xs font-bold text-[#3D235A] block mb-1.5">
                    {isEN ? "Email Address:" : "البريد الإلكتروني:"}
                  </label>
                  <div className="relative">
                    <input
                      id="reset-email"
                      type="email"
                      required
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="w-full min-h-[48px] ps-11 pe-4 py-3 rounded-2xl border border-purple-200 focus:border-[#2D0C4E] focus:ring-2 focus:ring-[#2D0C4E]/15 text-sm font-bold transition-all outline-none bg-white"
                    />
                    <Mail className="w-5 h-5 text-[#7C6A90] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[50px] py-3.5 rounded-2xl bg-[#2D0C4E] hover:bg-[#431670] text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4 text-[#F5C443]" />
                  <span>
                    {isSubmitting
                      ? isEN
                        ? "Sending OTP..."
                        : "جاري إرسال الرمز..."
                      : isEN
                        ? "Send OTP Code"
                        : "إرسال رمز التحقق (OTP)"}
                  </span>
                </button>
              </form>
            </>
          )}

          {step === "verify" && (
            <>
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto mb-2 shadow-xs">
                  <MailCheck className="w-7 h-7" />
                </div>
                <h1 className="text-xl font-black text-[#1F0B36]">
                  {isEN ? "Enter OTP & New Password" : "تأكيد رمز OTP وكلمة المرور الجديدة"}
                </h1>
                {infoMsg && (
                  <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 font-bold">
                    {infoMsg}
                  </p>
                )}
                <div className="text-xs font-mono font-bold text-[#5C248B]" dir="ltr">
                  {email}
                </div>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-[#3D235A] block mb-1">
                    {isEN ? "6-Digit OTP Code:" : "رمز التحقق (6 أرقام):"}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      maxLength={6}
                      dir="ltr"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="123456"
                      className="w-full min-h-[46px] ps-11 pe-4 py-2.5 rounded-2xl border border-purple-200 focus:border-[#2D0C4E] text-center tracking-[0.4em] font-mono text-base font-black outline-none bg-white"
                    />
                    <ShieldCheck className="w-5 h-5 text-[#7C6A90] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#3D235A] block mb-1">
                    {isEN ? "New Password:" : "كلمة المرور الجديدة:"}
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      dir="ltr"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full min-h-[46px] ps-11 pe-4 py-2.5 rounded-2xl border border-purple-200 focus:border-[#2D0C4E] text-sm font-bold outline-none bg-white"
                    />
                    <Lock className="w-4 h-4 text-[#7C6A90] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#3D235A] block mb-1">
                    {isEN ? "Confirm New Password:" : "تأكيد كلمة المرور الجديدة:"}
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      dir="ltr"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full min-h-[46px] ps-11 pe-4 py-2.5 rounded-2xl border border-purple-200 focus:border-[#2D0C4E] text-sm font-bold outline-none bg-white"
                    />
                    <Lock className="w-4 h-4 text-[#7C6A90] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[48px] py-3 rounded-2xl bg-[#2D0C4E] hover:bg-[#431670] text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#F5C443]" />
                  <span>
                    {isSubmitting
                      ? isEN
                        ? "Updating..."
                        : "جاري التحديث..."
                      : isEN
                        ? "Confirm & Reset Password"
                        : "تأكيد وتغيير كلمة المرور"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSendOtp()}
                  className="w-full py-2 rounded-xl bg-[#F4EFFA] hover:bg-purple-100 text-[#48286A] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEN ? "Resend OTP Code" : "إعادة إرسال رمز التحقق"}</span>
                </button>
              </form>
            </>
          )}

          {step === "done" && (
            <div className="text-center space-y-5 py-2">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h1 className="text-xl sm:text-2xl font-black text-[#1F0B36]">
                  {isEN ? "Password Updated!" : "تم تغيير كلمة المرور بنجاح"}
                </h1>
                <p className="text-xs sm:text-sm text-[#5B4670] font-medium leading-relaxed">
                  {isEN
                    ? "Your password has been updated. You can now sign in with your new password."
                    : "تم التحقق من رمز OTP وتحديث كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة."}
                </p>
              </div>
              <Link
                href="/login"
                className="w-full min-h-[48px] py-3 rounded-2xl bg-[#2D0C4E] hover:bg-[#431670] text-white font-black text-sm shadow-md flex items-center justify-center gap-2 transition-all"
              >
                <ArrowIcon className="w-4 h-4 text-[#F5C443]" />
                <span>{isEN ? "Go to Login" : "الانتقال إلى تسجيل الدخول"}</span>
              </Link>
            </div>
          )}

          {step !== "done" && (
            <div className="pt-3 border-t border-purple-100 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5C248B] hover:text-[#2D0C4E] hover:underline"
              >
                <ArrowIcon className="w-3.5 h-3.5" />
                <span>{isEN ? "Back to Login" : "العودة إلى تسجيل الدخول"}</span>
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
