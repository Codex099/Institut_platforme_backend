"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import {
  QrCode,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  ExternalLink,
  Download,
  Lock,
  Building2,
  Globe,
} from "lucide-react";
import { Lang, applyDocumentLanguage, getStoredLanguage } from "@/lib/i18n";

export default function VerifyQrPage() {
  const params = useParams();
  const tokenParam = params?.token as string;
  const [currentLang, setCurrentLang] = useState<Lang>("ar");
  const [loading, setLoading] = useState(true);
  const [errorCode, setErrorCode] = useState<"unauthorized" | "not_found" | "error" | null>(null);
  const [regData, setRegData] = useState<any>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    const saved = getStoredLanguage();
    setCurrentLang(saved);
    applyDocumentLanguage(saved);
  }, []);

  const isRTL = currentLang === "ar";

  const fetchVerification = useCallback(async () => {
    if (!tokenParam) return;
    try {
      setLoading(true);
      setErrorCode(null);
      const jwt = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (!jwt) {
        setErrorCode("unauthorized");
        return;
      }
      const res = await fetch(`/api/v1/inscription/verify/${encodeURIComponent(tokenParam)}`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      if (res.status === 401 || res.status === 403) {
        setErrorCode("unauthorized");
        return;
      }
      if (res.status === 404) {
        setErrorCode("not_found");
        return;
      }
      if (!res.ok) {
        setErrorCode("error");
        return;
      }
      const data = await res.json();
      setRegData(data);
    } catch {
      setErrorCode("error");
    } finally {
      setLoading(false);
    }
  }, [tokenParam]);

  useEffect(() => {
    fetchVerification();
  }, [fetchVerification]);

  const handleReview = async (status: "approved" | "rejected") => {
    const jwt = localStorage.getItem("token");
    if (!jwt || !regData) return;
    const res = await fetch(`/api/v1/inscription/admin/registrations/${regData.registration_id}/review`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setActionMsg(status === "approved" ? "تم اعتماد الملف بنجاح." : "تم رفض الملف.");
      fetchVerification();
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8FC] flex flex-col" dir={isRTL ? "rtl" : "ltr"}>
      <Header currentLang={currentLang} onLanguageChange={setCurrentLang} />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {loading ? (
          <div className="surface-card p-12 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-purple-200 border-t-[#2D0C4E] rounded-full animate-spin mx-auto" />
            <p className="text-sm font-bold text-[#5B4670]">
              {isRTL ? "جارٍ التحقق من رمز الاستجابة السريعة (QR)..." : "Vérification du QR code..."}
            </p>
          </div>
        ) : errorCode === "unauthorized" ? (
          <div className="surface-card p-7 sm:p-10 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#FEF7DF] text-[#92400E] flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-black text-[#1F0B36]">
              {isRTL ? "التحقق مخصص للإدارة والموظفين فقط" : "Accès réservé au personnel administratif"}
            </h1>
            <p className="text-xs sm:text-sm text-[#5B4670] max-w-md mx-auto">
              {isRTL
                ? "يرجى تسجيل الدخول بحساب الإدارة أو عون الاستقبال لعرض تفاصيل الملف والتحقق من صلاحية الوصل."
                : "Veuillez vous connecter avec un compte staff/admin pour vérifier ce dossier."}
            </p>
            <Link
              href="/login"
              className="min-h-[46px] px-6 rounded-xl bg-[#2D0C4E] text-[#F5C443] font-black text-xs inline-flex items-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>{isRTL ? "تسجيل دخول الإدارة" : "Connexion Staff"}</span>
            </Link>
          </div>
        ) : errorCode ? (
          <div className="surface-card p-8 text-center space-y-3">
            <ShieldAlert className="w-12 h-12 text-rose-600 mx-auto" />
            <h1 className="text-lg font-black text-[#1F0B36]">
              {isRTL ? "رمز QR غير صالح أو غير موجود" : "QR Code introuvable ou invalide"}
            </h1>
          </div>
        ) : regData ? (
          <div className="surface-card p-5 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-purple-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#2D0C4E] text-[#F5C443] flex items-center justify-center shrink-0">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#7C6A90] block">
                    {isRTL ? "وصل تسجيل موثّق" : "Bon vérifié"}
                  </span>
                  <h1 className="text-lg sm:text-xl font-black text-[#1F0B36] font-mono">
                    {regData.receipt_number}
                  </h1>
                </div>
              </div>

              <span
                className={`px-3.5 py-1.5 rounded-full text-xs font-black w-fit ${
                  regData.registration_status === "approved"
                    ? "bg-emerald-100 text-emerald-800"
                    : regData.registration_status === "rejected"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
                }`}
              >
                {regData.registration_status.toUpperCase()}
              </span>
            </div>

            {actionMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black">
                {actionMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-2xl bg-[#FAF8FC] border border-purple-100 space-y-1.5">
                <p>
                  <strong>{isRTL ? "الطالب:" : "Étudiant :"}</strong> {regData.student?.full_name}
                </p>
                <p>
                  <strong>Email:</strong> {regData.student?.email}
                </p>
                <p>
                  <strong>{isRTL ? "الهاتف:" : "Tél :"}</strong> {regData.student?.phone}
                </p>
                <p>
                  <strong>{isRTL ? "تاريخ ومكان الميلاد:" : "Naissance :"}</strong>{" "}
                  {regData.student?.birth_date} — {regData.student?.birth_place}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF8FC] border border-purple-100 space-y-1.5">
                <p className="flex items-center gap-1.5">
                  {regData.mode === "online" ? <Globe className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                  <strong>{regData.mode === "online" ? "Online" : regData.branch?.name}</strong>
                </p>
                <p>
                  <strong>{isRTL ? "المجموع المستحق:" : "Total :"}</strong>{" "}
                  <span className="font-mono font-black text-[#2D0C4E]">
                    {Number(regData.total_amount).toLocaleString()} DZD
                  </span>
                </p>
                <div className="pt-1 space-y-1">
                  {(regData.items || []).map((it: any, idx: number) => (
                    <div key={idx} className="text-xs font-bold text-[#48286A]">
                      • {isRTL ? it.formation_name_ar : it.formation_name_fr} ({it.group_code})
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {(regData.documents || []).length > 0 && (
              <div className="space-y-2">
                <h2 className="text-sm font-black text-[#1F0B36]">
                  {isRTL ? "الوثائق المرفقة:" : "Documents joints :"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {regData.documents.map((d: any) => (
                    <a
                      key={d.id}
                      href={d.preview_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-xl bg-[#FAF8FC] border border-purple-100 hover:border-purple-300 flex items-center justify-between text-xs font-bold"
                    >
                      <span>{d.doc_type}</span>
                      <ExternalLink className="w-4 h-4 text-[#5C248B]" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-purple-100">
              <a
                href={regData.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 rounded-xl border border-purple-200 text-[#2D0C4E] font-black text-xs inline-flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> PDF
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleReview("approved")}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isRTL ? "اعتماد التسجيل" : "Approuver"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleReview("rejected")}
                  className="min-h-[44px] px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  <span>{isRTL ? "رفض" : "Rejeter"}</span>
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </main>

      <Footer currentLang={currentLang} />
    </div>
  );
}
