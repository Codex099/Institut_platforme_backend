"use client";

import React, { useState } from "react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { StatsSection } from "@/components/StatsSection";
import { CoursesSection } from "@/components/CoursesSection";
import { CertificationsSection } from "@/components/CertificationsSection";
import { HomeVideosSection } from "@/components/HomeVideosSection";
import { PortalsSection } from "@/components/PortalsSection";
import { BranchesSection } from "@/components/BranchesSection";
import { FacultySection } from "@/components/FacultySection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { Footer } from "@/components/Footer";
import { PreRegistrationModal } from "@/components/PreRegistrationModal";
import { LevelTestModal } from "@/components/LevelTestModal";
import { Lang } from "@/lib/i18n";
import { Course } from "@/types/database";

export default function HomePage() {
  const [currentLang, setCurrentLang] = useState<Lang>("ar");
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [selectedCourseForModal, setSelectedCourseForModal] = useState<Course | null>(null);

  // Restore user chosen language from localStorage on initial load
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("user_selected_lang");
      if (saved === "en" || saved === "ar") {
        setCurrentLang(saved);
      }
    } catch {}
  }, []);

  const isRTL = currentLang === "ar";

  const handleOpenRegister = (course?: Course) => {
    if (course) {
      setSelectedCourseForModal(course);
    } else {
      setSelectedCourseForModal(null);
    }
    setIsRegisterModalOpen(true);
  };

  const handleOpenTest = () => {
    setIsTestModalOpen(true);
  };

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className={`min-h-screen flex flex-col bg-[#FAF7FC] text-[#2D0C4E] font-sans ${
        isRTL ? "text-right" : "text-left"
      }`}
    >
      {/* 1. الشريط العلوي وشريط التنقل */}
      <Header
        currentLang={currentLang}
        onLanguageChange={(lang) => setCurrentLang(lang)}
        onOpenRegisterModal={() => handleOpenRegister()}
        onOpenTestModal={handleOpenTest}
      />

      {/* 2. قسم البطل (مطابق للصورة 1) */}
      <Hero
        currentLang={currentLang}
        onOpenRegisterModal={() => handleOpenRegister()}
        onOpenTestModal={handleOpenTest}
      />

      {/* 2.1 معرض الفيديوهات التفاعلية والمتابعة الفردية */}
      <HomeVideosSection currentLang={currentLang} />

      {/* 3. بطاقات الأرقام والإحصائيات (مطابق للصورة 2) */}
      <StatsSection currentLang={currentLang} />

      {/* 4. دليل دورات اللغات المعتمدة لدورة 2025 (مطابق للصورة 2) */}
      <CoursesSection
        currentLang={currentLang}
        onSelectCourse={(course) => handleOpenRegister(course)}
      />

      {/* 4.1 الاعتمادات والشراكات الدولية والشهادات الرسمية */}
      <CertificationsSection currentLang={currentLang} />

      {/* 5. مراكزنا في الجزائر العاصمة، وهران، وقسنطينة (مطابق للصورة 3) */}
      <BranchesSection currentLang={currentLang} />

      {/* 6. هيئة تدريسية دولية من الناطقين الأصليين (مطابق للصورة 3) */}
      <FacultySection currentLang={currentLang} />

      {/* 7. آراء وقصص نجاح الطلاب */}
      <TestimonialsSection currentLang={currentLang} />

      {/* 8. التذييل الكامل */}
      <Footer currentLang={currentLang} />

      {/* النوافذ التفاعلية */}
      <PreRegistrationModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        preSelectedCourse={selectedCourseForModal}
      />

      <LevelTestModal
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
        onStartEnrollment={() => {
          setIsTestModalOpen(false);
          setIsRegisterModalOpen(true);
        }}
      />
    </div>
  );
}
