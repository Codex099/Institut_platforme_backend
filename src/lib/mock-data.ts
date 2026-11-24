// =======================================================================
// DONNÉES DE DÉMONSTRATION RÉELLES DU PROJET
// Basées fidèlement sur les maquettes et captures d'écran de l'institut
// "دار الفصاحة - المعهد الدولي للغات الحية"
// =======================================================================

import { Branch, Course, Group, User, Registration, FundTransfer } from "@/types/database";

export const INSTITUTION_INFO = {
  name_ar: "دار الفصاحة",
  subtitle_ar: "المعهد الدولي للغات الحية",
  name_fr: "Dar El Fassaha",
  subtitle_fr: "Institut International des Langues Vivantes",
  name_en: "Dar El Fassaha",
  subtitle_en: "International Institute of Living Languages",
  phone_hotline: "+213 (0) 21 00 00 00",
  email: "contact@darel-fassaha.dz",
  notice_ar: "التسجيلات مفتوحة لدورة الربيع 2025 - خصم 20% للطلبة والمهنيين | الجزائر العاصمة، وهران، قسنطينة",
  notice_fr: "Inscriptions ouvertes pour la session de Printemps 2025 - 20% de remise | Alger, Oran, Constantine",
  notice_en: "Enrollment open for Spring 2025 session - 20% discount | Algiers, Oran, Constantine",
  accreditation_ar: "معتمد رسمياً من وزارة التكوين المهني ومراكز الامتحانات الدولية",
  hero_title_ar: "بوابتك نحو العالم: إتقان اللغات العالمية بأعلى المعايير الأكاديمية في الجزائر",
  hero_desc_ar: "معهد الفصاحة الدولي يمنحك تجربة تعليمية رائدة مع مدربين ناطقين أصليين، ومناهج معتمدة دولياً (IELTS, TOEFL, DELF, DELE, Goethe). انضم لأكثر من 15,000 خريج عبر فروعنا في الجزائر العاصمة، وهران، وقسنطينة.",
  success_rate: "98.4%",
};

export const BRANCHES_DATA: Branch[] = [
  {
    id: "branch-algiers",
    name: "فرع الجزائر العاصمة",
    name_fr: "Alger - Sidi Yahia (Siège Principal)",
    city: "الجزائر العاصمة",
    address: "شارع الإخوة بوعدو، سيدي يحيى / حيدرة (الحي الدبلوماسي)",
    phone: "+213 (0) 23 48 10 20",
    email: "alger@darel-fassaha.dz",
    opening_hours: "السبت - الخميس: 08:30 - 19:30",
    is_active: true,
    image_url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "branch-oran",
    name: "فرع وهران الباهية",
    name_fr: "Oran - Akid Lotfi",
    city: "وهران",
    address: "واجهة البحر، مجمع الفنون، العقيد لطفي",
    phone: "+213 (0) 41 82 45 60",
    email: "oran@darel-fassaha.dz",
    opening_hours: "السبت - الخميس: 08:30 - 19:30",
    is_active: true,
    image_url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "branch-constantine",
    name: "فرع قسنطينة",
    name_fr: "Constantine - Ali Mendjeli",
    city: "قسنطينة",
    address: "الوحدة الجوارية 5، مجاور للقطب الجامعي، المدينة الجديدة",
    phone: "+213 (0) 31 67 89 00",
    email: "constantine@darel-fassaha.dz",
    opening_hours: "السبت - الخميس: 08:30 - 19:30",
    is_active: true,
    image_url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80"
  }
];

