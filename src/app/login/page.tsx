"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle,
  KeyRound
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const loginUser = identifier.trim();
    const loginPass = password.trim();

    if (!loginUser || !loginPass) {
      setErrorMsg("يرجى إدخال اسم المستخدم وكلمة المرور.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      // التحقق الصارم من قاعدة البيانات عبر FastAPI
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginUser,
          password: loginPass,
        }),
      });

      if (!res.ok) {
        throw new Error("اسم المستخدم أو كلمة المرور غير صحيحة. يرجى التأكد من صحة بياناتك.");
      }

      const tokenData = await res.json();
      localStorage.setItem("token", tokenData.access_token);

      // استرجاع معلومات المستخدم وصلاحياته المعتمدة من قاعدة البيانات
      const meRes = await fetch("/api/v1/auth/me", {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });

      let targetPath = "/branch";
      let roleLabel = "مستخدم معتمد";

      if (meRes.ok) {
        const meData = await meRes.json();
        localStorage.setItem("user_full_name", meData.full_name);
        localStorage.setItem("user_email", meData.email);
        localStorage.setItem("user_role_raw", meData.role);

        if (meData.branch_id) {
          localStorage.setItem("user_branch_id", String(meData.branch_id));
        }
        if (meData.branch_name) {
          localStorage.setItem("user_branch_name", meData.branch_name);
        }
        if (meData.permissions) {
          localStorage.setItem("user_permissions", JSON.stringify(meData.permissions));
        }

        if (meData.role === "super_admin") {
          targetPath = "/admin";
          roleLabel = "المدير العام (Big Boss)";
        } else if (meData.role === "student") {
          targetPath = "/student";
          roleLabel = "فضاء الطالب الأكاديمي";
        } else if (meData.role === "branch_director") {
          targetPath = "/branch";
          roleLabel = "مدير الفرع المعتمد";
        } else if (meData.role === "supervisor" || meData.role === "branch_supervisor") {
          targetPath = "/branch";
          roleLabel = "المشرف الإداري للفرع";
        } else if (meData.role === "agent" || meData.role === "administrative_agent" || meData.role === "receptionist") {
          targetPath = "/agent";
          roleLabel = "العون الإداري (شباك الاستقبال)";
        } else if (meData.role === "teacher") {
          targetPath = "/teacher";
          roleLabel = "الأستاذ المحاضر";
        }
      } else {
        // Fallback detection from username if meRes failed
        if (loginUser === "admin" || loginUser.includes("admin")) {
          targetPath = "/admin";
          roleLabel = "المدير العام (Big Boss)";
        } else if (loginUser.startsWith("std_") || loginUser.includes("student")) {
          targetPath = "/student";
          roleLabel = "فضاء الطالب الأكاديمي";
        } else if (loginUser.includes("agent") || loginUser.includes("reception") || loginUser.includes("accueil")) {
          targetPath = "/agent";
          roleLabel = "العون الإداري (شباك الاستقبال)";
        } else if (loginUser === "director" || loginUser.includes("director")) {
          targetPath = "/branch";
          roleLabel = "مدير الفرع المشرف";
        } else {
          targetPath = "/teacher";
          roleLabel = "الأستاذ المحاضر";
        }
      }

      localStorage.setItem("user_role", roleLabel);
      localStorage.setItem("user_identifier", loginUser);
      setSuccessMsg(`تم التحقق بنجاح! جاري تحويلك إلى فضاء: ${roleLabel}...`);

      setTimeout(() => {
        router.push(targetPath);
      }, 700);
    } catch (err: any) {
      setErrorMsg(err.message || "اسم المستخدم أو كلمة المرور غير صحيحة. يرجى مراجعة إدارة المعهد.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF5FC] text-right font-sans selection:bg-[#F6CF57] selection:text-[#2D0C4E]" dir="rtl">
      {/* 1. الشريط العلوي الموحد */}
      <Header currentLang="ar" onLanguageChange={() => {}} onOpenTestModal={() => {}} />

      {/* Main Container - نموذج تسجيل دخول مركزي نظيف ومؤمن */}
      <main className="max-w-xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        
        {/* Card: تسجيل الدخول */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-purple-100 shadow-xl space-y-6">
          
          <div className="space-y-2 border-b border-purple-100 pb-5 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-[#2D0C4E] text-xs font-black mx-auto">
              <ShieldCheck className="w-4 h-4 text-[#F6CF57]" />
              <span>بوابة الدخول الموحدة لإدارة المعهد وهيئة التدريس</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#2D0C4E]">
              تسجيل الدخول إلى المنصة
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 font-medium max-w-md mx-auto">
              أدخل اسم المستخدم أو البريد وكلمة السر المعتمدة من قبل الإدارة العامة للمعهد
            </p>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-2">
                اسم المستخدم أو البريد الأكاديمي:
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  autoFocus
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="أدخل اسم المستخدم (مثال: admin, director, h.schneider)..."
                  className="w-full pl-4 pr-11 py-3.5 rounded-2xl border border-gray-200 focus:border-[#2D0C4E] focus:ring-2 focus:ring-[#2D0C4E]/20 text-xs sm:text-sm font-bold transition-all outline-none"
                />
                <User className="w-5 h-5 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-gray-700">
                  كلمة المرور السرية:
                </label>
                <span className="text-[11px] text-purple-700 font-bold hover:underline cursor-pointer">
                  نسيت كلمة المرور؟
                </span>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-11 pr-11 py-3.5 rounded-2xl border border-gray-200 focus:border-[#2D0C4E] focus:ring-2 focus:ring-[#2D0C4E]/20 text-xs sm:text-sm font-mono font-bold transition-all outline-none"
                />
                <Lock className="w-5 h-5 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                  title={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-gray-600">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" defaultChecked className="rounded text-[#2D0C4E] focus:ring-0" />
                <span>تذكر تسجيل دخولي على هذا الجهاز</span>
              </label>
            </div>

            {/* Quick Login Role Selectors */}
            <div className="pt-2 border-t border-purple-50">
              <span className="text-[11px] font-bold text-gray-500 block mb-2">الدخول السريع حسب الرتبة والصلاحيات:</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => { setIdentifier("mohamed_2006@fasaha.dz"); setPassword("director123"); }}
                  className="p-2 rounded-xl border border-purple-200 bg-purple-50/70 hover:bg-purple-100 text-[#2D0C4E] font-bold text-right cursor-pointer text-[11px] transition-all"
                >
                  🏢 مدير الفرع (الشلف)
                </button>
                <button
                  type="button"
                  onClick={() => { setIdentifier("agent@fasaha.dz"); setPassword("agent123"); }}
                  className="p-2 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-900 font-bold text-right cursor-pointer text-[11px] transition-all"
                >
                  🛎️ عون الاستقبال (Acceuil)
                </button>
                <button
                  type="button"
                  onClick={() => { setIdentifier("amine@fasaha.dz"); setPassword("teacher123"); }}
                  className="p-2 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100 text-sky-900 font-bold text-right cursor-pointer text-[11px] transition-all"
                >
                  👨‍🏫 فضاء الأستاذ (Enseignant)
                </button>
                <button
                  type="button"
                  onClick={() => { setIdentifier("admin@fasaha.dz"); setPassword("admin123"); }}
                  className="p-2 rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-100 text-amber-900 font-bold text-right cursor-pointer text-[11px] transition-all"
                >
                  👑 المدير العام (Big Boss)
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] active:scale-[0.99] text-white font-black text-sm shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer disabled:bg-gray-400"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري التحقق من الهوية وقاعدة البيانات...</span>
                </div>
              ) : (
                <>
                  <KeyRound className="w-4 h-4 text-[#F6CF57]" />
                  <span>تسجيل الدخول إلى فضاء العمل المعتمد</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>هل ترغب بالتسجيل كطالب جديد في الدورات؟</span>
            <Link href="/register" className="font-bold text-[#2D0C4E] hover:underline flex items-center gap-1">
              <span>بوابة حجز مقعد أكاديمي</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>

      </main>

      {/* Footer */}
      <Footer currentLang="ar" />
    </div>
  );
}
