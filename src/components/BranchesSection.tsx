"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Clock, UserCog } from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";

export interface PublicBranchItem {
  id: number | string;
  name: string;
  city?: string;
  address?: string;
  phone?: string;
  email?: string;
  image_url?: string;
  director?: string;
  is_active?: boolean;
}

interface BranchesSectionProps {
  currentLang: Lang;
}

export const BranchesSection: React.FC<BranchesSectionProps> = ({ currentLang }) => {
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;
  const [branches, setBranches] = useState<PublicBranchItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/v1/public/branches")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setBranches(data);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <section id="branches" className="py-14 sm:py-20 bg-[#FAF8FC] relative">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#FEF7DF] text-[#92400E] text-xs font-black border border-amber-200 mb-3">
            {t.branches_section.tag}
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1F0B36] tracking-tight mb-3">
            {t.branches_section.title}
          </h2>
          <p className="text-sm sm:text-base text-[#5B4670] font-medium leading-relaxed">
            {t.branches_section.subtitle}
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-3xl bg-white border border-purple-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {branches.map((branch) => {
              const fallbackImg =
                "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80";
              const imageUrl = branch.image_url || fallbackImg;

              return (
                <div
                  key={branch.id}
                  className="surface-card-interactive overflow-hidden flex flex-col group"
                >
                  <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-[#2D0C4E]">
                    <Image
                      src={imageUrl}
                      alt={branch.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1E0836]/80 via-black/20 to-transparent" />

                    <div className="absolute top-3.5 start-3.5">
                      <span className="px-3 py-1 rounded-full text-xs font-black shadow-md bg-[#2D0C4E]/90 text-[#F5C443] border border-white/20">
                        {branch.city || "الجزائر"}
                      </span>
                    </div>

                    <div className="absolute bottom-3.5 start-4 end-4 text-white">
                      <h3 className="text-lg font-black text-white drop-shadow-md truncate">
                        {branch.name}
                      </h3>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5 text-xs text-[#48286A]">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-[#5C248B] shrink-0 mt-0.5" />
                        <span className="leading-relaxed font-medium">
                          {branch.address || (currentLang === "ar" ? "وسط المدينة" : "Centre-ville")}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <Phone className="w-4 h-4 text-[#5C248B] shrink-0" />
                        <span className="font-mono font-bold text-[#1F0B36]" dir="ltr">
                          {branch.phone || "0550 12 34 56"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <Clock className="w-4 h-4 text-[#5C248B] shrink-0" />
                        <span className="font-medium text-[#5B4670]">
                          {currentLang === "ar"
                            ? "السبت - الخميس: 08:30 إلى 19:30"
                            : "Sam - Jeu : 08:30 - 19:30"}
                        </span>
                      </div>

                      {branch.director && (
                        <div className="flex items-center gap-2.5 pt-2 border-t border-purple-50">
                          <UserCog className="w-4 h-4 text-[#5C248B] shrink-0" />
                          <span className="text-xs text-[#2D0C4E] font-bold truncate">
                            {currentLang === "ar" ? "المدير المشرف: " : "Directeur : "}
                            <strong>{branch.director}</strong>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-purple-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 text-xs">
                      <Link
                        href={`/branches/${branch.id}`}
                        className="min-h-[44px] flex-1 py-2.5 px-3.5 rounded-xl bg-[#F4EFFA] hover:bg-[#2D0C4E] text-[#2D0C4E] hover:text-[#F5C443] font-black text-center transition-all inline-flex items-center justify-center gap-1.5"
                      >
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {currentLang === "ar"
                            ? "تفاصيل الفرع"
                            : currentLang === "fr"
                              ? "Détails du centre"
                              : "Branch Details"}
                        </span>
                      </Link>
                      <Link
                        href={`/register?mode=presentiel&branch=${branch.id}`}
                        className="min-h-[44px] py-2.5 px-4 rounded-xl bg-[#F5C443] hover:bg-[#E4B230] text-[#1F0B36] font-black transition-colors inline-flex items-center justify-center"
                      >
                        {currentLang === "ar" ? "تسجيل حضوري" : currentLang === "fr" ? "Présentiel" : "Enroll"}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
