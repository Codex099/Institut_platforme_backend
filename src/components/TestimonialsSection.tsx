"use client";

import React, { useState, useEffect } from "react";
import { Star } from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";

interface TestimonialsSectionProps {
  currentLang: Lang;
}

interface TestimonialItem {
  id: number | string;
  student_name: string;
  role_title?: string;
  branch_city?: string;
  comment: string;
  rating?: number;
  avatar_initials?: string;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ currentLang }) => {
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);

  useEffect(() => {
    fetch("/api/v1/public/testimonials")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setTestimonials(data);
      })
      .catch(() => {});
  }, []);

  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="py-14 sm:py-20 bg-[#FAF8FC] relative">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#FEF7DF] text-[#92400E] text-xs font-black border border-amber-200 mb-3">
            {t.testimonials_section.tag}
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1F0B36] tracking-tight mb-3">
            {t.testimonials_section.title}
          </h2>
          <p className="text-sm sm:text-base text-[#5B4670] font-medium leading-relaxed">
            {t.testimonials_section.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
          {testimonials.map((item, index) => {
            const isGoldAvatar = index % 2 === 1;
            const starsCount = item.rating || 5;

            return (
              <div
                key={item.id}
                className="surface-card-interactive p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(starsCount)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#F5C443] text-[#F5C443]" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-[#3D235A] font-medium leading-relaxed mb-6">
                    {item.comment}
                  </p>
                </div>

                <div className="flex items-center gap-3.5 pt-4 border-t border-purple-100/70">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${
                      isGoldAvatar ? "bg-[#F5C443] text-[#1F0B36]" : "bg-[#2D0C4E] text-white"
                    }`}
                  >
                    {item.avatar_initials || (item.student_name ? item.student_name.slice(0, 2) : "ط")}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-black text-[#1F0B36] truncate">
                      {item.student_name}
                    </h4>
                    <span className="text-[11px] text-[#7C6A90] font-semibold block truncate">
                      {item.role_title} {item.branch_city ? `• ${item.branch_city}` : ""}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
