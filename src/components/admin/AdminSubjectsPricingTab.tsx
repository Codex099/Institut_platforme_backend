"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  BookOpen,
  Tag,
  Plus,
  Search,
  Edit3,
  Trash2,
  Receipt,
  X,
  ListChecks,
  GraduationCap,
  Zap,
  Save,
  SlidersHorizontal,
  Layers,
  Smile,
  Building2,
  Sparkles,
  Calculator,
  Globe,
  Atom,
  Bot,
  Code2,
  Brain,
  Award,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { PublicOfferItem, authHeaders } from "./types";

interface AdminSubjectsPricingTabProps {
  mode: "subjects" | "pricing";
  offers: PublicOfferItem[];
  onRefreshOffers: () => void;
  onOpenReceiptPreview: () => void;
  onNavigateSettings?: () => void;
  onToast: (msg: string) => void;
}

type CycleKey = "primary" | "middle" | "secondary" | "common";

const CYCLE_META: Record<
  CycleKey,
  { label: string; labelFr: string; bg: string; text: string; border: string; Icon: React.ElementType }
> = {
  primary: {
    label: "ابتدائي",
    labelFr: "Primaire",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    Icon: Smile,
  },
  middle: {
    label: "متوسط",
    labelFr: "CEM",
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    Icon: GraduationCap,
  },
  secondary: {
    label: "ثانوي",
    labelFr: "Lycée",
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
    Icon: Building2,
  },
  common: {
    label: "مشترك",
    labelFr: "Commun",
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    Icon: Sparkles,
  },
};

const PRD_COLOR_PALETTE = [
  "#6366f1", "#b45309", "#d97706", "#16a34a",
  "#059669", "#06b6d4", "#f59e0b", "#3b82f6",
  "#10b981", "#8b5cf6", "#ca8a04", "#0284c7",
  "#ec4899", "#7c3aed",
];

const SUBJECT_ICONS: { id: string; label: string; Icon: React.ElementType | null }[] = [
  { id: "book", label: "كتاب", Icon: BookOpen },
  { id: "calculator", label: "رياضيات", Icon: Calculator },
  { id: "globe", label: "لغات", Icon: Globe },
  { id: "atom", label: "علوم", Icon: Atom },
  { id: "code", label: "برمجة", Icon: Code2 },
  { id: "bot", label: "روبوتيك", Icon: Bot },
  { id: "brain", label: "فلسفة", Icon: Brain },
  { id: "award", label: "شهادة", Icon: Award },
  { id: "sparkles", label: "تحضيري", Icon: Sparkles },
  { id: "none", label: "بدون", Icon: null },
];

function renderSubjectIcon(iconId?: string, className = "w-4 h-4") {
  if (!iconId || iconId === "none") return null;
  const found = SUBJECT_ICONS.find((i) => i.id === iconId);
  const IconComp = found?.Icon || BookOpen;
  return <IconComp className={className} />;
}