export const COURSES_DATA: Course[] = [
  {
    id: "course-english",
    category: "LANGUAGE",
    title: "الإنجليزية الأكاديمية والمهنية المتقدمة",
    title_fr: "Anglais Académique & Professionnel Avancé",
    language_code: "GB",
    levels: "C2 - B1",
    certifications: "IELTS 7.5+ / TOEFL",
    duration_hours: 120,
    price_da: 38000,
    description: "برنامج مكثف يشمل تقنيات اجتياز اختبارات الآيلتس والتوفل، المحادثة الدبلوماسية وصياغة الأوراق العلمية للجامعات الغربية.",
    features: [
      "الحجم الساعي: 120 ساعة تدريبية معتمدة",
      "محاكاة شهرية لاختبار IELTS على أجهزة الحاسوب",
      "متابعة فردية للأداء وتصحيح المقالات الأكاديمية"
    ],
    color_tag: "#3B82F6"
  },
  {
    id: "course-french",
    category: "LANGUAGE",
    title: "الفرنسية الشاملة والتحضير لـ DELF & DALF",
    title_fr: "Français Intégral & Préparation DELF/DALF",
    language_code: "FR",
    levels: "DELF B2 / DALF C1",
    certifications: "TCF / DALF",
    duration_hours: 100,
    price_da: 32000,
    description: "تأهيل منهجي معمق للطلاب المترشحين لمنظومة Campus France والراغبين في إتقان التعبير الشفهي والكتابي الرصين.",
    features: [
      "الحجم الساعي: 100 ساعة تدريبية",
      "ورشات التعبير البلاغي والمناظرات القانونية والأدبية",
      "تصحيح مطابق لمعايير المركز الدولي للدراسات التربوية (CIEP)"
    ],
    color_tag: "#EF4444"
  },
  {
    id: "course-german",
    category: "LANGUAGE",
    title: "الألمانية المكثفة للدراسة والعمل (فيزا ألمانيا)",
    title_fr: "Allemand Intensif Études & Travail (Visa Allemagne)",
    language_code: "DE",
    levels: "A1 إلى B2",
    certifications: "Goethe-Zertifikat B1/B2",
    duration_hours: 150,
    price_da: 45000,
    description: "مصممة خصيصاً للمهندسين والأطباء والطلبة الراغبين في الهجرة المهنية أو متابعة التعليم العالي في ألمانيا والنمسا.",
    features: [
      "الحجم الساعي: 150 ساعة تدريبية مكثفة",
      "تأهيل مباشر لمطابقة ملفات فيزا العمل والدراسة",
      "تدريب على المقابلات الشفهية والتحضير لاختبار معهد غوته"
    ],
    color_tag: "#F59E0B"
  },
  {
    id: "course-spanish",
    category: "LANGUAGE",
    title: "الإسبانية التفاعلية والتواصل الثقافي",
    title_fr: "Espagnol Interactif & Communication Culturelle",
    language_code: "ES",
    levels: "A1 - C1",
    certifications: "DELE Cervantes",
    duration_hours: 90,
    price_da: 28000,
    description: "انغماس لغوي يركز على المحادثة السلسة والقواعد التطبيقية بشراكة مع أدلة معهد ثربانتس الرسمية.",
    features: [
      "الحجم الساعي: 90 ساعة تدريبية",
      "نوادي محادثة أسبوعية مع أساتذة من مدريد",
      "إتقان اللهجات الإسبانية واللاتينية المتداولة"
    ],
    color_tag: "#EC4899"
  },
  {
    id: "course-italian",
    category: "LANGUAGE",
    title: "الإيطالية الدبلوماسية والتجارية",
    title_fr: "Italien Diplomatique & Commercial",
    language_code: "IT",
    levels: "A1 - B2",
    certifications: "CELI / CILS",
    duration_hours: 80,
    price_da: 26000,
    description: "برنامج متخصص لرجال الأعمال، دارسي التصميم والهندسة، والمتقدمين للجامعات الإيطالية العريقة.",
    features: [
      "الحجم الساعي: 80 ساعة تدريبية",
      "مصطلحات إدارة الأعمال والمراسلات الرسمية",
      "تحضير مباشر لاختبارات جامعتي بيروجيا وسيينا"
    ],
    color_tag: "#10B981"
  },
  {
    id: "course-turkish",
    category: "LANGUAGE",
    title: "التركية للتبادل التجاري والمنح الجامعية",
    title_fr: "Turc pour Commerce & Bourses Universitaires",
    language_code: "TR",
    levels: "A1 - C1",
    certifications: "TÖMER Hazırlık",
    duration_hours: 90,
    price_da: 28000,
    description: "إعداد شامل للطلاب المترشحين للمنحة التركية الحكومية (Türkiye Bursları) والمستثمرين في قطاع الاستيراد والتصدير.",
    features: [
      "الحجم الساعي: 90 ساعة تدريبية",
      "شهادة مؤهلة للاختبارات الجامعية الرسمية",
      "مصطلحات التجارة الدولية وعقود التوريد"
    ],
    color_tag: "#6366F1"
  }
];

