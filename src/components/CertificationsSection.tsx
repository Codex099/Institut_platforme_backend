"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Globe2, ShieldCheck, FileCheck2, ArrowLeft, ArrowRight } from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";
import { CertificationItem } from "@/lib/useSiteContent";

interface CertificationsSectionProps {
  currentLang: Lang;
}

export const CertificationsSection: React.FC<CertificationsSectionProps> = ({ currentLang }) => {
  const t = I18N_DATA[currentLang] || I18N_DATA.ar;
  const isRTL = t.dir === "rtl";
  const [cmsData, setCmsData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/v1/public/site-content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setCmsData(data);
      })
      .catch(() => {});
  }, []);

  const title =
    currentLang === "ar"
      ? cmsData?.certs_title || "دبلومات وشهادات لغوية دولية معتمدة"
      : currentLang === "fr"
        ? "Certifications linguistiques internationales"
        : "Internationally Accredited Language Certifications";

  const subtitle =
    currentLang === "ar"
      ? cmsData?.certs_subtitle || "برامج تحضير وتأهيل مطابقة للمعايير الأوروبية (CEFR) معتمدة لدى الجامعات والسفارات."
      : currentLang === "fr"
        ? "Programmes conformes au cadre CECRL pour la réussite aux examens internationaux."
        : "Preparation programs aligned with CEFR standards for global exams and universities.";

  const defaultCerts: CertificationItem[] = [
    {
      code: "IELTS",
      title: currentLang === "ar" ? "دبلوم IELTS وكامبريدج" : "IELTS & Cambridge",
      language: currentLang === "ar" ? "الإنجليزية (أكاديمي وعام)" : "English",
      authority: "Cambridge & British Council",
      recognition: currentLang === "ar" ? "بريطانيا، كندا، أستراليا" : "UK, Canada, Australia",
      score: "Band 6.0 - 9.0 (B2 - C2)",
      color: "border-purple-200 bg-white",
      tagColor: "bg-[#F4EFFA] text-[#2D0C4E]",
      desc:
        currentLang === "ar"
          ? "تدريب مكثف على المحادثة الأكاديمية ونماذج الامتحانات التجريبية المعتمدة."
          : "Entraînement intensif aux épreuves officielles et expression orale.",
    },
    {
      code: "DELF-DALF",
      title: currentLang === "ar" ? "شهادة DELF / DALF الرسمية" : "DELF / DALF",
      language: currentLang === "ar" ? "الفرنسية المعتمدة" : "Français",
      authority: "France Éducation International",
      recognition: currentLang === "ar" ? "فرنسا، كندا، بلجيكا" : "France, Canada, Belgique",
      score: "A1 - C2",
      color: "border-blue-200 bg-white",
      tagColor: "bg-blue-50 text-blue-900",
      desc:
        currentLang === "ar"
          ? "دبلوم رسمي مدى الحياة مطلوب لملفات الدراسة والهجرة."
          : "Diplôme officiel permanent pour les études et la mobilité.",
    },
    {
      code: "GOETHE",
      title: currentLang === "ar" ? "شهادة معهد غوته الألماني" : "Goethe-Zertifikat",
      language: currentLang === "ar" ? "الألمانية للدراسة والعمل" : "Allemand",
      authority: "Goethe-Institut",
      recognition: currentLang === "ar" ? "تأشيرة الدراسة و Ausbildung" : "Visas Allemagne & Ausbildung",
      score: "A1 - C2",
      color: "border-amber-200 bg-white",
      tagColor: "bg-[#FEF7DF] text-[#92400E]",
      desc:
        currentLang === "ar"
          ? "تأهيل شامل لاجتياز اختبار B1/B2 المطلوب للسفارة الألمانية."
          : "Préparation ciblée aux examens B1/B2 reconnus en Allemagne.",
    },
  ];

  const certs: CertificationItem[] =
    cmsData?.certs_list && Array.isArray(cmsData.certs_list) && cmsData.certs_list.length > 0
      ? (cmsData.certs_list as CertificationItem[])
      : defaultCerts;

  return (
    <section id="certifications" className="py-14 sm:py-20 bg-[#FAF8FC] relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2D0C4E] text-[#F5C443] text-xs font-black">
            <Award className="w-4 h-4" />
            <span>{currentLang === "ar" ? "الشهادات والاعتمادات" : "Certifications CEFR"}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1F0B36] tracking-tight">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#5B4670] font-medium leading-relaxed">
            {subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
          {certs.map((c: CertificationItem) => (
            <div
              key={c.code}
              className="surface-card-interactive p-6 flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-black ${c.tagColor}`}>
                    {c.code}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-[#7C6A90]" dir="ltr">
                    {c.score}
                  </span>
                </div>

                <h3 className="text-lg font-black text-[#1F0B36]">{c.title}</h3>
                <p className="text-xs text-[#5B4670] font-medium leading-relaxed">{c.desc}</p>

                <div className="pt-2 space-y-1.5 text-xs text-[#48286A] font-semibold">
                  <div className="flex items-center gap-2">
                    <Globe2 className="w-3.5 h-3.5 text-[#5C248B] shrink-0" />
                    <span className="truncate">{c.language}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{c.recognition}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileCheck2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span className="truncate">{c.authority}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-purple-100/70">
                <Link
                  href="/register?mode=presentiel"
                  className="min-h-[44px] w-full rounded-xl bg-[#F4EFFA] hover:bg-[#2D0C4E] text-[#2D0C4E] hover:text-[#F5C443] font-black text-xs inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{currentLang === "ar" ? "التحضير للشهادة" : "Préparer cet examen"}</span>
                  {isRTL ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
