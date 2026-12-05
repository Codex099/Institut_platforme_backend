"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck, Trophy, Building2, Globe } from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";
import { useSiteContent } from "@/lib/useSiteContent";

interface HeroProps {
  currentLang: Lang;
  onOpenRegisterModal?: () => void;
  onOpenTestModal?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ currentLang }) => {
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;
  const cms = useSiteContent();
  const isRTL = t.dir === "rtl";

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section className="relative overflow-hidden pt-6 pb-12 sm:pt-10 sm:pb-16 lg:pt-14 lg:pb-24 bg-gradient-to-b from-[#FAF8FC] via-white to-[#F4EFFA]/50">
      {/* Subtle ambient glow */}
      <div className="absolute -top-24 end-0 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-purple-200/30 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 start-0 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[#F5C443]/20 blur-3xl pointer-events-none" />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Text & CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-center text-start">
            {/* Accreditation pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF7DF] text-[#7A5300] text-xs font-bold border border-amber-200/80 mb-5 w-fit shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-[#C28B00] shrink-0" />
              <span>{currentLang === "ar" ? cms.hero_badge : t.hero.accreditation}</span>
            </div>

            {/* Headline */}
            <h1 className="text-2xl sm:text-4xl lg:text-[46px] font-black text-[#1F0B36] leading-[1.28] tracking-tight mb-4 sm:mb-5">
              {currentLang === "ar" ? cms.hero_title : t.hero.title}
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base lg:text-lg text-[#5B4670] font-medium leading-relaxed mb-7 sm:mb-8 max-w-2xl">
              {currentLang === "ar" ? cms.hero_subtitle : t.hero.subtitle}
            </p>

            {/* Dual Registration CTAs (Présentiel & Online) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-9">
              <Link
                href="/register?mode=presentiel"
                className="min-h-[52px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl sm:rounded-full bg-[#F5C443] hover:bg-[#E4B230] text-[#1F0B36] font-black text-sm sm:text-base shadow-[0_8px_24px_-4px_rgba(245,196,67,0.5)] hover:shadow-xl active:scale-[0.98] transition-all"
              >
                <Building2 className="w-5 h-5 shrink-0" />
                <span>{t.hero.cta_presentiel}</span>
                <ArrowIcon className="w-4 h-4 shrink-0" />
              </Link>

              <Link
                href="/register?mode=online"
                className="min-h-[52px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl sm:rounded-full bg-[#2D0C4E] hover:bg-[#431670] text-white font-bold text-sm sm:text-base shadow-md hover:shadow-xl active:scale-[0.98] transition-all"
              >
                <Globe className="w-5 h-5 text-[#F5C443] shrink-0" />
                <span>{t.hero.cta_online}</span>
                <ArrowIcon className="w-4 h-4 shrink-0 text-[#F5C443]" />
              </Link>
            </div>

            {/* Partners strip */}
            <div className="pt-5 border-t border-purple-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-xs sm:text-sm font-black text-[#1F0B36]">
                  {t.hero.diplomatic_partners}
                </h4>
                <p className="text-[11px] sm:text-xs text-[#7C6A90] font-medium mt-0.5">
                  {t.hero.diplomatic_sub}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {["DELE", "TCF", "DELF", "Goethe", "IELTS"].map((badge, i) => (
                  <span
                    key={badge}
                    className={`px-3 py-1 rounded-lg font-black text-xs tracking-wider shadow-2xs ${
                      i % 2 === 0
                        ? "bg-[#2D0C4E] text-[#F5C443]"
                        : "bg-[#F4EFFA] text-[#2D0C4E] border border-purple-200"
                    }`}
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Visual Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md lg:max-w-none pb-6 sm:pb-0">
              <div className="relative rounded-3xl p-2 bg-gradient-to-br from-[#E6D6F8] via-[#F7F1FC] to-[#DFC8F6] shadow-[0_18px_45px_-12px_rgba(45,12,78,0.22)]">
                <div className="relative w-full h-[260px] sm:h-[380px] lg:h-[460px] rounded-[20px] overflow-hidden bg-[#2D0C4E]">
                  <Image
                    src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80"
                    alt="Institute learning campus"
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 448px, 42vw"
                    className="object-cover object-center"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E0836]/70 via-transparent to-black/10" />
                </div>

                {/* Floating Stat Bar */}
                <div className="relative sm:absolute sm:-bottom-5 sm:inset-x-6 -mt-6 mx-3 sm:mx-0 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 shadow-xl border border-purple-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#F5C443] text-[#1F0B36] flex items-center justify-center shadow-sm shrink-0">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 text-start">
                      <span className="text-lg sm:text-2xl font-black text-[#1F0B36] leading-none block">
                        98.4%
                      </span>
                      <span className="text-[10px] sm:text-[11px] text-[#7C6A90] font-semibold block truncate">
                        {t.hero.success_rate_label}
                      </span>
                    </div>
                  </div>

                  <div className="text-end shrink-0">
                    <span className="text-xs sm:text-sm font-black text-[#2D0C4E] block">
                      {t.hero.spring_intake}
                    </span>
                    <span className="text-[11px] font-bold text-rose-600 inline-flex items-center gap-1 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      {t.hero.limited_seats}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
