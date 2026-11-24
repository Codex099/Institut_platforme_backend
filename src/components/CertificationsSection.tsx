"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Award, 
  CheckCircle2, 
  Globe2, 
  ShieldCheck, 
  Sparkles, 
  FileCheck2, 
  ExternalLink,
  GraduationCap,
  ArrowRight
} from "lucide-react";
import { Lang, I18N_DATA } from "@/lib/i18n";
import { CertificationItem } from "@/lib/useSiteContent";

interface CertificationsSectionProps {
  currentLang: Lang;
}

export const CertificationsSection: React.FC<CertificationsSectionProps> = ({ currentLang }) => {
  const isEN = currentLang === "en";
  const [cmsData, setCmsData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/v1/public/site-content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setCmsData(data);
      })
      .catch(() => {});
  }, []);

  const title = cmsData?.certs_title || (isEN ? "Internationally Accredited Language Certifications" : "دبلومات وشهادات لغوية دولية معتمدة تفتح لك آفاق العالم");
  const subtitle = cmsData?.certs_subtitle || (isEN 
    ? "Official preparation programs aligned with CEFR standards, accredited by global embassies, top universities, and immigration departments in 140+ countries."
    : "برامج تحضير وتأهيل رسمي مطابقة لأعلى المعايير الأوروبية (CEFR)، معتمدة لدى السفارات، الجامعات العالمية، ومصالح الهجرة في كندا، بريطانيا، ألمانيا، وفرنسا.");

  const defaultCerts = [
    {
      code: "IELTS",
      title: isEN ? "IELTS & Cambridge Assessment" : "دبلوم IELTS وكامبريدج الدولي",
      language: isEN ? "English (Academic & General)" : "اللغة الإنجليزية (أكاديمي وعام)",
      authority: "Cambridge University & British Council",
      recognition: isEN ? "Recognized in UK, Canada, Australia & USA" : "معتمد في بريطانيا، كندا، أستراليا وأمريكا",
      score: "Band 6.0 - 9.0 (B2 - C2)",
      color: "border-purple-200 bg-white hover:border-purple-400",
      tagColor: "bg-purple-100 text-purple-900",
      desc: isEN 
        ? "Comprehensive mock exam simulations, speaking lab training, and academic writing modules for university admission and immigration."
        : "تدريب مكثف على المحادثة الأكاديمية ونماذج الامتحانات التجريبية المعتمدة للمنح الجامعية والهجرة.",
    },
    {
      code: "DELF-DALF",
      title: isEN ? "DELF / DALF Official Diploma" : "شهادة DELF / DALF الرسمية",
      language: isEN ? "French (CEFR Levels)" : "اللغة الفرنسية (الاعتماد الفرنسي)",
      authority: "France Éducation International & Ministère Français",
      recognition: isEN ? "Lifetime validity in France, Belgium, Canada" : "صلاحية مدى الحياة في فرنسا، كندا وبلجيكا",
      score: "Niveaux A1, A2, B1, B2, C1, C2",
      color: "border-blue-200 bg-white hover:border-blue-400",
      tagColor: "bg-blue-100 text-blue-900",
      desc: isEN 
        ? "Official French state diploma granting lifetime certification for Campus France, professional licensing, and express entry."
        : "دبلوم دولة فرنسي رسمي مدى الحياة لا تنتهي صلاحيته، مطلوب لملفات Campus France والهجرة الكندية.",
    },
    {
      code: "GOETHE",
      title: isEN ? "Goethe-Zertifikat Deutsch" : "شهادة معهد غوته الألماني",
      language: isEN ? "German (Study & Ausbildung)" : "اللغة الألمانية (للدراسة والتدريب المهني)",
      authority: "Goethe-Institut e.V. Deutschland",
      recognition: isEN ? "Mandatory for German Visas & Ausbildung" : "إلزامية لتأشيرة العمل، الدراسة والـ Ausbildung",
      score: "Goethe-Zertifikat A1 bis C2",
      color: "border-amber-200 bg-white hover:border-amber-400",
      tagColor: "bg-amber-100 text-amber-900",
      desc: isEN 
        ? "Intensive medical and engineering German preparation with guaranteed exam strategy coaching for German embassy requirements."
        : "تأهيل شامل للأطباء والمهندسين والطلبة لاجتياز اختبار B1/B2 Goethe المطلوب لدى السفارة الألمانية.",
    },
    {
      code: "TOEFL-IBT",
      title: isEN ? "TOEFL iBT Test Preparation" : "اختبار التوفل الدولي TOEFL iBT",
      language: isEN ? "English (US Academic)" : "اللغة الإنجليزية الأكاديمية الأمريكية",
      authority: "ETS (Educational Testing Service USA)",
      recognition: isEN ? "11,500+ Universities worldwide" : "معتمد لدى أكثر من 11,500 جامعة دولية",
      score: "Target: 80 - 110+ Points",
      color: "border-emerald-200 bg-white hover:border-emerald-400",
      tagColor: "bg-emerald-100 text-emerald-900",
      desc: isEN 
        ? "Computer-delivered interactive mock tests in state-of-the-art acoustic language labs matching the real test day."
        : "محاكاة رقمية كاملة في مخابرنا الصوتية التفاعلية لاختبار TOEFL المعتمد للمنح والماستر الدولي.",
    },
    {
      code: "DELE",
      title: isEN ? "DELE Official Spanish Diploma" : "دبلوم DELE الإسباني الرسمي",
      language: isEN ? "Spanish (Instituto Cervantes)" : "اللغة الإسبانية المعتمدة رسمياً",
      authority: "Instituto Cervantes & Ministerio de Educación",
      recognition: isEN ? "Official accreditation across Spanish world" : "معتمد لدى الجامعات الإسبانية وأمريكا اللاتينية",
      score: "Niveles A1 hasta C2",
      color: "border-rose-200 bg-white hover:border-rose-400",
      tagColor: "bg-rose-100 text-rose-900",
      desc: isEN 
        ? "Certified native coaching to pass DELE diplomas with focus on conversational fluency and business Spanish."
        : "دبلوم رسمي مدى الحياة يصدره معهد ثربانتس الإسباني للتبادل التجاري والدراسة في إسبانيا.",
    },
    {
      code: "TOMER",
      title: isEN ? "TÖMER Academic Turkish" : "شهادة التومر TÖMER التركية",
      language: isEN ? "Turkish (Academic & Commerce)" : "اللغة التركية الأكاديمية والتجارية",
      authority: "Ankara Üniversitesi & Yunus Emre Enstitüsü",
      recognition: isEN ? "Required for Turkish Public Universities" : "معتمد لدى الجامعات الحكومية والمنحة التركية",
      score: "TÖMER B1 - C1 Hazırlık",
      color: "border-red-200 bg-white hover:border-red-400",
      tagColor: "bg-red-100 text-red-900",
      desc: isEN 
        ? "Fast-track academic Turkish preparation tailored for Türkiye Bursları scholarship holders and commercial traders."
        : "إعداد شامل للطلبة المترشحين للمنح التركية ورجال الأعمال والمستثمرين في قطاع الاستيراد والتصدير.",
    },
  ];

  const certs: CertificationItem[] = (cmsData?.certs_list && Array.isArray(cmsData.certs_list) && cmsData.certs_list.length > 0)
    ? (cmsData.certs_list as CertificationItem[])
    : defaultCerts;

  return (
    <section id="certifications" className="py-16 md:py-24 bg-[#FAF7FC] relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-100/60 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#F6CF57]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2D0C4E] text-[#F6CF57] text-xs font-black shadow-xs">
            <Award className="w-4 h-4 text-[#F6CF57]" />
            <span>{isEN ? "Official International Diplomas" : "الاعتمادات والشراكات الرسمية"}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#F6CF57]" />
            <span className="text-[11px] font-bold text-purple-200">CEFR Framework</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#2D0C4E] tracking-tight leading-tight">
            {title}
          </h2>

          <p className="text-xs sm:text-sm md:text-base text-[#68537C] font-medium leading-relaxed max-w-2xl mx-auto">
            {subtitle}
          </p>
        </div>

        {/* Certificates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {certs.map((c: CertificationItem) => (
            <div
              key={c.code}
              className={`rounded-3xl p-6 sm:p-7 border shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1.5 ${c.color}`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-[11px] font-black ${c.tagColor}`}>
                    {c.code}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-800 flex items-center justify-center group-hover:bg-[#2D0C4E] group-hover:text-[#F6CF57] transition-colors">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#2D0C4E] group-hover:text-[#4a1380] transition-colors">
                    {c.title}
                  </h3>
                  <span className="text-xs font-bold text-[#A87900] block mt-0.5">
                    {c.language}
                  </span>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  {c.desc}
                </p>

                <div className="pt-3 border-t border-gray-100 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-gray-700">
                    <GraduationCap className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                    <span className="font-semibold">{c.authority}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Globe2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="font-medium text-emerald-800">{c.recognition}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <FileCheck2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="font-mono font-bold text-gray-800">{c.score}</span>
                  </div>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-gray-100">
                <Link
                  href="/register"
                  className="w-full py-2.5 px-4 rounded-xl bg-purple-50 group-hover:bg-[#2D0C4E] text-[#2D0C4E] group-hover:text-[#F6CF57] text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  <span>{isEN ? "Enroll in Prep Course" : "التسجيل في الدورة التحضيرية"}</span>
                  <ArrowRight className="w-3.5 h-3.5 rotate-180 group-hover:-translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Badges Strip */}
        <div className="mt-12 sm:mt-16 bg-[#2D0C4E] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center md:text-right">
            <div className="w-14 h-14 rounded-2xl bg-[#F6CF57] text-[#2D0C4E] flex items-center justify-center shrink-0 shadow-md">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-black text-white">
                {isEN ? "Official Test Simulator & Certified Mentors" : "محاكاة واقعية للاختبارات وهيئة تدريسية معتمدة دولياً"}
              </h4>
              <p className="text-xs text-purple-200 mt-1 max-w-xl font-medium">
                {isEN 
                  ? "Over 98.4% of our enrolled students pass their target exam from the very first attempt with individual tutoring."
                  : "أكثر من 98.4% من طلابنا يجتازون امتحاناتهم المستهدفة من المحاولة الأولى بفضل التدريب الفردي والمخابر المجهزة."}
              </p>
            </div>
          </div>

          <Link
            href="/register"
            className="px-6 py-3.5 rounded-2xl bg-[#F6CF57] hover:bg-[#e0bc46] text-[#2D0C4E] font-black text-xs sm:text-sm shrink-0 shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>{isEN ? "Book Placement Test & Consultation" : "حجز اختبار تحديد المستوى والاستشارة الأكاديمية"}</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
};
