"use client";

import React from "react";
import { Users, GraduationCap, Globe2, Award } from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";

interface StatsSectionProps {
  currentLang: Lang;
}

export const StatsSection: React.FC<StatsSectionProps> = ({ currentLang }) => {
  const t = I18N_DATA[currentLang];

  const statItems = [
    {
      id: "students",
      tag: t.stats.students_tag,
      count: t.stats.students_count,
      label: t.stats.students_label,
      sub: t.stats.students_sub,
      icon: Users,
      iconBg: "bg-[#F3EAFD]",
      iconColor: "text-[#6C25B8]",
    },
    {
      id: "teachers",
      tag: t.stats.teachers_tag,
      count: t.stats.teachers_count,
      label: t.stats.teachers_label,
      sub: t.stats.teachers_sub,
      icon: GraduationCap,
      iconBg: "bg-[#F3EAFD]",
      iconColor: "text-[#6C25B8]",
    },
    {
      id: "languages",
      tag: t.stats.languages_tag,
      count: t.stats.languages_count,
      label: t.stats.languages_label,
      sub: t.stats.languages_sub,
      icon: Globe2,
      iconBg: "bg-[#F3EAFD]",
      iconColor: "text-[#6C25B8]",
    },
    {
      id: "success",
      tag: t.stats.success_tag,
      count: t.stats.success_count,
      label: t.stats.success_label,
      sub: t.stats.success_sub,
      icon: Award,
      iconBg: "bg-[#FEF6DE]",
      iconColor: "text-[#C28B00]",
    },
  ];

  return (
    <section className="py-12 bg-gradient-to-b from-[#FAF7FC] to-[#F5EEF9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {statItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-6 border border-purple-100 shadow-xs hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between"
              >
                {/* الصف العلوي: الوسم والأيقونة */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black text-[#7B6691] bg-[#F7F2FA] px-3 py-1 rounded-full">
                    {item.tag}
                  </span>
                  <div className={`w-10 h-10 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center transition-transform group-hover:scale-110`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                {/* الرقم الكبير */}
                <div className="text-3xl sm:text-4xl font-black text-[#2D0C4E] tracking-tight mb-2">
                  <span>{item.count}</span>
                </div>

                {/* العنوان والوصف */}
                <div>
                  <h4 className="text-sm font-black text-[#2D0C4E] mb-1">
                    {item.label}
                  </h4>
                  <p className="text-xs text-[#7B6691] font-medium leading-relaxed">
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