export const AdminSubjectsPricingTab: React.FC<AdminSubjectsPricingTabProps> = ({
  mode,
  offers,
  onRefreshOffers,
  onOpenReceiptPreview,
  onNavigateSettings,
  onToast,
}) => {
  // Subjects state (from /api/v1/subjects per PRD)
  const [subjects, setSubjects] = useState<any[]>([]);
  const [subjectCounts, setSubjectCounts] = useState({
    all: 0,
    primary: 0,
    middle: 0,
    secondary: 0,
    common: 0,
  });
  const [approvedCycle, setApprovedCycle] = useState("Complexe (Tous cycles)");
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [subjectsError, setSubjectsError] = useState<string | null>(null);
  const [subjectSearch, setSubjectSearch] = useState("");
  const [cycleFilter, setCycleFilter] = useState<"all" | CycleKey>("all");

  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<any>(null);
  const [subName, setSubName] = useState("");
  const [subCode, setSubCode] = useState("");
  const [subCycle, setSubCycle] = useState<CycleKey>("common");
  const [subColor, setSubColor] = useState("#6366f1");
  const [subIcon, setSubIcon] = useState("book");
  const [subCodeError, setSubCodeError] = useState<string | null>(null);
  const [isSubmittingSubject, setIsSubmittingSubject] = useState(false);
  const [deletingSubject, setDeletingSubject] = useState<any>(null);
  const [isDeletingSubject, setIsDeletingSubject] = useState(false);

  // Pricing / Offers state (Stitch view-pricing)
  const [pricingFilter, setPricingFilter] = useState<"ALL" | "standard" | "special">("ALL");
  const [pricingSearch, setPricingSearch] = useState("");
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<PublicOfferItem | null>(null);
  const [offerTitle, setOfferTitle] = useState("");
  const [offerLangCode, setOfferLangCode] = useState("EN");
  const [offerPrice, setOfferPrice] = useState<number>(15000);
  const [offerDurationHours, setOfferDurationHours] = useState<number>(60);
  const [offerLevelBadge, setOfferLevelBadge] = useState("A1 - C1");
  const [offerCerts, setOfferCerts] = useState("شهادة معتمدة");
  const [offerDesc, setOfferDesc] = useState("");

  const fetchSubjects = useCallback(async () => {
    setLoadingSubjects(true);
    setSubjectsError(null);
    try {
      const params = new URLSearchParams();
      if (cycleFilter !== "all") params.set("cycle", cycleFilter);
      if (subjectSearch.trim()) params.set("search", subjectSearch.trim());
      const res = await fetch(`/api/v1/subjects?${params.toString()}`, { headers: authHeaders() });
      if (!res.ok) throw new Error("تعذر تحميل قائمة المواد الدراسية");
      const data = await res.json();
      setSubjects(Array.isArray(data?.items) ? data.items : []);
      if (data?.counts) setSubjectCounts(data.counts);
      if (data?.approved_cycle) setApprovedCycle(data.approved_cycle);
    } catch (err: any) {
      setSubjectsError(err?.message || "خطأ في الاتصال بالخادم");
    } finally {
      setLoadingSubjects(false);
    }
  }, [cycleFilter, subjectSearch]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const openAddSubjectModal = () => {
    setEditingSubject(null);
    setSubName("");
    setSubCode("");
    setSubCycle(cycleFilter === "all" ? "common" : cycleFilter);
    setSubColor("#6366f1");
    setSubIcon("book");
    setSubCodeError(null);
    setIsSubjectModalOpen(true);
  };

  const openEditSubjectModal = (sub: any) => {
    setEditingSubject(sub);
    setSubName(sub.name || "");
    setSubCode(sub.code || "");
    setSubCycle((sub.cycle as CycleKey) || "common");
    setSubColor(sub.color || "#6366f1");
    setSubIcon(sub.icon || "none");
    setSubCodeError(null);
    setIsSubjectModalOpen(true);
  };

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim() || !subCode.trim()) return;
    setIsSubmittingSubject(true);
    setSubCodeError(null);
    try {
      const url = editingSubject ? `/api/v1/subjects/${editingSubject.id}` : "/api/v1/subjects";
      const method = editingSubject ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          name: subName.trim(),
          code: subCode.trim().toUpperCase(),
          cycle: subCycle,
          color: subColor,
          icon: subIcon === "none" ? "" : subIcon,
        }),
      });
      if (res.status === 409) {
        const err = await res.json().catch(() => ({}));
        setSubCodeError(err?.detail || "هذا الرمز مستخدم بالفعل في نفس الطور");
        return;
      }
      if (res.ok) {
        onToast(editingSubject ? "تم تحديث المادة بنجاح" : "تمت إضافة المادة بنجاح");
        setIsSubjectModalOpen(false);
        fetchSubjects();
      } else {
        const err = await res.json().catch(() => ({}));
        onToast(err?.detail || "تعذر حفظ المادة");
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    } finally {
      setIsSubmittingSubject(false);
    }
  };

  const handleConfirmDeleteSubject = async () => {
    if (!deletingSubject) return;
    setIsDeletingSubject(true);
    try {
      const res = await fetch(`/api/v1/subjects/${deletingSubject.id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (res.ok) {
        onToast(`تم حذف المادة "${deletingSubject.name}" بنجاح`);
        setDeletingSubject(null);
        fetchSubjects();
      } else {
        const err = await res.json().catch(() => ({}));
        onToast(err?.detail || "تعذر حذف المادة لارتباطها بأفواج أو جداول");
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    } finally {
      setIsDeletingSubject(false);
    }
  };

  const openAddOffer = () => {
    setEditingOffer(null);
    setOfferTitle("");
    setOfferLangCode("EN");
    setOfferPrice(15000);
    setOfferDurationHours(60);
    setOfferLevelBadge("A1 - C1");
    setOfferCerts("شهادة معتمدة");
    setOfferDesc("");
    setIsOfferModalOpen(true);
  };

  const openEditOffer = (o: PublicOfferItem) => {
    const anyOffer = o as any;
    setEditingOffer(o);
    setOfferTitle(o.title || "");
    setOfferLangCode(o.language_code || "EN");
    setOfferPrice(Number(anyOffer.price_da ?? o.price ?? 15000));
    setOfferDurationHours(Number(anyOffer.duration_hours ?? 60));
    setOfferLevelBadge(anyOffer.levels || o.level_badge || "A1 - C1");
    setOfferCerts(anyOffer.certifications || "شهادة معتمدة");
    setOfferDesc(o.description || "");
    setIsOfferModalOpen(true);
  };

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim()) return;
    const payload = {
      title: offerTitle.trim(),
      language_code: offerLangCode.trim().toUpperCase(),
      levels: offerLevelBadge.trim(),
      certifications: offerCerts.trim(),
      duration_hours: Number(offerDurationHours) || 60,
      price_da: Number(offerPrice),
      description: offerDesc.trim(),
      is_active: true,
    };
    try {
      const url = editingOffer ? `/api/v1/public/offers/${editingOffer.id}` : "/api/v1/public/offers";
      const method = editingOffer ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        onToast(editingOffer ? "تم تحديث التسعيرة بنجاح" : "تمت إضافة تسعيرة الفوج بنجاح");
        setIsOfferModalOpen(false);
        onRefreshOffers();
      } else {
        onToast("تعذر حفظ التسعيرة");
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    }
  };

  const handleDeleteOffer = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا البند؟")) return;
    try {
      const res = await fetch(`/api/v1/public/offers/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (res.ok) {
        onToast("تم حذف البند بنجاح");
        onRefreshOffers();
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    }
  };

  // ==============================================================
  // 1. ACADEMIC SUBJECTS VIEW (Per PRD-المواد-الدراسية.md)
  // ==============================================================
  if (mode === "subjects") {
    const cycleTabs: { id: "all" | CycleKey; label: string; count: number; Icon: React.ElementType }[] = [
      { id: "all", label: "الكل / Toutes les matières", count: subjectCounts.all, Icon: Layers },
      { id: "primary", label: "الابتدائي / Primaire", count: subjectCounts.primary, Icon: Smile },
      { id: "middle", label: "المتوسط / CEM", count: subjectCounts.middle, Icon: GraduationCap },
      { id: "secondary", label: "الثانوي / Lycée", count: subjectCounts.secondary, Icon: Building2 },
      { id: "common", label: "المشتركة / Communes", count: subjectCounts.common, Icon: Sparkles },
    ];

    return (
      <div className="flex flex-col gap-6 text-right" dir="rtl">
        {/* Header Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#ffe7ff]">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#4a1257] text-[#fee083] flex items-center justify-center shadow-sm shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2f003b]">
                المواد المدرَّسة (Matières Enseignées)
              </h1>
              <p className="text-xs text-[#4e444e] mt-0.5">
                كتالوج موحد للمواد الدراسية حسب الأطوار التعليمية والدورات المشتركة (لغات، برمجة، دعم...)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddSubjectModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2f003b] hover:bg-[#4a1257] text-white text-xs font-extrabold transition-all shadow-sm cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 text-[#fee083]" />
            <span>+ إضافة مادة (Ajouter une Matière)</span>
          </button>
        </div>

        {/* Info Strip: Approved Cycle + Settings Link */}
        <div className="bg-[#ffeffd] px-5 py-3.5 rounded-2xl border border-[#ffe7ff] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs flex-wrap">
            <SlidersHorizontal className="w-4 h-4 text-[#4a1257]" />
            <span className="text-[#4e444e] font-bold">الطور المعتمد في المؤسسة:</span>
            <span className="px-2.5 py-1 rounded-lg bg-white text-[#2f003b] font-extrabold border border-[#ffe7ff]">
              {approvedCycle}
            </span>
          </div>
          {onNavigateSettings && (
            <button
              type="button"
              onClick={onNavigateSettings}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#fff7fb] border border-[#d1c2cf] text-[#2f003b] text-xs font-extrabold cursor-pointer self-start sm:self-auto"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#4a1257]" />
              <span>إعدادات الأطوار</span>
            </button>
          )}
        </div>

        {/* Filter Card + Bilingual Table */}
        <div className="bg-white rounded-2xl border border-[#ffe7ff] shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-[#2f003b] via-[#715c08] to-[#4a1257]" />
          <div className="p-5 border-b border-[#ffe7ff] flex flex-col gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              {cycleTabs.map((tab) => {
                const active = cycleFilter === tab.id;
                const TabIcon = tab.Icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCycleFilter(tab.id)}
                    className={`px-3.5 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                      active
                        ? "bg-[#2f003b] text-[#fee083] shadow-sm ring-2 ring-[#4a1257]/20"
                        : "bg-[#ffeffd] text-[#2f003b] hover:bg-[#ffe7ff]"
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                        active ? "bg-white/20 text-white" : "bg-white text-[#4a1257]"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[#80737f] absolute top-1/2 right-3 -translate-y-1/2" />
              <input
                type="text"
                value={subjectSearch}
                onChange={(e) => setSubjectSearch(e.target.value)}
                placeholder="بحث باسم المادة أو الرمز (CODE)..."
                className="w-full pr-9 pl-4 py-2 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/60 text-xs outline-none focus:border-[#4a1257]"
              />
            </div>
          </div>

          {loadingSubjects ? (
            <div className="p-10 text-center text-xs font-bold text-[#4a1257]">
              جاري تحميل قائمة المواد الدراسية...
            </div>
          ) : subjectsError ? (
            <div className="p-10 text-center space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#ba1a1a]">
                <AlertCircle className="w-4 h-4" />
                <span>{subjectsError}</span>
              </div>
              <div>
                <button
                  type="button"
                  onClick={fetchSubjects}
                  className="px-4 py-2 rounded-xl bg-[#ffeffd] text-[#2f003b] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>إعادة المحاولة</span>
                </button>
              </div>
            </div>
          ) : subjects.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-xs font-bold text-[#80737f]">لا توجد مواد مسجلة في هذا التبويب.</p>
              <button
                type="button"
                onClick={openAddSubjectModal}
                className="px-4 py-2 rounded-xl bg-[#2f003b] text-[#fee083] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter une Matière</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-[#ffeffd] text-[#2f003b] font-extrabold border-b border-[#ffe7ff]">
                  <tr>
                    <th className="py-3.5 px-5">MATIÈRE / المادة</th>
                    <th className="py-3.5 px-4">CODE / الرمز</th>
                    <th className="py-3.5 px-4">CYCLE SCOLAIRE / الطور</th>
                    <th className="py-3.5 px-4">COULEUR / اللون</th>
                    <th className="py-3.5 px-5 text-center">ACTIONS / إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ffe7ff]">
                  {subjects.map((sub) => {
                    const colorHex = sub.color || "#6366f1";
                    const cycleKey = (sub.cycle as CycleKey) || "common";
                    const meta = CYCLE_META[cycleKey] || CYCLE_META.common;
                    const CycleIcon = meta.Icon;
                    const iconNode = renderSubjectIcon(sub.icon, "w-4 h-4");

                    return (
                      <tr key={sub.id} className="hover:bg-[#fff7fb] transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <span
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border"
                              style={{
                                backgroundColor: `${colorHex}1F`,
                                borderColor: `${colorHex}40`,
                                color: colorHex,
                              }}
                            >
                              {iconNode}
                            </span>
                            <span className="font-extrabold text-[#2f003b] text-sm">{sub.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-1 rounded-full bg-[#ffeffd] text-[#2f003b] font-mono font-bold">
                            {sub.code}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${meta.bg} ${meta.text} ${meta.border}`}
                          >
                            <CycleIcon className="w-3.5 h-3.5" />
                            <span>{meta.label} ({meta.labelFr})</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-4 h-4 rounded border border-[#d1c2cf]"
                              style={{ backgroundColor: colorHex }}
                            />
                            <span className="font-mono text-[#4e444e]" dir="ltr">
                              {colorHex}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-center">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditSubjectModal(sub)}
                              title="تعديل"
                              className="p-1.5 rounded-lg text-[#4a1257] hover:bg-[#ffeffd] cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingSubject(sub)}
                              title="حذف"
                              className="p-1.5 rounded-lg text-[#ba1a1a] hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add/Edit Subject Modal with Live Row Preview, Palette & Icon Picker */}
        {isSubjectModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl w-full max-w-lg border border-[#ffe7ff] shadow-2xl overflow-hidden my-6">
              <div className="bg-[#2f003b] text-white p-5 flex items-center justify-between">
                <h3 className="text-sm font-extrabold">
                  {editingSubject ? "تعديل المادة الدراسية" : "إضافة مادة جديدة (Ajouter une Matière)"}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsSubjectModalOpen(false)}
                  className="text-white/70 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveSubject} className="p-6 space-y-4 text-xs font-bold">
                {/* Live Row Preview */}
                <div className="p-3.5 rounded-2xl bg-[#fff7fb] border border-[#ffe7ff] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: `${subColor}1F`,
                        borderColor: `${subColor}40`,
                        color: subColor,
                      }}
                    >
                      {renderSubjectIcon(subIcon, "w-4 h-4")}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-[#2f003b] truncate">
                        {subName || "اسم المادة"}
                      </div>
                      <div className="text-[11px] font-mono text-[#715c08]">
                        {subCode || "CODE"} • {CYCLE_META[subCycle].label}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#fee083] text-[#231b00] font-extrabold shrink-0">
                    معاينة مباشرة
                  </span>
                </div>

                <div>
                  <label className="block mb-1 text-[#4e444e]">اسم المادة (Matière) *</label>
                  <input
                    type="text"
                    required
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    placeholder="مثال: اللغة الإنجليزية أو Mathématiques"
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block mb-1 text-[#4e444e]">رمز المادة (Code) *</label>
                    <input
                      type="text"
                      required
                      value={subCode}
                      onChange={(e) => {
                        setSubCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, ""));
                        setSubCodeError(null);
                      }}
                      placeholder="MATH"
                      dir="ltr"
                      className={`w-full p-2.5 rounded-xl border bg-[#fff7fb] font-mono ${
                        subCodeError ? "border-[#ba1a1a]" : "border-[#d1c2cf]"
                      }`}
                    />
                    {subCodeError && (
                      <p className="text-[11px] text-[#ba1a1a] mt-1">{subCodeError}</p>
                    )}
                  </div>
                  <div>
                    <label className="block mb-1 text-[#4e444e]">الطور (Cycle scolaire) *</label>
                    <select
                      value={subCycle}
                      onChange={(e) => setSubCycle(e.target.value as CycleKey)}
                      className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                    >
                      <option value="primary">الابتدائي (Primaire)</option>
                      <option value="middle">المتوسط (CEM)</option>
                      <option value="secondary">الثانوي (Lycée)</option>
                      <option value="common">المشتركة / الدورات الإضافية (Commun)</option>
                    </select>
                  </div>
                </div>

                {/* Color Palette + Hex */}
                <div className="space-y-2">
                  <label className="block text-[#4e444e]">اللون (Couleur) *</label>
                  <div className="flex flex-wrap gap-1.5">
                    {PRD_COLOR_PALETTE.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setSubColor(hex)}
                        className={`w-6 h-6 rounded-lg border cursor-pointer transition-transform ${
                          subColor.toLowerCase() === hex ? "scale-110 ring-2 ring-[#2f003b]" : "border-[#d1c2cf]"
                        }`}
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={subColor}
                      onChange={(e) => setSubColor(e.target.value)}
                      className="w-11 h-9 rounded-lg border border-[#d1c2cf] cursor-pointer"
                    />
                    <input
                      type="text"
                      value={subColor}
                      onChange={(e) => setSubColor(e.target.value)}
                      dir="ltr"
                      className="flex-1 p-2 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono"
                    />
                  </div>
                </div>

                {/* Icon Picker */}
                <div className="space-y-2">
                  <label className="block text-[#4e444e]">الأيقونة (اختياري)</label>
                  <div className="flex flex-wrap gap-1.5">
                    {SUBJECT_ICONS.map((ic) => {
                      const active = subIcon === ic.id;
                      const IcComp = ic.Icon;
                      return (
                        <button
                          key={ic.id}
                          type="button"
                          onClick={() => setSubIcon(ic.id)}
                          className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                            active
                              ? "bg-[#2f003b] text-[#fee083] border-[#2f003b]"
                              : "bg-[#fff7fb] text-[#4e444e] border-[#d1c2cf]"
                          }`}
                        >
                          {IcComp && <IcComp className="w-3.5 h-3.5" />}
                          <span>{ic.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#ffe7ff]">
                  <button
                    type="button"
                    onClick={() => setIsSubjectModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingSubject}
                    className="px-5 py-2 rounded-xl bg-[#2f003b] text-[#fee083] font-extrabold cursor-pointer disabled:opacity-50"
                  >
                    {isSubmittingSubject ? "جاري الحفظ..." : "حفظ المادة"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deletingSubject && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-sm border border-[#ffe7ff] shadow-2xl p-6 space-y-4">
              <h3 className="text-base font-extrabold text-[#2f003b]">تأكيد حذف المادة</h3>
              <p className="text-xs text-[#4e444e] leading-relaxed">
                هل أنت متأكد من حذف المادة{" "}
                <strong className="text-[#2f003b]">"{deletingSubject.name}"</strong> ({deletingSubject.code})؟
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingSubject(null)}
                  className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  disabled={isDeletingSubject}
                  onClick={handleConfirmDeleteSubject}
                  className="px-4 py-2 rounded-xl bg-[#ba1a1a] text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
                >
                  {isDeletingSubject ? "جاري الحذف..." : "تأكيد الحذف"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==============================================================
  // 2. COURSES & PRICING VIEW (Stitch view-pricing)
  // ==============================================================
  const isSpecialOffer = (o: any) => {
    const lvl = (o.levels || o.level_badge || "").toLowerCase();
    const title = (o.title || "").toLowerCase();
    return (
      lvl.includes("vip") ||
      lvl.includes("مكثف") ||
      title.includes("vip") ||
      title.includes("مكثف") ||
      Number(o.price_da ?? o.price ?? 0) >= 20000
    );
  };

  const standardCount = offers.filter((o) => !isSpecialOffer(o)).length;
  const specialCount = offers.filter((o) => isSpecialOffer(o)).length;

  const filteredOffers = offers.filter((o) => {
    const q = pricingSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      (o.title || "").toLowerCase().includes(q) ||
      (o.language_code || "").toLowerCase().includes(q) ||
      ((o as any).levels || o.level_badge || "").toLowerCase().includes(q);
    const special = isSpecialOffer(o);
    const matchFilter =
      pricingFilter === "ALL" ||
      (pricingFilter === "standard" && !special) ||
      (pricingFilter === "special" && special);
    return matchSearch && matchFilter;
  });

  return (
    <div className="flex flex-col gap-6 text-right" dir="rtl">
      {/* Compact Top Section (Stitch view-pricing) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#fee083] text-[#231b00] text-xs font-extrabold">
              <Tag className="w-3.5 h-3.5" />
              <span>جدول الأسعار المعتمد</span>
            </span>
            <span className="text-[#80737f] text-xs">•</span>
            <span className="text-[#4e444e] text-xs font-bold">المعهد الدولي لتعليم اللغات</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#2f003b] tracking-tight">
            إدارة وضبط تسعيرة المواد والأفواج
          </h2>
          <p className="text-xs text-[#4e444e]">
            جدول التسعيرة الموحد للمعهد — عرض موحد وسريع لكافة الأطوار والأفواج الخاصة مع الفلترة الفورية.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={openAddOffer}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2f003b] hover:bg-[#4a1257] text-white text-xs font-extrabold shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#fee083]" />
            <span>+ إضافة تسعيرة فوج</span>
          </button>
          <button
            type="button"
            onClick={onOpenReceiptPreview}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#fee083] hover:bg-[#e1c46b] text-[#231b00] text-xs font-extrabold shadow-sm transition-all cursor-pointer"
          >
            <Receipt className="w-4 h-4" />
            <span>معاينة وتعميم التسعيرة على الوصل</span>
          </button>
          <button
            type="button"
            onClick={() => onToast("تم حفظ وتحديث جدول الرسوم بنجاح.")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ffeffd] hover:bg-[#ffe7ff] text-[#2f003b] text-xs font-extrabold shadow-sm transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>حفظ التغييرات</span>
          </button>
        </div>
      </div>

      {/* 3 Compact Metrics Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex items-center justify-between px-5 py-3.5 bg-white rounded-xl shadow-sm border border-[#ffe7ff]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#ffeffd] flex items-center justify-center text-[#2f003b]">
              <ListChecks className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-[#80737f]">إجمالي التسعيرات</span>
              <span className="text-base text-[#2f003b] font-extrabold">{offers.length} بنود مسجلة</span>
            </div>
          </div>
          <span className="text-[11px] text-[#715c08] bg-[#fee083]/50 px-2.5 py-0.5 rounded-md font-extrabold">
            محدث
          </span>
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 bg-white rounded-xl shadow-sm border border-[#ffe7ff]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#ffeffd] flex items-center justify-center text-[#2f003b]">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-[#80737f]">تسعير الأطوار الموحد</span>
              <span className="text-base text-[#2f003b] font-extrabold">{standardCount} أطوار عامة</span>
            </div>
          </div>
          <span className="text-[11px] text-[#2f003b] bg-[#ffeffd] px-2.5 py-0.5 rounded-md font-extrabold">
            موحد
          </span>
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 bg-white rounded-xl shadow-sm border border-[#ffe7ff]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#fee083]/50 flex items-center justify-center text-[#715c08]">
              <Zap className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-[#80737f]">أفواج خاصة ومسرعة</span>
              <span className="text-base text-[#715c08] font-extrabold">{specialCount} أفواج استثنائية</span>
            </div>
          </div>
          <span className="text-[11px] text-[#231b00] bg-[#fee083] px-2.5 py-0.5 rounded-md font-extrabold">
            استثناء VIP
          </span>
        </div>
      </div>

      {/* Unified Pricing Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#ffe7ff] overflow-hidden">
        <div className="p-4 border-b border-[#ffe7ff] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-[#fff7fb]/60">
          {/* Tab Filter Buttons */}
          <div className="flex items-center gap-1.5 p-1 bg-[#ffeffd] rounded-xl flex-wrap">
            <button
              type="button"
              onClick={() => setPricingFilter("ALL")}
              className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                pricingFilter === "ALL" ? "bg-[#2f003b] text-white shadow-sm" : "text-[#4e444e] hover:text-[#2f003b]"
              }`}
            >
              الكل ({offers.length})
            </button>
            <button
              type="button"
              onClick={() => setPricingFilter("standard")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                pricingFilter === "standard" ? "bg-[#2f003b] text-white shadow-sm" : "text-[#4e444e] hover:text-[#2f003b]"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#4a1257] inline-block" />
              <span>تسعير الأطوار الموحد ({standardCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setPricingFilter("special")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                pricingFilter === "special" ? "bg-[#2f003b] text-white shadow-sm" : "text-[#4e444e] hover:text-[#2f003b]"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#715c08] inline-block" />
              <span>أفواج خاصة ومسرعة ({specialCount})</span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#80737f] absolute right-3 top-2.5" />
            <input
              type="text"
              value={pricingSearch}
              onChange={(e) => setPricingSearch(e.target.value)}
              placeholder="ابحث باسم الفوج أو المادة..."
              className="w-full bg-white rounded-xl pr-9 pl-4 py-2 text-xs text-[#2f003b] border border-[#d1c2cf]/60 outline-none focus:border-[#4a1257]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-[#ffeffd]/70 text-[#4e444e] text-xs font-bold border-b border-[#ffe7ff]">
                <th className="py-3 px-5">اسم الفوج / المادة أو الطور</th>
                <th className="py-3 px-4">اللغة / المستوى</th>
                <th className="py-3 px-4">نوع التسعير</th>
                <th className="py-3 px-4">السعر المعتمد</th>
                <th className="py-3 px-4">طبيعة الحصة / ملاحظات</th>
                <th className="py-3 px-5 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffe7ff] text-xs">
              {filteredOffers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#80737f] font-bold">
                    لا توجد تسعيرات مطابقة للبحث.
                  </td>
                </tr>
              ) : (
                filteredOffers.map((o, idx) => {
                  const anyO = o as any;
                  const priceVal = Number(anyO.price_da ?? o.price ?? 0);
                  const levelText = anyO.levels || o.level_badge || "A1 - C1";
                  const special = isSpecialOffer(o);

                  return (
                    <tr key={o.id} className="hover:bg-[#fff7fb] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-lg bg-[#ffeffd] flex items-center justify-center text-[#2f003b] font-extrabold text-xs shrink-0">
                            {idx + 1}
                          </span>
                          <div className="flex flex-col">
                            <span className="text-[#2f003b] font-extrabold text-sm">{o.title}</span>
                            <span className="text-[#80737f] text-[11px] font-mono">
                              {anyO.code || o.language_code}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-[#4e444e] font-bold">{levelText}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        {special ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#fee083] text-[#231b00] text-[11px] font-extrabold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#715c08]" />
                            فوج خاص / مكثف
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ffeffd] text-[#2f003b] text-[11px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#4a1257]" />
                            تسعير طور موحد
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-baseline gap-1">
                          <span className="text-base text-[#2f003b] font-black font-mono">
                            {priceVal.toLocaleString("ar-DZ")}
                          </span>
                          <span className="text-[#80737f] text-[11px] font-bold">د.ج</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#4e444e] max-w-xs truncate">
                        {anyO.duration_hours ? `${anyO.duration_hours} ساعة` : o.duration || "60 ساعة"} •{" "}
                        {anyO.certifications || o.description || "شهادة معتمدة"}
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditOffer(o)}
                            title="تعديل"
                            className="p-1.5 rounded-lg text-[#4a1257] hover:bg-[#ffeffd] cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteOffer(o.id)}
                            title="حذف"
                            className="p-1.5 rounded-lg text-[#ba1a1a] hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Offer Modal */}
      {isOfferModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md border border-[#ffe7ff] shadow-2xl overflow-hidden">
            <div className="bg-[#2f003b] text-white p-5 flex items-center justify-between">
              <h3 className="text-sm font-extrabold">
                {editingOffer ? "تعديل تسعيرة الفوج / الدورة" : "إضافة تسعيرة فوج جديد"}
              </h3>
              <button
                type="button"
                onClick={() => setIsOfferModalOpen(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveOffer} className="p-6 space-y-4 text-xs font-bold">
              <div>
                <label className="block mb-1 text-[#4e444e]">اسم الفوج / المسار *</label>
                <input
                  type="text"
                  required
                  value={offerTitle}
                  onChange={(e) => setOfferTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-[#4e444e]">رمز اللغة</label>
                  <input
                    type="text"
                    value={offerLangCode}
                    onChange={(e) => setOfferLangCode(e.target.value)}
                    dir="ltr"
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[#4e444e]">السعر المعتمد (د.ج)</label>
                  <input
                    type="number"
                    required
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-[#4e444e]">عدد الساعات</label>
                  <input
                    type="number"
                    value={offerDurationHours}
                    onChange={(e) => setOfferDurationHours(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[#4e444e]">المستويات / الطور</label>
                  <input
                    type="text"
                    value={offerLevelBadge}
                    onChange={(e) => setOfferLevelBadge(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                  />
                </div>
              </div>
              <div>
                <label className="block mb-1 text-[#4e444e]">الشهادة / الملاحظات</label>
                <input
                  type="text"
                  value={offerCerts}
                  onChange={(e) => setOfferCerts(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                />
              </div>
              <div>
                <label className="block mb-1 text-[#4e444e]">الوصف</label>
                <textarea
                  rows={2}
                  value={offerDesc}
                  onChange={(e) => setOfferDesc(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#ffe7ff]">
                <button
                  type="button"
                  onClick={() => setIsOfferModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#2f003b] text-[#fee083] font-extrabold cursor-pointer"
                >
                  حفظ التسعيرة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
