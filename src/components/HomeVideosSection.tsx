"use client";

import React, { useState, useEffect } from "react";
import { Play, Video, X } from "lucide-react";
import { useSiteContent } from "@/lib/useSiteContent";
import { Lang } from "@/lib/i18n";

interface HomeVideosSectionProps {
  currentLang: Lang;
}

export function getEmbedUrl(rawUrl?: string): string {
  if (!rawUrl || !rawUrl.trim()) return "";
  const url = rawUrl.trim();
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i
  );
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`;
  }
  const vimeoMatch = url.match(
    /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)/i
  );
  if (vimeoMatch && vimeoMatch[3]) {
    return `https://player.vimeo.com/video/${vimeoMatch[3]}`;
  }
  if (url.includes("facebook.com")) {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=0`;
  }
  return url;
}

export const HomeVideosSection: React.FC<HomeVideosSectionProps> = ({ currentLang }) => {
  const cms = useSiteContent();
  const isEN = currentLang === "en";
  const [modalVideoIndex, setModalVideoIndex] = useState<number | null>(null);

  useEffect(() => {
    if (modalVideoIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalVideoIndex(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalVideoIndex]);

  const videos = [
    {
      id: 1,
      title: isEN
        ? "Interactive Classroom Sessions & Speaking Practice"
        : cms.home_video_1_title || "مقتطفات من الحصص التفاعلية واكتساب الطلاقة اللغوية",
      url: cms.home_video_1_url || "",
      defaultThumb:
        "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1000&q=80",
      badge: isEN ? "Interactive Classes" : "حصص تفاعلية",
    },
    {
      id: 2,
      title: isEN
        ? "Student Testimonials & Official Exam Preparation"
        : cms.home_video_2_title || "تغطية إعلامية وشهادات طلابنا في الامتحانات الرسمية",
      url: cms.home_video_2_url || "",
      defaultThumb:
        "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80",
      badge: isEN ? "Highlights" : "تغطيات وتقارير",
    },
    {
      id: 3,
      title: isEN
        ? "International Graduation & Certificate Ceremony"
        : cms.home_video_3_title || "حفل توزيع الشهادات الدولية والاعتمادات الرسمية",
      url: cms.home_video_3_url || "",
      defaultThumb:
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
      badge: isEN ? "Certifications" : "شهادات واعتمادات",
    },
  ];

  const sectionTitle = isEN
    ? "Small Cohorts & Personalized Coaching"
    : cms.home_videos_title || "أجواء التعلم التفاعلي داخل المعهد";
  const sectionSubtitle = isEN
    ? "Limited seats per group, targeted coaching, and progress tracking for every learner."
    : cms.home_videos_subtitle ||
      "شاهد مقتطفات من الحصص التفاعلية، تجارب طلابنا، وحفلات التخرج والشهادات المعتمدة.";

  const activeModalVideo = modalVideoIndex !== null ? videos[modalVideoIndex] : null;
  const activeEmbedSrc = activeModalVideo ? getEmbedUrl(activeModalVideo.url) : "";

  return (
    <section className="relative py-12 sm:py-16 lg:py-20 bg-[#FAF8FC] text-[#1F0B36] border-b border-purple-100/80">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header (no Register button) */}
        <div className="mb-8 sm:mb-10 text-start">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FEF7DF] border border-amber-200 text-[#92400E] text-xs font-black">
              <Video className="w-3.5 h-3.5 text-[#C28B00]" />
              <span>{isEN ? "Campus Highlights" : "المكتبة المرئية"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1F0B36] leading-tight">
              {sectionTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#5B4670] leading-relaxed font-medium">
              {sectionSubtitle}
            </p>
          </div>
        </div>

        {/* 1 Video on Mobile, 3 Cards on Desktop/Tablet */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {videos.map((vid, idx) => (
            <div
              key={vid.id}
              className={`${
                idx > 0 ? "hidden md:flex" : "flex"
              } group rounded-3xl overflow-hidden bg-white border border-purple-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex-col justify-between`}
            >
              <button
                type="button"
                onClick={() => setModalVideoIndex(idx)}
                className="relative aspect-video w-full bg-[#1E0836] overflow-hidden block cursor-pointer text-start"
                aria-label={vid.title}
              >
                <img
                  src={vid.defaultThumb}
                  alt={vid.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E0836]/80 via-[#1E0836]/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-[#F5C443] text-[#1F0B36] flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 fill-current ms-0.5" />
                  </div>
                </div>
                <span className="absolute top-3.5 start-3.5 px-3 py-1 rounded-full bg-[#2D0C4E]/90 text-[#F5C443] text-[11px] font-black border border-white/15">
                  {vid.badge}
                </span>
              </button>

              <div className="p-4 sm:p-5">
                <h3 className="text-sm sm:text-base font-black text-[#1F0B36] leading-snug line-clamp-2">
                  {vid.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cinema Modal Lightbox */}
      {activeModalVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalVideoIndex(null)}
        >
          <div
            className="w-full max-w-4xl rounded-3xl overflow-hidden bg-[#1E0836] border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 flex items-center justify-between gap-3 border-b border-white/10 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2.5 py-0.5 rounded-full bg-[#F5C443] text-[#1F0B36] text-[10px] font-black shrink-0">
                  {activeModalVideo.badge}
                </span>
                <h3 className="text-sm sm:text-base font-black truncate">
                  {activeModalVideo.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setModalVideoIndex(null)}
                aria-label="Close video"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black flex items-center justify-center">
              {activeEmbedSrc ? (
                <iframe
                  src={`${activeEmbedSrc}${activeEmbedSrc.includes("?") ? "&" : "?"}autoplay=1`}
                  title={activeModalVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="text-center p-6 space-y-2 text-white">
                  <Video className="w-10 h-10 text-[#F5C443] mx-auto opacity-80" />
                  <p className="text-sm font-bold">
                    {isEN
                      ? "No video link has been added yet in Website CMS."
                      : "لم يتم إضافة رابط لهذا الفيديو من محرر الموقع (CMS) بعد."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
