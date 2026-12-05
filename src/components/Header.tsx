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
} from "lucide-react";
import { Lang, I18N_DATA, applyDocumentLanguage } from "@/lib/i18n";
import { useSiteContent } from "@/lib/useSiteContent";
import { DZFlag, FRFlag, GBFlag } from "@/components/ui/FlagIcons";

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
    { href: "/#faculty", label: t.nav.faculty, isLink: false },
    { href: "/#contact", label: t.nav.contact, isLink: false },
  ];

  const brandName = currentLang === "ar" ? (cms.institute_name || t.brand_title) : t.brand_title;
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
            className="flex flex-1 items-center gap-1.5 sm:gap-3 min-w-0 group"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-[#2D0C4E] to-[#5C248B] text-[#F5C443] font-black text-lg sm:text-xl flex items-center justify-center shadow-sm shrink-0 group-hover:scale-105 transition-transform">
              م
            </div>
            <div className="flex flex-1 flex-col min-w-0">
              <span className="text-[10px] sm:text-base lg:text-lg font-black text-[#2D0C4E] leading-tight whitespace-nowrap truncate max-w-[190px] sm:max-w-none">
                {brandName}
              </span>
              <span className="text-[8px] sm:text-[11px] text-[#7C6A90] font-bold leading-tight whitespace-nowrap truncate max-w-[190px] sm:max-w-none">
                {brandSub}
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav
            aria-label="Main navigation"
            className="hidden xl:flex items-center gap-6 text-sm font-bold text-[#48286A] whitespace-nowrap"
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

          {/* Desktop Action Cluster: Split Online / Présentiel + Flags + Login */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-2.5 shrink-0 flex-nowrap">
            {/* Split Inscription Entries */}
            <div className="flex items-center gap-1.5 bg-[#F4EFFA] p-1 rounded-full border border-purple-200/80">
              <Link
                href="/register?mode=online"
                className={`px-3.5 py-2 rounded-full text-xs font-black transition-all inline-flex items-center gap-1.5 whitespace-nowrap ${
                  resolvedTrack === "online"
                    ? "bg-[#2D0C4E] text-[#F5C443] shadow-sm"
                    : "text-[#2D0C4E] hover:bg-white"
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{t.nav.online_register}</span>
              </Link>

              <Link
                href="/register?mode=presentiel"
                className={`px-3.5 py-2 rounded-full text-xs font-black transition-all inline-flex items-center gap-1.5 whitespace-nowrap ${
                  resolvedTrack === "presentiel"
                    ? "bg-[#F5C443] text-[#2D0C4E] shadow-sm ring-2 ring-[#2D0C4E]/20"
                    : "bg-[#F5C443]/90 hover:bg-[#F5C443] text-[#2D0C4E]"
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>{t.nav.presentiel_register}</span>
              </Link>
            </div>

            {/* Language Selector with SVG Flags */}
            <div
              className="flex items-center bg-[#F4EFFA] rounded-full p-1 border border-purple-200/70 shrink-0"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => handleSwitchLanguage("ar")}
                title="العربية"
                className={`px-2 py-1.5 rounded-full text-[11px] font-black transition-all inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  currentLang === "ar"
                    ? "bg-[#2D0C4E] text-white shadow-xs"
                    : "text-[#48286A] hover:text-[#2D0C4E]"
                }`}
              >
                <DZFlag className="w-4 h-2.5 rounded-[2px]" />
                <span>AR</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLanguage("fr")}
                title="Français"
                className={`px-2 py-1.5 rounded-full text-[11px] font-black transition-all inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  currentLang === "fr"
                    ? "bg-[#2D0C4E] text-white shadow-xs"
                    : "text-[#48286A] hover:text-[#2D0C4E]"
                }`}
              >
                <FRFlag className="w-4 h-2.5 rounded-[2px]" />
                <span>FR</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLanguage("en")}
                title="English"
                className={`px-2 py-1.5 rounded-full text-[11px] font-black transition-all inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  currentLang === "en"
                    ? "bg-[#2D0C4E] text-white shadow-xs"
                    : "text-[#48286A] hover:text-[#2D0C4E]"
                }`}
              >
                <GBFlag className="w-4 h-2.5 rounded-[2px]" />
                <span>EN</span>
              </button>
            </div>

            {/* Login */}
            <Link
              href="/login"
              className="px-3.5 py-2 rounded-full border border-purple-200 bg-white hover:bg-[#F4EFFA] text-[#2D0C4E] font-bold text-xs transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Lock className="w-3.5 h-3.5 text-[#5C248B]" />
              <span>{t.nav.login}</span>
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
                {currentLang === "ar" ? (
                  <DZFlag className="w-4 h-2.5 rounded-[2px] shrink-0" />
                ) : currentLang === "fr" ? (
                  <FRFlag className="w-4 h-2.5 rounded-[2px] shrink-0" />
                ) : (
                  <GBFlag className="w-4 h-2.5 rounded-[2px] shrink-0" />
                )}
                <span>{currentLang.toUpperCase()}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#7C6A90]" />
              </summary>
              <div
                role="menu"
                aria-label="Choose language"
                className="absolute start-0 top-full z-[60] mt-2 min-w-[156px] rounded-2xl border border-purple-200 bg-white p-1.5 shadow-xl"
              >
                {([
                  { lang: "ar", label: "العربية", Flag: DZFlag },
                  { lang: "fr", label: "Français", Flag: FRFlag },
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
                className={`min-h-[36px] px-1.5 sm:px-2 rounded-full inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-black cursor-pointer ${
                  currentLang === "ar" ? "bg-[#2D0C4E] text-white" : "text-[#48286A]"
                }`}
              >
                <DZFlag className="w-3.5 h-2.5 rounded-[1px]" />
                <span>AR</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLanguage("fr")}
                className={`min-h-[36px] px-1.5 sm:px-2 rounded-full inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-black cursor-pointer ${
                  currentLang === "fr" ? "bg-[#2D0C4E] text-white" : "text-[#48286A]"
                }`}
              >
                <FRFlag className="w-3.5 h-2.5 rounded-[1px]" />
                <span>FR</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLanguage("en")}
                className={`hidden sm:inline-flex min-h-[36px] px-2 rounded-full items-center gap-1 text-[11px] font-black cursor-pointer ${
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
            <div className="space-y-2">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#7C6A90]">
                {currentLang === "ar"
                  ? "اختر مسار التسجيل:"
                  : currentLang === "fr"
                    ? "Choisissez votre mode d'inscription :"
                    : "Choose Registration Mode:"}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Link
                  href="/register?mode=presentiel"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-[48px] px-4 py-3 rounded-2xl font-black text-sm flex items-center justify-between gap-2 transition-all border ${
                    resolvedTrack === "presentiel"
                      ? "bg-[#F5C443] text-[#2D0C4E] border-[#2D0C4E] shadow-md"
                      : "bg-[#FEF7DF] text-[#2D0C4E] border-amber-200 hover:bg-[#F5C443]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Building2 className="w-5 h-5 shrink-0" />
                    <span>{t.nav.presentiel_register}</span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/80 font-bold">
                    {currentLang === "ar" ? "حضوري" : "Campus"}
                  </span>
                </Link>

                <Link
                  href="/register?mode=online"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-[48px] px-4 py-3 rounded-2xl font-black text-sm flex items-center justify-between gap-2 transition-all border ${
                    resolvedTrack === "online"
                      ? "bg-[#2D0C4E] text-[#F5C443] border-[#2D0C4E] shadow-md"
                      : "bg-[#F4EFFA] text-[#2D0C4E] border-purple-200 hover:bg-[#2D0C4E] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Globe className="w-5 h-5 shrink-0" />
                    <span>{t.nav.online_register}</span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/90 text-[#2D0C4E] font-bold">
                    Online
                  </span>
                </Link>
              </div>
            </div>

            {/* Mobile Language Full Row (AR / FR / EN) */}
            <div className="sm:hidden grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleSwitchLanguage("ar")}
                className={`min-h-[44px] rounded-xl font-black text-xs inline-flex items-center justify-center gap-1.5 border ${
                  currentLang === "ar"
                    ? "bg-[#2D0C4E] text-white border-[#2D0C4E]"
                    : "bg-[#FAF8FC] text-[#2D0C4E] border-purple-100"
                }`}
              >
                <DZFlag className="w-4 h-3" /> العربية
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLanguage("fr")}
                className={`min-h-[44px] rounded-xl font-black text-xs inline-flex items-center justify-center gap-1.5 border ${
                  currentLang === "fr"
                    ? "bg-[#2D0C4E] text-white border-[#2D0C4E]"
                    : "bg-[#FAF8FC] text-[#2D0C4E] border-purple-100"
                }`}
              >
                <FRFlag className="w-4 h-3" /> Français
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
            href="/register?mode=presentiel"
            className={`min-h-[44px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-black ${
              resolvedTrack === "presentiel"
                ? "bg-[#F5C443] text-[#2D0C4E]"
                : "text-[#2D0C4E]"
            }`}
          >
            <Building2 className="w-4 h-4 text-amber-600" />
            <span>{t.nav.presentiel_short}</span>
          </Link>

          <Link
            href="/register?mode=online"
            className={`min-h-[44px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-black ${
              resolvedTrack === "online"
                ? "bg-[#2D0C4E] text-[#F5C443]"
                : "text-[#2D0C4E]"
            }`}
          >
            <Globe className="w-4 h-4 text-purple-700" />
            <span>{t.nav.online_short}</span>
          </Link>

          <Link
            href="/login"
            className={`min-h-[44px] flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-bold ${
              pathname === "/login" ? "text-[#2D0C4E] font-black" : "text-[#7C6A90]"
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>{t.nav.login}</span>
          </Link>
        </nav>
      )}
    </>
  );
};
