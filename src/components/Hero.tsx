"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Trophy,
  UserPlus,
  BookOpen,
  CheckCircle2,
  Users,
  Award,
} from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";

interface HeroProps {
  currentLang: Lang;
  onOpenRegisterModal?: () => void;
  onOpenTestModal?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ currentLang }) => {
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;
  const isRTL = t.dir === "rtl";
  const isEN = currentLang === "en";
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const tracks = [
    { id: "english", ar: "الإنجليزية", en: "English" },
    { id: "french", ar: "الفرنسية", en: "French" },
    { id: "german", ar: "الألمانية", en: "German" },
    { id: "spanish", ar: "الإسبانية", en: "Spanish" },
    { id: "support", ar: "الدعم المدرسي", en: "School Support" },
  ];
  const [selectedTrack, setSelectedTrack] = useState("english");
  const [quickModalOpen, setQuickModalOpen] = useState(false);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#1B0630] via-[#2D0C4E] to-[#3F126B] text-white pt-6 pb-10 sm:pt-12 sm:pb-20 lg:pt-16 lg:pb-24">
      {/* Ambient Royal Gold & Violet Glows */}
      <div className="absolute -top-28 end-0 w-72 h-72 sm:w-[440px] sm:h-[440px] rounded-full bg-[#F5C443]/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 start-0 w-64 h-64 sm:w-96 sm:h-96 rounded-full bg-purple-400/20 blur-3xl pointer-events-none" />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Right/Start Column: Royal Typography, Pillars & CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-center items-center text-center lg:items-start lg:text-start">
            {/* Brand Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-[#F5C443] text-[11px] sm:text-xs font-extrabold border border-[#F5C443]/30 mb-4 sm:mb-5 w-fit shadow-sm">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>
                {isEN
                  ? "International Language Institute • FUN LEARNING"
                  : "المعهد الدولي لتعليم اللغات • FUN LEARNING"}
              </span>
            </div>

            {/* Bold Headline */}
            <h1 className="text-[24px] sm:text-4xl lg:text-[46px] font-black text-white leading-[1.3] tracking-tight mb-3 sm:mb-5">
              {isEN ? (
                <>
                  Learn Languages with{" "}
                  <span className="text-[#F5C443]">Fun &amp; Excellence</span>
                </>
              ) : (
                <>
                  تعلّم اللغات بمتعة واحترافية في{" "}
                  <span className="text-[#F5C443]">المعهد الدولي لتعليم اللغات</span>
                </>
              )}
            </h1>

            {/* Subtitle: concise on mobile ("أكثر من 15 فرع"), full on sm+ */}
            <p className="sm:hidden text-sm text-[#F5C443] font-black mb-5">
              {isEN ? "Over 15 Branches Nationwide" : "أكثر من 15 فرع"}
            </p>
            <p className="hidden sm:block text-base lg:text-lg text-purple-100/90 font-medium leading-relaxed mb-7 max-w-2xl">
              {isEN
                ? "Interactive language programs, international exam preparation (IELTS, DELF, Goethe, DELE), and school support classes — available in-campus and online."
                : "برامج تعليمية تفاعلية، تحضير رسمي للشهادات الدولية، ودروس دعم مدرسي لجميع الأطوار — حضورياً في فروعنا أو عن بُعد عبر المنصة الرقمية."}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3.5 mb-6 sm:mb-8">
              <Link
                href="/register"
                className="min-h-[48px] sm:min-h-[52px] inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 rounded-2xl sm:rounded-full bg-[#F5C443] hover:bg-[#E4B230] text-[#1F0B36] font-black text-sm sm:text-base shadow-[0_10px_28px_-4px_rgba(245,196,67,0.55)] hover:shadow-xl active:scale-[0.98] transition-all"
              >
                <UserPlus className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span>{isEN ? "Register Now" : "سجل الآن"}</span>
                <ArrowIcon className="w-4 h-4 shrink-0" />
              </Link>

              <a
                href="#courses"
                className="min-h-[46px] sm:min-h-[52px] inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 rounded-2xl sm:rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 font-bold text-sm sm:text-base transition-all active:scale-[0.98]"
              >
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-[#F5C443] shrink-0" />
                <span>{isEN ? "Explore Programs" : "استكشف البرامج والدورات"}</span>
              </a>
            </div>

            {/* 3 Value Pillars (Compact Pills on Mobile, Cards on Desktop) */}
            <div className="w-full flex flex-wrap justify-center lg:grid lg:grid-cols-3 gap-2 sm:gap-3 pt-4 sm:pt-5 border-t border-white/15">
              <div className="flex items-center gap-1.5 sm:gap-2.5 bg-white/10 sm:bg-white/5 rounded-full sm:rounded-2xl px-3 py-1.5 sm:px-3.5 sm:py-2.5 border border-white/10">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F5C443] shrink-0" />
                <span className="text-[11px] sm:text-xs font-bold text-purple-100">
                  {isEN ? "Fun Interactive Methods" : "مناهج تفاعلية حديثة"}
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2.5 bg-white/10 sm:bg-white/5 rounded-full sm:rounded-2xl px-3 py-1.5 sm:px-3.5 sm:py-2.5 border border-white/10">
                <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F5C443] shrink-0" />
                <span className="text-[11px] sm:text-xs font-bold text-purple-100">
                  {isEN ? "Small Groups & Tracking" : "أفواج مصغرة ومتابعة"}
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2.5 bg-white/10 sm:bg-white/5 rounded-full sm:rounded-2xl px-3 py-1.5 sm:px-3.5 sm:py-2.5 border border-white/10">
                <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F5C443] shrink-0" />
                <span className="text-[11px] sm:text-xs font-bold text-purple-100">
                  {isEN ? "Certified Diplomas" : "شهادات دولية معتمدة"}
                </span>
              </div>
            </div>
          </div>

          {/* Left/End Column: Mobile Quick Trigger Modal + Desktop Bento Showcase */}
          <div className="lg:col-span-5">
            {/* Mobile Compact Trigger Button for Track Selection & Quick Registration Modal */}
            <div className="sm:hidden">
              <button
                type="button"
                onClick={() => setQuickModalOpen(true)}
                className="w-full p-4 rounded-2xl bg-white/10 backdrop-blur-xl border border-[#F5C443]/40 flex items-center justify-between gap-3 text-start shadow-lg cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#F5C443] bg-white shrink-0">
                    <img
                      src="/logo.jpg"
                      alt="Fun Learning Logo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs font-black text-[#F5C443] truncate">
                      {isEN ? "Choose Track & Quick Register" : "اختيار المسار والتسجيل السريع"}
                    </span>
                    <span className="block text-[11px] text-purple-100/85 font-bold truncate">
                      {isEN ? "English • French • German • Support" : "الإنجليزية • الفرنسية • الألمانية • الدعم"}
                    </span>
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-[#F5C443] text-[#1F0B36] text-xs font-black shrink-0">
                  {isEN ? "Choose" : "اختر"}
                </span>
              </button>
            </div>

            {/* Desktop & Tablet Full Bento Showcase */}
            <div className="hidden sm:block rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 p-5 shadow-2xl space-y-4">
              {/* Top Bar with FUN LEARNING Logo + Live Intake Badge */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden border-2 border-[#F5C443] bg-white shrink-0">
                    <img
                      src="/logo.jpg"
                      alt="Fun Learning Logo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[11px] sm:text-xs font-black text-[#F5C443] truncate">
                      FUN LEARNING
                    </span>
                    <span className="block text-[10px] sm:text-[11px] text-purple-100/80 font-bold truncate">
                      {isEN ? "Admissions Open" : "التسجيلات مفتوحة الآن"}
                    </span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 text-[10px] sm:text-[11px] font-extrabold shrink-0">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {isEN ? "Limited Seats" : "مقاعد محدودة"}
                </span>
              </div>

              {/* Bento 2-Photo Grid */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div className="relative h-28 sm:h-48 rounded-2xl overflow-hidden bg-[#1E0836] border border-white/10">
                  <Image
                    src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80"
                    alt="Interactive classroom"
                    fill
                    sizes="(max-width: 1024px) 45vw, 20vw"
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E0836]/80 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 start-2.5 text-[11px] font-black text-white">
                    {isEN ? "Interactive Classes" : "حصص تفاعلية"}
                  </span>
                </div>

                <div className="relative h-28 sm:h-48 rounded-2xl overflow-hidden bg-[#1E0836] border border-white/10">
                  <Image
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80"
                    alt="Language workshops"
                    fill
                    sizes="(max-width: 1024px) 45vw, 20vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E0836]/80 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 start-2.5 text-[11px] font-black text-[#F5C443]">
                    {isEN ? "98.4% Success Rate" : "98.4% نسبة النجاح"}
                  </span>
                </div>
              </div>

              {/* Interactive Track Chips + Quick Action */}
              <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-bold text-purple-100">
                  <span>{isEN ? "Choose your track:" : "اختر مسارك المفضل:"}</span>
                  <span className="inline-flex items-center gap-1 text-[#F5C443]">
                    <Trophy className="w-3.5 h-3.5" />
                    {isEN ? "IELTS • DELF • Goethe" : "IELTS • DELF • Goethe"}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {tracks.map((tr) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => setSelectedTrack(tr.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer ${
                        selectedTrack === tr.id
                          ? "bg-[#F5C443] text-[#1F0B36] shadow-xs"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      {isEN ? tr.en : tr.ar}
                    </button>
                  ))}
                </div>

                <Link
                  href="/register"
                  className="w-full py-2.5 rounded-xl bg-white text-[#2D0C4E] hover:bg-[#F5C443] font-black text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <span>{isEN ? "Start Registration" : "ابدأ التسجيل في هذا المسار"}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Quick Track & Registration Modal */}
      {quickModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 sm:p-4"
          onClick={() => setQuickModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#2D0C4E] border border-[#F5C443]/30 p-5 text-white shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full overflow-hidden border border-[#F5C443] bg-white shrink-0">
                  <img src="/logo.jpg" alt="Fun Learning" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-[#F5C443]">
                    {isEN ? "Quick Registration" : "اختيار المسار والتسجيل السريع"}
                  </h3>
                  <p className="text-[11px] text-purple-100/80">
                    {isEN ? "Select your preferred track" : "حدد المسار المناسب ثم ابدأ التسجيل"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuickModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 text-white font-black text-xs flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {tracks.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setSelectedTrack(tr.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    selectedTrack === tr.id
                      ? "bg-[#F5C443] text-[#1F0B36] shadow-xs"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {isEN ? tr.en : tr.ar}
                </button>
              ))}
            </div>

            <Link
              href="/register"
              onClick={() => setQuickModalOpen(false)}
              className="w-full py-3 rounded-2xl bg-[#F5C443] text-[#1F0B36] font-black text-sm flex items-center justify-center gap-2 shadow-lg"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isEN ? "Register Now" : "سجل الآن في هذا المسار"}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
};
