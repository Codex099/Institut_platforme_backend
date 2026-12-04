"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Play, Video, ArrowLeft, ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { useSiteContent } from "@/lib/useSiteContent";
import { Lang, I18N_DATA } from "@/lib/i18n";

interface HomeVideosSectionProps {
  currentLang: Lang;
}

// Helper to convert YouTube / Vimeo / standard URLs to embeddable URL
export function getEmbedUrl(rawUrl?: string): string {
  if (!rawUrl || !rawUrl.trim()) return "";
  const url = rawUrl.trim();

  // YouTube standard watch URL: https://www.youtube.com/watch?v=VIDEO_ID
  const ytMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`;
  }

  // Vimeo standard: https://vimeo.com/VIDEO_ID
  const vimeoMatch = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)/i);
  if (vimeoMatch && vimeoMatch[3]) {
    return `https://player.vimeo.com/video/${vimeoMatch[3]}`;
  }

  // Facebook watch / video
  if (url.includes("facebook.com")) {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=0`;
  }

  // Already embed or direct mp4/iframe URL
  return url;
}

export const HomeVideosSection: React.FC<HomeVideosSectionProps> = ({ currentLang }) => {
  const cms = useSiteContent();
  const t = I18N_DATA[currentLang];
  const isRTL = t.dir === "rtl";

  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);

  const videos = [
    {
      id: 1,
      title: cms.home_video_1_title || "مقتطفات من الحصص التفاعلية واكتساب الطلاقة اللغوية",
      url: cms.home_video_1_url || "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      defaultThumb: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80",
      badge: "حصص تفاعلية 🗣️"
    },
    {
      id: 2,
      title: cms.home_video_2_title || "تغطية إعلامية وشهادات طلابنا في الامتحانات الرسمية",
      url: cms.home_video_2_url || "https://www.youtube.com/watch?v=ScMzIvxBSi4",
      defaultThumb: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80",
      badge: "تغطيات وتقارير 📺"
    },
    {
      id: 3,
      title: cms.home_video_3_title || "حفل توزيع الشهادات الدولية والاعتمادات الرسمية",
      url: cms.home_video_3_url || "https://www.youtube.com/watch?v=kJQP7kiw5Fk",
      defaultThumb: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
      badge: "شهادات واعتمادات 🏆"
    },
  ];

  const sectionTitle = cms.home_videos_title || "أفواج صغيرة ومتابعة فردية لكل متعلم";
  const sectionSubtitle = cms.home_videos_subtitle || "عدد محدود في كل فوج، حصص دعم، وتقارير حضور دورية — كل تلميذ يحظى باهتمام خاص وتأهيل احترافي.";

  return (
    <section className="relative py-16 md:py-24 bg-[#1E0836] text-white overflow-hidden">
      {/* Background ambient lighting effects */}
      <div 
        className="absolute inset-0 opacity-15 bg-cover bg-center pointer-events-none mix-blend-overlay"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1507842229451-7f01be637a52?auto=format&fit=crop&w=1600&q=80')" }}
      />
      <div className="absolute -top-32 right-1/4 w-96 h-96 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 left-1/4 w-96 h-96 rounded-full bg-[#F6CF57]/10 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Block Matching the Uploaded Design */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 text-right">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F6CF57]/20 border border-[#F6CF57]/30 text-[#F6CF57] text-xs font-black">
              <Video className="w-3.5 h-3.5" />
              <span>المكتبة المرئية والتغطيات الميدانية</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight tracking-tight">
              {sectionTitle}
            </h2>
            <p className="text-sm sm:text-base text-purple-200/90 leading-relaxed font-medium">
              {sectionSubtitle}
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <Link
              href="/register"
              className="px-6 py-3 rounded-full bg-[#F6CF57] hover:bg-[#e6be43] text-[#2D0C4E] font-black text-xs sm:text-sm shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            >
              <span>اعرف المزيد</span>
              {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </Link>
          </div>
        </div>

        {/* 3 Responsive Video Players Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {videos.map((vid, idx) => {
            const embedSrc = getEmbedUrl(vid.url);
            const isPlaying = activeVideoIndex === idx;

            return (
              <div
                key={vid.id}
                className="group relative rounded-3xl overflow-hidden bg-[#2D0C4E]/80 border border-purple-400/20 shadow-2xl hover:border-[#F6CF57]/50 transition-all duration-300 flex flex-col justify-between"
              >
                {/* Video Media Container (16:9 ratio) */}
                <div className="relative aspect-video w-full bg-black/80 overflow-hidden">
                  {isPlaying && embedSrc ? (
                    <iframe
                      src={`${embedSrc}&autoplay=1`}
                      title={vid.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  ) : (
                    <div 
                      className="relative w-full h-full cursor-pointer group/thumb"
                      onClick={() => setActiveVideoIndex(idx)}
                    >
                      {/* Thumbnail Image */}
                      <img
                        src={vid.defaultThumb}
                        alt={vid.title}
                        className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform duration-500 opacity-80"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                      {/* Play Button Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#F6CF57] text-[#2D0C4E] flex items-center justify-center shadow-2xl group-hover/thumb:scale-110 group-hover/thumb:bg-white transition-all duration-300">
                          <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-0.5" />
                        </div>
                      </div>

                      {/* Badge Top Left */}
                      <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold border border-white/20">
                        {vid.badge}
                      </div>

                      {/* Video Indicator Bottom Left */}
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#2D0C4E]/90 text-white text-[10px] font-mono">
                        <Video className="w-3 h-3 text-[#F6CF57]" />
                        <span>فيديو عالي الدقة HD</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Video Title and Caption */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between text-right">
                  <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-[#F6CF57] transition-colors line-clamp-2">
                    {vid.title}
                  </h3>
                  
                  <div className="pt-3 mt-3 border-t border-purple-400/10 flex items-center justify-between text-xs text-purple-200/70">
                    <span className="font-mono text-[11px]">مقطع {idx + 1} من 3</span>
                    <a
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#F6CF57] transition-colors"
                      title="فتح المصدر الخارجي"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>مشاهدة المصدر</span>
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
