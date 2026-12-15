"use client";

import { useState, useEffect } from "react";

export interface CertificationItem {
  id?: string | number;
  code: string;
  title: string;
  language: string;
  authority: string;
  recognition: string;
  score: string;
  desc: string;
  badge?: string;
  color?: string;
  tagColor?: string;
}

export const DEFAULT_CERTS_LIST: CertificationItem[] = [
  {
    code: "IELTS",
    title: "دبلوم IELTS وكامبريدج الدولي",
    language: "اللغة الإنجليزية (أكاديمي وعام)",
    authority: "Cambridge University & British Council",
    recognition: "معتمد في بريطانيا، كندا، أستراليا وأمريكا",
    score: "Band 6.0 - 9.0 (B2 - C2)",
    desc: "تدريب مكثف على المحادثة الأكاديمية ونماذج الامتحانات التجريبية المعتمدة للمنح الجامعية والهجرة.",
    color: "border-purple-200 bg-white hover:border-purple-400",
    tagColor: "bg-purple-100 text-purple-900",
  },
  {
    code: "DELF-DALF",
    title: "شهادة DELF / DALF الرسمية",
    language: "اللغة الفرنسية (الاعتماد الفرنسي)",
    authority: "France Éducation International & Ministère Français",
    recognition: "صلاحية مدى الحياة في فرنسا، كندا وبلجيكا",
    score: "Niveaux A1, A2, B1, B2, C1, C2",
    desc: "دبلوم دولة فرنسي رسمي مدى الحياة لا تنتهي صلاحيته، مطلوب لملفات Campus France والهجرة الكندية.",
    color: "border-blue-200 bg-white hover:border-blue-400",
    tagColor: "bg-blue-100 text-blue-900",
  },
  {
    code: "GOETHE",
    title: "شهادة معهد غوته الألماني",
    language: "اللغة الألمانية (للدراسة والتدريب المهني)",
    authority: "Goethe-Institut e.V. Deutschland",
    recognition: "إلزامية لتأشيرة العمل، الدراسة والـ Ausbildung",
    score: "Goethe-Zertifikat A1 bis C2",
    desc: "تأهيل شامل للأطباء والمهندسين والطلبة لاجتياز اختبار B1/B2 Goethe المطلوب لدى السفارة الألمانية.",
    color: "border-amber-200 bg-white hover:border-amber-400",
    tagColor: "bg-amber-100 text-amber-900",
  },
  {
    code: "TOEFL-IBT",
    title: "اختبار التوفل الدولي TOEFL iBT",
    language: "اللغة الإنجليزية الأكاديمية الأمريكية",
    authority: "ETS (Educational Testing Service USA)",
    recognition: "معتمد لدى أكثر من 11,500 جامعة دولية",
    score: "Target: 80 - 110+ Points",
    desc: "محاكاة رقمية كاملة في مخابرنا الصوتية التفاعلية لاختبار TOEFL المعتمد للمنح والماستر الدولي.",
    color: "border-emerald-200 bg-white hover:border-emerald-400",
    tagColor: "bg-emerald-100 text-emerald-900",
  },
  {
    code: "DELE",
    title: "دبلوم DELE الإسباني الرسمي",
    language: "اللغة الإسبانية المعتمدة رسمياً",
    authority: "Instituto Cervantes & Ministerio de Educación",
    recognition: "معتمد لدى الجامعات الإسبانية وأمريكا اللاتينية",
    score: "Niveles A1 hasta C2",
    desc: "الشهادة الرسمية الوحيدة المعترف بها لطلب الجنسية الإسبانية والدراسة في جامعات مدريد وبرشلونة.",
    color: "border-rose-200 bg-white hover:border-rose-400",
    tagColor: "bg-rose-100 text-rose-900",
  },
  {
    code: "TOMER",
    title: "دبلوم تومر التركي TÖMER",
    language: "اللغة التركية الأكاديمية",
    authority: "Ankara Üniversitesi TÖMER Merkezi",
    recognition: "معتمد لدى جميع الجامعات ومصالح العمل بتركيا",
    score: "Seviyeler: A1 - C1 Sertifikası",
    desc: "تأهيل رسمي شامل لطلبة المنحة التركية (Türkiye Bursları) والراغبين في العمل والاستثمار بتركيا.",
    color: "border-cyan-200 bg-white hover:border-cyan-400",
    tagColor: "bg-cyan-100 text-cyan-900",
  },
];

