"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { StatsSection } from "@/components/StatsSection";
import { HomeVideosSection } from "@/components/HomeVideosSection";
import { CoursesSection } from "@/components/CoursesSection";
import { CertificationsSection } from "@/components/CertificationsSection";
import { BranchesSection } from "@/components/BranchesSection";
import { FacultySection } from "@/components/FacultySection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { Footer } from "@/components/Footer";
import { Lang, I18N_DATA, applyDocumentLanguage, getStoredLanguage } from "@/lib/i18n";

export default function HomePage() {
  const [currentLang, setCurrentLang] = useState<Lang>("ar");

  useEffect(() => {
    const saved = getStoredLanguage();
    setCurrentLang(saved);
    applyDocumentLanguage(saved);
  }, []);

  const t = I18N_DATA[currentLang] || I18N_DATA.ar;

  return (
    <div
      className="min-h-screen w-full min-w-0 flex flex-col overflow-x-clip bg-[#FAF8FC] text-[#1F0B36]"
      dir={t.dir}
    >
      <Header
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
      />

      <main className="min-w-0 flex-1 overflow-x-clip">
        <Hero currentLang={currentLang} />
        <HomeVideosSection currentLang={currentLang} />
        <StatsSection currentLang={currentLang} />
        <CoursesSection currentLang={currentLang} />
        <CertificationsSection currentLang={currentLang} />
        <BranchesSection currentLang={currentLang} />
        <FacultySection currentLang={currentLang} />
        <TestimonialsSection currentLang={currentLang} />
      </main>

      <Footer currentLang={currentLang} />
    </div>
  );
}
