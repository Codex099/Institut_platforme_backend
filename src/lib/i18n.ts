// =======================================================================
// MULTILINGUAL LOCALIZATION: ARABIC (RTL) + FRENCH (LTR) + ENGLISH (LTR)
// =======================================================================

export type Lang = "ar" | "fr" | "en";

export interface LangStrings {
  dir: "rtl" | "ltr";
  hotline: string;
  notice: string;
  brand_title: string;
  brand_sub: string;
  nav: {
    home: string;
    courses: string;
    branches: string;
    faculty: string;
    certifications: string;
    testimonials: string;
    contact: string;
    online_register: string;
    presentiel_register: string;
    online_short: string;
    presentiel_short: string;
    login: string;
    register_now: string;
  };
  hero: {
    accreditation: string;
    title: string;
    subtitle: string;
    cta_online: string;
    cta_presentiel: string;
    cta_register: string;
    spring_intake: string;
    limited_seats: string;
    success_rate_label: string;
    diplomatic_partners: string;
    diplomatic_sub: string;
  };
  stats: {
    students_count: string;
    students_label: string;
    students_sub: string;
    students_tag: string;
    teachers_count: string;
    teachers_label: string;
    teachers_sub: string;
    teachers_tag: string;
    languages_count: string;
    languages_label: string;
    languages_sub: string;
    languages_tag: string;
    success_count: string;
    success_label: string;
    success_sub: string;
    success_tag: string;
  };
  courses_section: {
    tag: string;
    title: string;
    subtitle: string;
    filter_all: string;
    fee_label: string;
    enroll_btn: string;
    currency: string;
  };
  branches_section: {
    tag: string;
    title: string;
    subtitle: string;
  };
  faculty_section: {
    tag: string;
    title: string;
    subtitle: string;
  };
  testimonials_section: {
    tag: string;
    title: string;
    subtitle: string;
  };
  footer: {
    desc: string;
    accreditations_title: string;
    branches_title: string;
    links_title: string;
    newsletter_title: string;
    newsletter_desc: string;
    newsletter_ph: string;
    newsletter_btn: string;
    copyright: string;
    terms: string;
    privacy: string;
    academic_acc: string;
  };
}

