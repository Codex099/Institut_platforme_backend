"use client";

import React, { useState, useEffect } from "react";
import { Star } from "lucide-react";
import { TESTIMONIALS_DATA } from "@/lib/mock-data";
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
  const t = I18N_DATA[currentLang];
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);

  useEffect(() => {
    fetch("/api/v1/public/testimonials")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          setTestimonials(data);
        } else {
          setTestimonials(TESTIMONIALS_DATA.map((x) => ({
            id: x.id,
            student_name: x.student_name,
            role_title: x.role,
            branch_city: "",
            comment: x.quote,
            rating: x.rating || 5,
            avatar_initials: x.initials,
          })));
        }
      })
      .catch(() => {
        setTestimonials(TESTIMONIALS_DATA.map((x) => ({
          id: x.id,
          student_name: x.student_name,
          role_title: x.role,
          branch_city: "",
          comment: x.quote,
          rating: x.rating || 5,
          avatar_initials: x.initials,
        })));
      });
  }, []);

  return (
    <section id="testimonials" className="py-16 md:py-24 bg-[#FAF7FC] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* رأس القسم */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="flex items-center justify-center gap-1.5 mb-2">
            <span className="text-xs sm:text-sm font-black text-[#A87900] tracking-wide uppercase inline-block">
              {t.testimonials_section.tag}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
              تجارب حية وموثقة
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#2D0C4E] tracking-tight mb-3">
            {t.testimonials_section.title}
          </h2>
          <p className="text-sm sm:text-base text-[#68537C] font-medium leading-relaxed">
            {t.testimonials_section.subtitle}
          </p>
        </div>

        {/* شبكة بطاقات آراء الطلاب */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {testimonials.map((item, index) => {
            const isGoldAvatar = index % 2 === 1;
            const starsCount = item.rating || 5;

            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-7 border border-purple-100 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1"
              >
                <div>
                  {/* النجوم الذهبية */}
                  <div className="flex items-center gap-1 mb-5">
                    {[...Array(starsCount)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-[#F6CF57] text-[#F6CF57]"
                      />
                    ))}
                  </div>

                  {/* نص الشهادة */}
                  <p className="text-xs sm:text-sm text-[#48286A] font-medium leading-relaxed mb-8">
                    {item.comment}
                  </p>
                </div>

                {/* بيانات الطالب */}
                <div className="flex items-center gap-3.5 pt-4 border-t border-purple-50">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shadow-xs shrink-0 ${
                      isGoldAvatar
                        ? "bg-[#F6CF57] text-[#2D0C4E]"
                        : "bg-[#2D0C4E] text-white"
                    }`}
                  >
                    {item.avatar_initials || (item.student_name ? item.student_name.slice(0, 2) : "ط")}
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-sm font-black text-[#2D0C4E]">
                      {item.student_name}
                    </h4>
                    <span className="text-[11px] text-[#7B6691] font-semibold">
                      {item.role_title} {item.branch_city ? `| ${item.branch_city}` : ""}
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

