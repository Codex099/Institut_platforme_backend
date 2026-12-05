"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { ChevronRight, ChevronLeft, GraduationCap } from "lucide-react";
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
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;
  const isRTL = t.dir === "rtl";
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(4);
  const [isAutoPlay, setIsAutoPlay] = useState(true);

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

  useEffect(() => {
    fetch("/api/v1/teachers/accounts/all")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const accounts = Array.isArray(data) ? data : data?.data ?? data?.accounts;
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
            role:
              tItem.specialties ||
              (currentLang === "ar" ? "أستاذ ومؤطر معتمد" : "Formateur certifié"),
            tag:
              tItem.branch_name ||
              (currentLang === "ar" ? "كادر أكاديمي معتمد" : "Équipe pédagogique"),
            tag_color: idx % 2 === 0 ? "yellow" : "purple",
            bio:
              currentLang === "ar"
                ? "أستاذ معتمد لدى المعهد الدولي لتعليم اللغات، متخصص في التأطير اللغوي والتحضير للامتحانات."
                : currentLang === "fr"
                  ? "Enseignant certifié spécialisé dans l'encadrement linguistique et la préparation aux examens."
                  : "Certified instructor specialized in language mastery and exam preparation.",
            avatar: defaultAvatars[idx % defaultAvatars.length],
          }));
          setFaculty(mapped);
        }
      })
      .catch(() => {});
  }, [currentLang]);

  const maxIndex = Math.max(0, faculty.length - itemsPerPage);

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    if (!isAutoPlay || maxIndex === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(interval);
  }, [isAutoPlay, maxIndex]);

  if (faculty.length === 0) return null;

  return (
    <section
      id="faculty"
      className="py-14 sm:py-20 bg-gradient-to-b from-white via-[#F4EFFA]/40 to-white relative overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 text-start">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FEF7DF] text-[#92400E] text-xs font-black border border-amber-200 mb-3">
              <GraduationCap className="w-4 h-4" />
              <span>{t.faculty_section.tag}</span>
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1F0B36] tracking-tight mb-2">
              {t.faculty_section.title}
            </h2>
            <p className="text-sm sm:text-base text-[#5B4670] font-medium leading-relaxed">
              {t.faculty_section.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start md:self-end" dir="ltr">
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => (prev > 0 ? prev - 1 : maxIndex))}
              onMouseEnter={() => setIsAutoPlay(false)}
              onMouseLeave={() => setIsAutoPlay(true)}
              aria-label="Previous instructors"
              className="touch-target rounded-2xl bg-white border border-purple-200 text-[#2D0C4E] hover:bg-[#2D0C4E] hover:text-[#F5C443] shadow-xs flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => (prev < maxIndex ? prev + 1 : 0))}
              onMouseEnter={() => setIsAutoPlay(false)}
              onMouseLeave={() => setIsAutoPlay(true)}
              aria-label="Next instructors"
              className="touch-target rounded-2xl bg-white border border-purple-200 text-[#2D0C4E] hover:bg-[#2D0C4E] hover:text-[#F5C443] shadow-xs flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          className="relative overflow-hidden py-2"
          onMouseEnter={() => setIsAutoPlay(false)}
          onMouseLeave={() => setIsAutoPlay(true)}
        >
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(${isRTL ? "" : "-"}${currentIndex * (100 / itemsPerPage)}%)`,
            }}
          >
            {faculty.map((member) => {
              const isYellowTag = member.tag_color === "yellow";
              return (
                <div
                  key={member.id}
                  className="px-2.5 shrink-0"
                  style={{ width: `${100 / itemsPerPage}%` }}
                >
                  <div className="surface-card-interactive h-full p-6 flex flex-col items-center text-center group">
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 mb-4 rounded-full p-1 bg-gradient-to-tr from-[#2D0C4E] to-[#F5C443] shadow-md">
                      <div className="relative w-full h-full rounded-full overflow-hidden bg-purple-100">
                        <Image
                          src={member.avatar}
                          alt={member.name}
                          fill
                          sizes="(max-width: 640px) 120px, 128px"
                          className="object-cover"
                        />
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-black mb-3 ${
                        isYellowTag
                          ? "bg-[#FEF7DF] text-[#92400E] border border-amber-200"
                          : "bg-[#F4EFFA] text-[#5C248B] border border-purple-200"
                      }`}
                    >
                      {member.tag}
                    </span>

                    <h3 className="text-base sm:text-lg font-black text-[#1F0B36] mb-1">
                      {member.name}
                    </h3>
                    <h4 className="text-xs font-bold text-[#B57C00] mb-3 line-clamp-2">
                      {member.role}
                    </h4>
                    <p className="text-xs text-[#5B4670] font-medium leading-relaxed line-clamp-3">
                      {member.bio}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {maxIndex > 0 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  currentIndex === idx ? "w-7 bg-[#2D0C4E]" : "w-2.5 bg-purple-200 hover:bg-purple-300"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
