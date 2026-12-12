"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Phone,
  Megaphone,
  Menu,
  X,
  Lock,
  Globe,
  Building2,
  Home,
  LogIn,
  ChevronDown,
  UserPlus,
} from "lucide-react";
import { Lang, I18N_DATA, applyDocumentLanguage } from "@/lib/i18n";
import { useSiteContent } from "@/lib/useSiteContent";
import { DZFlag, GBFlag } from "@/components/ui/FlagIcons";

interface HeaderProps {
  currentLang: Lang;
  onLanguageChange: (lang: Lang) => void;
  onOpenRegisterModal?: () => void;
  onOpenTestModal?: () => void;
  activeTrack?: "online" | "presentiel" | null;
  hideBottomBar?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  activeTrack,
  hideBottomBar = false,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [urlTrack, setUrlTrack] = useState<"online" | "presentiel" | null>(null);
  const pathname = usePathname();
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;
  const isRTL = t.dir === "rtl";
  const cms = useSiteContent();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncTrack = () => {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get("mode");
      if (mode === "online" || mode === "presentiel") {
        setUrlTrack(mode);
      } else {
        setUrlTrack(null);
      }
    };
    syncTrack();
    window.addEventListener("popstate", syncTrack);
    return () => window.removeEventListener("popstate", syncTrack);
  }, [pathname]);

  const resolvedTrack = activeTrack ?? urlTrack;
  const isRegisterPage = pathname === "/register";

  const handleSwitchLanguage = (lang: Lang) => {
    applyDocumentLanguage(lang);
    onLanguageChange(lang);
  };

  const navItems = [
    { href: "/", label: t.nav.home, isLink: true },
    { href: "/#courses", label: t.nav.courses, isLink: false },
    { href: "/#branches", label: t.nav.branches, isLink: false },
    { href: "/#contact", label: t.nav.contact, isLink: false },
  ];

  const brandName = currentLang === "ar" ? "المعهد الدولي لتعليم اللغات" : t.brand_title;
  const brandSub = currentLang === "ar" ? (cms.institute_slogan || t.brand_sub) : t.brand_sub;

  return (
    <>
      <header className="w-full sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-purple-100/90 shadow-[0_2px_16px_-4px_rgba(45,12,78,0.08)]">
        {/* 1. Compact Notice Strip (hidden on extra-small mobile to save vertical space, shown sm+) */}
        <div className="hidden sm:block w-full bg-gradient-to-r from-[#2D0C4E] via-[#3A1263] to-[#2D0C4E] text-white text-xs py-1.5 px-4 lg:px-8">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <Megaphone className="w-3.5 h-3.5 text-[#F5C443] shrink-0" />
              <span className="truncate font-medium text-purple-100">
                {currentLang === "ar" ? cms.ticker_text : t.notice}
              </span>
            </div>
            <a
              href={`tel:${(cms.phone || t.hotline).replace(/\s+/g, "")}`}
              className="flex items-center gap-1.5 shrink-0 font-mono text-[11px] font-bold text-[#F5C443] hover:text-white transition-colors"
              dir="ltr"
            >
              <Phone className="w-3 h-3" />
              <span>{cms.phone || t.hotline}</span>
            </a>
          </div>
        </div>

        {/* 2. Main Single-Line Navigation Bar */}
        <div className="w-full max-w-[1440px] mx-auto px-2.5 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-3 flex-nowrap">
          {/* Brand */}
          <Link
            href="/"
            className="flex flex-1 lg:flex-none items-center gap-2 sm:gap-3 min-w-0 group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border border-[#F5C443]/60 shadow-sm shrink-0 bg-white group-hover:scale-105 transition-transform">
              <img
                src="/logo.jpg"
                alt={brandName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] sm:text-base lg:text-lg font-black text-[#2D0C4E] leading-tight whitespace-nowrap truncate max-w-[190px] sm:max-w-none">
                {brandName}
              </span>
              <span className="text-[8px] sm:text-[11px] text-[#7C6A90] font-bold leading-tight whitespace-nowrap truncate max-w-[190px] sm:max-w-none">
                {brandSub}
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links (Centered) */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex flex-1 items-center justify-center gap-6 text-sm font-bold text-[#48286A] whitespace-nowrap"
          >
            {navItems.map((item) =>
              item.isLink ? (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`py-2 transition-colors hover:text-[#2D0C4E] whitespace-nowrap ${
                    pathname === item.href ? "text-[#2D0C4E] font-black" : ""
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  className="py-2 transition-colors hover:text-[#2D0C4E] whitespace-nowrap"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          {/* Desktop Action Cluster: Language Dropdown (AR/EN) -> Single Register Now -> Portal Login */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0 flex-nowrap">
            {/* Language Dropdown (AR / EN only) */}
            <details
              className="relative"
              onBlur={(event) => {
                if (
                  !(event.relatedTarget instanceof Node) ||
                  !event.currentTarget.contains(event.relatedTarget)
                ) {
                  event.currentTarget.open = false;
                }
              }}
            >
              <summary
                aria-label="Language switcher"
                className="list-none cursor-pointer rounded-full border border-purple-200 bg-[#F4EFFA] hover:bg-purple-100/70 px-3.5 py-2 inline-flex items-center gap-2 text-xs font-black text-[#2D0C4E] [&::-webkit-details-marker]:hidden whitespace-nowrap"
              >
                {currentLang === "en" ? (
                  <GBFlag className="w-4 h-2.5 rounded-[2px] shrink-0" />
                ) : (
                  <DZFlag className="w-4 h-2.5 rounded-[2px] shrink-0" />
                )}
                <span>{currentLang === "en" ? "English" : "العربية"}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#5C248B]" />
              </summary>
              <div
                role="menu"
                aria-label="Choose language"
                className="absolute end-0 top-full z-[60] mt-2 min-w-[150px] rounded-2xl border border-purple-200 bg-white p-1.5 shadow-xl"
              >
                {([
                  { lang: "ar", label: "العربية", Flag: DZFlag },
                  { lang: "en", label: "English", Flag: GBFlag },
                ] as const).map(({ lang, label, Flag }) => (
                  <button
                    key={lang}
                    type="button"
                    role="menuitemradio"
                    aria-checked={currentLang === lang}
                    onClick={(e) => {
                      handleSwitchLanguage(lang);
                      const details = e.currentTarget.closest("details");
                      if (details) details.open = false;
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer transition-colors ${
                      currentLang === lang
                        ? "bg-[#2D0C4E] text-[#F5C443]"
                        : "text-[#2D0C4E] hover:bg-[#F4EFFA]"
                    }`}
                  >
                    <Flag className="w-4 h-2.5 rounded-[2px] shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </details>

            {/* Single Register Now Button */}
            <Link
              href="/register"
              className={`px-4 py-2 rounded-full text-xs font-black transition-all inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs ${
                isRegisterPage
                  ? "bg-[#2D0C4E] text-[#F5C443]"
                  : "bg-[#F5C443] hover:bg-[#E4B230] text-[#2D0C4E]"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{currentLang === "en" ? "Register Now" : "سجل الآن"}</span>
            </Link>

            {/* Portal Login */}
            <Link
              href="/login"
              className="px-4 py-2 rounded-full border border-purple-200 bg-white hover:bg-[#F4EFFA] text-[#2D0C4E] font-bold text-xs transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Lock className="w-3.5 h-3.5 text-[#5C248B]" />
              <span>{currentLang === "en" ? "Portal Login" : "دخول إلى المنصة"}</span>
            </Link>
          </div>

          {/* Mobile & Tablet Controls (<1024px) */}
          <div className="flex lg:hidden items-center gap-1 sm:gap-1.5 shrink-0">
            <details
              className="relative sm:hidden"
              dir="ltr"
              onBlur={(event) => {
                if (
                  !(event.relatedTarget instanceof Node) ||
                  !event.currentTarget.contains(event.relatedTarget)
                ) {
                  event.currentTarget.open = false;
                }
              }}
            >
              <summary
                aria-label={`Language: ${currentLang.toUpperCase()}`}
                className="min-h-[40px] list-none cursor-pointer rounded-full border border-purple-200/70 bg-[#F4EFFA] px-2.5 inline-flex items-center justify-center gap-1.5 text-[11px] font-black text-[#48286A] [&::-webkit-details-marker]:hidden"
              >
                {currentLang === "en" ? (
                  <GBFlag className="w-4 h-2.5 rounded-[2px] shrink-0" />
                ) : (
                  <DZFlag className="w-4 h-2.5 rounded-[2px] shrink-0" />
                )}
                <span>{currentLang === "en" ? "EN" : "AR"}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#7C6A90]" />
              </summary>
              <div
                role="menu"
                aria-label="Choose language"
                className="absolute start-0 top-full z-[60] mt-2 min-w-[156px] rounded-2xl border border-purple-200 bg-white p-1.5 shadow-xl"
              >
                {([
                  { lang: "ar", label: "العربية", Flag: DZFlag },
                  { lang: "en", label: "English", Flag: GBFlag },
                ] as const).map(({ lang, label, Flag }) => (
                  <button
                    key={lang}
                    type="button"
                    role="menuitemradio"
                    aria-checked={currentLang === lang}
                    onClick={() => {
                      handleSwitchLanguage(lang);
                      const details = document.activeElement?.closest("details");
                      if (details instanceof HTMLDetailsElement) details.open = false;
                    }}
                    className={`w-full min-h-[40px] rounded-xl px-2.5 inline-flex items-center gap-2 text-xs font-black transition-colors ${
                      currentLang === lang
                        ? "bg-[#2D0C4E] text-[#F5C443]"
                        : "text-[#48286A] hover:bg-[#F4EFFA]"
                    }`}
                  >
                    <Flag className="w-4 h-2.5 rounded-[2px] shrink-0" />
                    <span>{lang.toUpperCase()}</span>
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </details>

            <div className="hidden sm:flex items-center bg-[#F4EFFA] rounded-full p-0.5 border border-purple-200/70 shrink-0">
              <button
                type="button"
                onClick={() => handleSwitchLanguage("ar")}
                className={`min-h-[36px] px-2 rounded-full inline-flex items-center gap-1 text-[11px] font-black cursor-pointer ${
                  currentLang !== "en" ? "bg-[#2D0C4E] text-white" : "text-[#48286A]"
                }`}
              >
                <DZFlag className="w-3.5 h-2.5 rounded-[1px]" />
                <span>AR</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLanguage("en")}
                className={`min-h-[36px] px-2 rounded-full inline-flex items-center gap-1 text-[11px] font-black cursor-pointer ${
                  currentLang === "en" ? "bg-[#2D0C4E] text-white" : "text-[#48286A]"
                }`}
              >
                <GBFlag className="w-3.5 h-2.5 rounded-[1px]" />
                <span>EN</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="touch-target inline-flex items-center justify-center rounded-xl text-[#2D0C4E] bg-[#F4EFFA] hover:bg-purple-100 transition-colors cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Dedicated Phone & Tablet Menu Drawer */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden bg-white border-t border-purple-100 px-4 sm:px-6 py-5 space-y-5 shadow-2xl max-h-[82vh] overflow-y-auto"
            dir={isRTL ? "rtl" : "ltr"}
          >
            {/* Prominent Split Registration Track Cards in Mobile Drawer */}
            {/* Single Register Button on Mobile */}
            <Link
              href="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full min-h-[48px] px-4 py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all bg-[#F5C443] hover:bg-[#E4B230] text-[#2D0C4E] shadow-sm"
            >
              <UserPlus className="w-5 h-5 shrink-0" />
              <span>{currentLang === "en" ? "Register Now" : "سجل الآن"}</span>
            </Link>

            {/* Mobile Language Full Row (AR / EN only) */}
            <div className="sm:hidden grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSwitchLanguage("ar")}
                className={`min-h-[44px] rounded-xl font-black text-xs inline-flex items-center justify-center gap-1.5 border ${
                  currentLang !== "en"
                    ? "bg-[#2D0C4E] text-white border-[#2D0C4E]"
                    : "bg-[#FAF8FC] text-[#2D0C4E] border-purple-100"
                }`}
              >
                <DZFlag className="w-4 h-3" /> العربية
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLanguage("en")}
                className={`min-h-[44px] rounded-xl font-black text-xs inline-flex items-center justify-center gap-1.5 border ${
                  currentLang === "en"
                    ? "bg-[#2D0C4E] text-white border-[#2D0C4E]"
                    : "bg-[#FAF8FC] text-[#2D0C4E] border-purple-100"
                }`}
              >
                <GBFlag className="w-4 h-3" /> English
              </button>
            </div>

            {/* Navigation Links */}
            <nav className="flex flex-col divide-y divide-purple-50 font-bold text-sm text-[#2D0C4E]">
              {navItems.map((item) =>
                item.isLink ? (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] flex items-center justify-between py-2.5"
                  >
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] flex items-center justify-between py-2.5"
                  >
                    <span>{item.label}</span>
                  </a>
                )
              )}
            </nav>

            {/* Login Button */}
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full min-h-[48px] rounded-2xl bg-[#2D0C4E] text-white font-black text-sm flex items-center justify-center gap-2 shadow-md"
            >
              <Lock className="w-4 h-4 text-[#F5C443]" />
              <span>{t.nav.login}</span>
            </Link>
          </div>
        )}
      </header>

      {/* Thumb-reachable Bottom Mobile Navigation Bar on Public Pages (<640px) */}
      {!hideBottomBar && !isRegisterPage && (
        <nav
          aria-label="Mobile quick navigation"
          dir={isRTL ? "rtl" : "ltr"}
          className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-purple-100 pb-safe px-2 pt-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(45,12,78,0.08)]"
        >
          <Link
            href="/"
            className={`min-h-[44px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-bold ${
              pathname === "/" ? "text-[#2D0C4E] font-black" : "text-[#7C6A90]"
            }`}
          >
            <Home className="w-4 h-4" />
            <span>{t.nav.home}</span>
          </Link>

          <Link
            href="/register"
            className={`min-h-[44px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-black ${
              isRegisterPage ? "bg-[#F5C443] text-[#2D0C4E]" : "text-[#2D0C4E]"
            }`}
          >
            <UserPlus className="w-4 h-4 text-amber-600" />
            <span>{currentLang === "en" ? "Register Now" : "سجل الآن"}</span>
          </Link>

          <Link
            href="/login"
            className={`min-h-[44px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-bold ${
              pathname === "/login" ? "text-[#2D0C4E] font-black" : "text-[#7C6A90]"
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>{currentLang === "en" ? "Portal Login" : "دخول إلى المنصة"}</span>
          </Link>
        </nav>
      )}
    </>
  );
};