export interface SiteContent {
  institute_name: string;
  institute_slogan: string;
  ticker_text: string;
  phone: string;
  whatsapp: string;
  email: string;
  working_hours: string;
  hero_title: string;
  hero_subtitle: string;
  hero_badge: string;
  hero_primary_btn: string;
  stat_graduates: string;
  stat_success: string;
  stat_teachers: string;
  stat_branches: string;
  featured_alert: string;
  footer_desc?: string;
  footer_copyright?: string;
  certs_title?: string;
  certs_subtitle?: string;
  certs_list?: CertificationItem[];
  // Home Media Videos Section
  home_videos_title?: string;
  home_videos_subtitle?: string;
  home_video_1_url?: string;
  home_video_1_title?: string;
  home_video_2_url?: string;
  home_video_2_title?: string;
  home_video_3_url?: string;
  home_video_3_title?: string;
  // Home Stats Section (3 Cards)
  stat_1_count?: string;
  stat_1_label?: string;
  stat_1_tag?: string;
  stat_2_count?: string;
  stat_2_label?: string;
  stat_2_tag?: string;
  stat_3_count?: string;
  stat_3_label?: string;
  stat_3_tag?: string;
  // Registration Declaration Template (CMS)
  registration_declaration_title?: string;
  registration_declaration_file_url?: string;
  registration_declaration_file_name?: string;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  institute_name: "المعهد الدولي لتعليم اللغات",
  institute_slogan: "المرجع الأكاديمي الوطني في تعليم اللغات",
  ticker_text: " التسجيلات متواصلة لدورات اللغة الألمانية والإنجليزية المكثفة لفصل الخريف 2025 • خصم 15% للتسجيل المبكر • مقاعد محدودة!",
  phone: "0550 12 34 56",
  whatsapp: "0550 12 34 56",
  email: "contact@fasaha.dz",
  working_hours: "السبت - الخميس: 08:30 إلى 19:30",
  hero_title: "ريادة تدريس اللغات الحية والترجمة المعتمدة",
  hero_subtitle: "برامج مكثفة، شهادات دولية معترف بها رسمياً، وكادر تدريسي معتمد دولياً لفتح آفاق الدراسة والهجرة والعمل الاحترافي.",
  registration_declaration_title: "تصريح التسجيل",
  registration_declaration_file_url: "",
  registration_declaration_file_name: "",
  hero_badge: "المركز الأول في معدلات النجاح الدولي 2024 / 2025",
  hero_primary_btn: "سجل الآن في الدورات المكثفة",
  stat_graduates: "12,500+ خريج متميز",
  stat_success: "98.4% نسبة النجاح بالامتحانات الدولية",
  stat_teachers: "65+ أستاذ وخبير دولي",
  stat_branches: "4 فروع معتمدة بالجزائر",
  featured_alert: "⚡ تنبيه: تبقّت 38 مقعداً فقط بالفوج الثاني للغة الألمانية B2 المكثف بفرع سيدي يحيى.",
  footer_desc: "المرجع الأكاديمي الوطني في تعليم اللغات والتحضير للشهادات الدولية المعتمدة. برامج مكثفة، شهادات دولية معترف بها رسمياً، وكادر تدريسي معتمد دولياً لفتح آفاق الدراسة والهجرة والعمل الاحترافي.",
  footer_copyright: "© 2025 المعهد الدولي لتعليم اللغات. جميع الحقوق محفوظة.",
  certs_title: "دبلومات وشهادات لغوية دولية معتمدة تفتح لك آفاق العالم",
  certs_subtitle: "برامج تحضير وتأهيل رسمي مطابقة لأعلى المعايير الأوروبية (CEFR)، معتمدة لدى السفارات، الجامعات العالمية، ومصالح الهجرة في كندا، بريطانيا، ألمانيا، وفرنسا.",
  certs_list: DEFAULT_CERTS_LIST,
  // Default 3 videos for home showcase
  home_videos_title: "أفواج صغيرة ومتابعة فردية لكل متعلم",
  home_videos_subtitle: "عدد محدود في كل فوج، حصص دعم، وتقارير حضور دورية — كل تلميذ يحظى باهتمام خاص وتأهيل احترافي.",
  home_video_1_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  home_video_1_title: "مقتطفات من الحصص التفاعلية واكتساب الطلاقة اللغوية",
  home_video_2_url: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
  home_video_2_title: "تغطية إعلامية وشهادات طلابنا في الامتحانات الرسمية",
  home_video_3_url: "https://www.youtube.com/watch?v=kJQP7kiw5Fk",
  home_video_3_title: "حفل توزيع الشهادات الدولية والاعتمادات الرسمية",
};

let cachedContent: SiteContent | null = null;

export function useSiteContent() {
  const [content, setContent] = useState<SiteContent>(cachedContent || DEFAULT_SITE_CONTENT);

  useEffect(() => {
    fetch("/api/v1/public/site-content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          const merged = { ...DEFAULT_SITE_CONTENT, ...data };
          cachedContent = merged;
          setContent(merged);
        }
      })
      .catch(() => {});
  }, []);

  return content;
}
