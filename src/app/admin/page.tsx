"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Crown, 
  Building2, 
  BarChart3, 
  FileEdit, 
  WalletCards, 
  ShieldCheck, 
  Layers, 
  Save, 
  Eye, 
  CheckCircle2, 
  Sparkles, 
  TrendingUp, 
  Users, 
  Globe, 
  Phone, 
  Mail, 
  Clock, 
  AlertCircle, 
  Plus, 
  Trash2, 
  Edit3, 
  LogOut,
  RefreshCw,
  Search,
  ExternalLink,
  UserCog,
  ShieldAlert,
  Check,
  X,
  Settings,
  Lock,
  ArrowRight,
  KeyRound,
  Download,
  Sliders,
  CheckCheck,
  MapPin,
  Calendar,
  ChevronDown,
  Image as ImageIcon,
  BookOpen,
  Upload,
  Filter,
  Star,
  Award,
  Quote,
  Megaphone,
  Printer,
  Video,
  Play
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";
import { UniversalPrintModal, PrintTemplateType } from "@/components/print/UniversalPrintModal";
import { CertificationItem, DEFAULT_CERTS_LIST } from "@/lib/useSiteContent";
import { PortalMobileDrawer } from "@/components/ui/PortalMobileDrawer";
import { AdminInscriptionTab } from "@/components/admin/AdminInscriptionTab";

export type AdminTab = 
  | "overview" 
  | "directors"
  | "branches"
  | "teachers"
  | "approvals"
  | "cms" 
  | "courses" 
  | "inscription"
  | "filters"
  | "finance" 
  | "audit"
  | "settings";

interface SiteContent {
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
  home_videos_title?: string;
  home_videos_subtitle?: string;
  home_video_1_url?: string;
  home_video_1_title?: string;
  home_video_2_url?: string;
  home_video_2_title?: string;
  home_video_3_url?: string;
  home_video_3_title?: string;
}

const DEFAULT_CONTENT: SiteContent = {
  institute_name: "معهد الفصاحة الدولي للغات الحية والترجمة",
  institute_slogan: "المرجع الأكاديمي الوطني الرائد في تعليم اللغات والتحضير للشهادات الدولية المعتمدة",
  ticker_text: "📢 التسجيلات متواصلة لدورات اللغة الألمانية والإنجليزية المكثفة لفصل الخريف 2025 • خصم 15% للتسجيل المبكر • مقاعد محدودة!",
  phone: "0550 12 34 56",
  whatsapp: "0550 12 34 56",
  email: "contact@fasaha.dz",
  working_hours: "السبت - الخميس: 08:30 إلى 19:30",
  hero_title: "ريادة تدريس اللغات الحية والترجمة المعتمدة",
  hero_subtitle: "برامج مكثفة، شهادات دولية معترف بها رسمياً، وكادر تدريسي معتمد دولياً لفتح آفاق الدراسة والهجرة والعمل الاحترافي.",
  hero_badge: "المركز الأول في معدلات النجاح الدولي 2024 / 2025",
  hero_primary_btn: "سجل الآن في الدورات المكثفة",
  stat_graduates: "0 خريج (بداية الانطلاق)",
  stat_success: "100% معايير الجودة الأكاديمية",
  stat_teachers: "1 أستاذ معتمد رئيسي",
  stat_branches: "4 فروع معتمدة بالجزائر",
  featured_alert: "⚡ تنبيه: تبقّت مقاعد محدودة بالفوج الأول للغة الألمانية B2 بفرع حيدرة.",
  footer_desc: "المرجع الأكاديمي الوطني الرائد في تعليم اللغات والتحضير للشهادات الدولية المعتمدة. برامج مكثفة، شهادات دولية معترف بها رسمياً، وكادر تدريسي معتمد دولياً لفتح آفاق الدراسة والهجرة والعمل الاحترافي.",
  footer_copyright: "© 2025 معهد الفصاحة الدولي للغات الحية والترجمة. جميع الحقوق محفوظة.",
  certs_title: "دبلومات وشهادات لغوية دولية معتمدة تفتح لك آفاق العالم",
  certs_subtitle: "برامج تحضير وتأهيل رسمي مطابقة لأعلى المعايير الأوروبية (CEFR)، معتمدة لدى السفارات، الجامعات العالمية، ومصالح الهجرة في كندا، بريطانيا، ألمانيا، وفرنسا.",
  certs_list: DEFAULT_CERTS_LIST,
  home_videos_title: "أفواج صغيرة ومتابعة فردية لكل متعلم",
  home_videos_subtitle: "عدد محدود في كل فوج، حصص دعم، وتقارير حضور دورية — كل تلميذ يحظى باهتمام خاص وتأهيل احترافي.",
  home_video_1_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  home_video_1_title: "مقتطفات من الحصص التفاعلية واكتساب الطلاقة اللغوية",
  home_video_2_url: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
  home_video_2_title: "تغطية إعلامية وشهادات طلابنا في الامتحانات الرسمية",
  home_video_3_url: "https://www.youtube.com/watch?v=kJQP7kiw5Fk",
  home_video_3_title: "حفل توزيع الشهادات الدولية والاعتمادات الرسمية",
};

interface DirectorAccount {
  id: number;
  full_name: string;
  username: string;
  email: string;
  phone: string;
  branch_id: number | null;
  branch_name: string;
  is_active: boolean;
  last_login_at?: string;
  privileges: {
    can_manage_teacher_passwords: boolean;
    can_edit_create_groups: boolean;
    can_delete_groups: boolean;
    can_manage_vault: boolean;
    can_close_daily_ledger: boolean;
    can_grant_discounts: boolean;
    can_delete_students: boolean;
    can_refund_fees: boolean;
    can_edit_room_capacity: boolean;
  };
}

interface BranchItem {
  id: number;
  name: string;
  city?: string;
  address: string;
  director_id?: number | null;
  director: string;
  phone: string;
  email?: string;
  image_url?: string;
  google_maps_url?: string;
  capacity: string;
  vault: string;
  revenue?: number;
  students_count?: number;
  groups_count?: number;
  teachers_count?: number;
  agents_count?: number;
  pending_pre_count?: number;
  is_active?: boolean;
}

export interface FilterItem {
  id: number;
  code: string;
  label: string;
  label_ar: string;
  label_en: string;
  color_tag?: string;
  is_active?: boolean;
  sort_order?: number;
}

export interface TestimonialItem {
  id: number;
  student_name: string;
  role_title: string;
  branch_city: string;
  comment: string;
  rating: number;
  avatar_initials?: string;
  is_active?: boolean;
  created_at?: string;
}

interface TeacherAccount {
  id: number;
  user_id: number;
  branch_id: number | null;
  branch_name?: string;
  full_name: string;
  username: string;
  email: string;
  phone: string;
  specialties: string;
  pay_mode: string;
  pay_rate: number;
  is_active: boolean;
  last_login_at?: string;
  created_at?: string;
}

interface ApprovalRequest {
  id: number;
  action_type: string;
  branch_name: string;
  requested_by: string;
  target_item: string;
  details?: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  review_note?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
}

export interface PublicOfferItem {
  id: number;
  code: string;
  title: string;
  language_code: string;
  levels: string;
  certifications: string;
  duration_hours: number;
  price_da: number;
  description: string;
  features: string[];
  color_tag: string;
  is_active: boolean;
  display_order: number;
}

// Helper to calculate the active academic year automatically from today's date
const computeCurrentAcademicYear = () => {
  const d = new Date();
  const yr = d.getFullYear();
  const m = d.getMonth() + 1; // 1-12
  // Academic cycle starts in September
  return m >= 9 ? `${yr} / ${yr + 1}` : `${yr - 1} / ${yr}`;
};