export const GROUPS_DATA: Group[] = [
  {
    id: "group-en-01",
    branch_id: "branch-algiers",
    course_id: "course-english",
    name: "فوج IELTS المسائي (السبت والثلاثاء)",
    teacher_id: "teacher-01",
    room_number: "قاعة 101 (الذكية)",
    max_capacity: 15,
    current_enrolled: 11,
    pending_reserved: 2,
    schedule_days: "السبت والثلاثاء",
    schedule_time: "17:00 - 19:30",
    start_date: "2025-04-15",
    is_active: true
  },
  {
    id: "group-fr-01",
    branch_id: "branch-algiers",
    course_id: "course-french",
    name: "فوج DELF B2 المكثف (الأحد والأربعاء)",
    teacher_id: "teacher-02",
    room_number: "قاعة 102",
    max_capacity: 15,
    current_enrolled: 12,
    pending_reserved: 1,
    schedule_days: "الأحد والأربعاء",
    schedule_time: "17:30 - 20:00",
    start_date: "2025-04-16",
    is_active: true
  },
  {
    id: "group-de-01",
    branch_id: "branch-oran",
    course_id: "course-german",
    name: "فوج Goethe B1 فيزا (السبت والاثنين والخميس)",
    teacher_id: "teacher-03",
    room_number: "قاعة الرازي",
    max_capacity: 14,
    current_enrolled: 9,
    pending_reserved: 3,
    schedule_days: "السبت، الاثنين، الخميس",
    schedule_time: "16:30 - 19:00",
    start_date: "2025-04-20",
    is_active: true
  },
  {
    id: "group-es-01",
    branch_id: "branch-constantine",
    course_id: "course-spanish",
    name: "فوج DELE التفاعلي (نهاية الأسبوع)",
    teacher_id: "teacher-04",
    room_number: "قاعة سيرتا",
    max_capacity: 16,
    current_enrolled: 8,
    pending_reserved: 2,
    schedule_days: "الجمعة والسبت",
    schedule_time: "09:00 - 12:30",
    start_date: "2025-04-25",
    is_active: true
  }
];

export const FACULTY_DATA = [
  {
    id: "faculty-1",
    name: "د. سارة بلقاسم",
    name_fr: "Dr. Sarah Belkacem",
    tag: "ناطقة بالإنجليزية (UK/DZ)",
    tag_color: "yellow",
    role: "مدربة معتمدة من جامعة كامبريدج",
    bio: "حاصلة على CELTA & DELTA، متخصصة في تأهيل اختبارات IELTS الأكاديمي والمحادثة المهنية.",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "faculty-2",
    name: "البروفيسور جان مارك لوفيفر",
    name_fr: "Pr. Jean-Marc Lefèvre",
    tag: "ناطق أصلي (باريس، فرنسا)",
    tag_color: "purple",
    role: "خبير السوربون في الأدب واللسانيات",
    bio: "أكثر من 18 عاماً من الخبرة في إعداد طلاب DALF C1/C2 وامتحانات السفارات والمنظمات الدولية.",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "faculty-3",
    name: "د. هانز شنايدر",
    name_fr: "Dr. Hans Schneider",
    tag: "ناطق أصلي (ميونيخ، ألمانيا)",
    tag_color: "yellow",
    role: "مستشار لغوي وممتحن معهد غوته",
    bio: "متخصص في الدورات المكثفة للكوادر الطبية والمهندسين الجزائريين الراغبين في الهجرة لألمانيا.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "faculty-4",
    name: "الأستاذة صوفيا مارتينيز",
    name_fr: "Prof. Sofia Martinez",
    tag: "ناطقة أصلية (مدريد، إسبانيا)",
    tag_color: "purple",
    role: "مدربة معتمدة من معهد ثربانتس",
    bio: "رائدة في أساليب التعليم التفاعلي واللغة الإسبانية التطبيقية للتجارة والسياحة والثقافة.",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80"
  }
];

export const TESTIMONIALS_DATA = [
  {
    id: "test-1",
    student_name: "أمين خلوفي",
    initials: "أخ",
    role: "مهندس برمجيات | الجزائر العاصمة",
    rating: 5,
    quote: "بفضل دورة IELTS المكثفة في فرع سيدي يحيى، حققت درجة 8.0 في الامتحان من المحاولة الأولى وحصلت على منحة الماستر في بريطانيا. المتابعة الشخصية تصنع الفارق!"
  },
  {
    id: "test-2",
    student_name: "د. ياسمين بوعلام",
    initials: "يب",
    role: "طبيبة مقيمة | وهران",
    rating: 5,
    quote: "اجتزت اختبار DELF B2 بنجاح باهر بعد 3 أشهر من التدريب المكثف في فرع وهران. بيئة المعهد راقية جداً والأساتذة في قمة الاحترافية والتفاني."
  },
  {
    id: "test-3",
    student_name: "رياض بن سالم",
    initials: "رب",
    role: "مهندس ميكانيك | قسنطينة",
    rating: 5,
    quote: "أفضل معهد لتعليم الألمانية في الجزائر بدون منازع. اجتزت مستوى B2 Goethe وسافرت للتخصص الهندسي في فرانكفورت. منهاج متكامل وتدريب حقيقي على المحادثة."
  }
];

