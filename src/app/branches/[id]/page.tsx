"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import {
  MapPin,
  Phone,
  Mail,
  UserCheck,
  ExternalLink,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Navigation,
  Clock,
  Users,
  Sparkles,
  Share2,
  CalendarCheck,
} from "lucide-react";
import { Lang, applyDocumentLanguage, getStoredLanguage } from "@/lib/i18n";

interface BranchDetail {
  id: number | string;
  name: string;
  code?: string;
  city?: string;
  address?: string;
  phone?: string;
  email?: string;
  image_url?: string;
  google_maps_url?: string;
  director?: string;
  capacity?: string;
  is_active?: boolean;
}

export default function BranchDetailPage() {
  const params = useParams();
  const branchId = params?.id as string;

  const [currentLang, setCurrentLang] = useState<Lang>("ar");
  const [branch, setBranch] = useState<BranchDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = getStoredLanguage();
    setCurrentLang(saved);
    applyDocumentLanguage(saved);
  }, []);

  useEffect(() => {
    if (!branchId) return;
    fetch(`/api/v1/public/branches/${branchId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.name) setBranch(data);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [branchId]);

  const isRTL = currentLang === "ar";

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8FC] flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-purple-200 border-t-[#2D0C4E] rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-[#5B4670]">
            {isRTL ? "جارٍ تحميل تفاصيل الفرع..." : "Chargement du centre..."}
          </p>
        </div>
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="min-h-screen bg-[#FAF8FC] flex flex-col" dir={isRTL ? "rtl" : "ltr"}>
        <Header currentLang={currentLang} onLanguageChange={setCurrentLang} />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="surface-card p-8 max-w-md w-full text-center space-y-4">
            <h2 className="text-xl font-black text-[#1F0B36]">
              {isRTL ? "الفرع غير متوفر" : "Centre introuvable"}
            </h2>
            <p className="text-xs text-[#7C6A90]">
              {isRTL ? "لم نتمكن من العثور على الفرع المطلوب." : "Ce centre n'est pas disponible."}
            </p>
            <Link
              href="/"
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D0C4E] text-[#F5C443] font-black text-xs"
            >
              {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{isRTL ? "العودة للصفحة الرئيسية" : "Retour à l'accueil"}</span>
            </Link>
          </div>
        </main>
        <Footer currentLang={currentLang} />
      </div>
    );
  }

  const targetMapsUrl =
    branch.google_maps_url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${branch.name} ${branch.city || "الجزائر"}`)}`;

  const embedMapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    (branch.address ? `${branch.address}, ` : "") + `${branch.name}, ${branch.city || "الجزائر"}`
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="min-h-screen bg-[#FAF8FC] text-[#1F0B36] flex flex-col" dir={isRTL ? "rtl" : "ltr"}>
      <Header currentLang={currentLang} onLanguageChange={setCurrentLang} />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
        {/* Action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/#branches"
            className="min-h-[44px] px-4 rounded-xl border border-purple-200 bg-white hover:bg-[#F4EFFA] text-[#2D0C4E] font-bold text-xs inline-flex items-center gap-2"
          >
            {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isRTL ? "العودة للفروع" : "Retour aux centres"}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="min-h-[44px] px-4 rounded-xl border border-purple-200 bg-white hover:bg-[#F4EFFA] text-[#2D0C4E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copied ? (isRTL ? "تم النسخ ✓" : "Copié ✓") : isRTL ? "مشاركة" : "Partager"}</span>
            </button>

            <Link
              href={`/register?mode=presentiel&branch=${branch.id}`}
              className="min-h-[44px] px-5 rounded-xl bg-[#2D0C4E] hover:bg-[#431670] text-[#F5C443] text-xs font-black inline-flex items-center gap-1.5 shadow-sm"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{isRTL ? "تسجيل حضوري بالفرع" : "Inscription Présentiel"}</span>
            </Link>
          </div>
        </div>

        {/* Branch Hero */}
        <div className="relative rounded-3xl overflow-hidden shadow-lg bg-[#2D0C4E] text-white">
          <div className="absolute inset-0">
            <img
              src={
                branch.image_url ||
                "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80"
              }
              alt={branch.name}
              className="w-full h-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E0836] via-[#2D0C4E]/80 to-transparent" />
          </div>

          <div className="relative z-10 p-6 sm:p-10 space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#F5C443] text-[#1F0B36] text-xs font-black inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isRTL ? "فرع معتمد رسمياً" : "Centre agréé"}</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 text-purple-100 text-xs font-bold">
                {branch.city || "الجزائر"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">{branch.name}</h1>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <a
                href={targetMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-5 py-3 rounded-2xl bg-[#F5C443] hover:bg-[#E4B230] text-[#1F0B36] font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2"
              >
                <Navigation className="w-4 h-4" />
                <span>Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <Link
                href={`/register?mode=presentiel&branch=${branch.id}`}
                className="min-h-[48px] px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm border border-white/20 inline-flex items-center justify-center gap-2"
              >
                <CalendarCheck className="w-4 h-4 text-[#F5C443]" />
                <span>{isRTL ? "اختر التكوين والفوج بهذا الفرع" : "Choisir un groupe dans ce centre"}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Map & Contact Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="surface-card p-5 sm:p-7 space-y-4">
              <h2 className="text-lg font-black text-[#1F0B36] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#5C248B]" />
                <span>{isRTL ? "موقع الفرع على الخريطة" : "Localisation"}</span>
              </h2>
              <div className="relative w-full h-72 sm:h-96 rounded-2xl overflow-hidden border border-purple-100 bg-gray-50">
                <iframe
                  title={branch.name}
                  src={embedMapUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  allowFullScreen
                />
              </div>
              <p className="text-xs text-[#5B4670] font-bold">{branch.address}</p>
            </div>

            <div className="surface-card p-5 sm:p-7 space-y-4">
              <h3 className="text-base font-black text-[#1F0B36]">
                {isRTL ? "تجهيزات ومرافق الفرع" : "Équipements du centre"}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  isRTL ? "قاعات تدريس تفاعلية ذكية" : "Salles interactives connectées",
                  isRTL ? "مخابر صوتية للغات" : "Laboratoires de langues",
                  isRTL ? "أفواج مصغرة لمتابعة أفضل" : "Groupes réduits",
                  isRTL ? "استقبال وتوجيه أكاديمي يومي" : "Accueil et orientation",
                ].map((fac, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#FAF8FC] border border-purple-100 flex items-center gap-2.5 text-xs font-bold text-[#3D235A]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{fac}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="surface-card p-5 sm:p-7 space-y-4 h-fit">
            <h3 className="text-base font-black text-[#1F0B36] pb-3 border-b border-purple-100">
              {isRTL ? "بيانات التواصل" : "Coordonnées"}
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#FAF8FC] flex items-center gap-3">
                <UserCheck className="w-5 h-5 text-[#5C248B] shrink-0" />
                <div>
                  <span className="text-[10px] text-[#7C6A90] block font-bold">
                    {isRTL ? "المدير المشرف" : "Directeur"}
                  </span>
                  <span className="font-black text-[#1F0B36]">{branch.director || "—"}</span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF8FC] flex items-center gap-3">
                <Phone className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-[10px] text-[#7C6A90] block font-bold">
                    {isRTL ? "الهاتف" : "Téléphone"}
                  </span>
                  <span className="font-mono font-bold text-[#1F0B36]" dir="ltr">
                    {branch.phone || "0550 12 34 56"}
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF8FC] flex items-center gap-3">
                <Mail className="w-5 h-5 text-blue-600 shrink-0" />
                <div>
                  <span className="text-[10px] text-[#7C6A90] block font-bold">Email</span>
                  <span className="font-mono font-bold text-[#1F0B36]">{branch.email || "contact@fasaha.dz"}</span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF8FC] flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <span className="text-[10px] text-[#7C6A90] block font-bold">
                    {isRTL ? "أوقات العمل" : "Horaires"}
                  </span>
                  <span className="font-bold text-[#1F0B36]">08:30 - 19:30</span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF8FC] flex items-center gap-3">
                <Users className="w-5 h-5 text-[#5C248B] shrink-0" />
                <div>
                  <span className="text-[10px] text-[#7C6A90] block font-bold">
                    {isRTL ? "الاستيعاب" : "Capacité"}
                  </span>
                  <span className="font-bold text-[#1F0B36]">{branch.capacity || "500"}</span>
                </div>
              </div>
            </div>

            <Link
              href={`/register?mode=presentiel&branch=${branch.id}`}
              className="min-h-[48px] w-full rounded-xl bg-[#2D0C4E] hover:bg-[#431670] text-[#F5C443] font-black text-xs flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{isRTL ? "تسجيل في هذا الفرع" : "S'inscrire dans ce centre"}</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer currentLang={currentLang} />
    </div>
  );
}
