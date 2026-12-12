"use client";

import React from "react";
import Link from "next/link";
import {
  Languages,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Globe2,
  BookOpenCheck,
} from "lucide-react";
import { Course } from "@/types/database";
import { Lang, I18N_DATA } from "@/lib/i18n";

export interface PublicOfferItem {
  id: number | string;
  code: string;
  title: string;
  language_code: string;
  levels: string;
  certifications: string;
  duration_hours: number;
  price_da?: number;
  price_accelerated?: number;
  category?: string;
  description: string;
  features: string[];
  color_tag?: string;
  is_active?: boolean;
}

interface CoursesSectionProps {
  currentLang: Lang;
  onSelectCourse?: (course: Course) => void;
}

export const CoursesSection: React.FC<CoursesSectionProps> = ({ currentLang }) => {
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;
  const isRTL = t.dir === "rtl";
  const isEN = currentLang === "en";
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const tracks = [
    {
      id: "language",
      href: "/register?category=language",
      badge: isEN ? "CEFR Standard (A1 – C2)" : "معايير دولية (A1 – C2)",
      title: isEN ? "Languages" : "لغات",
      subtitle: isEN
        ? "Structured language mastery programs with certified instructors, interactive speaking labs, and international exam preparation."
        : "برامج متدرجة لإتقان اللغات الحية مع أساتذة معتمدين وتحضير رسمي للشهادات والاختبارات الدولية.",
      icon: Languages,
      secondaryIcon: Globe2,
      tags: isEN
        ? ["English", "French", "German", "Spanish", "IELTS / DELF / Goethe"]
        : ["الإنجليزية", "الفرنسية", "الألمانية", "الإسبانية", "تحضير IELTS / DELF / Goethe"],
      highlights: isEN
        ? [
            "In-person at our campuses or live Online",
            "Small interactive groups & placement test",
          ]
        : [
            "تعليم حضوري بالفروع أو عن بُعد (أونلاين)",
            "أفواج مصغّرة وتحديد مستوى دقيق",
          ],
      cta: isEN ? "Register in Languages" : "سجّل في مسار اللغات",
      variant: "royal" as const,
    },
    {
      id: "academic",
      href: "/register?category=academic",
      badge: isEN ? "All School Levels" : "جميع الأطوار التعليمية",
      title: isEN ? "Academic Subjects" : "مواد دراسية",
      subtitle: isEN
        ? "Targeted tutoring, concept reinforcement, and intensive exam preparation for Primary, Middle, and High School students."
        : "دروس دعم وتقوية شاملة لجميع الأطوار الدراسية مع مراجعة مركّزة ومرافقة بيداغوجية مستمرة للتفوق.",
      icon: GraduationCap,
      secondaryIcon: BookOpenCheck,
      tags: isEN
        ? ["Mathematics", "Physics", "Sciences", "Arabic & Literature", "BEM & BAC Prep"]
        : ["الرياضيات", "الفيزياء", "العلوم الطبيعية", "اللغة العربية", "تحضير BEM و BAC"],
      highlights: isEN
        ? [
            "Weekly practice sheets & model exam solutions",
            "Continuous progress tracking for students & parents",
          ]
        : [
            "سلاسل تمارين أسبوعية وحلول مواضيع نموذجية",
            "متابعة دورية ومستمرة لمستوى الطالب",
          ],
      cta: isEN ? "Register in Academic Subjects" : "سجّل في المواد الدراسية",
      variant: "gold" as const,
    },
  ];

  return (
    <section
      id="courses"
      className="py-16 sm:py-24 bg-gradient-to-b from-white via-[#FAF8FC] to-white relative overflow-hidden"
    >
      {/* Subtle decorative background accents */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#4A1257]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#F5C443]/15 blur-3xl" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F4EFFA] border border-purple-100 text-[#5C248B] text-xs font-black mb-4 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            <span>{isEN ? "Available Educational Tracks" : "المسارات التعليمية المتوفرة"}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1F0B36] tracking-tight mb-3">
            {isEN ? "Choose Your Learning Track" : "اختر المسار التعليمي المناسب لك"}
          </h2>
          <p className="text-sm sm:text-base text-[#5B4670] font-medium leading-relaxed">
            {isEN
              ? "Two specialized academic pillars designed to help you excel in global languages or school subjects."
              : "مساران تعليميان معتمدان يجمعان بين إتقان اللغات العالمية والتفوق في المواد الدراسية."}
          </p>
        </div>

        {/* 2-Card Elegant Track Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {tracks.map((track) => {
            const Icon = track.icon;
            const SecondaryIcon = track.secondaryIcon;
            const isRoyal = track.variant === "royal";

            return (
              <div
                key={track.id}
                className={`group relative rounded-3xl p-6 sm:p-8 transition-all duration-300 flex flex-col justify-between shadow-sm hover:shadow-xl hover:-translate-y-1 ${
                  isRoyal
                    ? "bg-gradient-to-br from-[#2D0C4E] via-[#3D1268] to-[#521A86] text-white border border-[#5C248B]"
                    : "bg-white text-[#1F0B36] border-2 border-[#EFE5FA] hover:border-[#D97706]/50"
                }`}
              >
                {/* Decorative corner icon */}
                <SecondaryIcon
                  className={`pointer-events-none absolute bottom-6 ${
                    isRTL ? "left-6" : "right-6"
                  } w-28 h-28 opacity-[0.06] transition-transform duration-500 group-hover:scale-110 ${
                    isRoyal ? "text-[#F5C443]" : "text-[#4A1257]"
                  }`}
                />

                <div>
                  {/* Top Row: Icon + Badge */}
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-md shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                        isRoyal
                          ? "bg-[#F5C443] text-[#2D0C4E]"
                          : "bg-gradient-to-br from-[#F4EFFA] to-[#FFE7FF] text-[#4A1257] border border-purple-200/70"
                      }`}
                    >
                      <Icon className="w-7 h-7 sm:w-8 sm:h-8" />
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wide ${
                        isRoyal
                          ? "bg-white/15 text-[#F5C443] border border-white/15"
                          : "bg-[#FEF6DC] text-[#8C6500] border border-[#F5C443]/50"
                      }`}
                    >
                      {track.badge}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <h3
                    className={`text-2xl sm:text-3xl font-black mb-3 ${
                      isRoyal ? "text-white" : "text-[#2D0C4E]"
                    }`}
                  >
                    {track.title}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed mb-6 ${
                      isRoyal ? "text-purple-100/90" : "text-[#5B4670]"
                    }`}
                  >
                    {track.subtitle}
                  </p>

                  {/* Subject / Language Pills */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {track.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                          isRoyal
                            ? "bg-white/10 text-white border border-white/15"
                            : "bg-[#FAF6FF] text-[#4A1257] border border-purple-100"
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Key Highlights */}
                  <ul className="space-y-2.5 mb-8">
                    {track.highlights.map((item) => (
                      <li
                        key={item}
                        className={`flex items-center gap-2.5 text-xs sm:text-sm font-semibold ${
                          isRoyal ? "text-purple-100" : "text-[#3E2B54]"
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            isRoyal ? "text-[#F5C443]" : "text-emerald-600"
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Button */}
                <Link
                  href={track.href}
                  className={`w-full py-3.5 px-6 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all shadow-sm ${
                    isRoyal
                      ? "bg-[#F5C443] hover:bg-[#fbd160] text-[#2D0C4E]"
                      : "bg-[#2D0C4E] hover:bg-[#4A1257] text-white"
                  }`}
                >
                  <span>{track.cta}</span>
                  <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
