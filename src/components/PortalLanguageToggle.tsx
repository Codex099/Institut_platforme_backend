"use client";

import React, { useState, useEffect } from "react";
import { Lang, applyDocumentLanguage, getStoredLanguage } from "@/lib/i18n";

interface PortalLanguageToggleProps {
  onChange?: (lang: "ar" | "en") => void;
  compact?: boolean;
}

export const PortalLanguageToggle: React.FC<PortalLanguageToggleProps> = ({
  onChange,
  compact = false,
}) => {
  const [lang, setLang] = useState<"ar" | "en">("ar");

  useEffect(() => {
    const stored = getStoredLanguage();
    const normalized: "ar" | "en" = stored === "en" ? "en" : "ar";
    setLang(normalized);

    const handleLangEvent = (e: Event) => {
      const detail = (e as CustomEvent<Lang>).detail;
      if (detail === "en" || detail === "ar") {
        setLang(detail);
      }
    };

    window.addEventListener("site_lang_changed", handleLangEvent);
    return () => window.removeEventListener("site_lang_changed", handleLangEvent);
  }, []);

  const toggle = () => {
    const next: "ar" | "en" = lang === "ar" ? "en" : "ar";
    setLang(next);
    applyDocumentLanguage(next);
    onChange?.(next);
  };

  return (
    <button
      type="button"
      dir="ltr"
      role="switch"
      aria-checked={lang === "en"}
      onClick={toggle}
      title={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      className={`relative inline-grid grid-cols-2 items-center rounded-full border border-[#e7d6ea] bg-[#ffeffd] p-0.5 shadow-2xs transition-colors duration-300 hover:border-[#4a1257]/40 cursor-pointer shrink-0 select-none ${
        compact ? "h-8 w-[84px] text-[11px]" : "h-9 w-[96px] text-xs"
      }`}
    >
      {/* Morphing sliding pill */}
      <span
        aria-hidden="true"
        className={`absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-[#4a1257] shadow-sm transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          lang === "en" ? "translate-x-full scale-x-105" : "translate-x-0 scale-x-100"
        }`}
      />
      <span
        className={`relative z-10 text-center font-extrabold transition-colors duration-300 ${
          lang === "ar" ? "text-[#fee083]" : "text-[#4e444e]"
        }`}
      >
        AR
      </span>
      <span
        className={`relative z-10 text-center font-extrabold transition-colors duration-300 ${
          lang === "en" ? "text-[#fee083]" : "text-[#4e444e]"
        }`}
      >
        EN
      </span>
    </button>
  );
};

