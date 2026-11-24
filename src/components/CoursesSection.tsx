"use client";

import React, { useState, useEffect } from "react";
import { Clock, CheckCircle2, Sparkles } from "lucide-react";
import { COURSES_DATA } from "@/lib/mock-data";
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
  description: string;
  features: string[];
  color_tag?: string;
  is_active?: boolean;
}

interface CoursesSectionProps {
  currentLang: Lang;
  onSelectCourse: (course: Course) => void;
}

export const CoursesSection: React.FC<CoursesSectionProps> = ({
  currentLang,
  onSelectCourse,
}) => {
  const t = I18N_DATA[currentLang];
  const isEN = currentLang === "en";
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [offers, setOffers] = useState<PublicOfferItem[]>([]);
  const [dbFilters, setDbFilters] = useState<{ id: number; code: string; label: string; label_ar: string; label_en: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch filters and offers directly from Live Database
  useEffect(() => {
    fetch("/api/v1/public/filters")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setDbFilters(data);
        }
      })
      .catch(() => {});

    fetch("/api/v1/public/offers")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          setOffers(data);
        } else {
          setOffers(COURSES_DATA as unknown as PublicOfferItem[]);
        }
      })
      .catch(() => {
        setOffers(COURSES_DATA as unknown as PublicOfferItem[]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  // Built-in fallback filters if DB is initializing
  const fallbackFilters = [
    { id: 1, code: "DE", label: "الألمانية (DE)", label_ar: "الألمانية (DE)", label_en: "German (DE)" },
    { id: 2, code: "EN", label: "الإنجليزية (EN/GB)", label_ar: "الإنجليزية (EN/GB)", label_en: "English (EN/GB)" },
    { id: 3, code: "FR", label: "الفرنسية (FR)", label_ar: "الفرنسية (FR)", label_en: "French (FR)" },
    { id: 4, code: "ES", label: "الإسبانية (ES)", label_ar: "الإسبانية (ES)", label_en: "Spanish (ES)" },
    { id: 5, code: "IT", label: "الإيطالية (IT)", label_ar: "الإيطالية (IT)", label_en: "Italian (IT)" },
    { id: 6, code: "TR", label: "التركية (TR)", label_ar: "التركية (TR)", label_en: "Turkish (TR)" },
    { id: 7, code: "ZH", label: "Chineese (CH)", label_ar: "Chineese (CH)", label_en: "Chinese (ZH)" },
  ];

  const effectiveFilters = dbFilters.length > 0 ? dbFilters : fallbackFilters;

  const filterTabs = [
    { id: "ALL", label: isEN ? `All (${offers.length})` : `الكل (${offers.length})` },
    ...effectiveFilters.map((f) => {
      const count = offers.filter((o) => {
        const cCode = (o.language_code || "").toUpperCase();
        if (f.code === "EN") return cCode === "EN" || cCode === "GB";
        return cCode === f.code;
      }).length;
      return {
        id: f.code,
        label: `${isEN ? f.label_en || f.label : f.label_ar || f.label} (${count})`,
      };
    }),
  ];

  const filteredCourses = offers.filter((course) => {
    if (activeFilter === "ALL") return true;
    const cLang = (course.language_code || "").toUpperCase();
    if (activeFilter === "EN") return cLang === "EN" || cLang === "GB";
    return cLang === activeFilter;
  });

  const handleEnrollClick = (offer: PublicOfferItem) => {
    const courseObj: Course = {
      id: String(offer.id),
      category: "LANGUAGE",
      title: offer.title,
      title_fr: offer.title,
      language_code: offer.language_code,
      levels: offer.levels,
      certifications: offer.certifications,
      duration_hours: offer.duration_hours,
      price_da: offer.price_da,
      description: offer.description,
      features: offer.features || [],
      color_tag: offer.color_tag || "#D97706"
    };
    onSelectCourse(courseObj);
  };

  return (
    <section id="courses" className="py-16 md:py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="flex items-center justify-center gap-1.5 mb-2">
            <span className="text-xs sm:text-sm font-black text-[#A87900] tracking-wide uppercase inline-block">
              {t.courses_section.tag}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
              مربوط بقاعدة البيانات
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#2D0C4E] tracking-tight mb-3">
            {t.courses_section.title}
          </h2>
          <p className="text-sm sm:text-base text-[#68537C] font-medium leading-relaxed">
            {t.courses_section.subtitle}
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap mb-12">
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-black transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#2D0C4E] text-[#F6CF57] shadow-md scale-105"
                    : "bg-[#F7F2FA] text-[#553B6E] hover:bg-[#EFE6F7] hover:text-[#2D0C4E]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Course Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredCourses.map((course) => {
            return (
              <div
                key={course.id}
                className="rounded-3xl border border-purple-100/90 bg-white shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1"
              >
                {/* Card Body */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Top Badges */}
                    <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-[#FEF3C7] text-[#92400E] border border-amber-200">
                        {course.levels}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold text-[#4B1E78] bg-[#F4EBFC] border border-purple-200 font-mono" dir="ltr">
                        {course.certifications}
                      </span>
                    </div>

                    {/* Course Title */}
                    <h3 className="text-lg sm:text-xl font-black text-[#2D0C4E] mb-3 group-hover:text-[#4A157E] transition-colors leading-snug">
                      {course.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs sm:text-sm text-[#5D4772] font-medium leading-relaxed mb-6">
                      {course.description}
                    </p>
                  </div>

                  {/* Features & Hours */}
                  <div className="space-y-2.5 pt-4 border-t border-purple-50">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#40205F]">
                      <Clock className="w-4 h-4 text-[#8957BD] shrink-0" />
                      <span>{course.features && course.features[0] ? course.features[0] : `الحجم الساعي: ${course.duration_hours} ساعة تدريبية`}</span>
                    </div>
                    {course.features && course.features[1] && (
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#654D7D]">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{course.features[1]}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Bar: Fee & Enroll Button */}
                <div className="bg-[#FAF5FD] px-6 py-4 border-t border-purple-100 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold text-[#7A6490] block">
                      {t.courses_section.fee_label}
                    </span>
                    <span className="text-lg sm:text-xl font-black text-[#2D0C4E]">
                      {Number(course.price_da).toLocaleString()} {t.courses_section.currency}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleEnrollClick(course)}
                    className="px-5 py-2.5 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] text-xs sm:text-sm font-black shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
                  >
                    {t.courses_section.enroll_btn}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
