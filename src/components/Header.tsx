"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Phone, 
  Megaphone, 
  Menu, 
  X, 
  Globe, 
  ChevronDown, 
  GraduationCap, 
  Building2, 
  Receipt, 
  Sparkles,
  UserCircle2,
  Lock
} from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";
import { useSiteContent } from "@/lib/useSiteContent";
import { setGoogleTranslateLang } from "@/components/GoogleTranslateScript";

interface HeaderProps {
  currentLang: Lang;
  onLanguageChange: (lang: Lang) => void;
  onOpenRegisterModal?: () => void;
  onOpenTestModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  onOpenTestModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const handleSwitchLanguage = (lang: Lang) => {
    onLanguageChange(lang);
    setGoogleTranslateLang(lang);
  };
  const t = I18N_DATA[currentLang];
  const cms = useSiteContent();

  return (
    <header className="w-full sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-xs border-b border-purple-100">
      
      {/* 1. الشريط العلوي (Notice Bar) */}
      <div className="w-full bg-[#F6CF57] text-[#2D0C4E] text-xs py-2 px-4 sm:px-8 xl:px-12 transition-all">
        <div className="w-full max-w-[1720px] mx-auto flex items-center justify-between font-bold flex-wrap gap-3">
          
          {/* اليمين: الإعلان ومكبر الصوت */}
          <div className="flex items-center gap-2 truncate">
            <Megaphone className="w-4 h-4 shrink-0 text-[#2D0C4E]" />
            <span className="truncate">{currentLang === "ar" ? cms.ticker_text : t.notice}</span>
          </div>

          {/* الوسط: رابط حجز مقعد أكاديمي فقط طبقاً للتعليمات */}
          <div className="flex items-center gap-2">
            <Link
              href="/register"
              className="px-3.5 py-1 rounded-full bg-white text-[#2D0C4E] text-[11px] font-black hover:bg-amber-100 transition-colors shadow-2xs inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>حجز مقعد أكاديمي</span>
            </Link>
          </div>

          {/* اليسار: رقم الهاتف */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0" dir="ltr">
            <Phone className="w-3.5 h-3.5 text-[#2D0C4E]" />
            <span>{cms.phone || t.hotline}</span>
          </div>

        </div>
      </div>

      {/* 2. شريط التنقل الرئيسي (Navbar) */}
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 xl:px-10 py-3.5 flex items-center justify-between gap-4 flex-nowrap">
        
        {/* الشعار */}
        <Link href="/" className="flex items-center gap-3 group shrink-0 whitespace-nowrap">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-[#2D0C4E] to-[#5C248B] text-[#F6CF57] font-black text-xl flex items-center justify-center shadow-md">
            ل
          </div>
          <div className="flex flex-col">
            <span className="text-base sm:text-lg md:text-xl lg:text-[22px] font-black text-[#2D0C4E] tracking-tight leading-tight whitespace-nowrap">
              {currentLang === "ar" ? (cms.institute_name || t.brand_title) : t.brand_title}
            </span>
            <span className="text-[10px] sm:text-[11px] md:text-xs text-[#7B6691] font-bold mt-0.5 whitespace-nowrap">
              {currentLang === "ar" ? (cms.institute_slogan || t.brand_sub) : t.brand_sub}
            </span>
          </div>
        </Link>

        {/* روابط التنقل في المنتصف متسعة ومريحة */}
        <nav className="hidden xl:flex items-center gap-5 2xl:gap-8 text-xs 2xl:text-sm font-bold text-[#48286A] mx-auto whitespace-nowrap flex-nowrap">
          <Link
            href="/"
            className="text-[#2D0C4E] font-black hover:text-[#5C248B] transition-colors py-1 whitespace-nowrap"
          >
            {t.nav.home}
          </Link>
          <a
            href="#courses"
            className="hover:text-[#2D0C4E] transition-colors py-1 whitespace-nowrap"
          >
            {t.nav.courses}
          </a>
          <a
            href="#branches"
            className="hover:text-[#2D0C4E] transition-colors py-1 whitespace-nowrap"
          >
            {t.nav.branches}
          </a>
          <a
            href="#faculty"
            className="hover:text-[#2D0C4E] transition-colors py-1 whitespace-nowrap"
          >
            {t.nav.faculty}
          </a>
          <a
            href="#testimonials"
            className="hover:text-[#2D0C4E] transition-colors py-1 whitespace-nowrap"
          >
            {t.nav.testimonials}
          </a>
          <a
            href="#contact"
            className="hover:text-[#2D0C4E] transition-colors py-1 whitespace-nowrap"
          >
            {t.nav.contact}
          </a>
        </nav>

        {/* أزرار الإجراءات + أعلام تبديل اللغة (AR / EN) على اليسار في سطر واحد */}
        <div className="hidden lg:flex items-center gap-2.5 2xl:gap-3 shrink-0 flex-nowrap">
          {/* محوّل اللغة بأعلام الجزائر وإنجلترا فقط AR / EN */}
          <div className="flex items-center bg-[#F6EFFD] rounded-full p-1 border border-purple-200 text-xs font-bold text-[#4A157E] shrink-0">
            <button
              type="button"
              onClick={() => handleSwitchLanguage("ar")}
              title="العربية (الجزائر)"
              className={`px-2.5 py-1 rounded-full transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                currentLang === "ar"
                  ? "bg-[#2D0C4E] text-white shadow-xs font-black"
                  : "hover:text-[#2D0C4E]"
              }`}
            >
              <span className="text-sm">🇩🇿</span>
              <span>AR</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLanguage("en")}
              title="English (United Kingdom)"
              className={`px-2.5 py-1 rounded-full transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                currentLang === "en"
                  ? "bg-[#2D0C4E] text-white shadow-xs font-black"
                  : "hover:text-[#2D0C4E]"
              }`}
            >
              <span className="text-sm">🇬🇧</span>
              <span>EN</span>
            </button>
          </div>

          {/* زر دخول المنصة */}
          <Link
            href="/login"
            className="px-3.5 2xl:px-4 py-2 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Lock className="w-3.5 h-3.5 text-[#F6CF57]" />
            <span>دخول المنصة</span>
          </Link>

          {/* زر سجل الآن الأصفر */}
          <Link
            href="/register"
            className="px-4 2xl:px-5 py-2 rounded-full bg-[#F6CF57] hover:bg-[#E5B430] text-[#2D0C4E] font-black text-xs shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer inline-flex items-center justify-center whitespace-nowrap shrink-0"
          >
            {t.nav.register_now}
          </Link>
        </div>

        {/* زر الهاتف المحمول للشاشات الصغيرة */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <div className="flex items-center bg-[#F6EFFD] rounded-full p-0.5 border border-purple-200 text-xs">
            <button
              type="button"
              onClick={() => handleSwitchLanguage("ar")}
              className={`px-2 py-0.5 rounded-full flex items-center gap-1 text-[11px] ${
                currentLang === "ar" ? "bg-[#2D0C4E] text-white font-bold" : "text-gray-700"
              }`}
            >
              <span>🇩🇿</span> AR
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLanguage("en")}
              className={`px-2 py-0.5 rounded-full flex items-center gap-1 text-[11px] ${
                currentLang === "en" ? "bg-[#2D0C4E] text-white font-bold" : "text-gray-700"
              }`}
            >
              <span>🇬🇧</span> EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-[#2D0C4E] hover:bg-purple-100 transition-colors cursor-pointer"
            aria-label="قائمة الهاتف"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* قائمة الهاتف المحمول المنسدلة */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-purple-200 px-6 py-5 space-y-4 shadow-xl text-right">
          
          {/* زر تسجيل الدخول الموحد في الهاتف */}
          <div className="p-3 bg-[#FAF5FC] rounded-2xl border border-purple-100 flex items-center justify-between gap-3">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 py-2.5 px-3 text-center rounded-xl bg-[#2D0C4E] text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Lock className="w-3.5 h-3.5 text-[#F6CF57]" />
              <span>دخول المنصة (تسجيل الدخول)</span>
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 text-center rounded-xl bg-[#F6CF57] text-[#2D0C4E] font-black text-xs flex items-center justify-center gap-1"
            >
              <span>حجز مقعد</span>
            </Link>
          </div>

          <div className="flex flex-col space-y-2 font-bold text-sm text-[#2D0C4E]">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 border-b border-gray-100 text-[#2D0C4E]"
            >
              {t.nav.home}
            </Link>
            <a
              href="#courses"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 border-b border-gray-100"
            >
              {t.nav.courses}
            </a>
            <a
              href="#branches"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 border-b border-gray-100"
            >
              {t.nav.branches}
            </a>
            <a
              href="#faculty"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 border-b border-gray-100"
            >
              {t.nav.faculty}
            </a>
            <a
              href="#testimonials"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 border-b border-gray-100"
            >
              {t.nav.testimonials}
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 border-b border-gray-100"
            >
              {t.nav.contact}
            </a>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              href="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 rounded-xl bg-[#F6CF57] text-[#2D0C4E] text-center font-black text-sm shadow-md block"
            >
              {t.nav.register_now}
            </Link>
          </div>
        </div>
      )}

    </header>
  );
};
