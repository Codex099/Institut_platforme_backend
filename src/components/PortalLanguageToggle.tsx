"use client";

import React, { useState, useEffect } from "react";
import { Globe } from "lucide-react";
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
      onClick={toggle}
      title={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      className={`inline-flex items-center gap-1.5 rounded-xl border border-[#ffe7ff] bg-[#ffeffd] hover:bg-[#ffe7ff] text-[#2f003b] font-extrabold transition-all cursor-pointer shrink-0 ${
        compact ? "px-2.5 py-1.5 text-[11px]" : "px-3 py-2 text-xs"
      }`}
    >
      <Globe className="w-3.5 h-3.5 text-[#4a1257]" />
      <span>{lang === "ar" ? "EN" : "AR"}</span>
    </button>
  );
};

