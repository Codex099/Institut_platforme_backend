"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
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
          ];
          const mapped: FacultyMember[] = accounts.map((tItem: TeacherAccount, idx: number) => ({
            id: tItem.id,
            name: tItem.full_name,
            role: tItem.specialties || "أستاذ معتمد للغات الحية",
            tag: tItem.branch_name || "الشبكة الوطنية",
            tag_color: idx % 2 === 0 ? "yellow" : "purple",
            bio: `أستاذ معتمد وخبير دولي لدى معهد الفصاحة، متخصص في تدريس وتأهيل الطلبة لاجتياز اختبارات الكفاءة والشهادات المعتمدة.`,
            avatar: defaultAvatars[idx % defaultAvatars.length],
          }));
          setFaculty(mapped);
        }
      })
      .catch(() => {
        // Fallback to default faculty
      });
  }, []);

  return (
    <section id="faculty" className="py-16 md:py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="flex items-center justify-center gap-1.5 mb-2">
            <span className="text-xs sm:text-sm font-black text-[#A87900] tracking-wide uppercase inline-block">
              {t.faculty_section.tag}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
              كادر معتمد رسمياً
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#2D0C4E] tracking-tight mb-3">
            {t.faculty_section.title}
          </h2>
          <p className="text-sm sm:text-base text-[#68537C] font-medium leading-relaxed">
            {t.faculty_section.subtitle}
          </p>
        </div>

        {/* Faculty Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {faculty.map((member) => {
            const isYellowTag = member.tag_color === "yellow";
            return (
              <div
                key={member.id}
                className="bg-white rounded-3xl p-6 border border-purple-100/90 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col items-center text-center group hover:-translate-y-1"
              >
                {/* Circular Avatar */}
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 mb-4 rounded-full p-1 bg-gradient-to-tr from-[#2D0C4E] to-[#F6CF57] group-hover:scale-105 transition-transform">
                  <div className="relative w-full h-full rounded-full overflow-hidden bg-purple-100">
                    <Image
                      src={member.avatar}
                      alt={member.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>

                {/* Branch / Nationality Tag */}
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
                <p className="text-xs text-[#5D4772] font-medium leading-relaxed">
                  {member.bio}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