export const DEMO_USERS: User[] = [
  {
    id: "usr-super-admin",
    role: "SUPER_ADMIN",
    full_name: "محمد بلمهدي (المدير العام)",
    email: "directeur.general@darel-fassaha.dz",
    phone: "0550000001",
    is_active: true,
    created_at: "2024-01-01"
  },
  {
    id: "usr-dir-alger",
    role: "BRANCH_DIRECTOR",
    branch_id: "branch-algiers",
    full_name: "كريم زروقي (مدير فرع الجزائر)",
    email: "dir.alger@darel-fassaha.dz",
    phone: "0550000002",
    is_active: true,
    created_at: "2024-01-05"
  },
  {
    id: "usr-agent-alger",
    role: "ADMIN_AGENT",
    branch_id: "branch-algiers",
    full_name: "سليمة حداد (وكيل استقبال وتسجيل)",
    email: "agent.alger@darel-fassaha.dz",
    phone: "0550000003",
    is_active: true,
    created_at: "2024-02-01"
  },
  {
    id: "usr-teacher-sarah",
    role: "TEACHER",
    branch_id: "branch-algiers",
    full_name: "د. سارة بلقاسم (أستاذة الإنجليزية)",
    email: "sarah.belkacem@darel-fassaha.dz",
    phone: "0550000004",
    is_active: true,
    created_at: "2024-02-10"
  },
  {
    id: "usr-student-amine",
    role: "STUDENT",
    branch_id: "branch-algiers",
    full_name: "أمين خلوفي (طالب IELTS)",
    email: "amine.kheloufi@gmail.com",
    phone: "0554123456",
    is_active: true,
    created_at: "2025-03-01"
  },
  {
    id: "usr-parent-omar",
    role: "PARENT",
    branch_id: "branch-algiers",
    full_name: "عمر خلوفي (ولي أمر)",
    email: "omar.kheloufi@gmail.com",
    phone: "0661223344",
    is_active: true,
    created_at: "2025-03-01"
  }
];

export const DEMO_REGISTRATIONS: Registration[] = [
  {
    id: "reg-1",
    reference_code: "REG-2025-0849",
    branch_id: "branch-algiers",
    course_id: "course-english",
    group_id: "group-en-01",
    student_name: "أمين خلوفي",
    student_email: "amine.kheloufi@gmail.com",
    student_phone: "0554123456",
    is_minor: false,
    status: "CONFIRMED",
    amount_da: 38000,
    paid_da: 38000,
    remaining_da: 0,
    reservation_expires_at: "2025-04-10T18:00:00Z",
    created_at: "2025-04-01T10:15:00Z",
    document_uploaded: true
  },
  {
    id: "reg-2",
    reference_code: "REG-2025-0850",
    branch_id: "branch-algiers",
    course_id: "course-french",
    group_id: "group-fr-01",
    student_name: "إيناس مداني",
    student_email: "inasse.meddani@gmail.com",
    student_phone: "0662334455",
    is_minor: true,
    parent_name: "فؤاد مداني",
    parent_phone: "0550112233",
    status: "PENDING_PAYMENT",
    amount_da: 32000,
    paid_da: 10000,
    remaining_da: 22000,
    reservation_expires_at: "2025-04-12T20:00:00Z",
    created_at: "2025-04-08T14:30:00Z",
    document_uploaded: true
  },
  {
    id: "reg-3",
    reference_code: "REG-2025-0851",
    branch_id: "branch-oran",
    course_id: "course-german",
    group_id: "group-de-01",
    student_name: "بلال حريزي",
    student_email: "bilal.harizi@gmail.com",
    student_phone: "0770998877",
    is_minor: false,
    status: "PENDING_PAYMENT",
    amount_da: 45000,
    paid_da: 0,
    remaining_da: 45000,
    reservation_expires_at: "2025-04-11T12:00:00Z",
    created_at: "2025-04-09T11:00:00Z",
    document_uploaded: false
  }
];

export const DEMO_FUND_TRANSFERS: FundTransfer[] = [
  {
    id: "rem-1",
    reference_code: "REM-2025-0018",
    branch_id: "branch-algiers",
    from_user_id: "usr-agent-alger",
    from_user_name: "سليمة حداد (وكيل استقبال)",
    to_user_id: "usr-dir-alger",
    to_user_name: "كريم زروقي (مدير فرع الجزائر)",
    amount_da: 184000,
    reason: "تحصيل رسوم التسجيلات اليومية (نقداً)",
    status: "CONFIRMED",
    created_at: "2025-04-08T18:30:00Z",
    confirmed_at: "2025-04-08T19:00:00Z"
  },
  {
    id: "rem-2",
    reference_code: "REM-2025-0019",
    branch_id: "branch-algiers",
    from_user_id: "usr-dir-alger",
    from_user_name: "كريم زروقي (مدير فرع الجزائر)",
    to_user_id: "usr-super-admin",
    to_user_name: "محمد بلمهدي (المدير العام)",
    amount_da: 520000,
    reason: "تحويل فائض الصندوق الأسبوعي للمديرية العامة",
    status: "PENDING",
    created_at: "2025-04-09T17:00:00Z"
  }
];
