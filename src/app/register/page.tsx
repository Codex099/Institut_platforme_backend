"use client";

import React, { useState, useEffect, Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Lang, applyDocumentLanguage, getStoredLanguage } from "@/lib/i18n";
import { UnifiedStudentRegistration } from "@/components/registration/UnifiedStudentRegistration";

function RegisterPageContent() {
  const [currentLang, setCurrentLang] = useState<Lang>("ar");

  useEffect(() => {
    const stored = getStoredLanguage();
    setCurrentLang(stored);
    applyDocumentLanguage(stored);
  }, []);

  const handleLanguageChange = (lang: Lang) => {
    setCurrentLang(lang);
    applyDocumentLanguage(lang);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fff7fb]">
      <Header
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
      />

      <main className="flex-1 w-full">
        <UnifiedStudentRegistration channelMode="public" />
      </main>

      <Footer currentLang={currentLang} />
    </div>
  );
}

export default function StudentRegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fff7fb] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#6c3078]/20 border-t-[#2f003b] rounded-full animate-spin" />
        </div>
      }
    >
      <RegisterPageContent />
    </Suspense>
  );
}
