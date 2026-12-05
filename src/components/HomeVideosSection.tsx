"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Play, Video, ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { useSiteContent } from "@/lib/useSiteContent";
import { Lang, I18N_DATA } from "@/lib/i18n";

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
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;
  const isRTL = t.dir === "rtl";
  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);

  const videos = [
    {
      id: 1,
      title:
        currentLang === "ar"
          ? cms.home_video_1_title || "مقتطفات من الحصص التفاعلية واكتساب الطلاقة اللغوية"
          : currentLang === "fr"
            ? "Extraits de séances interactives et maîtrise orale"
            : "Interactive Classroom Sessions & Speaking Practice",
      url: cms.home_video_1_url || "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      defaultThumb:
        "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80",
      badge: currentLang === "ar" ? "حصص تفاعلية" : currentLang === "fr" ? "Séances interactives" : "Interactive Classes",
    },
    {
      id: 2,
      title:
        currentLang === "ar"
          ? cms.home_video_2_title || "تغطية إعلامية وشهادات طلابنا في الامتحانات الرسمية"
          : currentLang === "fr"
            ? "Reportages et témoignages de réussite aux examens"
            : "Student Testimonials & Official Exam Preparation",
      url: cms.home_video_2_url || "https://www.youtube.com/watch?v=ScMzIvxBSi4",
      defaultThumb:
        "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80",
      badge: currentLang === "ar" ? "تغطيات وتقارير" : currentLang === "fr" ? "Reportages" : "Highlights",
    },
    {
      id: 3,
      title:
        currentLang === "ar"
          ? cms.home_video_3_title || "حفل توزيع الشهادات الدولية والاعتمادات الرسمية"
          : currentLang === "fr"
            ? "Cérémonie de remise des diplômes et certifications"
            : "International Graduation & Certificate Ceremony",
      url: cms.home_video_3_url || "https://www.youtube.com/watch?v=kJQP7kiw5Fk",
      defaultThumb:
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
      badge: currentLang === "ar" ? "شهادات واعتمادات" : currentLang === "fr" ? "Certifications" : "Diplomas",
    },
  ];

  const sectionTitle =
    currentLang === "ar"
      ? cms.home_videos_title || "أفواج صغيرة ومتابعة فردية لكل متعلم"
      : currentLang === "fr"
        ? "Petits groupes et suivi personnalisé pour chaque apprenant"
        : "Small Cohorts & Personalized Coaching";
  const sectionSubtitle =
    currentLang === "ar"
      ? cms.home_videos_subtitle || "عدد محدود في كل فوج، حصص دعم، وتقارير حضور دورية — كل تلميذ يحظى باهتمام خاص وتأهيل احترافي."
      : currentLang === "fr"
        ? "Capacité limitée par groupe, séances de soutien et suivi régulier pour garantir votre progression."
        : "Limited seats per group, targeted coaching, and progress tracking for every learner.";

  return (
    <section className="relative py-12 sm:py-16 lg:py-20 bg-[#1E0836] text-white overflow-hidden">
      <div className="absolute -top-32 end-1/4 w-96 h-96 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 start-1/4 w-96 h-96 rounded-full bg-[#F5C443]/10 blur-3xl pointer-events-none" />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 text-start">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F5C443]/20 border border-[#F5C443]/30 text-[#F5C443] text-xs font-black">
              <Video className="w-3.5 h-3.5" />
              <span>
                {currentLang === "ar"
                  ? "المكتبة المرئية"
                  : currentLang === "fr"
                    ? "Médiathèque & Vidéos"
                    : "Campus Highlights"}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight">
              {sectionTitle}
            </h2>
            <p className="text-sm sm:text-base text-purple-200/90 leading-relaxed font-medium">
              {sectionSubtitle}
            </p>
          </div>

          <div className="shrink-0">
            <Link
              href="/register?mode=presentiel"
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#F5C443] hover:bg-[#e6be43] text-[#1F0B36] font-black text-xs sm:text-sm shadow-lg transition-all inline-flex items-center gap-2"
            >
              <span>{t.hero.cta_register}</span>
              {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
          {videos.map((vid, idx) => {
            const embedSrc = getEmbedUrl(vid.url);
            const isPlaying = activeVideoIndex === idx;
            return (
              <div
                key={vid.id}
                className="group rounded-3xl overflow-hidden bg-[#2D0C4E]/80 border border-purple-400/20 shadow-xl hover:border-[#F5C443]/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="relative aspect-video w-full bg-black/80 overflow-hidden">
                  {isPlaying && embedSrc ? (
                    <iframe
                      src={`${embedSrc}&autoplay=1`}
                      title={vid.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      className="relative w-full h-full block cursor-pointer group/thumb text-start"
                      onClick={() => setActiveVideoIndex(idx)}
                      aria-label={vid.title}
                    >
                      <img
                        src={vid.defaultThumb}
                        alt={vid.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform duration-500 opacity-80"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-14 h-14 rounded-full bg-[#F5C443] text-[#1F0B36] flex items-center justify-center shadow-2xl group-hover/thumb:scale-110 transition-transform">
                          <Play className="w-6 h-6 fill-current ms-0.5" />
                        </div>
                      </div>
                      <span className="absolute top-3 start-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold border border-white/20">
                        {vid.badge}
                      </span>
                    </button>
                  )}
                </div>

                <div className="p-5 space-y-3">
                  <h3 className="text-sm sm:text-base font-black text-white leading-snug line-clamp-2">
                    {vid.title}
                  </h3>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                    <button
                      type="button"
                      onClick={() => setActiveVideoIndex(isPlaying ? null : idx)}
                      className="min-h-[36px] text-[#F5C443] hover:text-white font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>
                        {isPlaying
                          ? currentLang === "ar"
                            ? "إغلاق المشغل"
                            : "Close"
                          : currentLang === "ar"
                            ? "تشغيل الفيديو"
                            : "Watch"}
                      </span>
                    </button>
                    <a
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-200 hover:text-white inline-flex items-center gap-1 text-[11px]"
                    >
                      <span>{currentLang === "ar" ? "فتح خارجي" : "External"}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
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
