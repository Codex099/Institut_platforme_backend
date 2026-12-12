"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Clock,
  UserCog,
  ChevronLeft,
  ChevronRight,
  Building2,
} from "lucide-react";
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
  const isRTL = t.dir === "rtl";
  const isEN = currentLang === "en";

  const [branches, setBranches] = useState<PublicBranchItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  // Mouse drag-to-scroll state for desktop
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragScrollLeftRef = useRef(0);

  useEffect(() => {
    fetch("/api/v1/public/branches")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setBranches(data);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  // RTL/LTR-safe active card detection via bounding rects
  const handleScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el || branches.length === 0) return;
    const containerRect = el.getBoundingClientRect();
    const anchorX = isRTL ? containerRect.right : containerRect.left;

    let closestIdx = 0;
    let minDistance = Infinity;

    Array.from(el.children).forEach((child, idx) => {
      const rect = (child as HTMLElement).getBoundingClientRect();
      const childAnchor = isRTL ? rect.right : rect.left;
      const dist = Math.abs(childAnchor - anchorX);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });

    setActiveIndex(closestIdx);
  }, [branches.length, isRTL]);

  const scrollToIndex = useCallback(
    (index: number) => {
      const el = trackRef.current;
      if (!el || branches.length === 0) return;
      const clamped = ((index % branches.length) + branches.length) % branches.length;
      const targetCard = el.children[clamped] as HTMLElement | undefined;
      if (targetCard) {
        targetCard.scrollIntoView({
          behavior: "smooth",
          inline: "start",
          block: "nearest",
        });
        setActiveIndex(clamped);
      }
    },
    [branches.length]
  );

  const handlePrev = () => scrollToIndex(activeIndex - 1);
  const handleNext = () => scrollToIndex(activeIndex + 1);

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.pageX - el.offsetLeft;
    dragScrollLeftRef.current = el.scrollLeft;
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - dragStartXRef.current) * 1.4;
    trackRef.current.scrollLeft = dragScrollLeftRef.current - walk;
  };

  const stopDragging = () => {
    isDraggingRef.current = false;
  };

  return (
    <section id="branches" className="py-14 sm:py-20 bg-[#FAF8FC] relative">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className={`max-w-2xl ${isRTL ? "text-right" : "text-left"}`}>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FEF7DF] text-[#92400E] text-xs font-black border border-amber-200 mb-3">
              <Building2 className="w-3.5 h-3.5" />
              <span>{t.branches_section.tag}</span>
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1F0B36] tracking-tight mb-3">
              {t.branches_section.title}
            </h2>
            <p className="text-sm sm:text-base text-[#5B4670] font-medium leading-relaxed">
              {t.branches_section.subtitle}
            </p>
          </div>

          {!isLoading && branches.length > 1 && (
            <div className="flex items-center gap-2.5 self-start md:self-end">
              <span className="text-xs font-extrabold text-[#5B4670] px-2 font-mono">
                {activeIndex + 1} / {branches.length}
              </span>
              <button
                type="button"
                onClick={handlePrev}
                aria-label={isEN ? "Previous branch" : "الفرع السابق"}
                className="w-11 h-11 rounded-2xl bg-white border border-purple-200 hover:bg-[#2D0C4E] hover:text-[#F5C443] text-[#2D0C4E] flex items-center justify-center shadow-xs transition-all cursor-pointer"
              >
                {isRTL ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={isEN ? "Next branch" : "الفرع التالي"}
                className="w-11 h-11 rounded-2xl bg-[#2D0C4E] hover:bg-[#4A1257] text-[#F5C443] flex items-center justify-center shadow-md transition-all cursor-pointer"
              >
                {isRTL ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-3xl bg-white border border-purple-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="relative group/carousel">
            {/* Floating Side Arrows on Desktop */}
            {branches.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label={isEN ? "Previous branch" : "الفرع السابق"}
                  className={`hidden lg:flex absolute top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/95 hover:bg-[#2D0C4E] text-[#2D0C4E] hover:text-[#F5C443] border border-purple-200 shadow-lg items-center justify-center transition-all cursor-pointer opacity-90 hover:opacity-100 ${
                    isRTL ? "-right-5" : "-left-5"
                  }`}
                >
                  {isRTL ? <ChevronRight className="w-6 h-6" /> : <ChevronLeft className="w-6 h-6" />}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={isEN ? "Next branch" : "الفرع التالي"}
                  className={`hidden lg:flex absolute top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-[#2D0C4E]/95 hover:bg-[#4A1257] text-[#F5C443] border border-purple-300/30 shadow-lg items-center justify-center transition-all cursor-pointer opacity-90 hover:opacity-100 ${
                    isRTL ? "-left-5" : "-right-5"
                  }`}
                >
                  {isRTL ? <ChevronLeft className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />}
                </button>
              </>
            )}

            {/* Horizontal Scroll-Snap Carousel with Mouse Drag */}
            <div
              ref={trackRef}
              onScroll={handleScroll}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={stopDragging}
              onMouseLeave={stopDragging}
              className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 no-scrollbar cursor-grab active:cursor-grabbing select-none"
            >
              {branches.map((branch) => {
                const fallbackImg =
                  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80";
                const imageUrl = branch.image_url || fallbackImg;

                return (
                  <div
                    key={branch.id}
                    className="w-[88%] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] shrink-0 snap-start surface-card-interactive overflow-hidden flex flex-col group"
                  >
                    <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-[#2D0C4E]">
                      <Image
                        src={imageUrl}
                        alt={branch.name}
                        fill
                        draggable={false}
                        unoptimized={
                          imageUrl.startsWith("data:") ||
                          !imageUrl.includes("images.unsplash.com")
                        }
                        sizes="(max-width: 768px) 88vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1E0836]/80 via-black/20 to-transparent" />

                      <div className="absolute top-3.5 start-3.5">
                        <span className="px-3 py-1 rounded-full text-xs font-black shadow-md bg-[#2D0C4E]/90 text-[#F5C443] border border-white/20">
                          {branch.city || (isEN ? "Algiers" : "الجزائر")}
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
                            {branch.address || (isEN ? "City Center" : "وسط المدينة")}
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
                            {isEN
                              ? "Sat - Thu: 08:30 - 19:30"
                              : "السبت - الخميس: 08:30 إلى 19:30"}
                          </span>
                        </div>

                        {branch.director && (
                          <div className="flex items-center gap-2.5 pt-2 border-t border-purple-50">
                            <UserCog className="w-4 h-4 text-[#5C248B] shrink-0" />
                            <span className="text-xs text-[#2D0C4E] font-bold truncate">
                              {isEN ? "Director: " : "المدير المشرف: "}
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
                          <span>{isEN ? "Branch Details" : "تفاصيل الفرع"}</span>
                        </Link>
                        <Link
                          href={`/register?mode=presentiel&branch=${branch.id}`}
                          className="min-h-[44px] py-2.5 px-4 rounded-xl bg-[#F5C443] hover:bg-[#E4B230] text-[#1F0B36] font-black transition-colors inline-flex items-center justify-center"
                        >
                          {isEN ? "Enroll Now" : "تسجيل حضوري"}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Carousel Pagination Dots */}
            {branches.length > 1 && (
              <div className="flex items-center justify-center gap-2 mt-4">
                {branches.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => scrollToIndex(idx)}
                    aria-label={`${isEN ? "Go to branch" : "الانتقال إلى الفرع"} ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      activeIndex === idx
                        ? "w-7 bg-[#2D0C4E]"
                        : "w-2.5 bg-purple-200 hover:bg-purple-300"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
