"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { ChevronRight, ChevronLeft, Award, Sparkles, GraduationCap } from "lucide-react";
import { FACULTY_DATA } from "@/lib/mock-data";
import { Lang, I18N_DATA } from "@/lib/i18n";

interface FacultyMember {
  id: number | string;
  name: string;
  role: string;
  tag: string;
  tag_color: string;
  bio: string;
  avatar: string;
}

interface TeacherAccount {
  id: number | string;
  full_name: string;
  specialties?: string | null;
  branch_name?: string | null;
}

interface FacultySectionProps {
  currentLang: Lang;
}

export const FacultySection: React.FC<FacultySectionProps> = ({ currentLang }) => {
  const t = I18N_DATA[currentLang];
  const [faculty, setFaculty] = useState<FacultyMember[]>(FACULTY_DATA);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(4);
  const [isAutoPlay, setIsAutoPlay] = useState(true);

  // Responsive items count per view
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setItemsPerPage(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerPage(2);
      } else if (window.innerWidth < 1280) {
        setItemsPerPage(3);
      } else {
        setItemsPerPage(4);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch real teachers from API
  useEffect(() => {
    fetch("/api/v1/teachers/accounts/all")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const accounts = Array.isArray(data)
          ? data
          : data?.data ?? data?.accounts;

        if (Array.isArray(accounts) && accounts.length > 0) {
          const defaultAvatars = [
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80",
          ];
          const mapped: FacultyMember[] = accounts.map((tItem: TeacherAccount, idx: number) => ({
            id: tItem.id,
            name: tItem.full_name,
            role: tItem.specialties || "أستاذ ومؤطر معتمد للغات الحية",
            tag: tItem.branch_name || "كادر أكاديمي معتمد",
            tag_color: idx % 2 === 0 ? "yellow" : "purple",
            bio: `أستاذ معتمد وخبير دولي لدى المعهد الدولي لتعليم اللغات، متخصص في تدريس وتأهيل الطلبة لاجتياز اختبارات الكفاءة والشهادات المعتمدة.`,
            avatar: defaultAvatars[idx % defaultAvatars.length],
          }));
          setFaculty(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const maxIndex = Math.max(0, faculty.length - itemsPerPage);

  // Auto carousel rotation
  useEffect(() => {
    if (!isAutoPlay || maxIndex === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(interval);
  }, [isAutoPlay, maxIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : maxIndex));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < maxIndex ? prev + 1 : 0));
  };

  return (
    <section id="faculty" className="py-16 md:py-24 bg-gradient-to-b from-white via-purple-50/20 to-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header with Navigation Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="text-right max-w-2xl">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="text-xs sm:text-sm font-black text-[#A87900] tracking-wide uppercase inline-flex items-center gap-1.5 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                <GraduationCap className="w-4 h-4 text-[#A87900]" />
                <span>{t.faculty_section.tag}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                نخبة الأساتذة المعتمدين ✓
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#2D0C4E] tracking-tight mb-2">
              {t.faculty_section.title}
            </h2>
            <p className="text-sm sm:text-base text-[#68537C] font-medium leading-relaxed">
              {t.faculty_section.subtitle}
            </p>
          </div>

          {/* Carousel Buttons */}
          <div className="flex items-center gap-3 shrink-0 self-start md:self-end" dir="ltr">
            <button
              type="button"
              onClick={handlePrev}
              onMouseEnter={() => setIsAutoPlay(false)}
              onMouseLeave={() => setIsAutoPlay(true)}
              aria-label="Previous"
              className="w-12 h-12 rounded-2xl bg-white border border-purple-200 text-[#2D0C4E] hover:bg-[#2D0C4E] hover:text-[#F6CF57] shadow-sm hover:shadow-md flex items-center justify-center transition-all cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              onMouseEnter={() => setIsAutoPlay(false)}
              onMouseLeave={() => setIsAutoPlay(true)}
              aria-label="Next"
              className="w-12 h-12 rounded-2xl bg-white border border-purple-200 text-[#2D0C4E] hover:bg-[#2D0C4E] hover:text-[#F6CF57] shadow-sm hover:shadow-md flex items-center justify-center transition-all cursor-pointer active:scale-95"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Carousel Container */}
        <div 
          className="relative overflow-hidden p-1"
          onMouseEnter={() => setIsAutoPlay(false)}
          onMouseLeave={() => setIsAutoPlay(true)}
        >
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(${currentLang === "ar" ? "" : "-"}${currentIndex * (100 / itemsPerPage)}%)`,
            }}
          >
            {faculty.map((member) => {
              const isYellowTag = member.tag_color === "yellow";
              return (
                <div
                  key={member.id}
                  className="px-3 shrink-0"
                  style={{ width: `${100 / itemsPerPage}%` }}
                >
                  <div className="bg-white h-full rounded-3xl p-6 border border-purple-100/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center group hover:-translate-y-1.5 relative overflow-hidden">
                    
                    {/* Top Glow Decor */}
                    <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-transparent via-[#F6CF57] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                    {/* Circular Avatar */}
                    <div className="relative w-28 h-28 sm:w-32 sm:h-32 mb-4 rounded-full p-1 bg-gradient-to-tr from-[#2D0C4E] to-[#F6CF57] group-hover:scale-105 transition-transform shadow-md">
                      <div className="relative w-full h-full rounded-full overflow-hidden bg-purple-100">
                        <Image
                          src={member.avatar}
                          alt={member.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    </div>

                    {/* Branch / Specialty Tag */}
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-black mb-3 shadow-2xs ${
                        isYellowTag
                          ? "bg-[#FEF3C7] text-[#92400E] border border-amber-200"
                          : "bg-[#F3E8FF] text-[#6B21A8] border border-purple-200"
                      }`}
                    >
                      {member.tag}
                    </span>

                    {/* Name */}
                    <h3 className="text-base sm:text-lg font-black text-[#2D0C4E] mb-1">
                      {member.name}
                    </h3>

                    {/* Role */}
                    <h4 className="text-xs font-bold text-[#A87900] mb-3">
                      {member.role}
                    </h4>

                    {/* Bio */}
                    <p className="text-xs text-[#5D4772] font-medium leading-relaxed line-clamp-3">
                      {member.bio}
                    </p>

                    {/* Bottom Status */}
                    <div className="mt-4 pt-3 border-t border-purple-50 w-full flex items-center justify-center gap-1.5 text-[10px] text-emerald-800 font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>متاح للدورات الحالية</span>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Carousel Indicators / Dots */}
        <div className="flex items-center justify-center gap-2 mt-8">
          {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                currentIndex === idx
                  ? "w-8 bg-[#2D0C4E]"
                  : "w-2.5 bg-purple-200 hover:bg-purple-300"
              }`}
            />
          ))}
        </div>

      </div>
    </section>
  );
};
