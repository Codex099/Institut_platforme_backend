"use client";

import React, { useState, useEffect } from "react";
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
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Building2,
  Globe,
} from "lucide-react";
import { Lang, applyDocumentLanguage, getStoredLanguage } from "@/lib/i18n";

export default function LoginPage() {
  const router = useRouter();
  const [currentLang, setCurrentLang] = useState<Lang>("ar");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const saved = getStoredLanguage();
    setCurrentLang(saved);
    applyDocumentLanguage(saved);
  }, []);

  const isRTL = currentLang === "ar";
  const isFR = currentLang === "fr";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const loginUser = identifier.trim();
    const loginPass = password.trim();

    if (!loginUser || !loginPass) {
      setErrorMsg(
        isRTL
          ? "يرجى إدخال اسم المستخدم وكلمة المرور."
          : isFR
            ? "Veuillez saisir votre identifiant et mot de passe."
            : "Please enter your username/email and password."
      );
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginUser,
          password: loginPass,
        }),
      });

      if (!res.ok) {
        throw new Error(
          isRTL
            ? "اسم المستخدم أو كلمة المرور غير صحيحة. يرجى التأكد من صحة بياناتك."
            : isFR
              ? "Identifiant ou mot de passe incorrect."
              : "Invalid username or password."
        );
      }

      const tokenData = await res.json();
      localStorage.setItem("token", tokenData.access_token);
      localStorage.setItem("access_token", tokenData.access_token);

      const meRes = await fetch("/api/v1/auth/me", {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });

      let targetPath = "/branch";
      let roleLabel = isRTL ? "مستخدم معتمد" : "Utilisateur";

      if (meRes.ok) {
        const meData = await meRes.json();
        localStorage.setItem("user_full_name", meData.full_name);
        localStorage.setItem("user_email", meData.email);
        localStorage.setItem("user_role_raw", meData.role);

        if (meData.branch_id) localStorage.setItem("user_branch_id", String(meData.branch_id));
        if (meData.branch_name) localStorage.setItem("user_branch_name", meData.branch_name);
        if (meData.permissions) localStorage.setItem("user_permissions", JSON.stringify(meData.permissions));

        if (meData.role === "super_admin") {
          targetPath = "/admin";
          roleLabel = isRTL ? "المدير العام" : "Direction Générale";
        } else if (meData.role === "student") {
          targetPath = "/student";
          roleLabel = isRTL ? "فضاء الطالب الأكاديمي" : "Espace Étudiant";
        } else if (meData.role === "branch_director") {
          targetPath = "/branch";
          roleLabel = isRTL ? "مدير الفرع" : "Directeur de Centre";
        } else if (meData.role === "supervisor" || meData.role === "branch_supervisor") {
          targetPath = "/branch";
          roleLabel = isRTL ? "المشرف الإداري للفرع" : "Superviseur";
        } else if (meData.role === "agent" || meData.role === "administrative_agent" || meData.role === "receptionist") {
          targetPath = "/agent";
          roleLabel = isRTL ? "العون الإداري" : "Agent d'Accueil";
        } else if (meData.role === "teacher") {
          targetPath = "/teacher";
          roleLabel = isRTL ? "الأستاذ المحاضر" : "Enseignant";
        }
      }

      localStorage.setItem("user_role", roleLabel);
      localStorage.setItem("user_identifier", loginUser);
      setSuccessMsg(
        isRTL
          ? `تم التحقق بنجاح! جاري تحويلك إلى: ${roleLabel}...`
          : `Connexion réussie ! Redirection vers ${roleLabel}...`
      );

      setTimeout(() => {
        router.push(targetPath);
      }, 600);
    } catch (err: any) {
      setErrorMsg(
        err.message ||
          (isRTL ? "تعذر تسجيل الدخول. يرجى المحاولة مرة أخرى." : "Connexion impossible.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#FAF8FC] flex flex-col font-sans"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <Header currentLang={currentLang} onLanguageChange={setCurrentLang} />

      <main className="flex-1 w-full max-w-lg mx-auto px-4 sm:px-6 py-8 sm:py-16">
        <div className="surface-card p-5 sm:p-9 space-y-6">
          <div className="space-y-2.5 border-b border-purple-100 pb-5 text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F4EFFA] text-[#2D0C4E] text-xs font-black mx-auto">
              <ShieldCheck className="w-4 h-4 text-[#D97706]" />
              <span>
                {isRTL
                  ? "بوابة الدخول الموحدة"
                  : isFR
                    ? "Portail d'accès unifié"
                    : "Unified Portal Login"}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1F0B36]">
              {isRTL ? "تسجيل الدخول إلى المنصة" : isFR ? "Connexion à la plateforme" : "Sign In"}
            </h1>
            <p className="text-xs sm:text-sm text-[#5B4670] font-medium">
              {isRTL
                ? "أدخل بريدك الإلكتروني أو اسم المستخدم وكلمة المرور"
                : isFR
                  ? "Entrez votre e-mail ou identifiant et votre mot de passe"
                  : "Enter your email or username and password"}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 sm:space-y-5">
            <div>
              <label
                htmlFor="login-identifier"
                className="text-xs font-bold text-[#3D235A] block mb-1.5"
              >
                {isRTL ? "البريد الإلكتروني أو اسم المستخدم:" : isFR ? "Email ou identifiant :" : "Email or username:"}
              </label>
              <div className="relative">
                <input
                  id="login-identifier"
                  type="text"
                  inputMode="email"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full min-h-[48px] ps-11 pe-4 py-3 rounded-2xl border border-purple-200 focus:border-[#2D0C4E] focus:ring-2 focus:ring-[#2D0C4E]/15 text-base sm:text-sm font-bold transition-all outline-none bg-white"
                />
                <User className="w-5 h-5 text-[#7C6A90] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="text-xs font-bold text-[#3D235A]"
                >
                  {isRTL ? "كلمة المرور:" : isFR ? "Mot de passe :" : "Password:"}
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-extrabold text-[#5C248B] hover:text-[#2D0C4E] hover:underline transition-colors"
                >
                  {isRTL
                    ? "نسيت كلمة المرور؟"
                    : isFR
                      ? "Mot de passe oublié ?"
                      : "Forgot password?"}
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full min-h-[48px] ps-11 pe-12 py-3 rounded-2xl border border-purple-200 focus:border-[#2D0C4E] focus:ring-2 focus:ring-[#2D0C4E]/15 text-base sm:text-sm font-mono font-bold transition-all outline-none bg-white"
                />
                <Lock className="w-5 h-5 text-[#7C6A90] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="touch-target inline-flex items-center justify-center absolute end-1 top-1/2 -translate-y-1/2 text-[#7C6A90] hover:text-[#2D0C4E] cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[50px] py-3.5 rounded-2xl bg-[#2D0C4E] hover:bg-[#431670] active:scale-[0.99] text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:bg-gray-400"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{isRTL ? "جاري التحقق..." : "Vérification..."}</span>
                </div>
              ) : (
                <>
                  <KeyRound className="w-4 h-4 text-[#F5C443]" />
                  <span>{isRTL ? "تسجيل الدخول" : isFR ? "Se connecter" : "Sign In"}</span>
                </>
              )}
            </button>
          </form>

          {/* New student registration links */}
          <div className="pt-4 border-t border-purple-100 space-y-2.5">
            <p className="text-xs font-bold text-[#7C6A90] text-center">
              {isRTL
                ? "طالب جديد؟ اختر مسار التسجيل:"
                : isFR
                  ? "Nouvel étudiant ? Choisissez votre inscription :"
                  : "New student? Choose your track:"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link
                href="/register?mode=presentiel"
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FEF7DF] hover:bg-[#F5C443] text-[#1F0B36] border border-amber-200 font-black text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Building2 className="w-4 h-4 shrink-0" />
                <span>{isRTL ? "التسجيل الحضوري" : "Présentiel"}</span>
              </Link>
              <Link
                href="/register?mode=online"
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F4EFFA] hover:bg-[#2D0C4E] text-[#2D0C4E] hover:text-[#F5C443] border border-purple-200 font-black text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>{isRTL ? "التسجيل أونلاين" : "Online"}</span>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer currentLang={currentLang} />
    </div>
  );
}
