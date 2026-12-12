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
} from "lucide-react";
import { Lang, applyDocumentLanguage, getStoredLanguage } from "@/lib/i18n";

export default function ForgotPasswordPage() {
  const [currentLang, setCurrentLang] = useState<Lang>("ar");
  const [email, setEmail] = useState("");
  const [isSent, setIsSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSubmitting(true);
    // Small feedback delay before displaying confirmation screen
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSent(true);
    }, 350);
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

      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-md bg-white rounded-3xl border border-purple-100 shadow-xl p-6 sm:p-8 space-y-6">
          {!isSent ? (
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
                    ? "Enter the email address associated with your account and we will send you instructions to reset your password."
                    : "أدخل بريدك الإلكتروني المسجل في المنصة وسنرسل لك رسالة تحتوي على رابط وتعليمات تغيير كلمة المرور."}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="reset-email"
                    className="text-xs font-bold text-[#3D235A] block mb-1.5"
                  >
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
                        ? "Sending..."
                        : "جاري الإرسال..."
                      : isEN
                        ? "Send Reset Link"
                        : "إرسال رسالة تغيير كلمة المرور"}
                  </span>
                </button>
              </form>
            </>
          ) : (
            <div className="text-center space-y-5 py-2">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-xs">
                <MailCheck className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h1 className="text-xl sm:text-2xl font-black text-[#1F0B36]">
                  {isEN ? "Check Your Email" : "تفقد بريدك الإلكتروني"}
                </h1>
                <p className="text-xs sm:text-sm text-[#5B4670] font-medium leading-relaxed">
                  {isEN
                    ? "We have sent a password reset message to:"
                    : "تم إرسال رسالة تغيير كلمة المرور بنجاح إلى بريدك الإلكتروني:"}
                </p>
                <div
                  className="inline-block px-4 py-1.5 rounded-xl bg-[#F4EFFA] border border-purple-200 text-xs sm:text-sm font-mono font-bold text-[#2D0C4E]"
                  dir="ltr"
                >
                  {email}
                </div>
                <p className="text-xs text-[#7C6A90] font-medium pt-1">
                  {isEN
                    ? "If you don't see it in your inbox, please check your Spam or Junk folder."
                    : "يرجى تفقد صندوق الوارد أو مجلد الرسائل غير المرغوب فيها (Spam) واتباع التعليمات لإعادة تعيين كلمة المرور."}
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <Link
                  href="/login"
                  className="w-full min-h-[48px] py-3 rounded-2xl bg-[#2D0C4E] hover:bg-[#431670] text-white font-black text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  <ArrowIcon className="w-4 h-4 text-[#F5C443]" />
                  <span>{isEN ? "Back to Login" : "العودة إلى تسجيل الدخول"}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setIsSent(false)}
                  className="w-full min-h-[44px] py-2.5 rounded-2xl bg-[#F4EFFA] hover:bg-purple-100 text-[#48286A] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {isEN ? "Try a different email" : "إرسال إلى بريد إلكتروني آخر"}
                  </span>
                </button>
              </div>
            </div>
          )}

          {!isSent && (
            <div className="pt-4 border-t border-purple-100 text-center">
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