export const I18N_DATA: Record<Lang, LangStrings> = {
  ar: {
    dir: "rtl",
    hotline: "+213 550 12 34 56",
    notice: "التسجيلات مفتوحة لدورة اللغات والدعم المدرسي — حضوري وأونلاين بمقاعد محدودة!",
    brand_title: "المعهد الدولي لتعليم اللغات",
    brand_sub: "المرجع الأكاديمي الوطني في تعليم اللغات",
    nav: {
      home: "الرئيسية",
      courses: "البرامج",
      branches: "الفروع",
      faculty: "الأساتذة",
      certifications: "الشهادات",
      testimonials: "الآراء",
      contact: "اتصل بنا",
      online_register: "التسجيل أونلاين",
      presentiel_register: "التسجيل الحضوري",
      online_short: "أونلاين",
      presentiel_short: "حضوري",
      login: "دخول إلى المنصة",
      register_now: "سجل الآن",
    },
    hero: {
      accreditation: "معتمد رسمياً من مراكز الامتحانات الدولية",
      title: "بوابتك نحو إتقان اللغات العالمية والتفوق الدراسي",
      subtitle:
        "تجربة تعليمية متكاملة تجمع بين الحضور الميداني في فروعنا والتكوين التفاعلي عن بُعد (Online) مع أساتذة معتمدين ومناهج دولية معترف بها.",
      cta_online: "التسجيل أونلاين (عن بُعد)",
      cta_presentiel: "التسجيل الحضوري (بالمعهد)",
      cta_register: "ابدأ التسجيل الآن",
      spring_intake: "التسجيلات مفتوحة",
      limited_seats: "مقاعد محدودة",
      success_rate_label: "نسبة النجاح في الامتحانات الدولية",
      diplomatic_partners: "شراكات واعتمادات دولية",
      diplomatic_sub: "تحضير رسمي لاجتياز الشهادات الأوروبية والأمريكية المعتمدة",
    },
    stats: {
      students_count: "+15,000",
      students_label: "طالب وخريج متميز",
      students_sub: "في المسارات اللغوية والأكاديمية والمهنية",
      students_tag: "ثقة متواصلة",
      teachers_count: "+45",
      teachers_label: "أستاذ ومؤطر معتمد",
      teachers_sub: "حاصلون على شهادات CELTA و DELTA ودكتوراه في اللغويات",
      teachers_tag: "كفاءة دولية",
      languages_count: "8",
      languages_label: "لغات حية ومواد دعم",
      languages_sub: "تدرج أكاديمي من المستوى التأسيسي (A1) إلى الإتقان (C2)",
      languages_tag: "معايير CEFR",
      success_count: "98.4%",
      success_label: "نسبة النجاح الرسمية",
      success_sub: "في اختبارات DELF و IELTS و TOEFL و Goethe",
      success_tag: "نتائج قياسية",
    },
    courses_section: {
      tag: "البرامج والتكوينات المعتمدة",
      title: "مساراتنا اللغوية والأكاديمية",
      subtitle: "برامج حضورية وأونلاين مصممة بعناية للطلبة والتلاميذ والمهنيين بإشراف خبراء مختصين.",
      filter_all: "الكل",
      fee_label: "تكلفة التكوين",
      enroll_btn: "حجز مقعد",
      currency: "دج",
    },
    branches_section: {
      tag: "فروعنا المعتمدة",
      title: "مراكزنا المجهزة للتكوين الحضوري",
      subtitle: "قاعات ذكية وأفواج مصغرة ومخابر صوتية تضمن لك أفضل بيئة للتعلم والتواصل المباشر.",
    },
    faculty_section: {
      tag: "الكفاءات الأكاديمية",
      title: "هيئة تدريسية دولية متخصصة",
      subtitle: "نخبة من الأساتذة المعتمدين ذوي الخبرة الميدانية في التأطير اللغوي والتحضير للامتحانات.",
    },
    testimonials_section: {
      tag: "تجارب طلابنا",
      title: "ماذا يقول طلبتنا وخريجونا؟",
      subtitle: "آراء حقيقية لمتعلمين حققوا أهدافهم الدراسية والمهنية عبر برامجنا الحضورية وعن بُعد.",
    },
    footer: {
      desc: "المعهد الدولي لتعليم اللغات — صرح أكاديمي رائد لتعليم اللغات الحية ودروس الدعم وفق المعايير الدولية.",
      accreditations_title: "الاعتمادات الدولية",
      branches_title: "فروع المعهد",
      links_title: "روابط سريعة",
      newsletter_title: "النشرة الأكاديمية",
      newsletter_desc: "اشترك لتصلك مواعيد الدورات الجديدة وفتح الأفواج.",
      newsletter_ph: "أدخل بريدك الإلكتروني",
      newsletter_btn: "اشتراك",
      copyright: "© 2026 المعهد الدولي لتعليم اللغات. جميع الحقوق محفوظة.",
      terms: "الشروط والأحكام",
      privacy: "سياسة الخصوصية",
      academic_acc: "الاعتماد الأكاديمي",
    },
  },
  fr: {
    dir: "ltr",
    hotline: "+213 550 12 34 56",
    notice: "Inscriptions ouvertes en Présentiel & Online — Langues vivantes & Cours de soutien (places limitées) !",
    brand_title: "Institut International des Langues",
    brand_sub: "Référence académique nationale en enseignement des langues",
    nav: {
      home: "Accueil",
      courses: "Formations",
      branches: "Centres",
      faculty: "Enseignants",
      certifications: "Certifications",
      testimonials: "Avis",
      contact: "Contact",
      online_register: "Inscription Online",
      presentiel_register: "Inscription Présentiel",
      online_short: "Online",
      presentiel_short: "Présentiel",
      login: "Espace Membre",
      register_now: "S'inscrire",
    },
    hero: {
      accreditation: "Agréé pour la préparation aux certifications internationales",
      title: "Votre passerelle vers la maîtrise des langues et la réussite scolaire",
      subtitle:
        "Une formation d'excellence en présentiel dans nos centres ou en ligne (Online) avec des enseignants certifiés et des programmes reconnus à l'international.",
      cta_online: "Inscription Online (À distance)",
      cta_presentiel: "Inscription Présentiel (En centre)",
      cta_register: "Commencer l'inscription",
      spring_intake: "Inscriptions ouvertes",
      limited_seats: "Places limitées",
      success_rate_label: "Taux de réussite aux examens officiels",
      diplomatic_partners: "Partenariats & Certifications Internationales",
      diplomatic_sub: "Préparation officielle aux diplômes européens et internationaux",
    },
    stats: {
      students_count: "+15 000",
      students_label: "Étudiants & Lauréats",
      students_sub: "En langues vivantes et soutien scolaire",
      students_tag: "Confiance durable",
      teachers_count: "+45",
      teachers_label: "Formateurs Certifiés",
      teachers_sub: "Titulaires de certifications CELTA, DELTA et doctorats",
      teachers_tag: "Expertise reconnue",
      languages_count: "8",
      languages_label: "Langues & Matières",
      languages_sub: "Du niveau débutant (A1) à la maîtrise (C2)",
      languages_tag: "Cadre CECRL",
      success_count: "98,4%",
      success_label: "Taux de réussite officiel",
      success_sub: "Aux examens DELF, IELTS, TOEFL et Goethe",
      success_tag: "Résultats prouvés",
    },
    courses_section: {
      tag: "Programmes & Formations",
      title: "Nos parcours linguistiques et académiques",
      subtitle: "Des cours en présentiel et en ligne adaptés aux élèves, étudiants et professionnels.",
      filter_all: "Tout",
      fee_label: "Tarif de formation",
      enroll_btn: "Réserver une place",
      currency: "DA",
    },
    branches_section: {
      tag: "Nos Centres Agréés",
      title: "Nos campus dédiés aux cours en présentiel",
      subtitle: "Salles interactives, petits groupes et encadrement personnalisé pour un apprentissage optimal.",
    },
    faculty_section: {
      tag: "Corps Enseignant",
      title: "Une équipe pédagogique internationale",
      subtitle: "Des professeurs expérimentés dans l'enseignement des langues et la préparation aux examens.",
    },
    testimonials_section: {
      tag: "Témoignages",
      title: "Ce que disent nos apprenants",
      subtitle: "Retours authentiques d'étudiants ayant atteint leurs objectifs académiques et professionnels.",
    },
    footer: {
      desc: "Institut International des Langues — Établissement d'excellence pour les langues vivantes et le soutien scolaire.",
      accreditations_title: "Accréditations Internationales",
      branches_title: "Nos Centres",
      links_title: "Liens Rapides",
      newsletter_title: "Newsletter Académique",
      newsletter_desc: "Recevez les dates de rentrée et disponibilités des groupes.",
      newsletter_ph: "Votre adresse e-mail",
      newsletter_btn: "S'abonner",
      copyright: "© 2026 Institut International des Langues. Tous droits réservés.",
      terms: "Conditions d'utilisation",
      privacy: "Confidentialité",
      academic_acc: "Accréditation",
    },
  },
  en: {
    dir: "ltr",
    hotline: "+213 550 12 34 56",
    notice: "Online & In-Person Registrations Open — Languages & Academic Support (limited seats)!",
    brand_title: "International Language Institute",
    brand_sub: "The National Academic Reference in Language Education",
    nav: {
      home: "Home",
      courses: "Programs",
      branches: "Campuses",
      faculty: "Faculty",
      certifications: "Certifications",
      testimonials: "Reviews",
      contact: "Contact",
      online_register: "Online Registration",
      presentiel_register: "In-Person Registration",
      online_short: "Online",
      presentiel_short: "In-Person",
      login: "Portal Login",
      register_now: "Register Now",
    },
    hero: {
      accreditation: "Accredited preparation for international language certifications",
      title: "Your Gateway to Global Languages and Academic Excellence",
      subtitle:
        "A seamless learning experience combining modern in-person campuses and live interactive Online tracks led by certified instructors.",
      cta_online: "Online Registration",
      cta_presentiel: "In-Person (Présentiel)",
      cta_register: "Start Registration",
      spring_intake: "Enrollment Open",
      limited_seats: "Limited Capacity",
      success_rate_label: "Official International Exam Pass Rate",
      diplomatic_partners: "International Accreditations",
      diplomatic_sub: "Official preparation for European and international diplomas",
    },
    stats: {
      students_count: "+15,000",
      students_label: "Successful Students & Alumni",
      students_sub: "Across languages and academic support tracks",
      students_tag: "Trusted Quality",
      teachers_count: "+45",
      teachers_label: "Certified Instructors",
      teachers_sub: "CELTA, DELTA, and applied linguistics specialists",
      teachers_tag: "Proven Expertise",
      languages_count: "8",
      languages_label: "Languages & Subjects",
      languages_sub: "From Beginner (A1) to Full Mastery (C2)",
      languages_tag: "CEFR Framework",
      success_count: "98.4%",
      success_label: "Official Pass Rate",
      success_sub: "In DELF, IELTS, TOEFL, and Goethe exams",
      success_tag: "Top Results",
    },
    courses_section: {
      tag: "Accredited Curricula",
      title: "Our Language & Academic Programs",
      subtitle: "In-person and online tracks designed for students, pupils, and working professionals.",
      filter_all: "All",
      fee_label: "Tuition",
      enroll_btn: "Reserve Seat",
      currency: "DZD",
    },
    branches_section: {
      tag: "Our Campuses",
      title: "Modern Centers for In-Person Learning",
      subtitle: "Smart classrooms, small groups, and dedicated academic mentoring.",
    },
    faculty_section: {
      tag: "Academic Team",
      title: "Certified International Faculty",
      subtitle: "Experienced instructors specialized in language fluency and exam coaching.",
    },
    testimonials_section: {
      tag: "Student Stories",
      title: "What Our Students Say",
      subtitle: "Verified feedback from learners across our in-person and online cohorts.",
    },
    footer: {
      desc: "International Language Institute — Academic excellence in living languages and school support.",
      accreditations_title: "International Accreditations",
      branches_title: "Our Campuses",
      links_title: "Quick Links",
      newsletter_title: "Academic Newsletter",
      newsletter_desc: "Get notified about upcoming intakes and available groups.",
      newsletter_ph: "Enter your email address",
      newsletter_btn: "Subscribe",
      copyright: "© 2026 International Language Institute. All rights reserved.",
      terms: "Terms & Conditions",
      privacy: "Privacy Policy",
      academic_acc: "Accreditation",
    },
  },
};

export function applyDocumentLanguage(lang: Lang) {
  if (typeof document !== "undefined") {
    const dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("user_selected_lang", lang);
      window.dispatchEvent(new CustomEvent("site_lang_changed", { detail: lang }));
    } catch {}
  }
}

export function getStoredLanguage(): Lang {
  if (typeof window === "undefined") return "ar";
  try {
    const saved = localStorage.getItem("user_selected_lang");
    if (saved === "ar" || saved === "fr" || saved === "en") return saved;
  } catch {}
  return "ar";
}
