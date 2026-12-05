"use client";

import React from "react";
import { Users, GraduationCap, Globe2, Award } from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";

interface StatsSectionProps {
  currentLang: Lang;
}

export const StatsSection: React.FC<StatsSectionProps> = ({ currentLang }) => {
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;

  const statItems = [
    {
      id: "students",
      tag: t.stats.students_tag,
      count: t.stats.students_count,
      label: t.stats.students_label,
      sub: t.stats.students_sub,
      icon: Users,
      iconBg: "bg-[#F3ECFA]",
      iconColor: "text-[#5C248B]",
    },
    {
      id: "teachers",
      tag: t.stats.teachers_tag,
      count: t.stats.teachers_count,
      label: t.stats.teachers_label,
      sub: t.stats.teachers_sub,
      icon: GraduationCap,
      iconBg: "bg-[#F3ECFA]",
      iconColor: "text-[#5C248B]",
    },
    {
      id: "languages",
      tag: t.stats.languages_tag,
      count: t.stats.languages_count,
      label: t.stats.languages_label,
      sub: t.stats.languages_sub,
      icon: Globe2,
      iconBg: "bg-[#F3ECFA]",
      iconColor: "text-[#5C248B]",
    },
    {
      id: "success",
      tag: t.stats.success_tag,
      count: t.stats.success_count,
      label: t.stats.success_label,
      sub: t.stats.success_sub,
      icon: Award,
      iconBg: "bg-[#FEF7DF]",
      iconColor: "text-[#B57C00]",
    },
  ];

  return (
    <section className="py-10 sm:py-14 bg-[#F4EFFA]/60 border-y border-purple-100/70">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {statItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="surface-card-interactive p-5 sm:p-6 flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between mb-3.5">
                  <span className="text-[11px] font-black text-[#5B4670] bg-[#F4EFFA] px-3 py-1 rounded-full">
                    {item.tag}
                  </span>
                  <div
                    className={`w-10 h-10 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center transition-transform group-hover:scale-105`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1F0B36] tracking-tight mb-1.5">
                  {item.count}
                </div>

                <div>
                  <h3 className="text-sm font-black text-[#1F0B36] mb-1">
                    {item.label}
                  </h3>
                  <p className="text-xs text-[#7C6A90] font-medium leading-relaxed">
                    {item.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
