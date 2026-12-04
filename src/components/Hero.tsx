"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck, Trophy, HelpCircle } from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";
import { useSiteContent } from "@/lib/useSiteContent";

interface HeroProps {
  currentLang: Lang;
  onOpenRegisterModal: () => void;
  onOpenTestModal: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  currentLang,
  onOpenRegisterModal,
  onOpenTestModal,
}) => {
  const t = I18N_DATA[currentLang];
  const cms = useSiteContent();
  const isRTL = t.dir === "rtl";

  return (
    <section className="relative overflow-hidden pt-8 pb-14 md:pt-12 md:pb-20 bg-gradient-to-b from-[#FAF7FC] via-white to-[#FAF7FC]">
      {/* دوائر خلفية خفيفة */}
      <div className="absolute top-10 right-0 -mr-20 w-96 h-96 rounded-full bg-purple-100/40 blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 -ml-20 w-80 h-80 rounded-full bg-amber-100/40 blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* العمود 1 في DOM: النصوص والشارات */}
          {/* في العربية RTL: يظهر تلقائياً على اليمين (مطابق للصورة 1) */}
          {/* في الإنجليزية LTR: يظهر تلقائياً على اليسار */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            
            {/* شارة الاعتماد الرسمي */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FBF0D0] text-[#7A5300] text-xs sm:text-sm font-bold border border-[#F4E3AD] mb-5 w-fit shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-[#C28B00]" />
              <span>{currentLang === "ar" ? cms.hero_badge : t.hero.accreditation}</span>
            </div>

            {/* العنوان الرئيسي العريض */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[46px] font-black text-[#2D0C4E] leading-[1.28] tracking-tight mb-5">
              {currentLang === "ar" ? cms.hero_title : t.hero.title}
            </h1>

            {/* الفقرة الوصفية */}
            <p className="text-base sm:text-lg text-[#553E6A] font-medium leading-relaxed mb-8 max-w-2xl">
              {currentLang === "ar" ? cms.hero_subtitle : t.hero.subtitle}
            </p>

            {/* أزرار الحجز والاختبار */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10 hero-cta-group">
              {/* زر سجل الآن الأصفر: يأخذ الطالب إلى صفحة /register */}
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-[#F6CF57] hover:bg-[#E5B430] text-[#2D0C4E] font-black text-base shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
              >
                <span>{currentLang === "ar" ? cms.hero_primary_btn : t.hero.cta_register}</span>
                {isRTL ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
              </Link>

              {/* زر اختبار تحديد المستوى البنفسجي */}
              <button
                onClick={onOpenTestModal}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
              >
                <HelpCircle className="w-5 h-5 text-[#F6CF57]" />
                <span>{t.hero.cta_test}</span>
              </button>
            </div>

            {/* شراكات أكاديمية ديبلوماسية */}
            <div className="pt-6 border-t border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-xs sm:text-sm font-black text-[#2D0C4E]">
                  {t.hero.diplomatic_partners}
                </h4>
                <p className="text-[11px] sm:text-xs text-[#7B6691] font-medium mt-0.5">
                  {t.hero.diplomatic_sub}
                </p>
              </div>

              {/* شارات المراكز المعتمدة */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-md bg-[#2D0C4E] text-[#F6CF57] font-black text-xs tracking-wider shadow-2xs">
                  DELE
                </span>
                <span className="px-3 py-1 rounded-md bg-[#2D0C4E] text-white font-black text-xs tracking-wider shadow-2xs">
                  TCF
                </span>
                <span className="px-3 py-1 rounded-md bg-[#2D0C4E] text-[#F6CF57] font-black text-xs tracking-wider shadow-2xs">
                  DELF
                </span>
                <span className="px-3 py-1 rounded-md bg-[#2D0C4E] text-white font-black text-xs tracking-wider shadow-2xs">
                  Goethe
                </span>
                <span className="px-3 py-1 rounded-md bg-[#2D0C4E] text-[#F6CF57] font-black text-xs tracking-wider shadow-2xs">
                  IELTS
                </span>
              </div>
            </div>

          </div>

          {/* العمود 2 في DOM: الصورة وبطاقة نسبة النجاح */}
          {/* في العربية RTL: يظهر تلقائياً على اليسار (مطابق للصورة 1) */}
          {/* في الإنجليزية LTR: يظهر تلقائياً على اليمين */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md lg:max-w-none">
              {/* إطار الصورة */}
              <div className="relative rounded-3xl p-2.5 bg-gradient-to-br from-[#E2CEF7] via-[#F4EBFC] to-[#DCC3F5] shadow-2xl transition-transform hover:scale-[1.01]">
                <div className="relative w-full h-[360px] sm:h-[420px] md:h-[480px] rounded-[22px] overflow-hidden bg-purple-900">
                  <Image
                    src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80"
                    alt="Dar El Fassaha Students and Teachers"
                    fill
                    className="object-cover object-center"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2D0C4E]/60 via-transparent to-black/10" />
                </div>

                {/* البطاقة العائمة أسفل الصورة (دورة الربيع 2025 + 98.4%) */}
                <div className="absolute -bottom-5 left-4 right-4 sm:left-6 sm:right-6 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-purple-100 flex items-center justify-between gap-4">
                  
                  {/* يسار البطاقة في RTL: النسبة والكأس */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#F6CF57] text-[#2D0C4E] flex items-center justify-center shadow-md">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col text-start">
                      <span className="text-xl sm:text-2xl font-black text-[#2D0C4E] leading-none">
                        98.4%
                      </span>
                      <span className="text-[10px] text-gray-500 font-semibold">
                        {t.hero.success_rate_label}
                      </span>
                    </div>
                  </div>

                  {/* يمين البطاقة في RTL: اسم الدورة ومقاعد محدودة */}
                  <div className="flex flex-col text-end">
                    <span className="text-xs sm:text-sm font-black text-[#2D0C4E]">
                      {t.hero.spring_intake}
                    </span>
                    <span className="text-[11px] font-bold text-rose-600 flex items-center justify-end gap-1 mt-0.5">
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
