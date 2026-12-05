"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import {
  User,
  Building2,
  Globe,
  Download,
  LogOut,
  Printer,
  QrCode,
  FileCheck2,
  ExternalLink,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import { Lang, applyDocumentLanguage, getStoredLanguage } from "@/lib/i18n";

export default function StudentDashboardPage() {
  const router = useRouter();
  const [currentLang, setCurrentLang] = useState<Lang>("ar");
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<any>(null);
  const [registrations, setRegistrations] = useState<any[]>([]);

  useEffect(() => {
    const saved = getStoredLanguage();
    setCurrentLang(saved);
    applyDocumentLanguage(saved);
  }, []);

  const isRTL = currentLang === "ar";

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      setLoading(false);
      return;
    }

    Promise.all([
      fetch("/api/v1/auth/me", { headers: { Authorization: `Bearer ${token}` } }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch("/api/v1/inscription/my-registrations", {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([me, regs]) => {
        if (me) setUserData(me);
        if (Array.isArray(regs)) setRegistrations(regs);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_full_name");
    localStorage.removeItem("user_role");
    localStorage.removeItem("user_role_raw");
    router.push("/login");
  };

  return (
    <div
      className="min-h-screen bg-[#FAF8FC] text-[#1F0B36] flex flex-col font-sans"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <div className="no-print">
        <Header currentLang={currentLang} onLanguageChange={setCurrentLang} />
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 pb-24 sm:pb-12 space-y-6">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-[#2D0C4E] to-[#4A1578] rounded-3xl p-5 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5 no-print">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#F5C443] text-[#2D0C4E] flex items-center justify-center shadow-lg shrink-0">
              <User className="w-7 h-7" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#F5C443] text-xs font-black">
                {isRTL ? "فضاء الطالب الأكاديمي" : "Espace Étudiant"}
              </span>
              <h1 className="text-xl sm:text-2xl font-black mt-1">
                {isRTL ? "مرحباً بك، " : "Bienvenue, "}
                {userData?.full_name || "طالب"}
              </h1>
              {userData?.email && (
                <p className="text-xs text-purple-200 font-mono mt-0.5">{userData.email}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs inline-flex items-center gap-2 border border-white/20 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{isRTL ? "طباعة" : "Imprimer"}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] px-4 rounded-xl bg-rose-500/90 hover:bg-rose-600 text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{isRTL ? "خروج" : "Déconnexion"}</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="surface-card p-12 text-center">
            <div className="w-10 h-10 border-4 border-purple-200 border-t-[#2D0C4E] rounded-full animate-spin mx-auto" />
          </div>
        ) : !userData ? (
          <div className="surface-card p-8 text-center space-y-4">
            <p className="text-sm font-bold text-[#5B4670]">
              {isRTL
                ? "يرجى تسجيل الدخول لمتابعة حالة تسجيلاتك ووثائقك."
                : "Veuillez vous connecter pour consulter vos inscriptions."}
            </p>
            <Link
              href="/login"
              className="min-h-[46px] px-6 rounded-xl bg-[#2D0C4E] text-[#F5C443] font-black text-xs inline-flex items-center justify-center"
            >
              {isRTL ? "تسجيل الدخول" : "Se connecter"}
            </Link>
          </div>
        ) : registrations.length === 0 ? (
          <div className="surface-card p-8 text-center space-y-4">
            <p className="text-sm font-bold text-[#5B4670]">
              {isRTL
                ? "لا توجد تسجيلات مؤكدة مرتبطة بحسابك حالياً."
                : "Aucune inscription confirmée trouvée sur votre compte."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register?mode=presentiel"
                className="min-h-[44px] px-5 rounded-xl bg-[#F5C443] text-[#1F0B36] font-black text-xs inline-flex items-center gap-2"
              >
                <Building2 className="w-4 h-4" />
                <span>{isRTL ? "التسجيل الحضوري" : "Inscription Présentiel"}</span>
              </Link>
              <Link
                href="/register?mode=online"
                className="min-h-[44px] px-5 rounded-xl bg-[#2D0C4E] text-white font-black text-xs inline-flex items-center gap-2"
              >
                <Globe className="w-4 h-4 text-[#F5C443]" />
                <span>{isRTL ? "التسجيل أونلاين" : "Inscription Online"}</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {registrations.map((reg) => (
              <div key={reg.registration_id} className="surface-card p-5 sm:p-7 space-y-5" id="printable-document">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#2D0C4E] text-[#F5C443] font-mono font-black text-xs">
                        {reg.receipt_number}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#F4EFFA] text-[#48286A] font-black text-xs inline-flex items-center gap-1">
                        {reg.mode === "online" ? <Globe className="w-3.5 h-3.5" /> : <Building2 className="w-3.5 h-3.5" />}
                        {reg.mode === "online" ? "Online" : reg.branch?.name || "Présentiel"}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-3.5 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1.5 w-fit ${
                      reg.registration_status === "approved"
                        ? "bg-emerald-100 text-emerald-800"
                        : reg.registration_status === "rejected"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {reg.registration_status === "approved" ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : reg.registration_status === "rejected" ? (
                      <XCircle className="w-4 h-4" />
                    ) : (
                      <Clock className="w-4 h-4" />
                    )}
                    <span>{reg.registration_status}</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-8 space-y-3">
                    <h2 className="text-sm font-black text-[#1F0B36]">
                      {isRTL ? "التكوينات والأفواج المسجلة:" : "Formations & Groupes :"}
                    </h2>
                    <div className="space-y-2">
                      {(reg.items || []).map((it: any, idx: number) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-[#FAF8FC] border border-purple-100 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-black text-[#1F0B36] block">
                              {isRTL ? it.formation_name_ar : it.formation_name_fr}
                            </span>
                            <span className="text-[#5B4670] font-semibold">
                              {it.group_code} • {it.schedule_ar}
                            </span>
                          </div>
                          <span className="font-mono font-black text-[#2D0C4E]">
                            {Number(it.unit_amount).toLocaleString()} DZD
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex items-center justify-between text-sm font-black text-[#2D0C4E]">
                      <span>{isRTL ? "الإجمالي:" : "Total :"}</span>
                      <span className="font-mono text-lg">
                        {Number(reg.total_amount).toLocaleString()} DZD
                      </span>
                    </div>

                    {(reg.documents || []).length > 0 && (
                      <div className="pt-3 space-y-2">
                        <h3 className="text-xs font-black text-[#5B4670]">
                          {isRTL ? "حالة الوثائق:" : "Statut des documents :"}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {reg.documents.map((d: any) => (
                            <div
                              key={d.id}
                              className="p-2.5 rounded-xl bg-[#FAF8FC] border border-purple-100 flex items-center justify-between text-xs"
                            >
                              <span className="font-bold flex items-center gap-1.5">
                                <FileCheck2 className="w-3.5 h-3.5 text-[#5C248B]" />
                                {d.doc_type}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white border border-purple-100">
                                  {d.status}
                                </span>
                                <a
                                  href={d.preview_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#2D0C4E]"
                                  title="Open"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Unique QR Code + PDF Download */}
                  <div className="md:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl bg-[#FAF8FC] border border-purple-100 space-y-3">
                    <img
                      src={reg.qr_svg_url}
                      alt="Student Receipt QR"
                      className="w-36 h-36 bg-white p-1.5 rounded-xl border border-purple-200"
                    />
                    <a
                      href={reg.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs inline-flex items-center justify-center gap-2 no-print"
                    >
                      <Download className="w-4 h-4" />
                      <span>{isRTL ? "تحميل البون PDF" : "Télécharger PDF"}</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <div className="no-print">
        <Footer currentLang={currentLang} />
      </div>
    </div>
  );
}
