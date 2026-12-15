"use client";

import { useEffect, useState } from "react";
import { Lang, getStoredLanguage } from "@/lib/i18n";

export function usePortalLanguage() {
  const [lang, setLang] = useState<Lang>("ar");

  useEffect(() => {
    setLang(getStoredLanguage());

    const handleLangChanged = (e: Event) => {
      const detail = (e as CustomEvent<Lang>).detail;
      if (detail === "ar" || detail === "en" || detail === "fr") {
        setLang(detail);
      } else {
        setLang(getStoredLanguage());
      }
    };

    window.addEventListener("site_lang_changed", handleLangChanged);
    return () => window.removeEventListener("site_lang_changed", handleLangChanged);
  }, []);

  const isEN = lang === "en";
  const dir: "rtl" | "ltr" = lang === "ar" ? "rtl" : "ltr";

  return { lang, isEN, dir };
}
