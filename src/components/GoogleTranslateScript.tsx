"use client";

import React, { useEffect } from "react";
import Script from "next/script";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: any;
  }
}

export const GoogleTranslateScript: React.FC = () => {
  useEffect(() => {
    // 1. Define global initialization callback
    window.googleTranslateElementInit = () => {
      if (window.google && window.google.translate) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "auto",
            includedLanguages: "ar,en",
            autoDisplay: false,
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
          },
          "google_translate_element"
        );
      }
    };

    // Auto-verify if user previously selected English, ensure cookie is set
    try {
      const saved = localStorage.getItem("user_selected_lang");
      if (saved === "en") {
        const hasEnCookie = document.cookie.includes("googtrans=/auto/en") || document.cookie.includes("googtrans=/ar/en");
        if (!hasEnCookie) {
          document.cookie = "googtrans=/auto/en; path=/;";
        }
      }
    } catch {}
  }, []);

  return (
    <>
      {/* Hidden element required for Google Translate engine */}
      <div id="google_translate_element" className="hidden" style={{ display: "none" }} />
      <Script
        src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
        strategy="afterInteractive"
      />
    </>
  );
};

// Helper function to trigger Google Translate cleanly
export function setGoogleTranslateLang(targetLang: "ar" | "en") {
  try {
    localStorage.setItem("user_selected_lang", targetLang);
  } catch {}

  const host = window.location.hostname;

  // Clear existing googtrans cookies across paths & domains
  const paths = ["/", ""];
  const domains = [host, `.${host}`, ""];
  
  domains.forEach(d => {
    paths.forEach(p => {
      const dAttr = d ? `; domain=${d}` : "";
      const pAttr = p ? `; path=${p}` : "";
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC${pAttr}${dAttr};`;
    });
  });

  if (targetLang === "en") {
    // Set both /auto/en and /ar/en variations
    document.cookie = "googtrans=/auto/en; path=/;";
    document.cookie = "googtrans=/ar/en; path=/;";
    if (host.includes(".") && !host.startsWith(".")) {
      document.cookie = `googtrans=/auto/en; path=/; domain=.${host};`;
      document.cookie = `googtrans=/ar/en; path=/; domain=.${host};`;
    }
  } else {
    // Arabic target
    document.cookie = "googtrans=/auto/ar; path=/;";
    document.cookie = "googtrans=/ar/ar; path=/;";
    if (host.includes(".") && !host.startsWith(".")) {
      document.cookie = `googtrans=/auto/ar; path=/; domain=.${host};`;
      document.cookie = `googtrans=/ar/ar; path=/; domain=.${host};`;
    }
  }

  // Trigger Google translate select element if already rendered in DOM
  const selectEl = document.querySelector(".goog-te-combo") as HTMLSelectElement | null;
  if (selectEl) {
    selectEl.value = targetLang;
    selectEl.dispatchEvent(new Event("change", { bubbles: true }));
  } else {
    window.location.reload();
  }
}