// Branch Photo Uploader Component with Drag & Drop, File Picker & Immediate Preview
const BranchPhotoUploader: React.FC<{
  value: string;
  onChange: (val: string) => void;
  label?: string;
}> = ({ value, onChange, label = "صورة واجهة المركز / الفرع:" }) => {
  const [dragActive, setDragActive] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("يرجى اختيار ملف صورة صالح (PNG, JPG, WEBP)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("حجم الصورة كبير جداً، يرجى اختيار صورة أقل من 5 ميغابايت");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      if (base64) onChange(base64);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
      <div className="flex items-center justify-between">
        <label className="block text-[11px] font-black text-gray-700">{label}</label>
        <button
          type="button"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-[10px] text-purple-700 hover:underline font-bold cursor-pointer"
        >
          {showUrlInput ? "إخفاء رابط الويب" : "أو إدخال رابط URL يدوي"}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleFile(e.target.files[0]);
        }}
      />

      {value ? (
        <div className="relative group rounded-2xl overflow-hidden border-2 border-purple-200 bg-gray-50 h-36">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="معاينة صورة الفرع" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-xs font-bold text-[#2D0C4E] shadow-sm flex items-center gap-1 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>تغيير الصورة</span>
            </button>
            <button
              type="button"
              onClick={() => onChange("")}
              className="px-3 py-1.5 rounded-xl bg-rose-600/90 hover:bg-rose-700 text-xs font-bold text-white shadow-sm flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>إزالة</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5 ${
            dragActive
              ? "border-[#2D0C4E] bg-purple-50"
              : "border-purple-200 hover:border-purple-400 bg-purple-50/30"
          }`}
        >
          <div className="w-10 h-10 rounded-full bg-purple-100 text-[#2D0C4E] flex items-center justify-center">
            <Upload className="w-5 h-5" />
          </div>
          <div className="text-xs font-bold text-[#2D0C4E]">
            اضغط هنا لرفع صورة المركز / الفرع من جهازك (Upload Photo)
          </div>
          <div className="text-[10px] text-gray-500">
            أو اسحب وأفلت ملف الصورة هنا (PNG, JPG, WEBP حتى 5MB)
          </div>
        </div>
      )}

      {showUrlInput && (
        <input
          type="text"
          placeholder="https://images.unsplash.com/photo-..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full mt-1 px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-mono outline-none"
        />
      )}
    </div>
  );
};

function AdminPortalContent() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Data states from DB
  const [directors, setDirectors] = useState<DirectorAccount[]>([]);
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [teachers, setTeachers] = useState<TeacherAccount[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [offers, setOffers] = useState<PublicOfferItem[]>([]);
  const [centralOverview, setCentralOverview] = useState<any>(null);
  const [centralTransfers, setCentralTransfers] = useState<any[]>([]);
  const [transferFilterStatus, setTransferFilterStatus] = useState<string>("ALL");
  const [transferSearch, setTransferSearch] = useState<string>("");
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printData, setPrintData] = useState<any>(null);
  const [printTemplate, setPrintTemplate] = useState<PrintTemplateType>("cash_closing");

  // Modals state
  const [isAddDirectorOpen, setIsAddDirectorOpen] = useState(false);
  const [isAddBranchOpen, setIsAddBranchOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchItem | null>(null);
  const [isAddTeacherOpen, setIsAddTeacherOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherAccount | null>(null);
  const [isAddOfferOpen, setIsAddOfferOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<PublicOfferItem | null>(null);

  // Forms: Director
  const [dirFullName, setDirFullName] = useState("");
  const [dirPhone, setDirPhone] = useState("");
  const [dirUsername, setDirUsername] = useState("");
  const [dirPassword, setDirPassword] = useState("");
  const [dirBranchId, setDirBranchId] = useState<number | "">("");

  // Forms: Branch (Complete Details + Director Dropdown + Image URL + Google Maps)
  const [bName, setBName] = useState("");
  const [bCity, setBCity] = useState("الجزائر العاصمة");
  const [bAddress, setBAddress] = useState("");
  const [bPhone, setBPhone] = useState("");
  const [bEmail, setBEmail] = useState("");
  const [bImageUrl, setBImageUrl] = useState("https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80");
  const [bMapsUrl, setBMapsUrl] = useState("");
  const [bCapacity, setBCapacity] = useState("500 مقعد");
  const [bDirectorId, setBDirectorId] = useState<number | "">("");

  // Forms: Teacher
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>("ALL");
  const [teacherSearch, setTeacherSearch] = useState("");
  const [tFullName, setTFullName] = useState("");
  const [tUsername, setTUsername] = useState("");
  const [tPassword, setTPassword] = useState("");
  const [tPhone, setTPhone] = useState("");
  const [tEmail, setTEmail] = useState("");
  const [tSpecialties, setTSpecialties] = useState("");
  const [tCustomSpecialty, setTCustomSpecialty] = useState("");
  const [tPayRate, setTPayRate] = useState<number>(2800);
  const [tBranchId, setTBranchId] = useState<number | "">("");

  // Teacher Login Credentials Modal
  const [isTeacherCredModalOpen, setIsTeacherCredModalOpen] = useState(false);
  const [selectedTeacherForCred, setSelectedTeacherForCred] = useState<TeacherAccount | null>(null);
  const [credUsername, setCredUsername] = useState("");
  const [credPassword, setCredPassword] = useState("");

  // Forms: Offer (CMS & Courses)
  const [offerTitle, setOfferTitle] = useState("");
  const [offerLangCode, setOfferLangCode] = useState("DE");
  const [offerLevels, setOfferLevels] = useState("A1 إلى B2");
  const [offerCert, setOfferCert] = useState("شهادة معتمدة دولياً");
  const [offerDuration, setOfferDuration] = useState<number>(100);
  const [offerPrice, setOfferPrice] = useState<number>(30000);
  const [offerDesc, setOfferDesc] = useState("");
  const [offerFeature1, setOfferFeature1] = useState("الحجم الساعي: 100 ساعة تدريبية مكثفة");
  const [offerFeature2, setOfferFeature2] = useState("محاكاة شهرية وتأهيل للامتحانات الدولية");

  // CMS Sub-navigation
  const [cmsSubTab, setCmsSubTab] = useState<"header_footer" | "videos" | "text" | "offers" | "branches" | "testimonials" | "certifications">("header_footer");

  // CMS: Certifications State
  const [certsList, setCertsList] = useState<CertificationItem[]>(DEFAULT_CERTS_LIST);
  const [isAddCertOpen, setIsAddCertOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificationItem | null>(null);
  const [certCode, setCertCode] = useState("");
  const [certTitle, setCertTitle] = useState("");
  const [certLang, setCertLang] = useState("اللغة الإنجليزية");
  const [certAuthority, setCertAuthority] = useState("");
  const [certRecognition, setCertRecognition] = useState("");
  const [certScore, setCertScore] = useState("");
  const [certDesc, setCertDesc] = useState("");

  // CMS: Testimonials State
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [isAddTestimonialOpen, setIsAddTestimonialOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialItem | null>(null);
  const [testimName, setTestimName] = useState("");
  const [testimRole, setTestimRole] = useState("");
  const [testimCity, setTestimCity] = useState("الجزائر العاصمة");
  const [testimComment, setTestimComment] = useState("");
  const [testimRating, setTestimRating] = useState(5);

  // Database Filters State
  const [dbFilters, setDbFilters] = useState<FilterItem[]>([]);
  const [editingFilter, setEditingFilter] = useState<FilterItem | null>(null);
  const [filterCode, setFilterCode] = useState("");
  const [filterLabelAr, setFilterLabelAr] = useState("");
  const [filterLabelEn, setFilterLabelEn] = useState("");
  const [filterColorTag, setFilterColorTag] = useState("purple");

  // Settings State: General & Big Boss Dedicated
  const [settingsDashboardLang, setSettingsDashboardLang] = useState<"ar" | "en">("ar");
  const [settingsAdminName, setSettingsAdminName] = useState("المدير العام (Big Boss)");
  const [settingsAdminUser, setSettingsAdminUser] = useState("admin@fasaha.dz");
  const [settingsCurrentPass, setSettingsCurrentPass] = useState("");
  const [settingsNewPass, setSettingsNewPass] = useState("");
  const [settingsConfirmPass, setSettingsConfirmPass] = useState("");
  const [settingsNotifySMS, setSettingsNotifySMS] = useState(true);
  const [settingsNotifyEmail, setSettingsNotifyEmail] = useState(true);

  // Settings: Big Boss Specific
  const [settingsInstName, setSettingsInstName] = useState("معهد الفصاحة الدولي للغات الحية والترجمة");
  const [settingsAcademicYear] = useState(computeCurrentAcademicYear());
  const [settingsGateStudentDelete, setSettingsGateStudentDelete] = useState(true);
  const [settingsGateDiscount, setSettingsGateDiscount] = useState(true);
  const [settingsGateRefund, setSettingsGateRefund] = useState(true);
  const [settingsGateGroupDelete, setSettingsGateGroupDelete] = useState(true);

  // Dynamic filter languages
  const defaultFilters = [
    { code: "DE", label: "الألمانية (DE)" },
    { code: "GB", label: "الإنجليزية (EN/GB)" },
    { code: "FR", label: "الفرنسية (FR)" },
    { code: "ES", label: "الإسبانية (ES)" },
    { code: "IT", label: "الإيطالية (IT)" },
    { code: "TR", label: "التركية (TR)" },
  ];
  const [filterOptions, setFilterOptions] = useState(defaultFilters);
  const [isAddFilterModalOpen, setIsAddFilterModalOpen] = useState(false);
  const [newFilterCode, setNewFilterCode] = useState("");
  const [newFilterLabel, setNewFilterLabel] = useState("");
  const [selectedOfferFilter, setSelectedOfferFilter] = useState("ALL");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleAddCustomFilter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFilterCode.trim() || !newFilterLabel.trim()) return;
    const code = newFilterCode.trim().toUpperCase();
    const label = `${newFilterLabel.trim()} (${code})`;
    const updated = [...filterOptions.filter(f => f.code !== code), { code, label }];
    setFilterOptions(updated);
    localStorage.setItem("custom_course_filters", JSON.stringify(updated));
    setOfferLangCode(code);
    setIsAddFilterModalOpen(false);
    setNewFilterCode("");
    setNewFilterLabel("");
    showToast(`تمت إضافة خيار الفلترة الجديد "${label}" بنجاح! ✅`);
  };

  // 1. Fetch CMS content
  const fetchCMSContent = () => {
    fetch("/api/v1/public/site-content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setContent((prev) => ({ ...prev, ...data }));
          if (data.certs_list && Array.isArray(data.certs_list) && data.certs_list.length > 0) {
            setCertsList(data.certs_list);
          }
        }
      })
      .catch(() => {});
  };

  // 2. Fetch Directors
  const fetchDirectors = async () => {
    try {
      const res = await fetch("/api/v1/approvals/directors/accounts");
      if (res.ok) {
        const data = await res.json();
        setDirectors(data);
      }
    } catch {}
  };

  // 3. Fetch Branches
  const fetchBranches = async () => {
    try {
      const res = await fetch("/api/v1/approvals/branches/all");
      if (res.ok) {
        const data = await res.json();
        setBranches(data);
      }
    } catch {}
  };

  // 4. Fetch Teachers
  const fetchTeachers = async () => {
    try {
      const res = await fetch("/api/v1/teachers/accounts/all");
      if (res.ok) {
        const data = await res.json();
        setTeachers(data);
      }
    } catch {}
  };

  // 5. Fetch Approvals
  const fetchApprovals = async () => {
    try {
      const res = await fetch("/api/v1/approvals");
      if (res.ok) {
        const data = await res.json();
        setApprovals(data);
      }
    } catch {}
  };

  // 6. Fetch Offers
  const fetchOffers = async () => {
    try {
      const res = await fetch("/api/v1/public/offers/all");
      if (res.ok) {
        const data = await res.json();
        setOffers(data);
        if (data.length > 0 && !tSpecialties) {
          setTSpecialties(data[0].title);
        }
        if (data.length > 0) {
          setFilterOptions((prev) => {
            const map = new Map(prev.map(p => [p.code, p]));
            data.forEach((o: PublicOfferItem) => {
              const code = (o.language_code || "").toUpperCase();
              if (code && !map.has(code)) {
                map.set(code, { code, label: `${o.title} (${code})` });
              }
            });
            return Array.from(map.values());
          });
        }
      }
    } catch {}
  };

  // 7. Fetch Platform Settings (Database Live)
  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/v1/approvals/settings");
      if (res.ok) {
        const data = await res.json();
        if (data.admin_name) {
          setSettingsAdminName(data.admin_name);
          try { localStorage.setItem("fasaha_admin_name", data.admin_name); } catch {}
        }
        if (data.admin_email) setSettingsAdminUser(data.admin_email);
        if (data.dashboard_lang) {
          setSettingsDashboardLang(data.dashboard_lang);
          try { localStorage.setItem("admin_dashboard_lang", data.dashboard_lang); } catch {}
        }
        if (data.institution_name) setSettingsInstName(data.institution_name);
        if (data.gate_delete_students !== undefined) setSettingsGateStudentDelete(data.gate_delete_students);
        if (data.gate_discount_limit !== undefined) setSettingsGateDiscount(data.gate_discount_limit);
        if (data.gate_delete_groups !== undefined) setSettingsGateGroupDelete(data.gate_delete_groups);
        if (data.gate_refund_fees !== undefined) setSettingsGateRefund(data.gate_refund_fees);
      }
    } catch {}
  };

  // 8. Fetch Database Filters
  const fetchFilters = async () => {
    try {
      const res = await fetch("/api/v1/approvals/filters");
      if (res.ok) {
        const data = await res.json();
        setDbFilters(data);
        if (data.length > 0) {
          setFilterOptions(data.map((d: FilterItem) => ({ code: d.code, label: d.label_ar || d.label })));
        }
      }
    } catch {}
  };

  // 9. Fetch Student Testimonials
  const fetchTestimonials = async () => {
    try {
      const res = await fetch("/api/v1/approvals/testimonials");
      if (res.ok) {
        const data = await res.json();
        setTestimonials(data);
      }
    } catch {}
  };

  // 10. Fetch Central Overview & Real-time Network Metrics
  const fetchCentralOverview = async () => {
    try {
      const res = await fetch("/api/v1/approvals/central-overview");
      if (res.ok) {
        const data = await res.json();
        setCentralOverview(data);
      }
    } catch {}
  };

  // 11. Fetch Central Fund Transfers
  const fetchCentralTransfers = async () => {
    try {
      const res = await fetch("/api/v1/approvals/central-transfers");
      if (res.ok) {
        const data = await res.json();
        setCentralTransfers(Array.isArray(data) ? data : []);
      }
    } catch {}
  };

  // 11.1 Update Transfer Status (Confirm / Contest / Cancel)
  const handleUpdateTransferStatus = async (transferId: number, newStatus: string, reasonPrompt?: string) => {
    try {
      let finalReason = reasonPrompt || "";
      if (newStatus === "contested" && !finalReason) {
        finalReason = window.prompt("يرجى كتابة سبب الاعتراض أو التعليق على هذه الحوالة:") || "اعتراض من المدير العام";
      }
      const res = await fetch(`/api/v1/approvals/central-transfers/${transferId}/status?status=${newStatus}&reason=${encodeURIComponent(finalReason)}`, {
        method: "PUT"
      });
      if (res.ok) {
        showToast(
          newStatus === "confirmed" 
            ? "تم تأكيد استلام الحوالة وإيداعها في الخزينة المركزية بنجاح ✅" 
            : newStatus === "contested" 
            ? "تم تسجيل الاعتراض على الحوالة وطلب توضيحات من الفرع ⚠️" 
            : "تم تحديث حالة الحوالة بنجاح"
        );
        fetchCentralTransfers();
        fetchCentralOverview();
      } else {
        alert("تعذر تحديث حالة الحوالة، تأكد من الاتصال بالخادم.");
      }
    } catch {
      alert("حدث خطأ في الاتصال بالخادم.");
    }
  };

  // Export Transfers to Excel
  const handleExportTransfersExcel = () => {
    if (!centralTransfers || centralTransfers.length === 0) {
      showToast("لا توجد تحويلات مالية لتصديرها حالياً");
      return;
    }
    const headers = [
      "رقم المرجع",
      "الفرع",
      "المرسل",
      "المستلم",
      "المبلغ (دج)",
      "تاريخ وتوقيت التحويل",
      "البيان / الغرض",
      "الحالة"
    ];
    const rows = centralTransfers.map((t: any) => [
      t.reference_num || `TRF-${t.id}`,
      t.branch_name || "-",
      `${t.sender_name || ""} (${t.sender_role || ""})`,
      `${t.receiver_name || ""} (${t.receiver_role || ""})`,
      t.handover_amount || t.central_deposit_amount || 0,
      t.created_at || "-",
      t.motif || "-",
      t.status === "confirmed" ? "مؤكد ومستلم" : t.status === "contested" ? "محل اعتراض" : t.status === "cancelled" ? "ملغى" : "قيد الاستلام"
    ]);
    downloadCSV("سجل_التحويلات_والعهد_المالية_المركزية", headers, rows);
    showToast("تم تنزيل ملف Excel لسجل التحويلات المالية بنجاح 📊");
  };

  // Open Print Receipt for Transfer
  const handlePrintTransferSlip = (t: any) => {
    setPrintTemplate("cash_closing");
    setPrintData({
      title: "وصل استلام رسمي لحوالة تسليم عهدة نقدية",
      branchName: t.branch_name || "المركز العام",
      branchCity: "الإدارة العامة",
      date: t.created_at?.split("T")?.[0] || new Date().toISOString().split("T")[0],
      referenceNum: t.reference_num || `TRF-2026-${t.id}`,
      amount: t.handover_amount || t.central_deposit_amount || 0,
      sender: `${t.sender_name || "مدير الفرع"} (${t.sender_role || "المرسل"})`,
      receiver: `${t.receiver_name || "المدير العام"} (${t.receiver_role || "المستلم"})`,
      motif: t.motif || "تسليم الإيرادات الدورية المحصلة للخزينة المركزية",
      status: t.status === "confirmed" ? "معتمد ومستلم رسميًا" : t.status === "contested" ? "معلق للاعتراض" : "قيد التسليم",
      transactionsCount: 1,
      totalIncome: t.handover_amount || t.central_deposit_amount || 0,
      cashRemaining: 0
    });
    setIsPrintModalOpen(true);
  };

  // Initial load
  useEffect(() => {
    fetchCentralOverview();
    fetchCentralTransfers();
    fetchSettings();
    fetchCMSContent();
    fetchDirectors();
    fetchBranches();
    fetchTeachers();
    fetchApprovals();
    fetchOffers();
    fetchFilters();
    fetchTestimonials();

    const savedFilters = localStorage.getItem("custom_course_filters");
    if (savedFilters) {
      try {
        const parsed = JSON.parse(savedFilters);
        if (Array.isArray(parsed)) {
          setFilterOptions((prev) => {
            const map = new Map(prev.map(p => [p.code, p]));
            parsed.forEach((item: { code: string; label: string }) => map.set(item.code, item));
            return Array.from(map.values());
          });
        }
      } catch {}
    }
    const savedLang = localStorage.getItem("admin_dashboard_lang");
    if (savedLang === "ar" || savedLang === "en") {
      setSettingsDashboardLang(savedLang);
    }
    const savedAdminName = localStorage.getItem("fasaha_admin_name");
    if (savedAdminName) {
      setSettingsAdminName(savedAdminName);
    }
  }, []);

  // Re-fetch on tab change to ensure 100% actualisation
  useEffect(() => {
    if (activeTab === "overview") {
      fetchCentralOverview();
      fetchBranches();
      fetchDirectors();
    } else if (activeTab === "directors" || activeTab === "branches") {
      fetchDirectors();
      fetchBranches();
    } else if (activeTab === "teachers") {
      fetchTeachers();
      fetchBranches();
      fetchOffers();
    } else if (activeTab === "cms" || activeTab === "courses") {
      fetchOffers();
      fetchBranches();
      fetchCMSContent();
      fetchFilters();
      fetchTestimonials();
    } else if (activeTab === "filters") {
      fetchFilters();
    } else if (activeTab === "finance" || activeTab === "audit") {
      fetchCentralOverview();
      fetchCentralTransfers();
      fetchBranches();
    } else if (activeTab === "settings") {
      fetchSettings();
    }
  }, [activeTab]);

  // Save CMS Content (Text & Certifications & Header/Footer)
  const handleSaveCMS = async (e?: React.FormEvent, customData?: Partial<SiteContent>) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        ...content,
        certs_list: certsList,
        ...customData,
      };
      const res = await fetch("/api/v1/public/site-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setContent((prev) => ({ ...prev, ...data }));
        if (data.certs_list) setCertsList(data.certs_list);
        showToast(isEN ? "Website CMS content published live to database! 🚀" : "تم حفظ ونشر جميع التعديلات بنجاح على واجهة الموقع المباشرة! 🚀");
      }
    } catch {
      showToast(isEN ? "Saved locally." : "تم حفظ التعديلات محلياً وتحديث الواجهة!");
    } finally {
      setIsSaving(false);
    }
  };

  // Handlers for Accredited Certifications CRUD
  const handleCreateCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certCode.trim() || !certTitle.trim()) return;

    const newCert: CertificationItem = {
      code: certCode.trim().toUpperCase(),
      title: certTitle.trim(),
      language: certLang.trim(),
      authority: certAuthority.trim() || "هيئة دولية معتمدة",
      recognition: certRecognition.trim() || "معتمد دولياً",
      score: certScore.trim() || "كافة المستويات المعتمدة",
      desc: certDesc.trim() || "برنامج تأهيل واختبار رسمي معتمد دولياً.",
      color: "border-purple-200 bg-white hover:border-purple-400",
      tagColor: "bg-purple-100 text-purple-900",
    };

    const updated = [...certsList.filter((c) => c.code !== newCert.code), newCert];
    setCertsList(updated);
    setIsAddCertOpen(false);
    setCertCode("");
    setCertTitle("");
    setCertAuthority("");
    setCertRecognition("");
    setCertScore("");
    setCertDesc("");
    await handleSaveCMS(undefined, { certs_list: updated });
    showToast(isEN ? `Certification "${newCert.title}" added and published!` : `تمت إضافة الشهادة المعتمدة "${newCert.title}" ونشرها بنجاح! 🏆`);
  };

  const handleUpdateCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCert) return;

    const updated = certsList.map((c) => (c.code === editingCert.code ? editingCert : c));
    setCertsList(updated);
    setEditingCert(null);
    await handleSaveCMS(undefined, { certs_list: updated });
    showToast(isEN ? `Certification "${editingCert.title}" updated!` : `تم تحديث بيانات الشهادة "${editingCert.title}" ونشرها بنجاح! 🏆`);
  };

  const handleDeleteCert = async (code: string, title: string) => {
    if (!confirm(isEN ? `Are you sure you want to remove certification "${title}"?` : `هل أنت متأكد من حذف الشهادة المعتمدة "${title}" من الموقع؟`)) return;

    const updated = certsList.filter((c) => c.code !== code);
    setCertsList(updated);
    await handleSaveCMS(undefined, { certs_list: updated });
    showToast(isEN ? `Certification "${title}" removed.` : `تم حذف الشهادة المعتمدة "${title}" بنجاح.`);
  };

  // Toggle director privilege
  const handleTogglePrivilege = async (directorId: number, privKey: string) => {
    const dir = directors.find((d) => d.id === directorId);
    if (!dir) return;

    const newPrivileges = {
      ...dir.privileges,
      [privKey]: !dir.privileges[privKey as keyof typeof dir.privileges],
    };

    setDirectors((prev) =>
      prev.map((d) => (d.id === directorId ? { ...d, privileges: newPrivileges } : d))
    );

    try {
      await fetch(`/api/v1/approvals/directors/accounts/${directorId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: dir.full_name,
          phone: dir.phone,
          privileges: newPrivileges,
        }),
      });
      showToast("تم تحديث وحفظ الصلاحية في قاعدة البيانات بنجاح!");
    } catch {
      showToast("تم حفظ الصلاحية محلياً.");
    }
  };

  // Add Director with Duplicate Check
  const handleCreateDirector = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dirFullName || !dirUsername || !dirPassword) {
      alert("يرجى ملء الاسم الكامل، اسم المستخدم وكلمة السر!");
      return;
    }

    // Frontend Duplicate Director Check
    if (dirBranchId) {
      const targetB = branches.find((b) => b.id === Number(dirBranchId));
      const existingDir = directors.find((d) => d.branch_id === Number(dirBranchId));
      if (existingDir) {
        alert(
          `⚠️ تنبيه: الفرع "${targetB?.name || ""}" لديه مدير مشرف بالفعل (${existingDir.full_name}).\nلا يمكن تعيين أكثر من مدير لنفس الفرع!\nيرجى اختيار فرع آخر أو تعديل المدير من صفحة إدارة الفروع.`
        );
        return;
      }
    }

    try {
      const res = await fetch("/api/v1/approvals/directors/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: dirFullName.trim(),
          phone: dirPhone.trim(),
          username: dirUsername.trim(),
          password: dirPassword.trim(),
          branch_id: dirBranchId ? Number(dirBranchId) : null,
          privileges: {
            can_manage_teacher_passwords: true,
            can_edit_create_groups: true,
            can_delete_groups: false,
            can_manage_vault: true,
            can_close_daily_ledger: true,
            can_grant_discounts: false,
            can_delete_students: false,
            can_refund_fees: false,
            can_edit_room_capacity: true,
          },
        }),
      });

      if (res.ok) {
        showToast("تم إنشاء وتوليد حساب مدير الفرع بنجاح وحفظه في قاعدة البيانات! ✅");
        setIsAddDirectorOpen(false);
        setDirFullName("");
        setDirPhone("");
        setDirUsername("");
        setDirPassword("");
        setDirBranchId("");
        fetchDirectors();
        fetchBranches();
      } else {
        const err = await res.json();
        alert(err.detail || "حدث خطأ أثناء إضافة المدير");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم.");
    }
  };

  // Delete Director
  const handleDeleteDirector = async (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف حساب المدير "${name}" نهائياً من قاعدة البيانات؟`)) return;
    try {
      const res = await fetch(`/api/v1/approvals/directors/accounts/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDirectors((prev) => prev.filter((d) => d.id !== id));
        showToast(`تم حذف حساب المدير "${name}" بنجاح.`);
        fetchBranches();
      }
    } catch {
      showToast("تعذر حذف المدير.");
    }
  };

  // Add Branch with ALL details + Director from dropdown + Photo
  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bName.trim()) {
      alert("يرجى إدخال اسم الفرع!");
      return;
    }

    const selectedDir = directors.find((d) => d.id === Number(bDirectorId));

    try {
      const res = await fetch("/api/v1/approvals/branches/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: bName.trim(),
          city: bCity.trim(),
          address: bAddress.trim(),
          phone: bPhone.trim(),
          email: bEmail.trim(),
          image_url: bImageUrl.trim(),
          google_maps_url: bMapsUrl.trim(),
          capacity: bCapacity.trim(),
          director_id: bDirectorId ? Number(bDirectorId) : null,
          director_name: selectedDir ? selectedDir.full_name : "لم يحدد بعد",
        }),
      });

      if (res.ok) {
        showToast("تم تدشين الفرع الجديد بكامل بياناته وصورته في قاعدة البيانات بنجاح! 🏢");
        setIsAddBranchOpen(false);
        setBName("");
        setBCity("الجزائر العاصمة");
        setBAddress("");
        setBPhone("");
        setBEmail("");
        setBImageUrl("https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80");
        setBMapsUrl("");
        setBCapacity("500 مقعد");
        setBDirectorId("");
        fetchBranches();
        fetchDirectors();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || "تعذر حفظ بيانات الفرع الجديد.");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم لحفظ الفرع الجديد.");
    }
  };

  // Update Branch
  const handleUpdateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBranch) return;

    const selectedDir = directors.find((d) => d.id === Number(editingBranch.director_id));

    try {
      const res = await fetch(`/api/v1/approvals/branches/${editingBranch.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingBranch.name,
          city: editingBranch.city,
          address: editingBranch.address,
          phone: editingBranch.phone,
          email: editingBranch.email,
          image_url: editingBranch.image_url,
          google_maps_url: editingBranch.google_maps_url,
          capacity: editingBranch.capacity,
          director_id: editingBranch.director_id ? Number(editingBranch.director_id) : null,
          director_name: selectedDir ? selectedDir.full_name : editingBranch.director,
        }),
      });

      if (res.ok) {
        showToast(`تم تحديث كافة بيانات فرع "${editingBranch.name}" في قاعدة البيانات!`);
        setEditingBranch(null);
        fetchBranches();
        fetchDirectors();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || "تعذر تحديث بيانات الفرع.");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم لتحديث بيانات الفرع.");
    }
  };

  // Delete Branch
  const handleDeleteBranch = async (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف وإلغاء فرع "${name}"؟ هذه العملية حساسة وتتطلب صلاحية المدير العام.`)) return;
    try {
      const res = await fetch(`/api/v1/approvals/branches/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setBranches((prev) => prev.filter((b) => b.id !== id));
        showToast(`تم حذف الفرع "${name}" بنجاح.`);
        fetchDirectors();
        fetchBranches();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || "تعذر حذف الفرع.");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم لحذف الفرع.");
    }
  };

  // Add Teacher with Dropdown Specialty
  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tFullName || !tUsername || !tPassword) {
      alert("يرجى ملء الاسم، اسم المستخدم وكلمة السر!");
      return;
    }

    const finalSpecialty = tSpecialties === "custom" ? tCustomSpecialty.trim() : (tSpecialties || "اللغة الألمانية والترجمة");

    try {
      const res = await fetch("/api/v1/teachers/accounts/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: tFullName.trim(),
          username: tUsername.trim(),
          password: tPassword.trim(),
          phone: tPhone.trim(),
          email: tEmail.trim(),
          specialties: finalSpecialty,
          pay_rate: Number(tPayRate) || 2800,
          branch_id: tBranchId ? Number(tBranchId) : null,
        }),
      });

      if (res.ok) {
        showToast("تم اعتماد وإضافة الأستاذ الجديد بالشبكة وتعيين تخصصه بنجاح! 👨‍🏫");
        setIsAddTeacherOpen(false);
        setTFullName("");
        setTUsername("");
        setTPassword("");
        setTPhone("");
        setTEmail("");
        setTSpecialties("");
        setTCustomSpecialty("");
        setTPayRate(2800);
        setTBranchId("");
        fetchTeachers();
      } else {
        const err = await res.json();
        alert(err.detail || "حدث خطأ أثناء إضافة الأستاذ");
      }
    } catch {
      showToast("تعذر حفظ بيانات الأستاذ.");
    }
  };

  // Update Teacher
  const handleUpdateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;

    try {
      const res = await fetch(`/api/v1/teachers/accounts/${editingTeacher.id}/update`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: editingTeacher.full_name,
          phone: editingTeacher.phone,
          specialties: editingTeacher.specialties,
          pay_rate: editingTeacher.pay_rate,
          branch_id: editingTeacher.branch_id,
        }),
      });

      if (res.ok) {
        showToast(`تم تحديث بيانات وتخصص الأستاذ "${editingTeacher.full_name}" بنجاح!`);
        setEditingTeacher(null);
        fetchTeachers();
      }
    } catch {
      showToast("تعذر تحديث بيانات الأستاذ.");
    }
  };

  // Delete Teacher
  const handleDeleteTeacher = async (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف الأستاذ "${name}" نهائياً من الكادر وقاعدة البيانات؟`)) return;
    try {
      const res = await fetch(`/api/v1/teachers/accounts/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setTeachers((prev) => prev.filter((t) => t.id !== id));
        showToast(`تم حذف الأستاذ "${name}" من الكادر التدريسي.`);
      }
    } catch {
      showToast("تعذر حذف الأستاذ.");
    }
  };

  // Teacher Credentials Modal Open & Save
  const handleOpenTeacherCred = (t: TeacherAccount) => {
    setSelectedTeacherForCred(t);
    setCredUsername(t.username || (t.email ? t.email.split("@")[0] : ""));
    setCredPassword("");
    setIsTeacherCredModalOpen(true);
  };

  const handleSaveTeacherCred = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherForCred) return;

    try {
      const res = await fetch(`/api/v1/teachers/accounts/${selectedTeacherForCred.id}/credentials`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: credUsername.trim() || undefined,
          password: credPassword.trim() || undefined,
        }),
      });

      if (res.ok) {
        showToast(`تم تحديث معلومات الدخول (اسم المستخدم وكلمة السر) للأستاذ "${selectedTeacherForCred.full_name}" بنجاح! 🔑`);
        setIsTeacherCredModalOpen(false);
        fetchTeachers();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || "تعذر تحديث معلومات الدخول.");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم لتحديث معلومات الدخول.");
    }
  };

  // Legacy reset teacher password
  const handleResetTeacherPassword = async (teacherId: number, teacherName: string) => {
    const targetT = teachers.find(t => t.id === teacherId);
    if (targetT) {
      handleOpenTeacherCred(targetT);
    }
  };

  // Add / Create Offer (CMS & Courses)
  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim()) {
      alert("يرجى إدخال عنوان الدورة!");
      return;
    }

    try {
      const res = await fetch("/api/v1/public/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: offerTitle.trim(),
          language_code: offerLangCode,
          levels: offerLevels.trim(),
          certifications: offerCert.trim(),
          duration_hours: Number(offerDuration) || 100,
          price_da: Number(offerPrice) || 30000,
          description: offerDesc.trim(),
          features: [offerFeature1.trim(), offerFeature2.trim()].filter(Boolean),
          color_tag: "#D97706",
          is_active: true,
        }),
      });

      if (res.ok) {
        showToast("تمت إضافة ونشر الدورة / العرض الجديد بنجاح في قاعدة البيانات! 🌟");
        setIsAddOfferOpen(false);
        setOfferTitle("");
        setOfferDesc("");
        fetchOffers();
      }
    } catch {
      showToast("تعذر إضافة الدورة.");
    }
  };

  // Update Offer
  const handleUpdateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOffer) return;

    try {
      const res = await fetch(`/api/v1/public/offers/${editingOffer.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingOffer),
      });

      if (res.ok) {
        showToast(`تم تحديث بيانات ورسوم دورة "${editingOffer.title}" بنجاح في قاعدة البيانات!`);
        setEditingOffer(null);
        fetchOffers();
      }
    } catch {
      showToast("تعذر تحديث الدورة.");
    }
  };

  // Delete Offer
  const handleDeleteOffer = async (id: number, title: string) => {
    if (!confirm(`هل أنت متأكد من حذف دورة "${title}" من قاعدة البيانات وواجهة الصفحة الرئيسية؟`)) return;
    try {
      const res = await fetch(`/api/v1/public/offers/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setOffers((prev) => prev.filter((o) => o.id !== id));
        showToast(`تم حذف دورة "${title}" بنجاح.`);
      }
    } catch {
      showToast("تعذر حذف الدورة.");
    }
  };

  // Review approval action
  const handleReviewApproval = async (id: number, action: "approved" | "rejected") => {
    try {
      const res = await fetch(`/api/v1/approvals/${id}/action`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: action,
          review_note: action === "approved" ? "تمت الموافقة والاعتماد من قبل المدير العام (Big Boss)." : "تم الرفض لعدم استيفاء الشروط التنظيمية.",
          reviewed_by: settingsAdminName || "المدير العام (Big Boss)"
        }),
      });
      if (res.ok) {
        setApprovals((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: action, reviewed_by: settingsAdminName } : a))
        );
        showToast(action === "approved" ? "تم اعتماد وتنفيذ العملية الحساسة بنجاح! ✅" : "تم رفض العملية الحساسة ❌");
      }
    } catch {
      showToast("تم تحديث حالة الطلب.");
    }
  };

  // Save Settings directly into Live SQLite Database
  const handleSaveSettings = async () => {
    if (settingsNewPass && settingsNewPass !== settingsConfirmPass) {
      alert("كلمة المرور الجديدة غير متطابقة مع التأكيد!");
      return;
    }

    try {
      const res = await fetch("/api/v1/approvals/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          admin_name: settingsAdminName.trim(),
          admin_email: settingsAdminUser.trim(),
          admin_new_password: settingsNewPass.trim() || undefined,
          institution_name: settingsInstName.trim(),
          dashboard_lang: settingsDashboardLang,
          gate_delete_students: settingsGateStudentDelete,
          gate_discount_limit: settingsGateDiscount,
          gate_delete_groups: settingsGateGroupDelete,
          gate_refund_fees: settingsGateRefund,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast(isEN 
          ? "All central platform settings saved permanently to the database! 💾" 
          : "تم حفظ وتثبيت جميع الإعدادات العامة والخاصة بالمنصة في قاعدة البيانات بنجاح! 💾");
        setSettingsCurrentPass("");
        setSettingsNewPass("");
        setSettingsConfirmPass("");
        if (data.admin_name) {
          setSettingsAdminName(data.admin_name);
          try { localStorage.setItem("fasaha_admin_name", data.admin_name); } catch {}
        }
        if (data.dashboard_lang) {
          try { localStorage.setItem("admin_dashboard_lang", data.dashboard_lang); } catch {}
        }
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || (isEN ? "Failed to save settings." : "تعذر حفظ الإعدادات بالخادم."));
      }
    } catch {
      showToast(isEN ? "Server connection error." : "تعذر الاتصال بالخادم لحفظ الإعدادات.");
    }
  };

  // Database Filters CRUD Handlers
  const handleCreateDbFilter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!filterCode.trim() || !filterLabelAr.trim()) return;

    try {
      const res = await fetch("/api/v1/approvals/filters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: filterCode.trim().toUpperCase(),
          label_ar: filterLabelAr.trim(),
          label_en: filterLabelEn.trim() || filterLabelAr.trim(),
          color_tag: filterColorTag,
          is_active: true,
        }),
      });

      if (res.ok) {
        showToast(isEN ? `Filter "${filterLabelAr}" added successfully!` : `تمت إضافة الفلتر "${filterLabelAr}" في قاعدة البيانات بنجاح! 🏷️`);
        setIsAddFilterModalOpen(false);
        setFilterCode("");
        setFilterLabelAr("");
        setFilterLabelEn("");
        fetchFilters();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || "تعذر إضافة الفلتر.");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم لإضافة الفلتر.");
    }
  };

  const handleUpdateDbFilter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFilter) return;

    try {
      const res = await fetch(`/api/v1/approvals/filters/${editingFilter.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: editingFilter.code.trim().toUpperCase(),
          label_ar: editingFilter.label_ar.trim(),
          label_en: editingFilter.label_en?.trim() || editingFilter.label_ar.trim(),
          color_tag: editingFilter.color_tag || "purple",
          is_active: editingFilter.is_active !== false,
        }),
      });

      if (res.ok) {
        showToast(isEN ? "Filter updated successfully!" : `تم تحديث الفلتر "${editingFilter.label_ar}" بنجاح!`);
        setEditingFilter(null);
        fetchFilters();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || "تعذر تحديث الفلتر.");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم لتحديث الفلتر.");
    }
  };

  const handleDeleteDbFilter = async (id: number, label: string) => {
    if (!confirm(isEN ? `Are you sure you want to delete filter "${label}"?` : `هل أنت متأكد من حذف الفلتر "${label}" من قاعدة البيانات؟`)) return;
    try {
      const res = await fetch(`/api/v1/approvals/filters/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast(isEN ? `Filter "${label}" deleted.` : `تم حذف الفلتر "${label}" بنجاح.`);
        fetchFilters();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || "تعذر حذف الفلتر.");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم لحذف الفلتر.");
    }
  };

  // Testimonials CRUD Handlers
  const handleCreateTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testimName.trim() || !testimComment.trim()) return;

    try {
      const res = await fetch("/api/v1/approvals/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: testimName.trim(),
          role_title: testimRole.trim() || "طالب معتمد",
          branch_city: testimCity.trim(),
          comment: testimComment.trim(),
          rating: Number(testimRating) || 5,
        }),
      });

      if (res.ok) {
        showToast(isEN ? `Review for "${testimName}" added!` : `تمت إضافة رأي الطالب "${testimName}" بنجاح! ⭐`);
        setIsAddTestimonialOpen(false);
        setTestimName("");
        setTestimRole("");
        setTestimComment("");
        fetchTestimonials();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || "تعذر إضافة رأي الطالب.");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم لإضافة رأي الطالب.");
    }
  };

  const handleUpdateTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTestimonial) return;

    try {
      const res = await fetch(`/api/v1/approvals/testimonials/${editingTestimonial.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingTestimonial),
      });

      if (res.ok) {
        showToast(isEN ? "Review updated!" : `تم تحديث رأي الطالب "${editingTestimonial.student_name}" بنجاح!`);
        setEditingTestimonial(null);
        fetchTestimonials();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || "تعذر تحديث رأي الطالب.");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم لتحديث رأي الطالب.");
    }
  };

  const handleDeleteTestimonial = async (id: number, name: string) => {
    if (!confirm(isEN ? `Delete review of "${name}"?` : `هل أنت متأكد من حذف رأي الطالب "${name}"؟`)) return;
    try {
      const res = await fetch(`/api/v1/approvals/testimonials/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast(isEN ? "Review deleted." : "تم حذف رأي الطالب بنجاح.");
        fetchTestimonials();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || "تعذر حذف رأي الطالب.");
      }
    } catch {
      showToast("تعذر الاتصال بالخادم لحذف رأي الطالب.");
    }
  };

  // Export DB Snapshot
  const handleExportBackup = () => {
    const backupData = {
      timestamp: new Date().toISOString(),
      institution: settingsInstName,
      academic_year: settingsAcademicYear,
      branches_count: branches.length,
      directors_count: directors.length,
      teachers_count: teachers.length,
      offers_count: offers.length,
      branches,
      directors,
      teachers,
      offers,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fasaha-database-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    showToast("تم توليد وتنزيل النسخة الاحتياطية لقاعدة البيانات بنجاح! 💾");
  };

  // Logout
  const handleLogout = () => {
    localStorage.clear();
    router.push("/login");
  };

  const pendingApprovalsCount = approvals.filter((a) => a.status === "pending").length;

  const filteredTeachers = teachers.filter((t) => {
    const matchesBranch = selectedBranchFilter === "ALL" || String(t.branch_id) === selectedBranchFilter;
    const matchesSearch = 
      t.full_name.toLowerCase().includes(teacherSearch.toLowerCase()) ||
      t.specialties.toLowerCase().includes(teacherSearch.toLowerCase()) ||
      (t.phone && t.phone.includes(teacherSearch));
    return matchesBranch && matchesSearch;
  });

  const isEN = settingsDashboardLang === "en";

  const adminNavItems = [
    { id: "overview", label: isEN ? "Overview & Analytics" : "الرقابة والمؤشرات العليا", icon: BarChart3 },
    { id: "directors", label: isEN ? "Branch Directors & Roles" : "مدراء الفروع والصلاحيات", icon: UserCog, badge: isEN ? "New 🔑" : "جديد 🔑" },
    { id: "branches", label: isEN ? "Campuses & Centers" : "إدارة الفروع والمدراء", icon: Building2 },
    { id: "teachers", label: isEN ? "Faculty & Teachers" : "الكادر التدريسي المعتمد", icon: Users, badge: isEN ? "Network" : "الشبكة" },
    { id: "approvals", label: isEN ? "Sensitive Operations" : "العمليات الحساسة المعلقة", icon: ShieldAlert, badge: pendingApprovalsCount > 0 ? (isEN ? `${pendingApprovalsCount} req` : `${pendingApprovalsCount} طلب`) : undefined },
    { id: "cms", label: isEN ? "Website CMS Editor" : "محرر محتوى الموقع (CMS)", icon: FileEdit, badge: "WordPress" },
    { id: "courses", label: isEN ? "Courses & Pricing" : "البرامج وعروض الأسعار", icon: Layers, badge: `${offers.length} ${isEN ? "offers" : "دورة"}` },
    { id: "inscription", label: isEN ? "Inscription Catalog & QR" : "كتالوج التسجيل والأسعار والملفات", icon: BookOpen, badge: "Live" },
    { id: "filters", label: isEN ? "Filters & Categories" : "إدارة الفلاتر والتخصصات", icon: Filter, badge: isEN ? "Live" : "حي" },
    { id: "finance", label: isEN ? "Treasury & Liquidity" : "الخزينة العامة والسيولة", icon: WalletCards },
    { id: "audit", label: isEN ? "Audit Logs & Security" : "سجل العمليات والأمان", icon: ShieldCheck },
    { id: "settings", label: isEN ? "Platform Settings" : "إعدادات المنصة والحساب", icon: Settings, badge: isEN ? "Settings" : "عامة وخاصة" },
  ];

  return (
    <div className={`min-h-screen bg-[#FDFBF9] flex flex-col lg:flex-row ${isEN ? "text-left" : "text-right"}`} dir={isEN ? "ltr" : "rtl"}>
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2.5 border border-[#F6CF57] animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Mobile & Tablet Drawer + Bottom Bar (<1024px) */}
      <PortalMobileDrawer
        title={isEN ? "General Director" : "المدير العام"}
        subtitle={isEN ? "International Language Institute" : "المعهد الدولي لتعليم اللغات • الإدارة المركزية"}
        menuItems={adminNavItems}
        activeTab={activeTab}
        onSelectTab={(id) => setActiveTab(id as AdminTab)}
        quickTabIds={["overview", "branches", "courses", "finance"]}
        dir={isEN ? "ltr" : "rtl"}
        darkTheme
        footerContent={
          <div className="space-y-2">
            <Link
              href="/"
              target="_blank"
              className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs text-purple-200 hover:bg-white/10"
            >
              <span>{isEN ? "Preview Public Site" : "معاينة الموقع"}</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-300 hover:bg-rose-950/40 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{isEN ? "Sign Out" : "تسجيل الخروج"}</span>
            </button>
          </div>
        }
      />

      {/* 1. Desktop Sidebar */}
      <aside className={`hidden lg:flex w-72 bg-[#1E0836] text-white p-6 shrink-0 flex-col justify-between ${isEN ? "border-r" : "border-l"} border-white/10 select-none h-screen sticky top-0 overflow-y-auto`}>
        <div className="space-y-6">
          <div className="flex items-center gap-3 pb-5 border-b border-white/10">
            <div className="w-11 h-11 rounded-2xl bg-[#F6CF57] text-[#2D0C4E] flex items-center justify-center shadow-lg font-black text-lg">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base font-black text-white leading-tight">{isEN ? "General Director" : "المدير العام"}</h1>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#F6CF57] text-[#2D0C4E] font-black">Admin</span>
              </div>
              <p className="text-[11px] font-bold text-purple-300">{isEN ? "International Language Institute" : "المعهد الدولي لتعليم اللغات"}</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {adminNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as AdminTab)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#F6CF57] text-[#2D0C4E] shadow-md font-black"
                      : "text-purple-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? "text-[#2D0C4E]" : "text-[#F6CF57]"}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                      isActive ? "bg-[#2D0C4E] text-[#F6CF57]" : "bg-purple-900 text-[#F6CF57]"
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-purple-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-[#F6CF57]" />
              <span>{isEN ? "Preview Public Site" : "معاينة الموقع كزائر"}</span>
            </div>
            <ExternalLink className="w-3 h-3" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-300 hover:text-rose-100 hover:bg-rose-950/40 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isEN ? "Sign Out from Big Boss Panel" : "تسجيل الخروج من لوحة Big Boss"}</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="bg-white border-b border-purple-100 px-6 sm:px-8 py-4 flex items-center justify-between shadow-2xs sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="text-sm sm:text-base font-black text-[#2D0C4E]">
              {isEN ? "Big Boss Administration Portal & Central Oversight" : "فضاء المدير العام والمشرف الأكبر (Big Boss Administration)"}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-[#2D0C4E] text-[11px] font-bold hidden sm:inline-block">
              {isEN ? "Full Central Authority & Control" : "كامل الصلاحيات والرقابة المركزية"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-left hidden sm:block">
              <div className="text-xs font-black text-[#2D0C4E]">{settingsAdminName}</div>
              <div className="text-[10px] text-gray-500 font-mono">{settingsAdminUser}</div>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] flex items-center justify-center font-black shadow-xs">
              👑
            </div>
          </div>
        </header>

        {/* Tab Body */}
        <main className="p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl space-y-6">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              
              {/* Section 5.1 Central Dashboard KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs space-y-2">
                  <div className="text-xs font-bold text-gray-500">{isEN ? "Total Network Students" : "إجمالي طلبة الشبكة الوطنية"}</div>
                  <div className="text-2xl font-black text-[#2D0C4E]">
                    {centralOverview ? centralOverview.total_students : 0} {isEN ? "Students" : "طالب"}
                  </div>
                  <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                    <span>
                      {centralOverview ? `${centralOverview.new_inscriptions_today} تسجيل جديد اليوم` : "0 تسجيل جديد اليوم"}
                    </span>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs space-y-2">
                  <div className="text-xs font-bold text-gray-500">{isEN ? "Consolidated Revenue" : "الإيرادات المحصلة المجمعة"}</div>
                  <div className="text-2xl font-black text-emerald-700 font-mono">
                    {centralOverview ? Number(centralOverview.total_revenue).toLocaleString("ar-DZ") : "0.00"} {isEN ? "DZD" : "دج"}
                  </div>
                  <div className="text-[11px] font-bold text-purple-700">
                    {centralOverview ? `تحصيل اليوم: ${Number(centralOverview.today_revenue).toLocaleString("ar-DZ")} دج` : `عبر ${branches.length} فروع معتمدة`}
                  </div>
                </div>

                <div 
                  onClick={() => setActiveTab("branches")}
                  className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs space-y-2 cursor-pointer hover:border-purple-300 transition-all"
                >
                  <div className="text-xs font-bold text-gray-500">{isEN ? "Accredited Branches" : "الفروع المعتمدة والنشطة"}</div>
                  <div className="text-2xl font-black text-[#2D0C4E]">{branches.length} {isEN ? "Campuses" : "فروع"}</div>
                  <div className="text-[11px] font-bold text-purple-700">{isEN ? "Manage Network →" : "إدارة شبكة الفروع ←"}</div>
                </div>

                <div 
                  onClick={() => setActiveTab("teachers")}
                  className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs space-y-2 cursor-pointer hover:border-purple-300 hover:shadow-md transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500">{isEN ? "Faculty & Agents" : "الأساتذة وأعوان الاستقبال"}</span>
                    <span className="text-[10px] text-purple-600 font-bold group-hover:translate-x-[-3px] transition-transform">
                      {isEN ? "View All →" : "عرض الكادر ←"}
                    </span>
                  </div>
                  <div className="text-2xl font-black text-[#2D0C4E]">
                    {centralOverview ? (centralOverview.total_teachers + centralOverview.total_agents) : teachers.length} {isEN ? "Staff" : "إطار ومؤطر"}
                  </div>
                  <div className="text-[11px] font-bold text-emerald-600">
                    {centralOverview ? `${centralOverview.total_teachers} أستاذ • ${centralOverview.total_agents} عون استقبال` : "شبكة التدريس الوطنية المعتمدة"}
                  </div>
                </div>
              </div>

              {/* Second Row: Secondary KPIs from Section 5.1 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs space-y-2">
                  <div className="text-xs font-bold text-gray-500">حجوزات 48h بانتظار الدفع</div>
                  <div className="text-2xl font-black text-amber-600 font-mono">
                    {centralOverview ? centralOverview.pending_preinscriptions : 0} <span className="text-xs font-bold text-gray-500">حجز معلق</span>
                  </div>
                  <div className="text-[11px] font-bold text-amber-700">بانتظار تأكيد شباك الاستقبال</div>
                </div>

                <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs space-y-2">
                  <div className="text-xs font-bold text-gray-500">الأفواج الدراسية النشطة</div>
                  <div className="text-2xl font-black text-[#2D0C4E] font-mono">
                    {centralOverview ? centralOverview.active_groups : 0} <span className="text-xs font-bold text-gray-500">فوج</span>
                  </div>
                  <div className="text-[11px] font-bold text-purple-700">موزعة على قاعات الفروع</div>
                </div>

                <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs space-y-2">
                  <div className="text-xs font-bold text-gray-500">الديون والاشتراكات المعلقة</div>
                  <div className="text-2xl font-black text-rose-600 font-mono">
                    {centralOverview ? Number(centralOverview.total_debts).toLocaleString("ar-DZ") : "0"} <span className="text-xs font-bold text-gray-500">دج</span>
                  </div>
                  <div className="text-[11px] font-bold text-rose-700">
                    {centralOverview ? `بذمة ${centralOverview.total_unpaid_count} طالب` : "مستحقات غير محصلة"}
                  </div>
                </div>

                <div 
                  onClick={() => setActiveTab("finance")}
                  className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs space-y-2 cursor-pointer hover:border-purple-300 transition-all"
                >
                  <div className="text-xs font-bold text-gray-500">محاضر تسليم العهدة للمدراء</div>
                  <div className="text-2xl font-black text-blue-700 font-mono">
                    {centralOverview ? centralOverview.total_transfers_count : 0} <span className="text-xs font-bold text-gray-500">محضر</span>
                  </div>
                  <div className="text-[11px] font-bold text-blue-700">
                    {centralOverview ? `المبلغ المعتمد: ${Number(centralOverview.total_transfers_amount).toLocaleString("ar-DZ")} دج` : "متابعة الخزينة والسيولة ←"}
                  </div>
                </div>
              </div>

              {/* Matrix */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-purple-100">
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-[#2D0C4E]">
                      {isEN ? "Branch Performance & Director Oversight Matrix" : "مصفوفة أداء الفروع وإشراف المدراء (بيانات حية 100%)"}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {isEN 
                        ? "Live breakdown of revenue, active students, and designated branch director per campus."
                        : "مقارنة حية للإيرادات، أعداد الطلبة، الأفواج، الأساتذة والأعوان في كل فرع من قاعدة البيانات"}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("branches")}
                    className="px-3.5 py-1.5 rounded-xl bg-purple-50 text-purple-900 text-xs font-bold hover:bg-purple-100 cursor-pointer transition-colors"
                  >
                    {isEN ? "Manage Branches →" : "إدارة الفروع التفصيلية ←"}
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className={`w-full ${isEN ? "text-left" : "text-right"} text-xs`}>
                    <thead className="bg-[#FAF5FC] text-[#2D0C4E] border-b border-purple-100">
                      <tr>
                        <th className="py-3 px-4 font-black">{isEN ? "Branch & Location" : "الفرع والمدينة"}</th>
                        <th className="py-3 px-4 font-black">{isEN ? "Supervising Director" : "المدير المشرف"}</th>
                        <th className="py-3 px-4 font-black">{isEN ? "Active Students" : "الطلبة المسجلين"}</th>
                        <th className="py-3 px-4 font-black">{isEN ? "Current Groups" : "الأفواج الجارية"}</th>
                        <th className="py-3 px-4 font-black">{isEN ? "Staff" : "الأساتذة والأعوان"}</th>
                        <th className="py-3 px-4 font-black">{isEN ? "Total Revenue" : "إجمالي الإيراد المحصل"}</th>
                        <th className="py-3 px-4 font-black">{isEN ? "Status" : "حالة الفرع"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-50">
                      {branches.map((b) => (
                        <tr key={b.id} className="hover:bg-purple-50/50 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-[#2D0C4E]">
                            <div>{b.name}</div>
                            <div className="text-[10px] text-gray-400 font-normal">{b.address}</div>
                          </td>
                          <td className="py-3.5 px-4 font-medium text-purple-900">
                            {b.director || (isEN ? "Not Assigned" : "لم يحدد بعد")}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-gray-900">
                            {b.students_count || 0} {isEN ? "students" : "طالب"}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-purple-800">
                            {b.groups_count || 0} {isEN ? "groups" : "أفواج"}
                          </td>
                          <td className="py-3.5 px-4 text-gray-700">
                            <span className="font-bold text-purple-900">{b.teachers_count || 0} أساتذة</span> • <span className="font-bold text-blue-900">{b.agents_count || 0} أعوان</span>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-black text-emerald-800">
                            {b.vault || (isEN ? "0.00 DZD" : "0.00 دج")}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                              {isEN ? "Active & Accredited" : "نشط ومعتمد"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: DIRECTORS & PERMISSIONS */}
          {activeTab === "directors" && (
            <div className="space-y-6">
              
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
                      خاصية المدير العام • حسابات وصلاحيات مدراء الفروع
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                      حفظ فوري ومزامنة تلقائية
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
                    إدارة مدراء الفروع وشبكة الصلاحيات المركزية
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
                    إضافة مدراء الفروع (مدير واحد لكل فرع)، توليد بيانات الدخول، والتحكم الفوري بصلاحياتهم مع مزامنة لحظية مع صفحة الفروع.
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => { fetchDirectors(); fetchBranches(); }}
                    className="px-3.5 py-2.5 rounded-xl border border-purple-200 text-[#2D0C4E] hover:bg-purple-50 text-xs font-black flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 text-purple-700" />
                    <span>تحديث القائمة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAddDirectorOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5 hover:bg-[#3e1269] transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة مدير فرع جديد +</span>
                  </button>
                </div>
              </div>

              {/* Add Director Modal with Branch Conflict Protection */}
              {isAddDirectorOpen && (
                <div className="p-6 rounded-3xl bg-[#FAF5FC] border border-purple-200 shadow-lg space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between pb-3 border-b border-purple-200">
                    <h3 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-[#8957BD]" />
                      <span>إضافة وتوليد حساب مدير فرع معتمد (قاعدة مدير واحد لكل فرع)</span>
                    </h3>
                    <button onClick={() => setIsAddDirectorOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleCreateDirector} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-black text-gray-700 mb-1">الاسم الكامل للمدير:</label>
                      <input
                        type="text"
                        required
                        placeholder="مثال: د. كمال بلقاسم"
                        value={dirFullName}
                        onChange={(e) => setDirFullName(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-white text-xs font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black text-gray-700 mb-1">رقم الهاتف:</label>
                      <input
                        type="text"
                        required
                        placeholder="0550 12 34 56"
                        value={dirPhone}
                        onChange={(e) => setDirPhone(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    {/* Branch Dropdown with Reservation Status Indicator */}
                    <div>
                      <label className="block text-xs font-black text-gray-700 mb-1">الفرع المشرف عليه:</label>
                      <select
                        value={dirBranchId}
                        onChange={(e) => setDirBranchId(e.target.value ? Number(e.target.value) : "")}
                        className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-white text-xs font-bold outline-none"
                      >
                        <option value="">بدون تعيين فرع حالياً</option>
                        {branches.map((b) => {
                          const isAssigned = directors.some((d) => d.branch_id === b.id);
                          const existingD = directors.find((d) => d.branch_id === b.id);
                          return (
                            <option key={b.id} value={b.id}>
                              {b.name} {isAssigned ? `⚠️ (مشرف عليه: ${existingD?.full_name} - محجوز)` : "✅ (متاح للتعيين)"}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Conflict Warning Alert */}
                    {dirBranchId && directors.some((d) => d.branch_id === Number(dirBranchId)) && (
                      <div className="sm:col-span-2 lg:col-span-3 p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                          تنبيه: هذا الفرع لديه مدير مشرف بالفعل ({directors.find((d) => d.branch_id === Number(dirBranchId))?.full_name}). لا يمكن تعيين أكثر من مدير لنفس الفرع. يرجى اختيار فرع متاح أو تعديل المدير من صفحة الفروع.
                        </span>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-black text-gray-700 mb-1">اسم المستخدم للدخول (Username):</label>
                      <input
                        type="text"
                        required
                        placeholder="director.oran"
                        value={dirUsername}
                        onChange={(e) => setDirUsername(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black text-gray-700 mb-1">كلمة المرور الابتدائية:</label>
                      <input
                        type="text"
                        required
                        placeholder="Director2025!"
                        value={dirPassword}
                        onChange={(e) => setDirPassword(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    <div className="flex items-end gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl bg-[#2D0C4E] text-[#F6CF57] text-xs font-black cursor-pointer shadow-md hover:bg-[#3e1269] transition-all"
                      >
                        حفظ وتوليد الحساب
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddDirectorOpen(false)}
                        className="px-4 py-2.5 rounded-xl bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Directors Cards */}
              <div className="space-y-6">
                {directors.length === 0 ? (
                  <div className="bg-white rounded-3xl p-10 text-center border border-purple-100 space-y-3">
                    <UserCog className="w-12 h-12 text-gray-300 mx-auto" />
                    <h3 className="font-black text-[#2D0C4E] text-base">لا يوجد مدراء فروع مسجلين حالياً</h3>
                    <p className="text-xs text-gray-500 max-w-md mx-auto">
                      يمكنك الضغط على زر &quot;إضافة مدير فرع جديد&quot; أعلاه لإنشاء أول حساب لمدير فرع.
                    </p>
                  </div>
                ) : (
                  directors.map((d) => (
                    <div key={d.id} className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm space-y-5">
                      
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-purple-100 gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] flex items-center justify-center font-black shadow-xs text-base">
                            🏢
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-black text-[#2D0C4E]">{d.full_name}</h3>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-purple-100 text-purple-900 font-bold">
                                {d.branch_name || "بدون فرع مخصص"}
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold">
                                {d.is_active ? "حساب نشط" : "معطل"}
                              </span>
                            </div>
                            <div className="text-xs text-gray-600 font-medium mt-0.5 flex items-center gap-3 flex-wrap">
                              <span>اسم المستخدم: <strong className="font-mono text-[#2D0C4E]">{d.username}</strong></span>
                              <span>•</span>
                              <span>الهاتف: <strong className="font-mono text-purple-900">{d.phone || "لم يحدد"}</strong></span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const newPass = prompt(`أدخل كلمة سر جديدة للمدير "${d.full_name}":`, "NewDirectorPass2025!");
                              if (newPass) {
                                fetch(`/api/v1/approvals/directors/accounts/${d.id}`, {
                                  method: "PUT",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ full_name: d.full_name, password: newPass }),
                                }).then(() => showToast(`تم تعيين كلمة سر جديدة للمدير ${d.full_name} بنجاح!`));
                              }
                            }}
                            className="px-3 py-1.5 rounded-xl border border-purple-200 text-purple-900 text-xs font-bold hover:bg-purple-50 cursor-pointer flex items-center gap-1.5"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-purple-600" />
                            <span>تغيير كلمة السر</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteDirector(d.id, d.full_name)}
                            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer transition-colors"
                            title="حذف حساب المدير"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Privileges Matrix */}
                      <div>
                        <div className="text-xs font-black text-[#2D0C4E] mb-3 flex items-center gap-1.5">
                          <Sliders className="w-4 h-4 text-purple-700" />
                          <span>مصفوفة الصلاحيات الممنوحة للمدير (تحديث فوري):</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          
                          <div className="p-3.5 rounded-2xl border border-purple-100 bg-[#FAF5FC] flex items-center justify-between gap-3">
                            <div>
                              <div className="text-xs font-black text-[#2D0C4E]">إدارة حسابات وكلمات سر الأساتذة</div>
                              <p className="text-[10px] text-gray-500">توليد حسابات، تعديل وتعيين كلمات مرور</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTogglePrivilege(d.id, "can_manage_teacher_passwords")}
                              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                                d.privileges?.can_manage_teacher_passwords ? "bg-emerald-600" : "bg-gray-300"
                              }`}
                            >
                              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                                d.privileges?.can_manage_teacher_passwords ? "left-1" : "right-1"
                              }`} />
                            </button>
                          </div>

                          <div className="p-3.5 rounded-2xl border border-purple-100 bg-[#FAF5FC] flex items-center justify-between gap-3">
                            <div>
                              <div className="text-xs font-black text-[#2D0C4E]">إنشاء وتعديل الأفواج التعليمية</div>
                              <p className="text-[10px] text-gray-500">إطلاق مجموعات لغوية وضبط التوقيت</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTogglePrivilege(d.id, "can_edit_create_groups")}
                              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                                d.privileges?.can_edit_create_groups ? "bg-emerald-600" : "bg-gray-300"
                              }`}
                            >
                              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                                d.privileges?.can_edit_create_groups ? "left-1" : "right-1"
                              }`} />
                            </button>
                          </div>

                          <div className="p-3.5 rounded-2xl border border-rose-100 bg-rose-50/40 flex items-center justify-between gap-3">
                            <div>
                              <div className="text-xs font-black text-rose-900">حذف وإلغاء الأفواج الدراسية</div>
                              <p className="text-[10px] text-gray-500">عملية حساسة (يوصى بحصرها في Big Boss)</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTogglePrivilege(d.id, "can_delete_groups")}
                              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                                d.privileges?.can_delete_groups ? "bg-emerald-600" : "bg-gray-300"
                              }`}
                            >
                              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                                d.privileges?.can_delete_groups ? "left-1" : "right-1"
                              }`} />
                            </button>
                          </div>

                          <div className="p-3.5 rounded-2xl border border-purple-100 bg-[#FAF5FC] flex items-center justify-between gap-3">
                            <div>
                              <div className="text-xs font-black text-[#2D0C4E]">إدارة الخزينة والسيولة النقدية</div>
                              <p className="text-[10px] text-gray-500">تحويل واستلام عهد مالية داخلية</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTogglePrivilege(d.id, "can_manage_vault")}
                              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                                d.privileges?.can_manage_vault ? "bg-emerald-600" : "bg-gray-300"
                              }`}
                            >
                              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                                d.privileges?.can_manage_vault ? "left-1" : "right-1"
                              }`} />
                            </button>
                          </div>

                          <div className="p-3.5 rounded-2xl border border-purple-100 bg-[#FAF5FC] flex items-center justify-between gap-3">
                            <div>
                              <div className="text-xs font-black text-[#2D0C4E]">إغلاق الصندوق اليومي ومطابقته</div>
                              <p className="text-[10px] text-gray-500">ختم دفاتر التحصيل وتصفية الإيرادات</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTogglePrivilege(d.id, "can_close_daily_ledger")}
                              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                                d.privileges?.can_close_daily_ledger ? "bg-emerald-600" : "bg-gray-300"
                              }`}
                            >
                              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                                d.privileges?.can_close_daily_ledger ? "left-1" : "right-1"
                              }`} />
                            </button>
                          </div>

                          <div className="p-3.5 rounded-2xl border border-purple-100 bg-[#FAF5FC] flex items-center justify-between gap-3">
                            <div>
                              <div className="text-xs font-black text-[#2D0C4E]">منح التخفيضات والخصومات</div>
                              <p className="text-[10px] text-gray-500">إعفاء جزئي للطلبة أو الشركاء</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTogglePrivilege(d.id, "can_grant_discounts")}
                              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                                d.privileges?.can_grant_discounts ? "bg-emerald-600" : "bg-gray-300"
                              }`}
                            >
                              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                                d.privileges?.can_grant_discounts ? "left-1" : "right-1"
                              }`} />
                            </button>
                          </div>

                        </div>
                      </div>

                    </div>
                  ))
                )}
              </div>

            </div>
          )}

          {/* TAB 3: BRANCHES */}
          {activeTab === "branches" && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-purple-100 gap-4">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#2D0C4E]">
                    إدارة شبكة الفروع والمدراء التنفيذيين
                  </h3>
                  <p className="text-xs text-gray-500">
                    تدشين الفروع بكامل تفاصيلها وصورها، ربطها بمدراء الفروع، وتحديث فوري للصفحة الرئيسية.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddBranchOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5 hover:bg-[#3e1269] transition-all self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>تدشين فرع جديد بالشبكة +</span>
                </button>
              </div>

              {/* Add Branch Modal */}
              {isAddBranchOpen && (
                <div className="p-6 rounded-3xl bg-[#FAF5FC] border border-purple-200 space-y-4 animate-in fade-in shadow-md">
                  <div className="flex items-center justify-between pb-3 border-b border-purple-200">
                    <h4 className="text-xs sm:text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-purple-700" />
                      <span>تدشين وتوثيق فرع جديد بالشبكة الوطنية (كامل التفاصيل)</span>
                    </h4>
                    <button onClick={() => setIsAddBranchOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleCreateBranch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">اسم الفرع الرسمي:</label>
                      <input
                        type="text"
                        required
                        placeholder="مثال: فرع البليدة - شارع باب الجزائر"
                        value={bName}
                        onChange={(e) => setBName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">الولاية / المدينة:</label>
                      <input
                        type="text"
                        required
                        placeholder="البليدة"
                        value={bCity}
                        onChange={(e) => setBCity(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">العنوان التفصيلي:</label>
                      <input
                        type="text"
                        placeholder="شارع العربي التبسي، عمارة 04"
                        value={bAddress}
                        onChange={(e) => setBAddress(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">هاتف الإدارة والاستقبال:</label>
                      <input
                        type="text"
                        placeholder="025 33 44 55"
                        value={bPhone}
                        onChange={(e) => setBPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">البريد الإلكتروني للفرع:</label>
                      <input
                        type="email"
                        placeholder="blida@fasaha.dz"
                        value={bEmail}
                        onChange={(e) => setBEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-[11px] font-black text-[#2D0C4E] mb-1">
                        {isEN ? "Google Maps URL / Location Link:" : "رابط موقع الفرع على خرائط جوجل (Google Maps Link):"}
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-purple-600 absolute right-3 top-2.5" />
                        <input
                          type="url"
                          placeholder="https://maps.app.goo.gl/... أو https://goo.gl/maps/..."
                          value={bMapsUrl}
                          onChange={(e) => setBMapsUrl(e.target.value)}
                          className="w-full pr-9 pl-3 py-2 rounded-xl border border-purple-200 bg-white text-xs font-mono font-medium outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>

                    <BranchPhotoUploader
                      value={bImageUrl}
                      onChange={setBImageUrl}
                      label="صورة واجهة الفرع (Upload Photo - تظهر بالرئيسية):"
                    />

                    {/* Director Dropdown */}
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-[11px] font-black text-[#2D0C4E] mb-1">
                        تعيين المدير المشرف من قائمة مدراء الفروع المعتمدين:
                      </label>
                      <select
                        value={bDirectorId}
                        onChange={(e) => setBDirectorId(e.target.value ? Number(e.target.value) : "")}
                        className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-white text-xs font-bold outline-none"
                      >
                        <option value="">-- اختر مدير الفرع من القائمة --</option>
                        {directors.map((d) => (
                          <option key={d.id} value={d.id}>
                            👤 {d.full_name} ({d.username}) • هاتف: {d.phone || "بدون هاتف"}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 pt-2">
                      <button
                        type="submit"
                        className="py-2.5 px-6 rounded-xl bg-[#2D0C4E] text-[#F6CF57] text-xs font-black cursor-pointer shadow-md hover:bg-[#3e1269] transition-all"
                      >
                        حفظ وتدشين الفرع رسمياً
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddBranchOpen(false)}
                        className="py-2.5 px-4 rounded-xl bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Edit Branch Modal */}
              {editingBranch && (
                <div className="p-6 rounded-3xl bg-[#FAF5FC] border border-purple-200 space-y-4 animate-in fade-in shadow-md">
                  <div className="flex items-center justify-between pb-3 border-b border-purple-200">
                    <h4 className="text-xs sm:text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                      <Edit3 className="w-4 h-4 text-purple-700" />
                      <span>تعديل كافة تفاصيل وصورة الفرع: {editingBranch.name}</span>
                    </h4>
                    <button onClick={() => setEditingBranch(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleUpdateBranch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">اسم الفرع:</label>
                      <input
                        type="text"
                        required
                        value={editingBranch.name}
                        onChange={(e) => setEditingBranch({ ...editingBranch, name: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">المدينة / الولاية:</label>
                      <input
                        type="text"
                        value={editingBranch.city || ""}
                        onChange={(e) => setEditingBranch({ ...editingBranch, city: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">العنوان التفصيلي:</label>
                      <input
                        type="text"
                        value={editingBranch.address}
                        onChange={(e) => setEditingBranch({ ...editingBranch, address: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">هاتف الإدارة:</label>
                      <input
                        type="text"
                        value={editingBranch.phone}
                        onChange={(e) => setEditingBranch({ ...editingBranch, phone: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">البريد الإلكتروني:</label>
                      <input
                        type="email"
                        value={editingBranch.email || ""}
                        onChange={(e) => setEditingBranch({ ...editingBranch, email: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-[11px] font-black text-[#2D0C4E] mb-1">
                        {isEN ? "Google Maps URL / Location Link:" : "رابط موقع الفرع على خرائط جوجل (Google Maps Link):"}
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-purple-600 absolute right-3 top-2.5" />
                        <input
                          type="url"
                          placeholder="https://maps.app.goo.gl/... أو https://goo.gl/maps/..."
                          value={editingBranch.google_maps_url || ""}
                          onChange={(e) => setEditingBranch({ ...editingBranch, google_maps_url: e.target.value })}
                          className="w-full pr-9 pl-3 py-2 rounded-xl border border-purple-200 bg-white text-xs font-mono font-medium outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>

                    <BranchPhotoUploader
                      value={editingBranch.image_url || ""}
                      onChange={(url) => setEditingBranch({ ...editingBranch, image_url: url })}
                      label="تعديل صورة الفرع (Upload Photo - بالرئيسية):"
                    />

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-[11px] font-black text-[#2D0C4E] mb-1">
                        المدير المشرف من قائمة المدراء المسجلين:
                      </label>
                      <select
                        value={editingBranch.director_id || ""}
                        onChange={(e) => setEditingBranch({ ...editingBranch, director_id: e.target.value ? Number(e.target.value) : null })}
                        className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-white text-xs font-bold outline-none"
                      >
                        <option value="">-- اختر مدير الفرع من القائمة --</option>
                        {directors.map((d) => (
                          <option key={d.id} value={d.id}>
                            👤 {d.full_name} ({d.username}) • هاتف: {d.phone || "بدون هاتف"}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 pt-2">
                      <button
                        type="submit"
                        className="py-2.5 px-6 rounded-xl bg-[#2D0C4E] text-[#F6CF57] text-xs font-black cursor-pointer shadow-md hover:bg-[#3e1269] transition-all"
                      >
                        حفظ كافة التعديلات في قاعدة البيانات
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingBranch(null)}
                        className="py-2.5 px-4 rounded-xl bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Branches Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {branches.map((b) => (
                  <div key={b.id} className="p-5 rounded-3xl border border-purple-100 bg-[#FAF5FC] space-y-3.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div className="font-black text-[#2D0C4E] text-sm sm:text-base flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-purple-700" />
                        <span>{b.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingBranch(b)}
                          className="p-1.5 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-900 cursor-pointer transition-colors"
                          title="تعديل كافة تفاصيل الفرع والمدير"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBranch(b.id, b.name)}
                          className="p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 cursor-pointer transition-colors"
                          title="حذف الفرع"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-gray-600 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>{b.address || "العنوان غير محدد"} ({b.city || "الجزائر"})</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <UserCog className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span>المدير المشرف: <strong className="text-purple-900">{b.director || "لم يعين بعد"}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>{isEN ? "Phone: " : "الهاتف: "}<strong className="font-mono">{b.phone || (isEN ? "Not Available" : "غير متوفر")}</strong></span>
                      </div>

                      {b.google_maps_url && (
                        <div className="flex items-center gap-1.5 text-[11px] text-purple-700 font-bold">
                          <MapPin className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                          <a href={b.google_maps_url} target="_blank" rel="noreferrer" className="underline hover:text-purple-900">
                            {isEN ? "View on Google Maps 📍" : "عرض الموقع على خرائط جوجل 📍"}
                          </a>
                        </div>
                      )}

                      <div className="pt-2 border-t border-purple-200/60 flex items-center justify-between">
                        <Link
                          href={`/branches/${b.id}`}
                          target="_blank"
                          className="px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 text-xs font-black flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isEN ? "Preview Public Branch Page ↗" : "معاينة صفحة الفرع والموقع ↗"}</span>
                        </Link>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                          {isEN ? "Active Campus" : "فرع معتمد"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 4: TEACHERS (مع القائمة المنسدلة للتخصصات المربوطة بالداتابايز) */}
          {activeTab === "teachers" && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-xs space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-purple-100 gap-4">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#2D0C4E]">
                    {isEN ? "Accredited Faculty & National Teachers Network" : "سجل الكادر التدريسي المعتمد وشبكة الأساتذة الوطنية"}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {isEN 
                      ? "Distribution of teachers across branches, and selection of language specialties from the live courses database."
                      : "توزيع الأساتذة عبر الفروع، وضبط التخصص اللغوي المعتمد من القائمة المنسدلة المربوطة بقاعدة بيانات الدورات."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddTeacherOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5 hover:bg-[#3e1269] transition-all self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isEN ? "Add New Teacher +" : "إضافة أستاذ جديد بالشبكة +"}</span>
                </button>
              </div>

              {/* Branch Filter Buttons */}
              <div className="space-y-2">
                <div className="text-xs font-black text-[#2D0C4E] flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-purple-700" />
                  <span>{isEN ? "Filter teachers by branch (Click branch to display):" : "تصفية الأساتذة حسب الفرع (اضغط لعرض أساتذة الفرع):"}</span>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 scrollbar-thin">
                  <button
                    type="button"
                    onClick={() => setSelectedBranchFilter("ALL")}
                    className={`px-4 py-2.5 rounded-2xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-2 ${
                      selectedBranchFilter === "ALL"
                        ? "bg-[#2D0C4E] text-[#F6CF57] shadow-md scale-102"
                        : "bg-white text-gray-700 hover:bg-purple-50 border border-purple-200"
                    }`}
                  >
                    <span>{isEN ? "✨ All Campuses" : "✨ كافة الفروع المعتمدة"}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-black ${
                      selectedBranchFilter === "ALL" ? "bg-[#F6CF57] text-[#2D0C4E]" : "bg-purple-100 text-purple-900"
                    }`}>
                      {teachers.length}
                    </span>
                  </button>

                  {branches.map((b) => {
                    const count = teachers.filter((t) => t.branch_id === b.id).length;
                    const isSelected = selectedBranchFilter === String(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBranchFilter(String(b.id))}
                        className={`px-4 py-2.5 rounded-2xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-2 ${
                          isSelected
                            ? "bg-[#2D0C4E] text-[#F6CF57] shadow-md scale-102"
                            : "bg-white text-gray-700 hover:bg-purple-50 border border-purple-200"
                        }`}
                      >
                        <Building2 className="w-3.5 h-3.5 text-purple-500" />
                        <span>{b.name}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-black ${
                          isSelected ? "bg-[#F6CF57] text-[#2D0C4E]" : "bg-purple-100 text-purple-900"
                        }`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Search */}
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-gray-400 absolute top-1/2 right-3 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="ابحث بالاسم، التخصص اللغوي أو الهاتف..."
                  value={teacherSearch}
                  onChange={(e) => setTeacherSearch(e.target.value)}
                  className="w-full pl-3 pr-9 py-2 rounded-xl bg-gray-50 border border-purple-100 text-xs font-medium text-right outline-none"
                />
              </div>

              {/* Add Teacher Modal: Specialty Dropdown Populated from Database Offers */}
              {isAddTeacherOpen && (
                <div className="p-6 rounded-3xl bg-[#FAF5FC] border border-purple-200 space-y-4 animate-in fade-in shadow-md">
                  <div className="flex items-center justify-between pb-3 border-b border-purple-200">
                    <h4 className="text-xs sm:text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                      <Users className="w-4 h-4 text-purple-700" />
                      <span>إضافة وتعيين أستاذ جديد وتحديد تخصصه من الدورات المعتمدة بالداتابايز</span>
                    </h4>
                    <button onClick={() => setIsAddTeacherOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleCreateTeacher} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">الاسم الكامل واللقب الأكاديمي:</label>
                      <input
                        type="text"
                        required
                        placeholder="مثال: د. هانز كريستيان شنايدر"
                        value={tFullName}
                        onChange={(e) => setTFullName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">رقم الهاتف:</label>
                      <input
                        type="text"
                        placeholder="0551 09 82 31"
                        value={tPhone}
                        onChange={(e) => setTPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">البريد الإلكتروني:</label>
                      <input
                        type="email"
                        placeholder="teacher@fasaha.dz"
                        value={tEmail}
                        onChange={(e) => setTEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    {/* Specialty Dropdown Populated from Offers Table */}
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-black text-[#2D0C4E] mb-1">
                        تخصص الأستاذ اللغوي (قائمة منسدلة مربوطة بعروض ودورات قاعدة البيانات):
                      </label>
                      <select
                        value={tSpecialties}
                        onChange={(e) => setTSpecialties(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs font-bold outline-none"
                      >
                        <option value="">-- اختر المسار اللغوي المعتمد --</option>
                        {offers.map((o) => (
                          <option key={o.id} value={`${o.title} (${o.levels})`}>
                            📚 {o.title} • {o.levels} • ({o.certifications})
                          </option>
                        ))}
                        <option value="custom">✏️ إدخال تخصص يدوي آخر...</option>
                      </select>

                      {tSpecialties === "custom" && (
                        <input
                          type="text"
                          required
                          placeholder="اكتب التخصص اللغوي المخصص..."
                          value={tCustomSpecialty}
                          onChange={(e) => setTCustomSpecialty(e.target.value)}
                          className="w-full mt-2 px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs font-bold outline-none"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">سعر الساعة التدريسية (دج/ساعة):</label>
                      <input
                        type="number"
                        placeholder="2800"
                        value={tPayRate}
                        onChange={(e) => setTPayRate(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">الفرع المخصص:</label>
                      <select
                        value={tBranchId}
                        onChange={(e) => setTBranchId(e.target.value ? Number(e.target.value) : "")}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold outline-none"
                      >
                        <option value="">بدون فرع حالياً</option>
                        {branches.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">اسم المستخدم للدخول:</label>
                      <input
                        type="text"
                        required
                        placeholder="h.schneider"
                        value={tUsername}
                        onChange={(e) => setTUsername(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">كلمة المرور للدخول:</label>
                      <input
                        type="text"
                        required
                        placeholder="Teacher2025!"
                        value={tPassword}
                        onChange={(e) => setTPassword(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    <div className="flex items-end gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2 rounded-xl bg-[#2D0C4E] text-[#F6CF57] text-xs font-black cursor-pointer shadow-md hover:bg-[#3e1269]"
                      >
                        اعتماد وحفظ الأستاذ
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddTeacherOpen(false)}
                        className="py-2 px-4 rounded-xl bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Edit Teacher Modal */}
              {editingTeacher && (
                <div className="p-6 rounded-3xl bg-[#FAF5FC] border border-purple-200 space-y-4 animate-in fade-in shadow-md">
                  <div className="flex items-center justify-between pb-3 border-b border-purple-200">
                    <h4 className="text-xs sm:text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                      <Edit3 className="w-4 h-4 text-purple-700" />
                      <span>تعديل تخصص وبيانات الأستاذ: {editingTeacher.full_name}</span>
                    </h4>
                    <button onClick={() => setEditingTeacher(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleUpdateTeacher} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">الاسم الكامل:</label>
                      <input
                        type="text"
                        required
                        value={editingTeacher.full_name}
                        onChange={(e) => setEditingTeacher({ ...editingTeacher, full_name: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">رقم الهاتف:</label>
                      <input
                        type="text"
                        value={editingTeacher.phone || ""}
                        onChange={(e) => setEditingTeacher({ ...editingTeacher, phone: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    {/* Edit Specialty Dropdown */}
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-black text-[#2D0C4E] mb-1">
                        تعديل التخصص اللغوي (قائمة منسدلة من قاعدة بيانات العروض):
                      </label>
                      <select
                        value={editingTeacher.specialties}
                        onChange={(e) => setEditingTeacher({ ...editingTeacher, specialties: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs font-bold outline-none"
                      >
                        <option value={editingTeacher.specialties}>الحالي: {editingTeacher.specialties}</option>
                        {offers.map((o) => (
                          <option key={o.id} value={`${o.title} (${o.levels})`}>
                            📚 {o.title} • {o.levels} • ({o.certifications})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">سعر الساعة (دج/ساعة):</label>
                      <input
                        type="number"
                        value={editingTeacher.pay_rate}
                        onChange={(e) => setEditingTeacher({ ...editingTeacher, pay_rate: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-mono font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-gray-700 mb-1">الفرع المخصص:</label>
                      <select
                        value={editingTeacher.branch_id || ""}
                        onChange={(e) => setEditingTeacher({ ...editingTeacher, branch_id: e.target.value ? Number(e.target.value) : null })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold outline-none"
                      >
                        <option value="">بدون فرع مخصص</option>
                        {branches.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-3 flex items-end gap-2 pt-2">
                      <button
                        type="submit"
                        className="py-2.5 px-6 rounded-xl bg-[#2D0C4E] text-[#F6CF57] text-xs font-black cursor-pointer shadow-md hover:bg-[#3e1269]"
                      >
                        حفظ التعديلات في قاعدة البيانات
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTeacher(null)}
                        className="py-2.5 px-4 rounded-xl bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Teachers Cards List */}
              <div className="space-y-4">
                {filteredTeachers.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl bg-purple-50/50 border border-purple-100 text-gray-500 text-xs font-bold">
                    لا يوجد أساتذة مسجلين في هذا الفرع حالياً. اضغط على &quot;إضافة أستاذ جديد بالشبكة&quot; لإضافة أول أستاذ.
                  </div>
                ) : (
                  filteredTeachers.map((t) => {
                    const branchName = branches.find((b) => b.id === t.branch_id)?.name || "فرع غير مخصص";
                    return (
                      <div key={t.id} className="p-5 rounded-3xl border border-purple-100 bg-[#FAF5FC] flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-xs transition-shadow">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-800 to-[#2D0C4E] text-[#F6CF57] flex items-center justify-center font-black text-base shadow-xs shrink-0">
                            👨‍🏫
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-black text-[#2D0C4E] text-sm sm:text-base">{t.full_name}</h4>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-100 text-[#2D0C4E] font-bold">
                                {t.username}
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                                نشط ومعتمد
                              </span>
                            </div>
                            <div className="text-xs text-gray-600 mt-1 space-y-0.5">
                              <div>📚 التخصص المعتمد: <strong className="text-purple-900 font-bold">{t.specialties}</strong></div>
                              <div className="flex items-center gap-3 text-[11px] text-gray-500 flex-wrap">
                                <span>🏢 الفرع: <strong className="text-[#2D0C4E]">{branchName}</strong></span>
                                <span>•</span>
                                <span>📞 الهاتف: <strong className="font-mono text-gray-700">{t.phone || "غير متوفر"}</strong></span>
                                <span>•</span>
                                <span>💰 الأجر: <strong className="font-mono text-emerald-800 font-bold">{t.pay_rate} دج/ساعة</strong></span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end md:self-center">
                          <button
                            type="button"
                            onClick={() => handleOpenTeacherCred(t)}
                            className="px-3 py-1.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-[#2D0C4E] text-[#2D0C4E] hover:text-[#F6CF57] text-xs font-black cursor-pointer flex items-center gap-1.5 transition-colors"
                            title={isEN ? "Manage Login Credentials" : "تعديل اسم المستخدم وكلمة السر"}
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>{isEN ? "Login Credentials" : "معلومات الدخول"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditingTeacher(t)}
                            className="p-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 cursor-pointer transition-colors"
                            title="تعديل تخصص وبيانات الأستاذ"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteTeacher(t.id, t.full_name)}
                            className="p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 cursor-pointer transition-colors"
                            title="حذف الأستاذ من الكادر"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

            </div>
          )}

          {/* TAB 5: APPROVALS */}
          {activeTab === "approvals" && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-purple-100">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#2D0C4E]">
                    {isEN ? "Big Boss Sensitive Operations Approval Gate" : "بوابة موافقات المدير العام على العمليات الحساسة"}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {isEN 
                      ? "Review refund requests, student deletions, and group removals submitted by branch directors."
                      : "مراجعة طلبات استرداد الرسوم، حذف الطلبة أو تفكيك الأفواج المرفوعة من مدراء المراكز"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchApprovals}
                  className="px-3.5 py-1.5 rounded-xl border border-purple-200 text-xs font-bold hover:bg-purple-50 text-[#2D0C4E] flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-purple-700" />
                  <span>{isEN ? "Refresh Requests" : "تحديث الطلبات"}</span>
                </button>
              </div>

              {approvals.length === 0 ? (
                <div className="text-center py-10 text-gray-500 text-xs font-bold space-y-2">
                  <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto" />
                  <div>
                    {isEN 
                      ? "No pending sensitive operations. All branch operations running normally within assigned privileges."
                      : "لا توجد عمليات حساسة معلقة حالياً. جميع الفروع تعمل ضمن الصلاحيات المعتمدة."}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {approvals.map((req) => (
                    <div
                      key={req.id}
                      className={`p-5 rounded-2xl border transition-all ${
                        req.status === "pending"
                          ? "bg-amber-50/50 border-amber-200 shadow-xs"
                          : req.status === "approved"
                          ? "bg-emerald-50/30 border-emerald-100"
                          : "bg-rose-50/30 border-rose-100"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                            req.status === "pending"
                              ? "bg-amber-200 text-amber-900 animate-pulse"
                              : req.status === "approved"
                              ? "bg-emerald-200 text-emerald-900"
                              : "bg-rose-200 text-rose-900"
                          }`}>
                            {req.status === "pending" 
                              ? (isEN ? "Pending Big Boss Approval" : "قيد انتظار موافقة Big Boss") 
                              : req.status === "approved" 
                              ? (isEN ? "Approved & Executed" : "تمت الموافقة والاعتماد") 
                              : (isEN ? "Rejected" : "تم الرفض")}
                          </span>
                          <span className="font-black text-[#2D0C4E] text-xs">
                            {req.action_type}
                          </span>
                          <span className="text-[11px] font-mono text-gray-400">
                            #{req.id}
                          </span>
                        </div>

                        <span className="text-[10px] font-mono text-gray-400">
                          {req.created_at}
                        </span>
                      </div>

                      <div className="py-3 text-xs space-y-1">
                        <div>الفرع ومقدم الطلب: <strong className="text-purple-900">{req.branch_name}</strong> • <strong>{req.requested_by}</strong></div>
                        <div>العنصر المستهدف: <strong className="text-[#2D0C4E]">{req.target_item}</strong></div>
                        {req.details && <div className="text-gray-600">التفاصيل: {req.details}</div>}
                        <div className="text-amber-900 font-bold bg-amber-100/70 p-2 rounded-xl mt-1 text-[11px]">
                          السبب المرفوع: {req.reason}
                        </div>
                      </div>

                      {req.status === "pending" ? (
                        <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                          <button
                            type="button"
                            onClick={() => handleReviewApproval(req.id, "approved")}
                            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>موافقة واعتماد فوري</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReviewApproval(req.id, "rejected")}
                            className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>رفض العملية</span>
                          </button>
                        </div>
                      ) : (
                        <div className="pt-2 text-[11px] text-gray-500 font-medium">
                          راجعها: {req.reviewed_by} • {req.review_note}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: CMS (محرر محتوى الموقع مع تعديل الاوفرز والفروع) */}
          {activeTab === "cms" && (
            <div className="space-y-6">
              
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
                      نظام إدارة المحتوى المركزي (CMS)
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                      مربوط مباشرة بقاعدة البيانات الحية
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
                    محرر محتوى وعروض الصفحة الرئيسية (WordPress Style)
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
                    التحكم في نصوص الموقع، بطاقات العروض والأسعار، وصور وبيانات المراكز والفروع المعروضة للزوار.
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-[#FAF5FC] p-1.5 rounded-2xl border border-purple-100 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setCmsSubTab("header_footer")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      cmsSubTab === "header_footer" ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs" : "text-gray-600 hover:text-[#2D0C4E]"
                    }`}
                  >
                    {isEN ? "Header, Footer & Contact" : "الهيدر والفوتر والاتصال"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCmsSubTab("videos")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      cmsSubTab === "videos" ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs" : "text-gray-600 hover:text-[#2D0C4E]"
                    }`}
                  >
                    {isEN ? "Home Videos (3 Clips)" : "فيديوهات الرئيسية (3 مقاطع) 🎬"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCmsSubTab("offers")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      cmsSubTab === "offers" ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs" : "text-gray-600 hover:text-[#2D0C4E]"
                    }`}
                  >
                    {isEN ? `Course Offers (${offers.length})` : `عروض ودورات الرئيسية (${offers.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCmsSubTab("branches")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      cmsSubTab === "branches" ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs" : "text-gray-600 hover:text-[#2D0C4E]"
                    }`}
                  >
                    {isEN ? `Branch Campuses (${branches.length})` : `صور ومراكز الفروع (${branches.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCmsSubTab("testimonials")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      cmsSubTab === "testimonials" ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs" : "text-gray-600 hover:text-[#2D0C4E]"
                    }`}
                  >
                    {isEN ? `Student Testimonials (${testimonials.length})` : `آراء وشهادات الطلاب (${testimonials.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCmsSubTab("certifications")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      cmsSubTab === "certifications" ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs" : "text-gray-600 hover:text-[#2D0C4E]"
                    }`}
                  >
                    {isEN ? `Certifications (${certsList.length})` : `الشهادات والاعتمادات (${certsList.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCmsSubTab("text")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      cmsSubTab === "text" ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs" : "text-gray-600 hover:text-[#2D0C4E]"
                    }`}
                  >
                    {isEN ? "Texts & Branding" : "النصوص والهوية"}
                  </button>
                </div>
              </div>

              {/* CMS SUBTAB: HEADER, FOOTER & CONTACT */}
              {cmsSubTab === "header_footer" && (
                <form onSubmit={handleSaveCMS} className="space-y-6">
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
                          {isEN ? "Header & Footer Central CMS" : "إدارة الهيدر والفوتر والاتصال المركزي"}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                          {isEN ? "Live Database Synced" : "مربوط بقاعدة البيانات والفوتر الحي"}
                        </span>
                      </div>
                      <h3 className="font-black text-[#2D0C4E] text-base sm:text-lg">
                        {isEN ? "Global Header, Footer & Contact Information" : "تخصيص الهيدر العلوي، أرقام الاتصال، وتذييل الموقع (الفوتر)"}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {isEN
                          ? "Configure the top announcement ticker, hotline, WhatsApp, email, reception hours, brand name/slogan, footer mission text, and copyright."
                          : "التحكم في شريط الإعلانات العاجل أعلى الصفحة، أرقام الخط الساخن والواتساب، ساعات العمل والاستقبال، نصوص الهيدر، والفوتر ونبذة المعهد."}
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-2 self-start sm:self-auto transition-all"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSaving ? (isEN ? "Saving..." : "جاري الحفظ...") : (isEN ? "Save & Publish Changes" : "حفظ ونشر التعديلات بالداتابايز")}</span>
                    </button>
                  </div>

                  {/* Header & Announcement Section */}
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs space-y-4">
                    <h3 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                      <Megaphone className="w-4 h-4 text-[#F6CF57]" />
                      <span>{isEN ? "Top Header & Announcement Bar Settings" : "إعدادات الهيدر وشريط الإعلانات العاجل وبيانات الاتصال"}</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="md:col-span-2">
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Urgent Announcement Ticker Text:" : "نص شريط الأخبار والإعلانات العاجلة أعلى الصفحة (Ticker):"}
                        </label>
                        <input
                          type="text"
                          value={content.ticker_text}
                          onChange={(e) => setContent({ ...content, ticker_text: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900 outline-none"
                          placeholder="مثال: تسجيلات دورات فيفري 2025 مفتوحة الآن! تخفيض 15% على امتحانات Goethe و IELTS"
                        />
                      </div>

                      <div>
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Institute Name (Header Title):" : "اسم المعهد بالهيدر (العنوان الرئيسي):"}
                        </label>
                        <input
                          type="text"
                          value={content.institute_name}
                          onChange={(e) => setContent({ ...content, institute_name: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Brand Slogan (Header Subtitle):" : "شعار المعهد بالهيدر (العنوان الفرعي):"}
                        </label>
                        <input
                          type="text"
                          value={content.institute_slogan}
                          onChange={(e) => setContent({ ...content, institute_slogan: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Hotline / Reception Phone:" : "رقم الخط الساخن / هاتف الاستقبال الموحد (يظهر بالهيدر والفوتر):"}
                        </label>
                        <input
                          type="text"
                          value={content.phone}
                          onChange={(e) => setContent({ ...content, phone: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-mono font-bold text-gray-900 outline-none"
                          placeholder="+213 (0) 23 45 67 89"
                        />
                      </div>

                      <div>
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Official WhatsApp Number:" : "رقم الواتساب الرسمي (WhatsApp Business):"}
                        </label>
                        <input
                          type="text"
                          value={content.whatsapp}
                          onChange={(e) => setContent({ ...content, whatsapp: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-mono font-bold text-gray-900 outline-none"
                          placeholder="+213 550 12 34 56"
                        />
                      </div>

                      <div>
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Official Inquiries Email:" : "البريد الإلكتروني الرسمي للاستفسارات والتسجيل:"}
                        </label>
                        <input
                          type="email"
                          value={content.email}
                          onChange={(e) => setContent({ ...content, email: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-mono font-bold text-gray-900 outline-none"
                          placeholder="contact@fasaha-algeria.com"
                        />
                      </div>

                      <div>
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Reception & Working Hours:" : "ساعات العمل والاستقبال (الهيدر والفوتر):"}
                        </label>
                        <input
                          type="text"
                          value={content.working_hours}
                          onChange={(e) => setContent({ ...content, working_hours: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900 outline-none"
                          placeholder="السبت - الخميس: 08:30 - 17:30"
                        />
                      </div>

                      <div>
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Header Registration Button Text (CTA):" : "نص زر التسجيل بالهيدر (CTA Button):"}
                        </label>
                        <input
                          type="text"
                          value={content.hero_primary_btn}
                          onChange={(e) => setContent({ ...content, hero_primary_btn: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900 outline-none"
                          placeholder="حجز مقعد أكاديمي"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Footer Settings Section */}
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs space-y-4">
                    <h3 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#F6CF57]" />
                      <span>{isEN ? "Footer Content & Copyright Settings" : "إعدادات نصوص ورسالة الفوتر (تذييل الموقع)"}</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="md:col-span-2">
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Footer About & Mission Statement:" : "نبذة ورسالة المعهد أسفل الفوتر (العمود الأول):"}
                        </label>
                        <textarea
                          rows={3}
                          value={content.footer_desc || ""}
                          onChange={(e) => setContent({ ...content, footer_desc: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-medium text-gray-900 outline-none"
                          placeholder="مؤسسة تعليمية رائدة متخصصة في تدريس اللغات الحية والإعداد المعتمد للامتحانات الدولية..."
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Footer Copyright Notice:" : "نص حقوق الملكية والنشر أسفل الفوتر:"}
                        </label>
                        <input
                          type="text"
                          value={content.footer_copyright || ""}
                          onChange={(e) => setContent({ ...content, footer_copyright: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900 outline-none"
                          placeholder="© 2025 معهد الفصاحة للغات الحية. جميع الحقوق محفوظة."
                        />
                      </div>
                    </div>
                  </div>

                  {/* Database Live Branches Integration in Footer Card */}
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-purple-50">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black">
                            {isEN ? "Live DB Synced" : "ربط مباشر بالداتابايز الحية"}
                          </span>
                          <span className="text-xs font-bold text-gray-400">
                            {isEN ? `${branches.length} Active Campuses` : `${branches.length} مراكز مفعلة بالفوتر`}
                          </span>
                        </div>
                        <h4 className="font-black text-[#2D0C4E] text-sm">
                          {isEN ? "Dynamic Footer Campuses (Column 2 in Public Website)" : "فروع ومقرات المعهد المعروضة ديناميكياً في فوتر الموقع (العمود 2)"}
                        </h4>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {isEN
                            ? "All branches registered in the database are automatically rendered in the website footer with direct links to each branch's dedicated detail page and Google Maps location."
                            : "يتم جلب هذه الفروع وعناوينها وأرقام هواتفها تلقائياً من قاعدة البيانات الحية وتظهر في فوتر كافة صفحات الموقع مع روابط مباشرة لصفحة تفاصيل وموقع كل فرع."}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setCmsSubTab("branches")}
                        className="px-4 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 text-xs font-bold cursor-pointer transition-colors shrink-0"
                      >
                        {isEN ? "Manage Branches & Photos →" : "إدارة صور وتفاصيل الفروع ←"}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                      {branches.map((b) => (
                        <div key={b.id} className="p-3.5 rounded-2xl border border-purple-100 bg-[#FAF5FC] space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-black text-[#2D0C4E]">{b.name}</span>
                            <span className="px-2 py-0.5 rounded-full bg-purple-200 text-purple-900 font-bold text-[10px]">
                              {b.city}
                            </span>
                          </div>
                          <div className="text-gray-600 text-[11px] flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-purple-600 shrink-0" />
                            <span className="truncate">{b.address || (isEN ? "Central Campus" : "المقر الرئيسي")}</span>
                          </div>
                          {b.phone && (
                            <div className="text-gray-500 font-mono text-[10px] flex items-center gap-1">
                              <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span>{b.phone}</span>
                            </div>
                          )}
                          <div className="pt-1.5 border-t border-purple-100/60 flex items-center justify-between text-[10px] font-bold">
                            <span className="text-purple-700">الرابط بالفوتر:</span>
                            <span className="font-mono text-gray-400">/branches/{b.id}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Save Button */}
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-7 py-3 rounded-2xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black text-xs sm:text-sm shadow-md cursor-pointer flex items-center gap-2 transition-all"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSaving ? (isEN ? "Saving..." : "جاري الحفظ...") : (isEN ? "Save & Publish All Header/Footer Settings" : "حفظ ونشر جميع إعدادات الهيدر والفوتر")}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* CMS SUBTAB: HOME VIDEOS SHOWCASE (فيديوهات الصفحة الرئيسية) */}
              {cmsSubTab === "videos" && (
                <form onSubmit={handleSaveCMS} className="space-y-6">
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
                        {isEN ? "Home Page Video Showcase" : "معرض الفيديوهات بالصفحة الرئيسية"}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                        {isEN ? "3 Responsive Players" : "3 مشغلات متجاوبة لجميع الشاشات"}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-black text-[#2D0C4E] flex items-center gap-2">
                      <Video className="w-5 h-5 text-purple-700" />
                      <span>عناوين وروابط الفيديوهات المعروضة في الصفحة الرئيسية</span>
                    </h3>
                    <p className="text-xs text-gray-500">
                      يمكنك هنا تعديل العنوان الرئيسي والفرعي لقسم الفيديوهات، ووضع روابط المقاطع (روابط YouTube عادية، Vimeo، أو Facebook) وسيتم تحويلها وعرضها تلقائياً بشكل متجاوب وسلس.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-3 border-t border-purple-50">
                      <div className="md:col-span-2">
                        <label className="block font-black text-gray-700 mb-1">العنوان الرئيسي لقسم الفيديوهات:</label>
                        <input
                          type="text"
                          value={content.home_videos_title || ""}
                          onChange={(e) => setContent({ ...content, home_videos_title: e.target.value })}
                          placeholder="مثال: أفواج صغيرة ومتابعة فردية لكل متعلم"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-black text-[#2D0C4E]"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block font-black text-gray-700 mb-1">الوصف الفرعي لقسم الفيديوهات:</label>
                        <input
                          type="text"
                          value={content.home_videos_subtitle || ""}
                          onChange={(e) => setContent({ ...content, home_videos_subtitle: e.target.value })}
                          placeholder="مثال: عدد محدود في كل فوج، حصص دعم، وتقارير حضور دورية..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-medium text-gray-800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 3 Video Cards Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    
                    {/* Video 1 */}
                    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-purple-100 shadow-xs space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-purple-50">
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 text-xs font-black">
                          الفيديو 1 (الأول) 🎬
                        </span>
                        <Play className="w-4 h-4 text-purple-700" />
                      </div>

                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="block font-bold text-gray-700 mb-1">عنوان الفيديو 1:</label>
                          <input
                            type="text"
                            value={content.home_video_1_title || ""}
                            onChange={(e) => setContent({ ...content, home_video_1_title: e.target.value })}
                            placeholder="مقتطفات من الحصص التفاعلية..."
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-gray-700 mb-1">رابط الفيديو (YouTube / Vimeo / Video URL):</label>
                          <input
                            type="url"
                            value={content.home_video_1_url || ""}
                            onChange={(e) => setContent({ ...content, home_video_1_url: e.target.value })}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white font-mono text-purple-900 font-bold"
                          />
                        </div>

                        <div className="p-2.5 rounded-xl bg-purple-50 text-[11px] text-purple-900 font-medium">
                          يدعم روابط يوتيوب العادية ويقوم بتضمينها تلقائياً بدون إعلانات مزعجة.
                        </div>
                      </div>
                    </div>

                    {/* Video 2 */}
                    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-purple-100 shadow-xs space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-purple-50">
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 text-xs font-black">
                          الفيديو 2 (الأوسط) 📺
                        </span>
                        <Play className="w-4 h-4 text-purple-700" />
                      </div>

                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="block font-bold text-gray-700 mb-1">عنوان الفيديو 2:</label>
                          <input
                            type="text"
                            value={content.home_video_2_title || ""}
                            onChange={(e) => setContent({ ...content, home_video_2_title: e.target.value })}
                            placeholder="تغطية إعلامية وتتويج الطلاب..."
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-gray-700 mb-1">رابط الفيديو (YouTube / Vimeo / Video URL):</label>
                          <input
                            type="url"
                            value={content.home_video_2_url || ""}
                            onChange={(e) => setContent({ ...content, home_video_2_url: e.target.value })}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white font-mono text-purple-900 font-bold"
                          />
                        </div>

                        <div className="p-2.5 rounded-xl bg-purple-50 text-[11px] text-purple-900 font-medium">
                          متوافق مع الهواتف الذكية والأجهزة اللوحية والحواسيب 100%.
                        </div>
                      </div>
                    </div>

                    {/* Video 3 */}
                    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-purple-100 shadow-xs space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-purple-50">
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 text-xs font-black">
                          الفيديو 3 (الثالث) 🏆
                        </span>
                        <Play className="w-4 h-4 text-purple-700" />
                      </div>

                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="block font-bold text-gray-700 mb-1">عنوان الفيديو 3:</label>
                          <input
                            type="text"
                            value={content.home_video_3_title || ""}
                            onChange={(e) => setContent({ ...content, home_video_3_title: e.target.value })}
                            placeholder="حفل توزيع الشهادات والاعتمادات..."
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-gray-700 mb-1">رابط الفيديو (YouTube / Vimeo / Video URL):</label>
                          <input
                            type="url"
                            value={content.home_video_3_url || ""}
                            onChange={(e) => setContent({ ...content, home_video_3_url: e.target.value })}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white font-mono text-purple-900 font-bold"
                          />
                        </div>

                        <div className="p-2.5 rounded-xl bg-purple-50 text-[11px] text-purple-900 font-medium">
                          يتم الحفظ مباشرة في قاعدة بيانات المنصة ومزامنتها لحظياً.
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Save Button */}
                  <div className="flex justify-end pt-3">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-7 py-3 rounded-2xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black text-xs sm:text-sm shadow-md cursor-pointer flex items-center gap-2 transition-all"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSaving ? (isEN ? "Saving..." : "جاري الحفظ...") : (isEN ? "Save & Publish Home Videos" : "حفظ ونشر فيديوهات الصفحة الرئيسية 🎬")}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* CMS SUBTAB: OFFERS & COURSES */}
              {cmsSubTab === "offers" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                    <div>
                      <h3 className="font-black text-[#2D0C4E] text-base">بطاقات عروض ودورات الصفحة الرئيسية المعتمدة</h3>
                      <p className="text-xs text-gray-500">أي تعديل أو إضافة هنا ينعكس فورياً في بطاقات العروض الـ 6 وفي قائمة تخصصات الأساتذة</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAddFilterModalOpen(true)}
                        className="px-3.5 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <Filter className="w-4 h-4 text-purple-700" />
                        <span>إضافة عنصر فلترة / لغة +</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsAddOfferOpen(true)}
                        className="px-4 py-2 rounded-xl bg-[#2D0C4E] text-[#F6CF57] text-xs font-black shadow-md cursor-pointer flex items-center gap-1.5 hover:bg-[#3e1269]"
                      >
                        <Plus className="w-4 h-4" />
                        <span>إضافة دورة / عرض جديد +</span>
                      </button>
                    </div>
                  </div>

                  {/* Offers Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {offers.map((o) => (
                      <div key={o.id} className="p-5 rounded-3xl border border-purple-100 bg-[#FAF5FC] space-y-3 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px]">
                              {o.levels}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 font-mono text-[10px]">
                              {o.certifications}
                            </span>
                          </div>
                          <h4 className="font-black text-[#2D0C4E] text-sm mb-1.5">{o.title}</h4>
                          <p className="text-xs text-gray-600 line-clamp-2">{o.description}</p>
                        </div>

                        <div className="pt-3 border-t border-purple-200/60 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-gray-500 block">تكلفة الدورة:</span>
                            <span className="font-mono font-black text-emerald-800 text-sm">
                              {Number(o.price_da).toLocaleString()} دج
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingOffer(o)}
                              className="p-1.5 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-900 cursor-pointer"
                              title="تعديل بيانات الدورة"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteOffer(o.id, o.title)}
                              className="p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 cursor-pointer"
                              title="حذف الدورة"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CMS SUBTAB: BRANCHES PHOTOS & DETAILS */}
              {cmsSubTab === "branches" && (
                <div className="space-y-5">
                  <div className="pb-3 border-b border-purple-100">
                    <h3 className="font-black text-[#2D0C4E] text-base">صور وتفاصيل مراكز وفروع الصفحة الرئيسية</h3>
                    <p className="text-xs text-gray-500">يمكنك تعديل صورة وعنوان كل مركز بالصفحة الرئيسية مباشرة وحفظها بقاعدة البيانات</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {branches.map((b) => (
                      <div key={b.id} className="p-5 rounded-3xl border border-purple-100 bg-[#FAF5FC] space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-black text-[#2D0C4E] text-sm">{b.name}</h4>
                          <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 text-[10px] font-bold">
                            {b.city || "الجزائر"}
                          </span>
                        </div>

                        <BranchPhotoUploader
                          value={b.image_url || ""}
                          onChange={(newUrl) => {
                            setBranches(branches.map(x => x.id === b.id ? { ...x, image_url: newUrl } : x));
                          }}
                          label="رفع وتحديث صورة واجهة المركز (Upload Photo):"
                        />

                        <button
                          type="button"
                          onClick={() => {
                            fetch(`/api/v1/approvals/branches/${b.id}`, {
                              method: "PUT",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify(b),
                            }).then(() => showToast(`تم تحديث صورة وبيانات فرع "${b.name}" بنجاح! ✅`));
                          }}
                          className="w-full py-2 rounded-xl bg-[#2D0C4E] text-[#F6CF57] text-xs font-black cursor-pointer shadow-xs hover:bg-[#3e1269]"
                        >
                          حفظ تحديث صورة الفرع
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CMS SUBTAB: TEXT & BRANDING */}
              {cmsSubTab === "text" && (
                <form onSubmit={handleSaveCMS} className="space-y-6">
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs space-y-4">
                    <h3 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#F6CF57]" />
                      <span>الهوية الرسمية وشريط الأخبار العاجلة</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-black text-gray-700 mb-1">اسم المؤسسة والمعهد:</label>
                        <input
                          type="text"
                          value={content.institute_name}
                          onChange={(e) => setContent({ ...content, institute_name: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900"
                        />
                      </div>

                      <div>
                        <label className="block font-black text-gray-700 mb-1">الشعار الأكاديمي المعتمد:</label>
                        <input
                          type="text"
                          value={content.institute_slogan}
                          onChange={(e) => setContent({ ...content, institute_slogan: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block font-black text-gray-700 mb-1">نص شريط الإعلانات العاجل أعلى الصفحة (Ticker):</label>
                        <input
                          type="text"
                          value={content.ticker_text}
                          onChange={(e) => setContent({ ...content, ticker_text: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs space-y-4">
                    <h3 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                      <Crown className="w-4 h-4 text-[#F6CF57]" />
                      <span>الواجهة الترحيبية الرئيسية (Hero Section)</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-black text-gray-700 mb-1">العنوان الرئيسي الكبير:</label>
                        <input
                          type="text"
                          value={content.hero_title}
                          onChange={(e) => setContent({ ...content, hero_title: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900"
                        />
                      </div>

                      <div>
                        <label className="block font-black text-gray-700 mb-1">شارة التميز بالأعلى (Badge):</label>
                        <input
                          type="text"
                          value={content.hero_badge}
                          onChange={(e) => setContent({ ...content, hero_badge: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block font-black text-gray-700 mb-1">الوصف الترحيبي الفرعي:</label>
                        <textarea
                          rows={2}
                          value={content.hero_subtitle}
                          onChange={(e) => setContent({ ...content, hero_subtitle: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-medium text-gray-900"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-3 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] font-black text-xs sm:text-sm shadow-md cursor-pointer flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSaving ? (isEN ? "Saving..." : "جاري الحفظ...") : (isEN ? "Save & Publish Changes" : "حفظ ونشر التعديلات النصية")}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* CMS SUBTAB: TESTIMONIALS */}
              {cmsSubTab === "testimonials" && (
                <div className="space-y-6">
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
                          {isEN ? "Student Testimonials Management" : "إدارة آراء وتقييمات الطلاب"}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                          {isEN ? "Live DB Synced" : "مربوط بالداتابايز الحية"}
                        </span>
                      </div>
                      <h3 className="font-black text-[#2D0C4E] text-base sm:text-lg">
                        {isEN ? "Homepage Student Reviews & Success Stories" : "آراء وشهادات خريجي وطلاب معهد الفصاحة"}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {isEN
                          ? "Add, edit, or delete genuine student testimonials displayed in the homepage reviews section. All changes are stored permanently in the database."
                          : "تحكم كامل بالإضافة والتعديل والحذف لآراء وتقييمات الطلاب المعروضة في قسم آراء الطلاب بالصفحة الرئيسية."}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setTestimName("");
                        setTestimRole("");
                        setTestimCity("الجزائر العاصمة");
                        setTestimComment("");
                        setTestimRating(5);
                        setIsAddTestimonialOpen(true);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5 self-start sm:self-auto transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isEN ? "Add Student Review +" : "إضافة رأي طالب جديد +"}</span>
                    </button>
                  </div>

                  {/* Testimonials Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {testimonials.map((t) => (
                      <div key={t.id} className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs hover:border-purple-300 transition-all flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] flex items-center justify-center font-black text-sm">
                                {t.student_name.slice(0, 1)}
                              </div>
                              <div>
                                <h4 className="font-black text-[#2D0C4E] text-sm">{t.student_name}</h4>
                                <div className="text-[11px] font-bold text-purple-700">{t.role_title}</div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setEditingTestimonial(t)}
                                className="p-1.5 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-900 cursor-pointer transition-colors"
                                title={isEN ? "Edit Review" : "تعديل الرأي"}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTestimonial(t.id, t.student_name)}
                                className="p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 cursor-pointer transition-colors"
                                title={isEN ? "Delete Review" : "حذف الرأي"}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= (t.rating || 5)
                                    ? "fill-[#F6CF57] text-[#F6CF57]"
                                    : "fill-gray-200 text-gray-200"
                                }`}
                              />
                            ))}
                            <span className="text-[11px] font-bold text-gray-400 mr-1.5">
                              ({t.rating || 5}/5)
                            </span>
                          </div>

                          <p className="text-xs text-gray-700 leading-relaxed font-medium bg-[#FAF5FC] p-3 rounded-2xl border border-purple-50 italic">
                            &ldquo;{t.comment}&rdquo;
                          </p>
                        </div>

                        <div className="pt-2 border-t border-purple-50 flex items-center justify-between text-[11px] text-gray-500 font-bold">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-purple-600" />
                            <span>{t.branch_city || (isEN ? "Algiers" : "الجزائر")}</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                            {isEN ? "Verified Student" : "طالب معتمد"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CMS SUBTAB: CERTIFICATIONS (Dynamic DB CRUD) */}
              {cmsSubTab === "certifications" && (
                <div className="space-y-6">
                  {/* Top Bar */}
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
                          {isEN ? "Accredited Certifications Management" : "إدارة الشهادات والاعتمادات الدولية"}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                          {isEN ? `Live Synced (${certsList.length} Active)` : `مربوط بالداتابايز الحية (${certsList.length} شهادة)`}
                        </span>
                      </div>
                      <h3 className="font-black text-[#2D0C4E] text-base sm:text-lg">
                        {isEN ? "Accredited International Diplomas & Exam Centers" : "الشهادات والاعتمادات الدولية المعروضة للزوار بالصفحة الرئيسية"}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {isEN
                          ? "Add, edit, or remove official language certifications (IELTS, TOEFL, Goethe, DELF, DELE, TÖMER) displayed on the homepage. Changes persist permanently in the database."
                          : "إضافة وتعديل وحذف الشهادات الدولية المعروضة بقسم الاعتمادات في الصفحة الرئيسية ومزامنتها مباشرة مع قاعدة البيانات."}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          setCertCode("");
                          setCertTitle("");
                          setCertLang("اللغة الإنجليزية");
                          setCertAuthority("");
                          setCertRecognition("");
                          setCertScore("");
                          setCertDesc("");
                          setIsAddCertOpen(true);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5 transition-all"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{isEN ? "Add Certification +" : "إضافة شهادة معتمدة جديدة +"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleSaveCMS(undefined, { certs_list: certsList })}
                        className="px-4 py-2.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-950 font-black text-xs shadow-xs cursor-pointer flex items-center gap-1.5 transition-all"
                      >
                        <Save className="w-4 h-4 text-purple-800" />
                        <span>{isSaving ? (isEN ? "Saving..." : "جاري النشر...") : (isEN ? "Publish Certifications" : "حفظ ونشر الشهادات")}</span>
                      </button>
                    </div>
                  </div>

                  {/* Section Title & Subtitle in Homepage */}
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs space-y-4">
                    <h3 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#F6CF57]" />
                      <span>{isEN ? "Section Header Titles on Homepage" : "عنوان ومقدمة قسم الشهادات بالصفحة الرئيسية"}</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Section Main Title:" : "عنوان القسم بالصفحة الرئيسية:"}
                        </label>
                        <input
                          type="text"
                          value={content.certs_title || ""}
                          onChange={(e) => setContent({ ...content, certs_title: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900 outline-none"
                          placeholder="شهادات دولية معتمدة ومراكز امتحانات رسمية"
                        />
                      </div>

                      <div>
                        <label className="block font-black text-gray-700 mb-1">
                          {isEN ? "Section Subtitle:" : "الوصف الفرعي للقسم:"}
                        </label>
                        <input
                          type="text"
                          value={content.certs_subtitle || ""}
                          onChange={(e) => setContent({ ...content, certs_subtitle: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50/60 font-bold text-gray-900 outline-none"
                          placeholder="تأهيل رسمي لاجتياز كبرى الامتحانات العالمية المطلوبة في ملفات الفيزا والهجرة والدراسة بالخارج"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Certifications Dynamic Grid */}
                  {certsList.length === 0 ? (
                    <div className="bg-white rounded-3xl p-10 text-center border border-purple-100 shadow-xs space-y-3">
                      <Award className="w-12 h-12 text-gray-300 mx-auto" />
                      <h4 className="font-black text-[#2D0C4E] text-base">{isEN ? "No Certifications Added Yet" : "لا توجد شهادات معتمدة حالياً"}</h4>
                      <p className="text-xs text-gray-500 max-w-md mx-auto">
                        {isEN
                          ? "You can add new custom certifications or reset to the default accredited diplomas (IELTS, TOEFL, Goethe, DELF, DELE, TÖMER)."
                          : "يمكنك إضافة شهادات جديدة مخصصة أو استعادة باقة الشهادات المعتمدة الافتراضية بنقرة واحدة."}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCertsList(DEFAULT_CERTS_LIST);
                          handleSaveCMS(undefined, { certs_list: DEFAULT_CERTS_LIST });
                        }}
                        className="px-4 py-2 rounded-xl bg-purple-100 text-purple-900 font-black text-xs cursor-pointer hover:bg-purple-200"
                      >
                        {isEN ? "Restore Default Certifications" : "استعادة الشهادات الافتراضية"}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {certsList.map((cert) => (
                        <div
                          key={cert.code}
                          className="p-5 rounded-3xl border border-purple-100 bg-[#FAF5FC] hover:border-purple-300 transition-all flex flex-col justify-between space-y-3 shadow-xs"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-[#2D0C4E] text-[#F6CF57] font-mono font-black text-xs shadow-xs">
                                {cert.code}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-purple-200 text-purple-950 font-bold text-[10px]">
                                {cert.language}
                              </span>
                            </div>

                            <div>
                              <h4 className="font-black text-[#2D0C4E] text-base leading-snug">{cert.title}</h4>
                              <p className="text-xs font-bold text-purple-800 mt-0.5">{cert.authority}</p>
                            </div>

                            <div className="bg-white/80 p-3 rounded-2xl border border-purple-100 space-y-1.5 text-xs">
                              <div className="font-semibold text-purple-950 flex items-start gap-1">
                                <span className="shrink-0">🎯 الاستخدام:</span>
                                <span>{cert.recognition}</span>
                              </div>
                              {cert.score && (
                                <div className="text-[11px] text-gray-600 flex items-center gap-1 font-mono">
                                  <span>📊 النطاق:</span>
                                  <span>{cert.score}</span>
                                </div>
                              )}
                              {cert.desc && (
                                <p className="text-[11px] text-gray-500 italic mt-1 line-clamp-2 leading-relaxed">
                                  {cert.desc}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-purple-100 text-xs">
                            <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isEN ? "Active on Homepage" : "منشور بالرئيسية"}</span>
                            </span>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingCert(cert)}
                                className="px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#2D0C4E] text-xs font-black flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>{isEN ? "Edit" : "تعديل"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCert(cert.code, cert.title)}
                                className="px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 text-xs font-black flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{isEN ? "Delete" : "حذف"}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          )}

          {/* TAB: REAL-TIME INSCRIPTION CATALOG, GROUPS, PRICE PLANS & DOCUMENTS */}
          {activeTab === "inscription" && (
            <AdminInscriptionTab branches={branches} onToast={showToast} />
          )}

          {/* TAB 7: COURSES (مرتبطة بقاعدة بيانات العروض) */}
          {activeTab === "courses" && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-purple-100 gap-4">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#2D0C4E]">
                    {isEN ? "Language Programs & Central Offers Pricing" : "إدارة البرامج اللغوية وتكلفة العروض المركزية"}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {isEN 
                      ? "Edit course fees, credit hours, and diplomas stored in the database and shown on the homepage."
                      : "تعديل رسوم الدورات، الحجم الساعي، والشهادات المعتمدة في قاعدة البيانات والتي تظهر تلقائياً بالصفحة الرئيسية"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddFilterModalOpen(true)}
                    className="px-3.5 py-2.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Filter className="w-4 h-4 text-purple-700" />
                    <span>{isEN ? "Add Filter / Language +" : "إضافة عنصر فلترة / لغة +"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAddOfferOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5 hover:bg-[#3e1269]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isEN ? "Add Course Program +" : "إضافة برنامج لغوي +"}</span>
                  </button>
                </div>
              </div>

              {/* Courses Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedOfferFilter("ALL")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
                    selectedOfferFilter === "ALL"
                      ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs"
                      : "bg-purple-50 text-gray-700 hover:bg-purple-100"
                  }`}
                >
                  {isEN ? `All (${offers.length})` : `الكل (${offers.length})`}
                </button>
                {filterOptions.map((f) => {
                  const count = offers.filter((o) => (o.language_code || "").toUpperCase() === f.code).length;
                  return (
                    <button
                      key={f.code}
                      type="button"
                      onClick={() => setSelectedOfferFilter(f.code)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
                        selectedOfferFilter === f.code
                          ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs"
                          : "bg-purple-50 text-gray-700 hover:bg-purple-100"
                      }`}
                    >
                      {f.label} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Courses Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {(selectedOfferFilter === "ALL" ? offers : offers.filter(o => (o.language_code || "").toUpperCase() === selectedOfferFilter)).map((c) => (
                  <div key={c.id} className="p-5 rounded-2xl border border-purple-100 bg-[#FAF5FC] space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-black text-[#2D0C4E] text-sm">{c.title}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingOffer(c)}
                            className="p-1 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-900 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteOffer(c.id, c.title)}
                            className="p-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <div>المستويات: <strong>{c.levels}</strong></div>
                        <div>المدة: <span className="font-mono">{c.duration_hours} ساعة</span></div>
                        <div className="text-purple-800 font-bold text-[11px]">🏆 {c.certifications}</div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-purple-200/60 flex items-center justify-between text-xs">
                      <span className="text-gray-500 font-bold">{isEN ? "Official Fee:" : "الرسوم المعتمدة:"}</span>
                      <span className="font-mono font-black text-emerald-800 text-sm">
                        {Number(c.price_da).toLocaleString()} {isEN ? "DZD" : "دج"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: FILTERS & CATEGORIES (إدارة فلاتر الدورات واللغات المعتمدة في الداتابايز) */}
          {activeTab === "filters" && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-purple-100 gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
                      {isEN ? "Platform Taxonomy" : "تصنيفات وفلاتر المنصة"}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                      {isEN ? "Live Database Synced" : "مربوطة بقاعدة البيانات الحية"}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-[#2D0C4E]">
                    {isEN ? "Language & Course Filters Management" : "إدارة فلاتر وتصنيفات اللغات والدورات"}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {isEN
                      ? "Manage language categories and filter tags stored in SQLite. These filters dynamically populate the homepage buttons, course forms, and teacher specialties."
                      : "التحكم في فئات الفلترة المخزنة في قاعدة البيانات. تؤثر هذه الفلاتر مباشرة وفورياً على أزرار الفلترة بالصفحة الرئيسية، بطاقات العروض، وتخصصات الأساتذة."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setFilterCode("");
                    setFilterLabelAr("");
                    setFilterLabelEn("");
                    setFilterColorTag("purple");
                    setIsAddFilterModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5 self-start sm:self-auto transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isEN ? "Add Filter / Category +" : "إضافة فلتر / تصنيف جديد +"}</span>
                </button>
              </div>

              {/* Filters Table / Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {dbFilters.map((f) => (
                  <div key={f.id} className="p-4 rounded-2xl border border-purple-100 bg-[#FAF5FC] flex items-center justify-between hover:border-purple-300 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#2D0C4E] text-[#F6CF57] flex items-center justify-center font-mono font-black text-xs shadow-xs">
                        {f.code}
                      </div>
                      <div>
                        <h4 className="font-black text-[#2D0C4E] text-sm">{f.label_ar || f.label}</h4>
                        <div className="text-[11px] font-medium text-gray-500">{f.label_en || f.code}</div>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                          {isEN ? "Active & Verified" : "نشط ومعتمد"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingFilter(f)}
                        className="p-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 cursor-pointer transition-colors"
                        title={isEN ? "Edit Filter" : "تعديل الفلتر"}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDbFilter(f.id, f.label_ar || f.label)}
                        className="p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 cursor-pointer transition-colors"
                        title={isEN ? "Delete Filter" : "حذف الفلتر"}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: FINANCE & AUDIT */}
          {(activeTab === "finance" || activeTab === "audit") && (
            <div className="space-y-6">
              {/* Financial Vault Summary Cards (Section 5.4) */}
              {activeTab === "finance" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs flex items-center justify-between">
                    <div>
                      <div className="text-xs text-gray-500 font-bold mb-1">إجمالي المقبوضات المركزية</div>
                      <div className="text-xl font-black font-mono text-emerald-800">
                        {centralOverview ? Number(centralOverview.total_revenue || 0).toLocaleString() : "0"} دج
                      </div>
                      <div className="text-[10px] text-emerald-700 mt-1 font-bold">كل الفروع مجمعة لحظياً</div>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                      <WalletCards className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs flex items-center justify-between">
                    <div>
                      <div className="text-xs text-gray-500 font-bold mb-1">إجمالي الحوالات المودعة</div>
                      <div className="text-xl font-black font-mono text-purple-900">
                        {centralOverview ? Number(centralOverview.total_transfers_amount || 0).toLocaleString() : "0"} دج
                      </div>
                      <div className="text-[10px] text-purple-700 mt-1 font-bold">
                        {centralOverview?.total_transfers_count || 0} حوالة تسليم عهدة
                      </div>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-800 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs flex items-center justify-between">
                    <div>
                      <div className="text-xs text-gray-500 font-bold mb-1">الديون والمستحقات المتبقية</div>
                      <div className="text-xl font-black font-mono text-rose-700">
                        {centralOverview ? Number(centralOverview.total_debts || 0).toLocaleString() : "0"} دج
                      </div>
                      <div className="text-[10px] text-rose-600 mt-1 font-bold">
                        {centralOverview?.total_unpaid_count || 0} قسط قيد المتابعة
                      </div>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-800 flex items-center justify-center">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-xs flex items-center justify-between">
                    <div>
                      <div className="text-xs text-gray-500 font-bold mb-1">إيرادات اليوم الصافية</div>
                      <div className="text-xl font-black font-mono text-blue-800">
                        {centralOverview ? Number(centralOverview.today_revenue || 0).toLocaleString() : "0"} دج
                      </div>
                      <div className="text-[10px] text-blue-700 mt-1 font-bold">تحصيل اليوم بجميع الفروع</div>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-800 flex items-center justify-center">
                      <Sparkles className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              )}

              {/* Main Central Fund Transfers Panel (Section 5.5 Remises et Réceptions de Fonds) */}
              {activeTab === "finance" && (
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-xs space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-purple-100 gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
                          Section 5.5 • Remises de Fonds
                        </span>
                        <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-900 text-xs font-bold">
                          مربوط بقاعدة البيانات الحية
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-black text-[#2D0C4E]">
                        إدارة وتأكيد تسليم العهد النقدية والتحويلات المركزية
                      </h3>
                      <p className="text-xs text-gray-500">
                        متابعة محاضر تسليم الأموال بين مديري الفروع والمدير العام، مع توليد الوصولات والتأكيد الفوري
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleExportTransfersExcel}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        <span>تصدير Excel 📊</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          fetchCentralTransfers();
                          fetchCentralOverview();
                        }}
                        className="p-2.5 rounded-xl border border-purple-200 text-purple-900 hover:bg-purple-50 cursor-pointer transition-colors"
                        title="تحديث البيانات"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Filter & Search Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {[
                        { id: "ALL", label: "جميع الحوالات" },
                        { id: "pending", label: "⏳ قيد التأكيد والاستلام" },
                        { id: "confirmed", label: "✅ مؤكدة ومستلمة" },
                        { id: "contested", label: "⚠️ محل اعتراض" },
                        { id: "cancelled", label: "❌ ملغاة" },
                      ].map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setTransferFilterStatus(st.id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                            transferFilterStatus === st.id
                              ? "bg-[#2D0C4E] text-white shadow-xs"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative min-w-[220px]">
                      <Search className="w-4 h-4 text-gray-400 absolute right-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="بحث برقم المرجع، الفرع، أو الاسم..."
                        value={transferSearch}
                        onChange={(e) => setTransferSearch(e.target.value)}
                        className="w-full pr-9 pl-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
                      />
                    </div>
                  </div>

                  {/* Transfers Table */}
                  <div className="overflow-x-auto rounded-2xl border border-purple-100">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-[#FAF5FC] text-[#2D0C4E] font-black border-b border-purple-100">
                        <tr>
                          <th className="p-3.5">رقم المرجع</th>
                          <th className="p-3.5">الفرع</th>
                          <th className="p-3.5">المرسل (المسلم)</th>
                          <th className="p-3.5">المستلم</th>
                          <th className="p-3.5">المبلغ المحول</th>
                          <th className="p-3.5">التاريخ والوقت</th>
                          <th className="p-3.5">البيان / الملاحظات</th>
                          <th className="p-3.5">الحالة</th>
                          <th className="p-3.5 text-center">الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-purple-50">
                        {centralTransfers
                          .filter((t: any) => {
                            if (transferFilterStatus !== "ALL" && t.status !== transferFilterStatus) return false;
                            if (transferSearch.trim()) {
                              const q = transferSearch.toLowerCase();
                              return (
                                (t.reference_num && t.reference_num.toLowerCase().includes(q)) ||
                                (t.branch_name && t.branch_name.toLowerCase().includes(q)) ||
                                (t.sender_name && t.sender_name.toLowerCase().includes(q)) ||
                                (t.receiver_name && t.receiver_name.toLowerCase().includes(q)) ||
                                (t.motif && t.motif.toLowerCase().includes(q))
                              );
                            }
                            return true;
                          })
                          .map((t: any) => {
                            const amount = Number(t.handover_amount || t.central_deposit_amount || 0);
                            return (
                              <tr key={t.id} className="hover:bg-purple-50/50 transition-colors">
                                <td className="p-3.5 font-mono font-black text-purple-900">
                                  {t.reference_num || `TRF-2026-${t.id}`}
                                </td>
                                <td className="p-3.5 font-bold text-gray-900">{t.branch_name || "المركز العام"}</td>
                                <td className="p-3.5">
                                  <div className="font-bold text-[#2D0C4E]">{t.sender_name || "مدير الفرع"}</div>
                                  <div className="text-[10px] text-gray-500">{t.sender_role || "المرسل"}</div>
                                </td>
                                <td className="p-3.5">
                                  <div className="font-bold text-[#2D0C4E]">{t.receiver_name || "المدير العام"}</div>
                                  <div className="text-[10px] text-gray-500">{t.receiver_role || "المستلم"}</div>
                                </td>
                                <td className="p-3.5 font-mono font-black text-sm text-emerald-800">
                                  {amount.toLocaleString()} دج
                                </td>
                                <td className="p-3.5 font-mono text-gray-500 text-[11px]">
                                  {t.created_at || "-"}
                                </td>
                                <td className="p-3.5 text-gray-600 max-w-[200px] truncate" title={t.motif}>
                                  {t.motif || "تسليم عهدة نقدية دورية"}
                                </td>
                                <td className="p-3.5">
                                  <span
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                                      t.status === "confirmed"
                                        ? "bg-emerald-100 text-emerald-900"
                                        : t.status === "contested"
                                        ? "bg-amber-100 text-amber-900"
                                        : t.status === "cancelled"
                                        ? "bg-rose-100 text-rose-900"
                                        : "bg-blue-100 text-blue-900 animate-pulse"
                                    }`}
                                  >
                                    {t.status === "confirmed" && "✅ مؤكدة ومستلمة"}
                                    {t.status === "contested" && "⚠️ محل اعتراض"}
                                    {t.status === "cancelled" && "❌ ملغاة"}
                                    {t.status === "pending" && "⏳ قيد الاستلام"}
                                  </span>
                                </td>
                                <td className="p-3.5">
                                  <div className="flex items-center justify-center gap-1.5">
                                    {/* Print slip button */}
                                    <button
                                      type="button"
                                      onClick={() => handlePrintTransferSlip(t)}
                                      className="p-1.5 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-900 cursor-pointer transition-colors"
                                      title="طباعة وصل استلام رسمي A4"
                                    >
                                      <Printer className="w-3.5 h-3.5" />
                                    </button>

                                    {/* Confirmation action */}
                                    {t.status !== "confirmed" && (
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateTransferStatus(t.id, "confirmed")}
                                        className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] cursor-pointer shadow-xs transition-colors"
                                        title="تأكيد الاستلام والإيداع"
                                      >
                                        تأكيد الاستلام
                                      </button>
                                    )}

                                    {/* Contest action */}
                                    {t.status !== "contested" && (
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateTransferStatus(t.id, "contested")}
                                        className="px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-[10px] cursor-pointer transition-colors"
                                        title="اعتراض أو طلب مراجعة"
                                      >
                                        اعتراض
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        {centralTransfers.length === 0 && (
                          <tr>
                            <td colSpan={9} className="p-8 text-center text-gray-400">
                              لا توجد سجلات تحويلات أو تسليم عهد مالية حتى الآن.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Audit Logs Box (Auditing and Security Trail) */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-purple-100">
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-[#2D0C4E]">
                      {activeTab === "finance" ? "سجل الرقابة المالية والأمان الموثق (Audit Logs)" : "سجل العمليات والأمان الموثق (Audit Logs)"}
                    </h3>
                    <p className="text-xs text-gray-500">
                      رصد التحويلات اللحظية، تسليم العهد النقدية، وتسجيل الدخول والصلاحيات
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-xs font-bold text-purple-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-purple-700 shrink-0" />
                  <span>جميع العمليات المالية والحركات الإدارية مشفرة ومدققة بختم زمني لا يمكن تعديله.</span>
                </div>

                <div className="space-y-3">
                  {[
                    { time: "منذ دقيقتين", action: "تسجيل دخول بصلاحية المدير العام (Big Boss)", user: "admin@fasaha.dz", ip: "127.0.0.1", status: "ناجح ومؤمن" },
                    { time: "منذ 10 دقائق", action: "رصد وتحديث سجل التحويلات والعهد النقدية المركزية", user: "admin@fasaha.dz", ip: "127.0.0.1", status: "معتمد" },
                    { time: "منذ 15 دقيقة", action: "تحديث الصلاحيات وإدارة الفروع المركزية", user: "admin@fasaha.dz", ip: "127.0.0.1", status: "معتمد" },
                  ].map((log, i) => (
                    <div key={i} className="p-3.5 rounded-xl border border-gray-100 hover:bg-purple-50/40 transition-colors flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-gray-400">{log.time}</span>
                        <strong className="text-[#2D0C4E]">{log.action}</strong>
                        <span className="text-gray-500 font-mono">({log.user})</span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-bold text-[10px]">
                        {log.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: SETTINGS */}
          {activeTab === "settings" && (
            <div className="space-y-6">
              
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
                      {isEN ? "Central Admin Panel Settings • Big Boss Global" : "إعدادات لوحة التحكم المركزية • Big Boss Global Settings"}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                      {isEN ? "General & Dedicated" : "إعدادات عامة وخاصة"}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
                    {isEN ? "Platform Settings, Account & Security Policies" : "إعدادات المنصة، الحساب وسياسات الأمان المركزية"}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
                    {isEN 
                      ? "Customize dashboard language, manage account details, set academic year and approval gates, and export system backups."
                      : "تخصيص لغة الداشبورد، إدارة الحساب الشخصي، ضبط السنة الأكاديمية وبوابات الموافقة وتصدير النسخ الاحتياطية."}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="px-4 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#2D0C4E] font-black text-xs border border-purple-200 cursor-pointer flex items-center gap-2 transition-all shadow-xs"
                  >
                    <Download className="w-4 h-4 text-purple-700" />
                    <span>{isEN ? "Export Instant Backup (JSON)" : "تصدير نسخة احتياطية فورية (JSON)"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-2 transition-all active:scale-95"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isEN ? "Save All Settings" : "حفظ جميع الإعدادات"}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* General Settings */}
                <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs space-y-5">
                  <div className="flex items-center gap-2 pb-3 border-b border-purple-100">
                    <Sliders className="w-5 h-5 text-purple-700" />
                    <div>
                      <h3 className="font-black text-[#2D0C4E] text-base">{isEN ? "General Settings & Personal Profile" : "الإعدادات العامة والحساب الشخصي"}</h3>
                      <p className="text-[11px] text-gray-500">{isEN ? "Language, credentials, and password" : "اللغة، بيانات الدخول، وكلمة المرور"}</p>
                    </div>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block font-black text-gray-700 mb-1">{isEN ? "Admin Dashboard Language:" : "لغة لوحة التحكم والداشبورد:"}</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSettingsDashboardLang("ar");
                            localStorage.setItem("admin_dashboard_lang", "ar");
                            showToast("تم تحويل لغة لوحة التحكم إلى العربية بنجاح! 🌐");
                          }}
                          className={`py-2.5 px-4 rounded-xl border text-xs font-black cursor-pointer flex items-center justify-center gap-2 transition-all ${
                            settingsDashboardLang === "ar"
                              ? "bg-[#2D0C4E] text-[#F6CF57] border-[#2D0C4E] shadow-xs"
                              : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          <span>العربية (الافتراضية)</span>
                          {settingsDashboardLang === "ar" && <Check className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSettingsDashboardLang("en");
                            localStorage.setItem("admin_dashboard_lang", "en");
                            showToast("Dashboard language switched to English! 🌐");
                          }}
                          className={`py-2.5 px-4 rounded-xl border text-xs font-black cursor-pointer flex items-center justify-center gap-2 transition-all ${
                            settingsDashboardLang === "en"
                              ? "bg-[#2D0C4E] text-[#F6CF57] border-[#2D0C4E] shadow-xs"
                              : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          <span>English (Full)</span>
                          {settingsDashboardLang === "en" && <Check className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block font-black text-gray-700 mb-1">{isEN ? "Big Boss Full Name:" : "الاسم الكامل للمدير العام:"}</label>
                      <input
                        type="text"
                        value={settingsAdminName}
                        onChange={(e) => setSettingsAdminName(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-800 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-black text-gray-700 mb-1">{isEN ? "Login Username / Email:" : "اسم المستخدم / البريد الإلكتروني لتسجيل الدخول:"}</label>
                      <input
                        type="text"
                        value={settingsAdminUser}
                        onChange={(e) => setSettingsAdminUser(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold text-gray-800 outline-none"
                      />
                    </div>

                    <div className="pt-3 border-t border-purple-50 space-y-3">
                      <span className="block font-black text-[#2D0C4E] flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-purple-600" />
                        <span>{isEN ? "Change Big Boss Account Password:" : "تغيير كلمة المرور الخاصة بحساب Big Boss:"}</span>
                      </span>

                      <div>
                        <label className="block text-[11px] font-bold text-gray-500 mb-1">{isEN ? "Current Password:" : "كلمة المرور الحالية:"}</label>
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={settingsCurrentPass}
                          onChange={(e) => setSettingsCurrentPass(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-gray-500 mb-1">{isEN ? "New Password:" : "كلمة المرور الجديدة:"}</label>
                          <input
                            type="password"
                            placeholder="••••••••"
                            value={settingsNewPass}
                            onChange={(e) => setSettingsNewPass(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-gray-500 mb-1">{isEN ? "Confirm New Password:" : "تأكيد كلمة المرور الجديدة:"}</label>
                          <input
                            type="password"
                            placeholder="••••••••"
                            value={settingsConfirmPass}
                            onChange={(e) => setSettingsConfirmPass(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-purple-50 space-y-2">
                      <span className="block font-black text-[#2D0C4E]">{isEN ? "Live Alert Channels:" : "قنوات التنبيهات المباشرة:"}</span>
                      <label className="flex items-center justify-between p-3 rounded-xl bg-purple-50/50 cursor-pointer">
                        <span className="font-bold text-gray-700">{isEN ? "Instant SMS Alerts for Sensitive Operations" : "تفعيل إشعارات SMS الفورية للعمليات الحساسة"}</span>
                        <input
                          type="checkbox"
                          checked={settingsNotifySMS}
                          onChange={(e) => setSettingsNotifySMS(e.target.checked)}
                          className="w-4 h-4 text-[#2D0C4E] rounded"
                        />
                      </label>
                      <label className="flex items-center justify-between p-3 rounded-xl bg-purple-50/50 cursor-pointer">
                        <span className="font-bold text-gray-700">{isEN ? "Daily Financial Revenue Summary via Email" : "تفعيل ملخص الإيرادات اليومية عبر البريد الإلكتروني"}</span>
                        <input
                          type="checkbox"
                          checked={settingsNotifyEmail}
                          onChange={(e) => setSettingsNotifyEmail(e.target.checked)}
                          className="w-4 h-4 text-[#2D0C4E] rounded"
                        />
                      </label>
                    </div>

                  </div>
                </div>

                {/* Big Boss Specific Settings */}
                <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-xs space-y-5">
                  <div className="flex items-center gap-2 pb-3 border-b border-purple-100">
                    <Crown className="w-5 h-5 text-[#F6CF57]" />
                    <div>
                      <h3 className="font-black text-[#2D0C4E] text-base">{isEN ? "Oversight & Central Policy Controls" : "إعدادات الإشراف العام والسياسات المركزية"}</h3>
                      <p className="text-[11px] text-gray-500">{isEN ? "Big Boss Exclusive Policies" : "حصرية بالمدير العام (Big Boss Exclusive Policies)"}</p>
                    </div>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block font-black text-gray-700 mb-1">{isEN ? "Official Institution Name:" : "اسم المؤسسة المعتمد رسمياً:"}</label>
                      <input
                        type="text"
                        value={settingsInstName}
                        onChange={(e) => setSettingsInstName(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-800 outline-none"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block font-black text-gray-700">{isEN ? "Active Academic & Financial Year:" : "السنة الأكاديمية والمالية النشطة:"}</label>
                        <span className="text-[10px] font-bold text-purple-700 flex items-center gap-1 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                          <Lock className="w-3 h-3" />
                          <span>{isEN ? "Auto-computed by current date" : "تتحدد تلقائياً وفق تاريخ اليوم (غير قابلة للتعديل)"}</span>
                        </span>
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          readOnly
                          disabled
                          value={settingsAcademicYear}
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-100/90 font-mono font-black text-[#2D0C4E] outline-none cursor-not-allowed select-none"
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                          <Lock className="w-4 h-4" />
                        </div>
                      </div>
                      <p className="text-[10px] text-gray-500 mt-1">
                        {isEN 
                          ? "The academic session synchronizes automatically each year based on the calendar without manual intervention."
                          : "تتزامن وتتحدث الدورة الأكاديمية تلقائياً كل سنة بناءً على التاريخ الرسمي للتقويم دون الحاجة لتعديل يدوي."}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-purple-50 space-y-2.5">
                      <span className="block font-black text-[#2D0C4E] flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-purple-700" />
                        <span>{isEN ? "Central Approval Gate Policies:" : "سياسات بوابات الموافقة المركزية (Approval Gates):"}</span>
                      </span>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 rounded-xl border border-purple-100 bg-[#FAF5FC]">
                          <div>
                            <div className="font-black text-[#2D0C4E]">{isEN ? "Require Big Boss Approval to Delete Students" : "فرض موافقة Big Boss على حذف الطلبة"}</div>
                            <p className="text-[10px] text-gray-500">{isEN ? "Branch director cannot delete a student without advance request" : "لا يمكن لمدير الفرع حذف طالب إلا بطلب مسبق"}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSettingsGateStudentDelete(!settingsGateStudentDelete)}
                            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                              settingsGateStudentDelete ? "bg-emerald-600" : "bg-gray-300"
                            }`}
                          >
                            <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                              settingsGateStudentDelete ? "left-1" : "right-1"
                            }`} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-3 rounded-xl border border-purple-100 bg-[#FAF5FC]">
                          <div>
                            <div className="font-black text-[#2D0C4E]">{isEN ? "Require Big Boss Approval for Discounts > 10%" : "فرض موافقة Big Boss على منح التخفيضات فوق 10%"}</div>
                            <p className="text-[10px] text-gray-500">{isEN ? "Enforce pricing integrity and avoid register discrepancies" : "مراقبة سياسة التسعير ومنع تجاوزات الصندوق"}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSettingsGateDiscount(!settingsGateDiscount)}
                            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                              settingsGateDiscount ? "bg-emerald-600" : "bg-gray-300"
                            }`}
                          >
                            <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                              settingsGateDiscount ? "left-1" : "right-1"
                            }`} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-3 rounded-xl border border-purple-100 bg-[#FAF5FC]">
                          <div>
                            <div className="font-black text-[#2D0C4E]">{isEN ? "Require Big Boss Approval to Refund Fees" : "فرض موافقة Big Boss على استرداد الرسوم"}</div>
                            <p className="text-[10px] text-gray-500">{isEN ? "Protect liquid treasury and budgeted allocations" : "حماية السيولة النقدية والموازنة التقديرية"}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSettingsGateRefund(!settingsGateRefund)}
                            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                              settingsGateRefund ? "bg-emerald-600" : "bg-gray-300"
                            }`}
                          >
                            <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                              settingsGateRefund ? "left-1" : "right-1"
                            }`} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-3 rounded-xl border border-purple-100 bg-[#FAF5FC]">
                          <div>
                            <div className="font-black text-[#2D0C4E]">{isEN ? "Require Big Boss Approval to Delete Cohorts/Groups" : "فرض موافقة Big Boss على حذف أو تفكيك الأفواج"}</div>
                            <p className="text-[10px] text-gray-500">{isEN ? "Ensure stability for teacher schedules and classroom utilization" : "ضمان استقرار جداول تدريس الأساتذة والقاعات"}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSettingsGateGroupDelete(!settingsGateGroupDelete)}
                            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                              settingsGateGroupDelete ? "bg-emerald-600" : "bg-gray-300"
                            }`}
                          >
                            <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                              settingsGateGroupDelete ? "left-1" : "right-1"
                            }`} />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-purple-900 text-white space-y-2 mt-4">
                      <div className="flex items-center justify-between">
                        <div className="font-black text-xs text-[#F6CF57] flex items-center gap-1.5">
                          <Download className="w-4 h-4" />
                          <span>النسخ الاحتياطي المركزي (Database Snapshot)</span>
                        </div>
                        <span className="text-[10px] font-mono text-purple-200">JSON Format</span>
                      </div>
                      <p className="text-[11px] text-purple-200 leading-relaxed font-medium">
                        تتيح لك هذه الأداة تنزيل نسخة فورية وكاملة لكافة بيانات المنصة، الفروع، الأساتذة، العروض والمدراء بضغطة زر واحدة.
                      </p>
                      <button
                        type="button"
                        onClick={handleExportBackup}
                        className="w-full py-2 rounded-xl bg-[#F6CF57] hover:bg-[#e2bd44] text-[#2D0C4E] text-xs font-black transition-colors cursor-pointer"
                      >
                        تنزيل ملف النسخة الاحتياطية الآن
                      </button>
                    </div>

                  </div>
                </div>

              </div>

            </div>
          )}

        </main>

        {/* Global Modal: Add Offer */}
        {isAddOfferOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-purple-700" />
                  <span>إضافة برنامج لغوي / عرض جديد للصفحة الرئيسية وقاعدة البيانات</span>
                </h4>
                <button onClick={() => setIsAddOfferOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateOffer} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-black text-gray-700 mb-1">عنوان الدورة بالصفحة الرئيسية:</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: الألمانية المكثفة للدراسة والعمل (فيزا ألمانيا)"
                    value={offerTitle}
                    onChange={(e) => setOfferTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-700 mb-1">رمز اللغة (للفلترة):</label>
                  <select
                    value={offerLangCode}
                    onChange={(e) => setOfferLangCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  >
                    {filterOptions.map((f) => (
                      <option key={f.code} value={f.code}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-700 mb-1">نطاق المستويات (Badge أصفر):</label>
                  <input
                    type="text"
                    placeholder="A1 إلى B2"
                    value={offerLevels}
                    onChange={(e) => setOfferLevels(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-700 mb-1">الشهادة المعتمدة (Badge بنفسجي):</label>
                  <input
                    type="text"
                    placeholder="Goethe-Zertifikat B1/B2"
                    value={offerCert}
                    onChange={(e) => setOfferCert(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-700 mb-1">الحجم الساعي (بالساعات):</label>
                  <input
                    type="number"
                    placeholder="150"
                    value={offerDuration}
                    onChange={(e) => setOfferDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-mono font-bold outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-black text-gray-700 mb-1">رسوم الدورة (دج):</label>
                  <input
                    type="number"
                    placeholder="45000"
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-mono font-bold outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-black text-gray-700 mb-1">وصف الدورة بالبطاقة:</label>
                  <textarea
                    rows={2}
                    placeholder="مصممة خصيصاً للمهندسين والأطباء والطلبة..."
                    value={offerDesc}
                    onChange={(e) => setOfferDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-medium outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-700 mb-1">ميزة 1 (تظهر مع أيقونة الساعة):</label>
                  <input
                    type="text"
                    value={offerFeature1}
                    onChange={(e) => setOfferFeature1(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-700 mb-1">ميزة 2 (تظهر مع علامة الصح):</label>
                  <input
                    type="text"
                    value={offerFeature2}
                    onChange={(e) => setOfferFeature2(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddOfferOpen(false)}
                    className="py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="py-2.5 px-6 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] text-xs font-black cursor-pointer shadow-md"
                  >
                    حفظ ونشر العرض بالرئيسية
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Global Modal: Edit Offer */}
        {editingOffer && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-purple-700" />
                  <span>تعديل بيانات ورسوم دورة: {editingOffer.title}</span>
                </h4>
                <button onClick={() => setEditingOffer(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateOffer} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-black text-gray-700 mb-1">عنوان الدورة:</label>
                  <input
                    type="text"
                    required
                    value={editingOffer.title}
                    onChange={(e) => setEditingOffer({ ...editingOffer, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-700 mb-1">رمز اللغة / الفلترة:</label>
                  <select
                    value={editingOffer.language_code}
                    onChange={(e) => setEditingOffer({ ...editingOffer, language_code: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  >
                    {filterOptions.map((f) => (
                      <option key={f.code} value={f.code}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-700 mb-1">المستويات:</label>
                  <input
                    type="text"
                    value={editingOffer.levels}
                    onChange={(e) => setEditingOffer({ ...editingOffer, levels: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-700 mb-1">الشهادة:</label>
                  <input
                    type="text"
                    value={editingOffer.certifications}
                    onChange={(e) => setEditingOffer({ ...editingOffer, certifications: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black text-gray-700 mb-1">الحجم الساعي (بالساعات):</label>
                  <input
                    type="number"
                    value={editingOffer.duration_hours}
                    onChange={(e) => setEditingOffer({ ...editingOffer, duration_hours: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-mono font-bold outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-black text-gray-700 mb-1">رسوم الدورة (دج):</label>
                  <input
                    type="number"
                    value={editingOffer.price_da}
                    onChange={(e) => setEditingOffer({ ...editingOffer, price_da: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-mono font-bold outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-black text-gray-700 mb-1">وصف الدورة:</label>
                  <textarea
                    rows={2}
                    value={editingOffer.description}
                    onChange={(e) => setEditingOffer({ ...editingOffer, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-medium outline-none"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingOffer(null)}
                    className="py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="py-2.5 px-6 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] text-xs font-black cursor-pointer shadow-md"
                  >
                    تحديث الدورة ونشرها فوراً
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Global Modal: Add Database Filter Element */}
        {isAddFilterModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                  <Filter className="w-4 h-4 text-purple-700" />
                  <span>{isEN ? "Add Database Filter / Category" : "إضافة فلتر / تصنيف لغوي لقاعدة البيانات"}</span>
                </h4>
                <button onClick={() => setIsAddFilterModalOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateDbFilter} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Filter Code (English / 2-6 chars):" : "رمز الفلترة بالإنجليزية (Code):"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isEN ? "e.g. ZH, IT, KIDS, BUS..." : "مثال: ZH أو RU أو KIDS أو BUS..."}
                    value={filterCode}
                    onChange={(e) => setFilterCode(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none uppercase"
                  />
                  <p className="text-[10px] text-gray-500 mt-1">
                    {isEN ? "Used to link course cards and teacher specialties to this category." : "يُستخدم هذا الرمز لربط الدورات وتخصصات الأساتذة والظهور بالرئيسية."}
                  </p>
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Arabic Label:" : "اسم الفلترة بالعربية (Label):"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isEN ? "e.g. الصينية للتبادل التجاري" : "مثال: الصينية للتبادل التجاري، دورات الصغار..."}
                    value={filterLabelAr}
                    onChange={(e) => setFilterLabelAr(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "English Label (Optional):" : "اسم الفلترة بالإنجليزية (اختياري):"}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Chinese for Business, Kids Track..."
                    value={filterLabelEn}
                    onChange={(e) => setFilterLabelEn(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Color Tag:" : "لون الشارة التمييزية:"}
                  </label>
                  <select
                    value={filterColorTag}
                    onChange={(e) => setFilterColorTag(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  >
                    <option value="purple">بنفسجي (Purple)</option>
                    <option value="blue">أزرق ملكي (Blue)</option>
                    <option value="emerald">أخضر زمردي (Emerald)</option>
                    <option value="amber">كهرماني (Amber / Gold)</option>
                    <option value="rose">وردي (Rose)</option>
                    <option value="indigo">نيلي (Indigo)</option>
                  </select>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddFilterModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                  >
                    {isEN ? "Cancel" : "إلغاء"}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black shadow-md cursor-pointer"
                  >
                    {isEN ? "Save to Live Database" : "حفظ وتفعيل عنصر الفلترة"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Global Modal: Edit Database Filter */}
        {editingFilter && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-purple-700" />
                  <span>{isEN ? `Edit Filter • ${editingFilter.code}` : `تعديل الفلتر • ${editingFilter.code}`}</span>
                </h4>
                <button onClick={() => setEditingFilter(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateDbFilter} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Filter Code:" : "رمز الفلترة (Code):"}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingFilter.code}
                    onChange={(e) => setEditingFilter({ ...editingFilter, code: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none uppercase"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Arabic Label:" : "الاسم بالعربية:"}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingFilter.label_ar || editingFilter.label}
                    onChange={(e) => setEditingFilter({ ...editingFilter, label_ar: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "English Label:" : "الاسم بالإنجليزية:"}
                  </label>
                  <input
                    type="text"
                    value={editingFilter.label_en || ""}
                    onChange={(e) => setEditingFilter({ ...editingFilter, label_en: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingFilter(null)}
                    className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                  >
                    {isEN ? "Cancel" : "إلغاء"}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black shadow-md cursor-pointer"
                  >
                    {isEN ? "Update Filter" : "تحديث الفلتر بقاعدة البيانات"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Global Modal: Teacher Login Credentials */}
        {isTeacherCredModalOpen && selectedTeacherForCred && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#F6CF57]" />
                  <span>
                    {isEN 
                      ? `Teacher Credentials • ${selectedTeacherForCred.full_name}` 
                      : `معلومات الدخول للأستاذ • ${selectedTeacherForCred.full_name}`}
                  </span>
                </h4>
                <button onClick={() => setIsTeacherCredModalOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-100 text-[11px] text-purple-900 leading-relaxed font-medium">
                {isEN
                  ? "Assign or update the login username and password for this teacher. The teacher can change their password later, but credentials remain visible and manageable by the branch director and Big Boss."
                  : "ضبط وتحديث اسم المستخدم وكلمة السر للأستاذ. يمكن للأستاذ الدخول بهذا الحساب وتغيير كلمة السر لاحقاً، مع بقاء الصلاحية والاطلاع للمدير المشرف والمدير العام."}
              </div>

              <form onSubmit={handleSaveTeacherCred} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Username / Login ID:" : "اسم المستخدم لتسجيل الدخول (Username):"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isEN ? "e.g. t.schneider" : "مثال: t.schneider أو mohamed.k"}
                    value={credUsername}
                    onChange={(e) => setCredUsername(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "New Password (Leave empty to keep current):" : "كلمة السر الجديدة (اتركها فارغة للاحتفاظ بالسابقة):"}
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={credPassword}
                    onChange={(e) => setCredPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono outline-none"
                  />
                  <p className="text-[10px] text-gray-500 mt-1">
                    {isEN ? "Minimum 6 characters recommended." : "يُفضل ألا تقل عن 6 خانات لضمان أمان البوابة."}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsTeacherCredModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                  >
                    {isEN ? "Cancel" : "إلغاء"}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
                    <span>{isEN ? "Save Credentials" : "تحديث وحفظ بيانات الدخول"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Global Modal: Add Student Testimonial */}
        {isAddTestimonialOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#F6CF57]" />
                  <span>{isEN ? "Add Student Testimonial" : "إضافة رأي وتقييم طالب جديد"}</span>
                </h4>
                <button onClick={() => setIsAddTestimonialOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTestimonial} className="space-y-3 text-xs">
                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Student Full Name:" : "اسم الطالب الكامل:"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isEN ? "e.g. Sarah Benali" : "مثال: مريم بن يحيى"}
                    value={testimName}
                    onChange={(e) => setTestimName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Role / Certification Achieved:" : "الصفة أو الشهادة المتحصل عليها:"}
                  </label>
                  <input
                    type="text"
                    placeholder={isEN ? "e.g. B2 Graduate - German Work Visa" : "مثال: خريجة Goethe B2 - حاصلة على فيزا ألمانيا"}
                    value={testimRole}
                    onChange={(e) => setTestimRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Branch / Campus:" : "الفرع / المقر الدراسي:"}
                    </label>
                    <select
                      value={testimCity}
                      onChange={(e) => setTestimCity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none text-xs"
                    >
                      <option value="">{isEN ? "-- Select Branch --" : "-- اختر فرع الدراسة --"}</option>
                      {branches.map((b) => (
                        <option key={b.id} value={`${b.name} (${b.city})`}>
                          {b.name} - {b.city}
                        </option>
                      ))}
                      <option value={isEN ? "Online Campus" : "التعليم عن بعد (أونلاين)"}>
                        {isEN ? "🌐 Online Distance Learning" : "🌐 التعليم عن بعد (أونلاين)"}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Rating (1 to 5):" : "التقييم بالنجوم:"}
                    </label>
                    <select
                      value={testimRating}
                      onChange={(e) => setTestimRating(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
                      <option value={4}>⭐⭐⭐⭐ (4/5)</option>
                      <option value={3}>⭐⭐⭐ (3/5)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Review Comment:" : "نص الشهادة / الرأي:"}
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder={isEN ? "Write the student's review..." : "تجربتي مع معهد الفصاحة كانت نقلة حقيقية في مسيرتي المهنية..."}
                    value={testimComment}
                    onChange={(e) => setTestimComment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-medium outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddTestimonialOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                  >
                    {isEN ? "Cancel" : "إلغاء"}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black shadow-md cursor-pointer"
                  >
                    {isEN ? "Publish Review" : "حفظ ونشر رأي الطالب"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Global Modal: Edit Student Testimonial */}
        {editingTestimonial && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-purple-700" />
                  <span>{isEN ? `Edit Review • ${editingTestimonial.student_name}` : `تعديل رأي • ${editingTestimonial.student_name}`}</span>
                </h4>
                <button onClick={() => setEditingTestimonial(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateTestimonial} className="space-y-3 text-xs">
                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Student Full Name:" : "اسم الطالب:"}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTestimonial.student_name}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, student_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Role / Certification:" : "الصفة / الشهادة:"}
                  </label>
                  <input
                    type="text"
                    value={editingTestimonial.role_title}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, role_title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Branch / Campus:" : "الفرع / المقر الدراسي:"}
                    </label>
                    <select
                      value={editingTestimonial.branch_city}
                      onChange={(e) => setEditingTestimonial({ ...editingTestimonial, branch_city: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none text-xs"
                    >
                      <option value="">{isEN ? "-- Select Branch --" : "-- اختر فرع الدراسة --"}</option>
                      {branches.map((b) => (
                        <option key={b.id} value={`${b.name} (${b.city})`}>
                          {b.name} - {b.city}
                        </option>
                      ))}
                      {editingTestimonial.branch_city && 
                        !branches.some(b => `${b.name} (${b.city})` === editingTestimonial.branch_city || b.name === editingTestimonial.branch_city || b.city === editingTestimonial.branch_city) &&
                        editingTestimonial.branch_city !== (isEN ? "Online Campus" : "التعليم عن بعد (أونلاين)") && (
                          <option value={editingTestimonial.branch_city}>{editingTestimonial.branch_city}</option>
                        )}
                      <option value={isEN ? "Online Campus" : "التعليم عن بعد (أونلاين)"}>
                        {isEN ? "🌐 Online Distance Learning" : "🌐 التعليم عن بعد (أونلاين)"}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Rating (1 to 5):" : "التقييم:"}
                    </label>
                    <select
                      value={editingTestimonial.rating || 5}
                      onChange={(e) => setEditingTestimonial({ ...editingTestimonial, rating: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold outline-none"
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
                      <option value={4}>⭐⭐⭐⭐ (4/5)</option>
                      <option value={3}>⭐⭐⭐ (3/5)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Review Comment:" : "نص الرأي:"}
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={editingTestimonial.comment}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, comment: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-medium outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingTestimonial(null)}
                    className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                  >
                    {isEN ? "Cancel" : "إلغاء"}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black shadow-md cursor-pointer"
                  >
                    {isEN ? "Update Review" : "تحديث الرأي بالداتابايز"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Global Modal: Add Accredited Certification */}
        {isAddCertOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#F6CF57]" />
                  <span>{isEN ? "Add Accredited International Certification" : "إضافة شهادة واعتماد دولي جديد"}</span>
                </h4>
                <button onClick={() => setIsAddCertOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 rounded-2xl bg-purple-50 text-[11px] text-purple-900 font-medium leading-relaxed">
                {isEN
                  ? "This certification will be immediately published in the homepage certifications section and saved permanently to the database."
                  : "سيتم نشر هذه الشهادة فورياً في قسم الشهادات المعتمدة بالصفحة الرئيسية وتخزينها في قاعدة البيانات المركزية."}
              </div>

              <form onSubmit={handleCreateCert} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Code / Abbreviation:" : "رمز الشهادة (Code):"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isEN ? "e.g. IELTS, TOEFL, DELF" : "مثال: IELTS أو DELF أو TELC"}
                      value={certCode}
                      onChange={(e) => setCertCode(e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none uppercase"
                    />
                  </div>

                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Target Language:" : "اللغة المعنية:"}
                    </label>
                    <select
                      value={certLang}
                      onChange={(e) => setCertLang(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                    >
                      <option value="اللغة الإنجليزية">اللغة الإنجليزية (English)</option>
                      <option value="اللغة الفرنسية">اللغة الفرنسية (French)</option>
                      <option value="اللغة الألمانية">اللغة الألمانية (German)</option>
                      <option value="اللغة الإسبانية">اللغة الإسبانية (Spanish)</option>
                      <option value="اللغة التركية">اللغة التركية (Turkish)</option>
                      <option value="اللغة الإيطالية">اللغة الإيطالية (Italian)</option>
                      <option value="اللغة الروسية">اللغة الروسية (Russian)</option>
                      <option value="اللغة الصينية">اللغة الصينية (Chinese)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Certification Full Title:" : "الاسم الكامل الرسمي للشهادة:"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isEN ? "e.g. IELTS Academic & General Training" : "مثال: IELTS Academic & General Training"}
                    value={certTitle}
                    onChange={(e) => setCertTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Awarding Body / Organization:" : "الهيئة المانحة / الشريك الدولي:"}
                  </label>
                  <input
                    type="text"
                    placeholder={isEN ? "e.g. British Council & Cambridge English" : "مثال: British Council & Cambridge Assessment"}
                    value={certAuthority}
                    onChange={(e) => setCertAuthority(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Recognition / Purpose:" : "الاعتراف والهدف الأكاديمي:"}
                    </label>
                    <input
                      type="text"
                      placeholder={isEN ? "e.g. UK & Canada Immigration" : "مثال: الهجرة والدراسة ببريطانيا وكندا"}
                      value={certRecognition}
                      onChange={(e) => setCertRecognition(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Score Scale / Levels:" : "نظام الدرجات والمستويات:"}
                    </label>
                    <input
                      type="text"
                      placeholder={isEN ? "e.g. Band 1.0 - 9.0 (CEFR A1-C2)" : "مثال: Band 1.0 - 9.0 (CEFR A1-C2)"}
                      value={certScore}
                      onChange={(e) => setCertScore(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Description & Details:" : "نبذة تفصيلية عن الاختبار والتحضير:"}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={isEN ? "Description of the exam and training curriculum..." : "برنامج تأهيل مكثف ومحاكاة حقيقية للامتحان مع أساتذة دوليين معتمدين..."}
                    value={certDesc}
                    onChange={(e) => setCertDesc(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-medium outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddCertOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                  >
                    {isEN ? "Cancel" : "إلغاء"}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <Award className="w-4 h-4 text-[#F6CF57]" />
                    <span>{isEN ? "Save & Publish" : "حفظ ونشر الشهادة"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Global Modal: Edit Accredited Certification */}
        {editingCert && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                <h4 className="text-sm font-black text-[#2D0C4E] flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-purple-700" />
                  <span>{isEN ? `Edit Certification • ${editingCert.code}` : `تعديل الشهادة المعتمدة • ${editingCert.code}`}</span>
                </h4>
                <button onClick={() => setEditingCert(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateCert} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Code / Abbreviation:" : "رمز الشهادة (Code):"}
                    </label>
                    <input
                      type="text"
                      disabled
                      value={editingCert.code}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-100 font-mono font-bold text-gray-500 cursor-not-allowed uppercase"
                    />
                  </div>

                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Target Language:" : "اللغة المعنية:"}
                    </label>
                    <input
                      type="text"
                      required
                      value={editingCert.language}
                      onChange={(e) => setEditingCert({ ...editingCert, language: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Certification Full Title:" : "الاسم الكامل الرسمي للشهادة:"}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCert.title}
                    onChange={(e) => setEditingCert({ ...editingCert, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Awarding Body / Organization:" : "الهيئة المانحة / الشريك الدولي:"}
                  </label>
                  <input
                    type="text"
                    value={editingCert.authority}
                    onChange={(e) => setEditingCert({ ...editingCert, authority: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Recognition / Purpose:" : "الاعتراف والهدف الأكاديمي:"}
                    </label>
                    <input
                      type="text"
                      value={editingCert.recognition}
                      onChange={(e) => setEditingCert({ ...editingCert, recognition: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-black text-gray-700 mb-1">
                      {isEN ? "Score Scale / Levels:" : "نظام الدرجات والمستويات:"}
                    </label>
                    <input
                      type="text"
                      value={editingCert.score || ""}
                      onChange={(e) => setEditingCert({ ...editingCert, score: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Description & Details:" : "نبذة تفصيلية عن الاختبار والتحضير:"}
                  </label>
                  <textarea
                    rows={3}
                    value={editingCert.desc || ""}
                    onChange={(e) => setEditingCert({ ...editingCert, desc: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-medium outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingCert(null)}
                    className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                  >
                    {isEN ? "Cancel" : "إلغاء"}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4 text-[#F6CF57]" />
                    <span>{isEN ? "Update Certification" : "حفظ التعديلات ونشرها"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Universal Print Modal for Central Receipts */}
        <UniversalPrintModal
          isOpen={isPrintModalOpen}
          onClose={() => {
            setIsPrintModalOpen(false);
            setPrintData(null);
          }}
          templateType={printTemplate}
          data={printData}
        />

      </div>

    </div>
  );
}

export default function AdminPortalPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#1E0836] flex items-center justify-center text-[#F6CF57] font-bold">
        جاري تحميل لوحة تحكم المدير العام (Big Boss)...
      </div>
    }>
      <AdminPortalContent />
    </Suspense>
  );
}
