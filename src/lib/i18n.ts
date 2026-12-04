// =======================================================================
// ARABIC & ENGLISH LOCALIZATION (NO FRENCH)
// =======================================================================

export type Lang = "ar" | "en";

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
    level_test: string;
    register_now: string;
  };
  hero: {
    accreditation: string;
    title: string;
    subtitle: string;
    cta_register: string;
    cta_test: string;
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
    filter_en: string;
    filter_fr: string;
    filter_de: string;
    filter_es: string;
    filter_tr_it: string;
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
  form_section: {
    tag: string;
    title: string;
    subtitle: string;
    duration: string;
    report: string;
    card_title: string;
    name_label: string;
    name_ph: string;
    phone_label: string;
    phone_ph: string;
    course_label: string;
    course_ph: string;
    branch_label: string;
    branch_ph: string;
    submit_btn: string;
    note: string;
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
    hotline: "هاتف: +213 552 22 51 50",
    notice: "التسجيلات مفتوحة لدورة الربيع 2025 - خصم 20% للطلبة والمهنيين | الجزائر العاصمة، وهران، قسنطينة",
    brand_title: "المعهد الدولي لتعليم اللغات",
    brand_sub: "المرجع الأكاديمي الوطني في تعليم اللغات",
    nav: {
      home: "الرئيسية",
      courses: "دورات اللغات",
      branches: "فروعنا بالجزائر",
      faculty: "هيئة التدريس",
      certifications: "شهادات معتمدة",
      testimonials: "آراء الطلاب",
      contact: "اتصل بنا",
      level_test: "اختبار تحديد المستوى",
      register_now: "سجل الآن",
    },
    hero: {
      accreditation: "معتمد رسمياً من وزارة التكوين المهني ومراكز الامتحانات الدولية",
      title: "بوابتك نحو العالم: إتقان اللغات العالمية بأعلى المعايير الأكاديمية في الجزائر",
      subtitle: "معهد الفصاحة الدولي يمنحك تجربة تعليمية رائدة مع مدربين ناطقين أصليين، ومناهج معتمدة دولياً (IELTS, TOEFL, DELF, DELE, Goethe). انضم لأكثر من 15,000 خريج عبر فروعنا في الجزائر العاصمة، وهران، وقسنطينة.",
      cta_register: "سجل الآن في دورات 2025",
      cta_test: "احجز اختبار تحديد المستوى المجاني",
      spring_intake: "دورة الربيع 2025",
      limited_seats: "مقاعد محدودة",
      success_rate_label: "نسبة النجاح في الامتحانات الرسمية الدولية",
      diplomatic_partners: "شراكات أكاديمية ديبلوماسية",
      diplomatic_sub: "تحت إشراف مراكز الاعتماد الأوروبية والأمريكية المعتمدة في الجزائر",
    },
    stats: {
      students_count: "+15,000",
      students_label: "طالباً وخريجاً ناجحاً",
      students_sub: "في المسارات الجامعية والمهنية والهجرة الأكاديمية",
      students_tag: "توسع وطني",
      teachers_count: "+45",
      teachers_label: "أستاذاً ناطقاً أصلياً ومعتمداً",
      teachers_sub: "حاصلون على شهادات CELTA و DELTA ودكتوراه في اللغويات",
      teachers_tag: "كفاءة معتمدة",
      languages_count: "8",
      languages_label: "لغات حية بمستويات CEFR",
      languages_sub: "تدرج أكاديمي من المبتدئ (A1) حتى الطلاقة التامة (C2)",
      languages_tag: "الإطار الأوروبي",
      success_count: "98.4%",
      success_label: "نسبة النجاح الرسمية",
      success_sub: "في اختبارات DELF و IELTS و TOEFL و Goethe",
      success_tag: "نتائج قياسية",
    },
    courses_section: {
      tag: "التأهيل اللغوي الأكاديمي الدولي",
      title: "برامجنا اللغوية المعتمدة لدورة 2025",
      subtitle: "مناهج تفاعلية تلبي احتياجات الطلبة الجزائريين، الإطارات الدبلوماسية، والمهنيين مع شهادات تحضيرية رسمية.",
      filter_all: "الكل (6)",
      filter_en: "الإنجليزية للأعمال والأكاديمي",
      filter_fr: "الفرنسية الرسمية DELF/DALF",
      filter_de: "الألمانية للدراسة في ألمانيا",
      filter_es: "الإسبانية",
      filter_tr_it: "التركية والإيطالية",
      fee_label: "تكلفة الدورة",
      enroll_btn: "التحاق بالدورة",
      currency: "دج",
    },
    branches_section: {
      tag: "مواقعنا الإستراتيجية",
      title: "مراكزنا في الجزائر العاصمة، وهران، وقسنطينة",
      subtitle: "بنية تحتية راقية مجهزة بأحدث قاعات التفاعل الذكي، المخابر الصوتية، ومكتبات الوسائط المتعددة لضمان بيئة تعليمية عالمية.",
    },
    faculty_section: {
      tag: "الكفاءات الأكاديمية",
      title: "هيئة تدريسية دولية من الناطقين الأصليين",
      subtitle: "أساتذة معتمدون من جامعات أكسفورد، كامبريدج، السوربون، ومعهد غوته، يحملون خبرات عريضة في التوجيه الفردي.",
    },
    testimonials_section: {
      tag: "قصص نجاح من الجزائر",
      title: "ماذا يقول طلابنا وخريجونا؟",
      subtitle: "شهادات موثقة من طلاب حققوا طموحاتهم في أكبر الجامعات والمؤسسات الدولية عبر فروعنا.",
    },
    form_section: {
      tag: "تقييم مجاني فوري",
      title: "احجز موعدك أو ابدأ اختبار تحديد المستوى المجاني الآن",
      subtitle: "اختر لغتك المستهدفة وأقرب فرع إليك للحصول على استشارة أكاديمية مخصصة واختبار قياس كفاءة دقيق خلال 15 دقيقة فقط، بإشراف خبرائنا.",
      duration: "مدة الاختبار: 15 دقيقة",
      report: "تقرير أداء تفصيلي معتمد",
      card_title: "استمارة التسجيل والاستشارة الفورية",
      name_label: "الاسم الكامل",
      name_ph: "أدخل اسمك الكريم",
      phone_label: "رقم الهاتف (الجزائر)",
      phone_ph: "05 / 06 / 07 XX XX XX",
      course_label: "اللغة المراد تعلمها",
      course_ph: "اختر اللغة...",
      branch_label: "الفرع الأقرب إليك",
      branch_ph: "اختر الفرع...",
      submit_btn: "ابدأ التقييم واحجز مقعدك",
      note: "* التسجيل يضمن لك جلسة استشارية وتحديد مستوى مجاني دون أي التزام مسبق",
    },
    footer: {
      desc: "صرح أكاديمي ديبلوماسي معتمد لتدريس اللغات الأجنبية والمعايير الدولية بالجمهورية الجزائرية الديمقراطية الشعبية.",
      accreditations_title: "الاعتمادات الدولية",
      branches_title: "فروع المعهد بالجزائر",
      links_title: "روابط تهمك",
      newsletter_title: "النشرة الإخبارية الأكاديمية",
      newsletter_desc: "اشترك لتلقي إتاحة الدورات، مواعيد اختبارات الاعتماد، والورش الدبلوماسية.",
      newsletter_ph: "عنوان بريدك الإلكتروني",
      newsletter_btn: "الانضمام للنشرة",
      copyright: "© 2025 دار الفصاحة المعهد الدولي للغات الحية. جميع الحقوق محفوظة للجمهورية الجزائرية.",
      terms: "الشروط والأحكام",
      privacy: "سياسة الخصوصية",
      academic_acc: "الاعتماد الأكاديمي",
    },
  },
  en: {
    dir: "ltr",
    hotline: "Phone: +213 21 00 00 00",
    notice: "Spring 2025 admissions open - 20% discount for students & professionals | Algiers, Oran, Constantine",
    brand_title: "Dar El Fassaha",
    brand_sub: "International Institute of Living Languages",
    nav: {
      home: "Home",
      courses: "Language Courses",
      branches: "Our Campuses",
      faculty: "Faculty",
      certifications: "Certifications",
      testimonials: "Student Reviews",
      contact: "Contact Us",
      level_test: "Placement Test",
      register_now: "Register Now",
    },
    hero: {
      accreditation: "Officially accredited by Ministry of Vocational Training & International Exam Centers",
      title: "Your Gateway to the World: Mastering Global Languages to the Highest Academic Standards in Algeria",
      subtitle: "Dar El Fassaha delivers an exceptional learning journey with native certified lecturers and globally recognized programs (IELTS, TOEFL, DELF, DELE, Goethe). Join over 15,000 alumni across our branches in Algiers, Oran, and Constantine.",
      cta_register: "Enroll in 2025 Sessions",
      cta_test: "Book Free Placement Assessment",
      spring_intake: "Spring Intake 2025",
      limited_seats: "Limited Capacity",
      success_rate_label: "Official Exam Pass Rate across Centers",
      diplomatic_partners: "Academic & Diplomatic Partnerships",
      diplomatic_sub: "Supervised by accredited European and American certification bodies in Algeria",
    },
    stats: {
      students_count: "+15,000",
      students_label: "Successful Students & Alumni",
      students_sub: "In academic, professional, and migration journeys",
      students_tag: "National Expansion",
      teachers_count: "+45",
      teachers_label: "Certified Native Instructors",
      teachers_sub: "CELTA, DELTA, and Ph.D. holders in Applied Linguistics",
      teachers_tag: "Proven Quality",
      languages_count: "8",
      languages_label: "Living Languages (CEFR)",
      languages_sub: "From Beginner (A1) to Full Mastery (C2)",
      languages_tag: "European Framework",
      success_count: "98.4%",
      success_label: "Official Pass Rate",
      success_sub: "In DELF, IELTS, TOEFL, and Goethe exams",
      success_tag: "Benchmark Results",
    },
    courses_section: {
      tag: "International Academic Qualification",
      title: "Our Accredited Language Programs – 2025 Intake",
      subtitle: "Interactive curricula meeting the needs of Algerian university students, diplomats, and professionals.",
      filter_all: "All (6)",
      filter_en: "Business & Academic English",
      filter_fr: "Official French DELF/DALF",
      filter_de: "German for Study & Work",
      filter_es: "Spanish",
      filter_tr_it: "Turkish & Italian",
      fee_label: "Course Tuition",
      enroll_btn: "Join Course",
      currency: "DZD",
    },
    branches_section: {
      tag: "Strategic Locations",
      title: "Our Campuses in Algiers, Oran, and Constantine",
      subtitle: "State-of-the-art infrastructure equipped with smart interactive boards, audio labs, and multimedia centers.",
    },
    faculty_section: {
      tag: "Academic Excellence",
      title: "International Faculty of Native Instructors",
      subtitle: "Certified academics from Oxford, Cambridge, Sorbonne, and Goethe-Institut providing personalized mentoring.",
    },
    testimonials_section: {
      tag: "Success Stories from Algeria",
      title: "What Our Students & Alumni Say",
      subtitle: "Verified testimonials from graduates who reached international universities and organizations.",
    },
    form_section: {
      tag: "Instant Free Evaluation",
      title: "Book Your Appointment or Start Your Free Placement Test Now",
      subtitle: "Select your target language and nearest campus for a personalized diagnostic test in 15 minutes.",
      duration: "Test Duration: 15 mins",
      report: "Certified Performance Diagnostic",
      card_title: "Quick Registration & Consultation Form",
      name_label: "Full Name",
      name_ph: "Enter your full name",
      phone_label: "Phone Number (Algeria)",
      phone_ph: "05 / 06 / 07 XX XX XX",
      course_label: "Target Language",
      course_ph: "Select language...",
      branch_label: "Nearest Campus",
      branch_ph: "Select campus...",
      submit_btn: "Start Assessment & Hold Seat",
      note: "* Pre-registration includes a free academic consultation and level test without prior commitment",
    },
    footer: {
      desc: "Premier diplomatic and academic institute for teaching living languages in the People's Democratic Republic of Algeria.",
      accreditations_title: "International Accreditations",
      branches_title: "Our Campuses in Algeria",
      links_title: "Useful Links",
      newsletter_title: "Academic Newsletter",
      newsletter_desc: "Subscribe to receive course openings, certification dates, and diplomatic workshops.",
      newsletter_ph: "Enter your email address",
      newsletter_btn: "Subscribe",
      copyright: "© 2025 Dar El Fassaha - International Institute of Living Languages. All rights reserved.",
      terms: "Terms & Conditions",
      privacy: "Privacy Policy",
      academic_acc: "Academic Accreditation",
    },
  },
};
