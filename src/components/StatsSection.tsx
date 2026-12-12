"use client";

import React, { useEffect, useRef, useState } from "react";
import { Users, GraduationCap, Globe2 } from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";
import { useSiteContent } from "@/lib/useSiteContent";

interface StatsSectionProps {
  currentLang: Lang;
}

function AnimatedStatValue({ value, active }: { value: string; active: boolean }) {
  const match = value.match(/^([^\d.-]*)([\d,]+(?:\.\d+)?)(.*)$/);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!match) {
      setDisplay(value);
      return;
    }
    const prefix = match[1] || "";
    const rawNumStr = match[2] || "0";
    const suffix = match[3] || "";
    const hasCommas = rawNumStr.includes(",");
    const decimals = rawNumStr.includes(".") ? rawNumStr.split(".")[1].length : 0;
    const target = parseFloat(rawNumStr.replace(/,/g, ""));

    if (Number.isNaN(target) || !active) {
      setDisplay(active ? value : `${prefix}0${suffix}`);
      return;
    }

    let rafId = 0;
    const duration = 1400;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Ease-out cubic for smooth deceleration near the target number
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;

      let formatted: string;
      if (decimals > 0) {
        formatted = current.toFixed(decimals);
      } else {
        const rounded = Math.round(current);
        formatted = hasCommas ? rounded.toLocaleString("en-US") : String(rounded);
      }

      setDisplay(`${prefix}${formatted}${suffix}`);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, active]);

  return <span>{display}</span>;
}

export const StatsSection: React.FC<StatsSectionProps> = ({ currentLang }) => {
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;
  const cms = useSiteContent();
  const isEN = currentLang === "en";
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const statItems = [
    {
      id: "students",
      tag: isEN ? t.stats.students_tag : cms.stat_1_tag || t.stats.students_tag,
      count: isEN ? t.stats.students_count : cms.stat_1_count || t.stats.students_count,
      label: isEN ? t.stats.students_label : cms.stat_1_label || t.stats.students_label,
      icon: Users,
      iconBg: "bg-[#F3ECFA]",
      iconColor: "text-[#5C248B]",
    },
    {
      id: "teachers",
      tag: isEN ? t.stats.teachers_tag : cms.stat_2_tag || t.stats.teachers_tag,
      count: isEN ? t.stats.teachers_count : cms.stat_2_count || t.stats.teachers_count,
      label: isEN ? t.stats.teachers_label : cms.stat_2_label || t.stats.teachers_label,
      icon: GraduationCap,
      iconBg: "bg-[#F3ECFA]",
      iconColor: "text-[#5C248B]",
    },
    {
      id: "languages",
      tag: isEN ? t.stats.languages_tag : cms.stat_3_tag || t.stats.languages_tag,
      count: isEN ? t.stats.languages_count : cms.stat_3_count || t.stats.languages_count,
      label: isEN ? t.stats.languages_label : cms.stat_3_label || t.stats.languages_label,
      icon: Globe2,
      iconBg: "bg-[#FEF7DF]",
      iconColor: "text-[#B57C00]",
    },
  ];

  return (
    <section ref={sectionRef} className="py-10 sm:py-14 bg-[#F4EFFA]/60 border-y border-purple-100/70">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {statItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="surface-card-interactive p-5 sm:p-6 flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-black text-[#5B4670] bg-[#F4EFFA] px-3 py-1 rounded-full">
                    {item.tag}
                  </span>
                  <div
                    className={`w-10 h-10 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center transition-transform group-hover:scale-105`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="text-3xl sm:text-4xl font-black text-[#2D0C4E] tracking-tight mb-1.5" dir="ltr">
                  <AnimatedStatValue value={item.count} active={inView} />
                </div>

                <h3 className="text-sm sm:text-base font-black text-[#1F0B36]">
                  {item.label}
                </h3>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
