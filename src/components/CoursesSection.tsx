"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Clock, CheckCircle2, Sparkles, ArrowLeft, ArrowRight } from "lucide-react";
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
  price_da: number;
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
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [offers, setOffers] = useState<PublicOfferItem[]>([]);
  const [dbFilters, setDbFilters] = useState<
    { id: number; code: string; label: string; label_ar: string; label_en: string }[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/v1/public/filters").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/v1/public/offers").then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([filtersData, offersData]) => {
        if (Array.isArray(filtersData)) setDbFilters(filtersData);
        if (Array.isArray(offersData)) setOffers(offersData);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const filterTabs = [
    { id: "ALL", label: `${t.courses_section.filter_all} (${offers.length})` },
    {
      id: "language",
      label:
        currentLang === "ar"
          ? `اللغات الحية (${offers.filter((o) => (o.category || "language") === "language").length})`
          : currentLang === "fr"
            ? `Langues (${offers.filter((o) => (o.category || "language") === "language").length})`
            : `Languages (${offers.filter((o) => (o.category || "language") === "language").length})`,
    },
    {
      id: "academic",
      label:
        currentLang === "ar"
          ? `دروس الدعم (${offers.filter((o) => o.category === "academic").length})`
          : currentLang === "fr"
            ? `Cours de soutien (${offers.filter((o) => o.category === "academic").length})`
            : `Academic Support (${offers.filter((o) => o.category === "academic").length})`,
    },
    ...dbFilters.map((f) => {
      const count = offers.filter((o) => {
        const cCode = (o.language_code || "").toUpperCase();
        if (f.code === "EN") return cCode === "EN" || cCode === "GB";
        return cCode === f.code;
      }).length;
      return {
        id: f.code,
        label: `${currentLang === "ar" ? f.label_ar || f.label : f.label_en || f.label} (${count})`,
      };
    }),
  ];

  const filteredCourses = offers.filter((course) => {
    if (activeFilter === "ALL") return true;
    if (activeFilter === "language") return (course.category || "language") === "language";
    if (activeFilter === "academic") return course.category === "academic";
    const cLang = (course.language_code || "").toUpperCase();
    if (activeFilter === "EN") return cLang === "EN" || cLang === "GB";
    return cLang === activeFilter;
  });

  return (
    <section id="courses" className="py-14 sm:py-20 bg-white relative">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4EFFA] text-[#5C248B] text-xs font-black mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            <span>{t.courses_section.tag}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1F0B36] tracking-tight mb-3">
            {t.courses_section.title}
          </h2>
          <p className="text-sm sm:text-base text-[#5B4670] font-medium leading-relaxed">
            {t.courses_section.subtitle}
          </p>
        </div>

        {/* Horizontal scrollable filter pills on phone, centered wrap on tablet/desktop */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 mb-8 sm:mb-12 no-scrollbar">
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`min-h-[44px] px-4 sm:px-5 rounded-full text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? "bg-[#2D0C4E] text-[#F5C443] shadow-md"
                    : "bg-[#F4EFFA] text-[#48286A] hover:bg-purple-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Skeleton loading state */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((s) => (
              <div key={s} className="h-72 rounded-3xl bg-[#F4EFFA] animate-pulse border border-purple-100" />
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="surface-card p-10 text-center text-[#7C6A90] font-bold text-sm">
            {currentLang === "ar"
              ? "لا توجد برامج مطابقة للفلتر المحدد حالياً."
              : currentLang === "fr"
                ? "Aucune formation trouvée pour ce filtre."
                : "No programs match this filter."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="surface-card-interactive flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-[#FEF7DF] text-[#92400E] border border-amber-200">
                        {course.levels}
                      </span>
                      <span
                        className="px-2.5 py-1 rounded-full text-[11px] font-bold text-[#4B1E78] bg-[#F4EFFA] border border-purple-200 font-mono"
                        dir="ltr"
                      >
                        {course.certifications}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-black text-[#1F0B36] mb-2 leading-snug">
                      {course.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#5B4670] font-medium leading-relaxed mb-4 line-clamp-2">
                      {course.description}
                    </p>

                    {Array.isArray(course.features) && course.features.length > 0 && (
                      <ul className="space-y-1.5 mb-5">
                        {course.features.slice(0, 3).map((feat, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-xs text-[#48286A] font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="pt-4 border-t border-purple-100/80 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold text-[#7C6A90] block">
                        {t.courses_section.fee_label}
                      </span>
                      <span className="text-lg sm:text-xl font-black text-[#2D0C4E] font-mono">
                        {Number(course.price_da).toLocaleString()}{" "}
                        <span className="text-xs font-bold">{t.courses_section.currency}</span>
                      </span>
                    </div>

                    <Link
                      href="/register?mode=presentiel"
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#2D0C4E] hover:bg-[#431670] text-[#F5C443] font-black text-xs inline-flex items-center gap-1.5 shadow-sm transition-all"
                    >
                      <span>{t.courses_section.enroll_btn}</span>
                      {isRTL ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                    </Link>
                  </div>
                </div>

                <div className="bg-[#FAF8FC] px-5 sm:px-7 py-2.5 border-t border-purple-100/60 flex items-center justify-between text-[11px] font-bold text-[#7C6A90]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#5C248B]" />
                    <span>
                      {course.duration_hours}{" "}
                      {currentLang === "ar" ? "ساعة تكوين" : currentLang === "fr" ? "heures" : "hours"}
                    </span>
                  </span>
                  <span className="text-emerald-700 font-black">
                    {currentLang === "ar" ? "متاح حضوري وأونلاين" : currentLang === "fr" ? "Présentiel & Online" : "Campus & Online"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
