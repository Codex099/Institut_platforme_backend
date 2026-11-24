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

interface HeaderProps {
  currentLang: Lang;
  onLanguageChange: (lang: Lang) => void;
  onOpenRegisterModal?: () => void;
  onOpenTestModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  onOpenTestModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portalDropdownOpen, setPortalDropdownOpen] = useState(false);
  const t = I18N_DATA[currentLang];
  const cms = useSiteContent();

  return (
    <header className="w-full sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-xs border-b border-purple-100">
      
      {/* 1. الشريط العلوي (Notice Bar) */}
      <div className="w-full bg-[#F6CF57] text-[#2D0C4E] text-xs py-1.5 px-4 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between font-bold flex-wrap gap-2">
          
          {/* اليمين: الإعلان ومكبر الصوت */}
          <div className="flex items-center gap-2 truncate">
            <Megaphone className="w-4 h-4 shrink-0 text-[#2D0C4E]" />
            <span className="truncate">{currentLang === "ar" ? cms.ticker_text : t.notice}</span>
          </div>

          {/* الوسط: رابط حجز مقعد أكاديمي فقط طبقاً للتعليمات */}
          <div className="flex items-center gap-2">
            <Link
              href="/register"
              className="px-3 py-0.5 rounded-full bg-white text-[#2D0C4E] text-[11px] font-black hover:bg-amber-100 transition-colors shadow-2xs inline-flex items-center gap-1"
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        
        {/* الشعار */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex flex-col">
            <span className="text-xl md:text-2xl font-black text-[#2D0C4E] tracking-tight leading-none">
              {currentLang === "ar" ? (cms.institute_name || t.brand_title) : t.brand_title}
            </span>
            <span className="text-[11px] md:text-xs text-[#7B6691] font-semibold mt-1">
              {currentLang === "ar" ? (cms.institute_slogan || t.brand_sub) : t.brand_sub}
            </span>
          </div>
        </Link>

        {/* روابط التنقل في المنتصف */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-bold text-[#48286A]">
          <Link
            href="/"
            className="text-[#2D0C4E] font-black hover:text-[#5C248B] transition-colors"
          >
            {t.nav.home}
          </Link>
          <a
            href="#courses"
            className="hover:text-[#2D0C4E] transition-colors"
          >
            {t.nav.courses}
          </a>
          <a
            href="#branches"
            className="hover:text-[#2D0C4E] transition-colors"
          >
            {t.nav.branches}
          </a>
          <a
            href="#faculty"
            className="hover:text-[#2D0C4E] transition-colors"
          >
            {t.nav.faculty}
          </a>
          <a
            href="#testimonials"
            className="hover:text-[#2D0C4E] transition-colors"
          >
            {t.nav.testimonials}
          </a>
          <a
            href="#contact"
            className="hover:text-[#2D0C4E] transition-colors"
          >
            {t.nav.contact}
          </a>
        </nav>

        {/* أزرار الإجراءات + تبديل اللغة (العربية / English) على اليسار */}
        <div className="hidden lg:flex items-center gap-3">
          {/* محوّل اللغة (عربية / English فقط) */}
          <div className="flex items-center bg-[#F6EFFD] rounded-full p-1 border border-purple-200 text-xs font-bold text-[#4A157E]">
            <Globe className="w-3.5 h-3.5 mx-1.5 text-purple-700" />
            <button
              type="button"
              onClick={() => onLanguageChange("ar")}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                currentLang === "ar"
                  ? "bg-[#2D0C4E] text-white shadow-xs font-black"
                  : "hover:text-[#2D0C4E]"
              }`}
            >
              العربية
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange("en")}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                currentLang === "en"
                  ? "bg-[#2D0C4E] text-white shadow-xs font-black"
                  : "hover:text-[#2D0C4E]"
              }`}
            >
              English
            </button>
          </div>

          {/* زر اختبار تحديد المستوى */}
          <button
            type="button"
            onClick={onOpenTestModal}
            className="px-5 py-2.5 rounded-full border border-purple-200 text-[#2D0C4E] hover:bg-purple-50 text-sm font-bold transition-all shadow-2xs hover:border-[#2D0C4E] cursor-pointer"
          >
            {t.nav.level_test}
          </button>

          {/* زر دخول المنصة */}
          <Link
            href="/login"
            className="px-4 py-2.5 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#F6CF57]" />
            <span>دخول المنصة</span>
          </Link>

          {/* زر سجل الآن الأصفر: يأخذ المستخدم مباشرة إلى صفحة /register */}
          <Link
            href="/register"
            className="px-6 py-2.5 rounded-full bg-[#F6CF57] hover:bg-[#E5B430] text-[#2D0C4E] font-black text-sm shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer inline-flex items-center justify-center"
          >
            {t.nav.register_now}
          </Link>
        </div>

        {/* زر الهاتف المحمول للشاشات الصغيرة */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => onLanguageChange(currentLang === "ar" ? "en" : "ar")}
            className="px-2.5 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black"
          >
            {currentLang === "ar" ? "English" : "العربية"}
          </button>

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
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTestModal();
              }}
              className="w-full py-2.5 rounded-xl border border-[#2D0C4E] text-[#2D0C4E] text-center font-bold text-sm"
            >
              {t.nav.level_test}
            </button>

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
