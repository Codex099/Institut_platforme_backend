"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import {
  Building2,
  Globe,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Phone,
  BookOpen,
  GraduationCap,
  Users,
  Clock,
  Zap,
  PlusCircle,
  X,
  User,
  Calendar,
  Mail,
  ShieldAlert,
  WalletCards,
  UploadCloud,
  FileCheck2,
  Trash2,
  Eye,
  AlertCircle,
  KeyRound,
  RotateCcw,
  QrCode,
  Download,
  Printer,
  Check,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { Lang, applyDocumentLanguage, getStoredLanguage } from "@/lib/i18n";

type TrackMode = "presentiel" | "online";

interface BranchItem {
  id: number;
  name: string;
  city: string;
  address: string;
  phone: string;
  google_maps_url?: string;
}

interface FormationTypeItem {
  id: number;
  code: "languages" | "support";
  label_ar: string;
  label_fr: string;
  label_en: string;
}

interface FormationItem {
  id: number;
  code: string;
  type_code: string;
  name_ar: string;
  name_fr: string;
  name_en: string;
  description_ar: string;
  description_fr: string;
  groups_count: number;
  available_seats_total: number;
}

interface PricePlanItem {
  id: number;
  label_ar: string;
  label_fr: string;
  amount: number;
  currency: string;
  billing_period: string;
  is_accelerated_rate: boolean;
}

interface GroupItem {
  id: number;
  formation_id: number;
  branch_id: number | null;
  mode: TrackMode;
  group_code: string;
  name_ar: string;
  name_fr: string;
  schedule_ar: string;
  schedule_fr: string;
  teacher_name: string;
  room_name: string;
  capacity: number;
  enrolled_count: number;
  remaining_seats: number;
  is_full: boolean;
  level_target: string;
  is_accelerated: boolean;
  price_plans: PricePlanItem[];
}

interface EducationLevelItem {
  id: number;
  category: "primaire" | "moyen" | "secondaire" | "employee" | "other";
  code: string;
  label_ar: string;
  label_fr: string;
  label_en: string;
  requires_details: boolean;
}

interface SelectedSelection {
  formation: FormationItem;
  group: GroupItem;
  price_plan_id: number | null;
}

interface UploadedDocInfo {
  id: number;
  doc_type: "national_id" | "photo" | "parental_authorization" | "level_certificate";
  original_name: string;
  mime_type: string;
  file_size: number;
  preview_url: string;
}

function RegisterFlowContent() {
  const searchParams = useSearchParams();
  const [currentLang, setCurrentLang] = useState<Lang>("ar");
  const isRTL = currentLang === "ar";
  const isFR = currentLang === "fr";

  const tr = (ar: string, fr: string, en?: string) =>
    isRTL ? ar : isFR ? fr : en || fr;

  // Track mode ("presentiel" | "online")
  const [mode, setMode] = useState<TrackMode>("presentiel");
  const [stepIndex, setStepIndex] = useState<number>(0);

  // Catalog data from real DB
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [formationTypes, setFormationTypes] = useState<FormationTypeItem[]>([]);
  const [educationLevels, setEducationLevels] = useState<EducationLevelItem[]>([]);
  const [onlineConfig, setOnlineConfig] = useState({
    requires_documents: false,
    requires_level: false,
  });

  // Dynamic step data
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const [selectedTypeCode, setSelectedTypeCode] = useState<"languages" | "support">("languages");
  const [formations, setFormations] = useState<FormationItem[]>([]);
  const [loadingFormations, setLoadingFormations] = useState(false);

  const [activeFormation, setActiveFormation] = useState<FormationItem | null>(null);
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(false);

  // Multi-selection of groups & chosen plans
  const [selections, setSelections] = useState<SelectedSelection[]>([]);

  // Personal info
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Age & Guardian (<18)
  const [computedAge, setComputedAge] = useState<number | null>(null);
  const isMinor = computedAge !== null && computedAge < 18;
  const [guardianName, setGuardianName] = useState("");
  const [guardianRel, setGuardianRel] = useState("father");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [guardianIdNum, setGuardianIdNum] = useState("");

  // Education Level
  const [levelCategory, setLevelCategory] = useState<
    "primaire" | "moyen" | "secondaire" | "employee" | "other" | ""
  >("");
  const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);
  const [levelDetail, setLevelDetail] = useState("");
  const [employeeSector, setEmployeeSector] = useState("");

  // Documents
  const [draftKey, setDraftKey] = useState<string>("");
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, UploadedDocInfo>>({});
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null);

  // Confirmation dialog + OTP + Receipt
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");
  const [receiptData, setReceiptData] = useState<any>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Build ordered step IDs per track
  const steps = React.useMemo(() => {
    if (mode === "presentiel") {
      return [
        { id: "branch", label: tr("الفرع", "Centre", "Branch") },
        { id: "formation", label: tr("التكوين", "Formation", "Program") },
        { id: "groups", label: tr("الأفواج", "Groupes", "Groups") },
        { id: "personal", label: tr("البيانات الشخصية", "Infos perso", "Personal") },
        { id: "level", label: tr("المستوى الدراسي", "Niveau", "Level") },
        { id: "price", label: tr("التسعيرة", "Tarifs", "Pricing") },
        { id: "documents", label: tr("الوثائق", "Documents", "Documents") },
        { id: "review", label: tr("المراجعة والتأكيد", "Confirmation", "Review") },
        { id: "otp", label: tr("تأكيد OTP", "Code OTP", "OTP") },
        { id: "receipt", label: tr("وصل التسجيل QR", "Reçu QR", "Receipt") },
      ];
    }
    const onlineSteps = [
      { id: "formation", label: tr("التكوين أونلاين", "Formation Online", "Online Program") },
      { id: "groups", label: tr("الأفواج", "Groupes", "Groups") },
      { id: "personal", label: tr("البيانات الشخصية", "Infos perso", "Personal") },
    ];
    if (onlineConfig.requires_level) {
      onlineSteps.push({ id: "level", label: tr("المستوى", "Niveau", "Level") });
    }
    onlineSteps.push({ id: "price", label: tr("خطة السعر", "Tarif", "Price Plan") });
    if (onlineConfig.requires_documents) {
      onlineSteps.push({ id: "documents", label: tr("الوثائق", "Documents", "Documents") });
    }
    onlineSteps.push(
      { id: "review", label: tr("المراجعة والتأكيد", "Confirmation", "Review") },
      { id: "otp", label: tr("تأكيد OTP", "Code OTP", "OTP") },
      { id: "receipt", label: tr("وصل التسجيل QR", "Reçu QR", "Receipt") }
    );
    return onlineSteps;
  }, [mode, onlineConfig, currentLang]);

  const currentStepObj = steps[stepIndex] || steps[0];
  const currentStepId = currentStepObj?.id || "branch";

  // Init language & URL parameters
  useEffect(() => {
    const saved = getStoredLanguage();
    setCurrentLang(saved);
    applyDocumentLanguage(saved);
  }, []);

  useEffect(() => {
    const urlMode = searchParams.get("mode");
    const urlBranch = searchParams.get("branch");
    if (urlMode === "online" || urlMode === "presentiel") {
      setMode(urlMode);
      setStepIndex(0);
    }
    if (urlBranch) {
      const parsed = parseInt(urlBranch, 10);
      if (!Number.isNaN(parsed)) setSelectedBranchId(parsed);
    }
  }, [searchParams]);

  // Fetch initial catalog config
  const fetchConfig = useCallback(async () => {
    try {
      setLoadingConfig(true);
      const res = await fetch("/api/v1/inscription/catalog/config", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setBranches(data.branches || []);
        setFormationTypes(data.formation_types || []);
        setEducationLevels(data.education_levels || []);
        if (data.online_config) setOnlineConfig(data.online_config);
        setSelectedBranchId((prev) => prev || data.branches?.[0]?.id || null);
      }
    } catch {
      // keep previous
    } finally {
      setLoadingConfig(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  // Initialize / restore server draft
  useEffect(() => {
    const storageKey = "inscription_draft_key_v2";
    const existing = typeof window !== "undefined" ? localStorage.getItem(storageKey) : null;
    if (existing) {
      setDraftKey(existing);
      fetch(`/api/v1/inscription/drafts/${existing}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data || data.status === "confirmed" || data.status === "approved") {
            // Start fresh draft if already finalized
            const fresh = `drf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
            setDraftKey(fresh);
            localStorage.setItem(storageKey, fresh);
            return;
          }
          if (data.payload) {
            const p = data.payload;
            if (p.firstName) setFirstName(p.firstName);
            if (p.lastName) setLastName(p.lastName);
            if (p.birthDate) setBirthDate(p.birthDate);
            if (p.birthPlace) setBirthPlace(p.birthPlace);
            if (p.email) setEmail(p.email);
            if (p.phone) setPhone(p.phone);
            if (p.guardianName) setGuardianName(p.guardianName);
            if (p.guardianRel) setGuardianRel(p.guardianRel);
            if (p.guardianPhone) setGuardianPhone(p.guardianPhone);
            if (p.guardianEmail) setGuardianEmail(p.guardianEmail);
            if (p.levelCategory) setLevelCategory(p.levelCategory);
            if (p.selectedLevelId) setSelectedLevelId(p.selectedLevelId);
            if (p.levelDetail) setLevelDetail(p.levelDetail);
            if (p.employeeSector) setEmployeeSector(p.employeeSector);
            if (Array.isArray(p.selections) && p.selections.length > 0) {
              setSelections(p.selections);
            }
          }
          if (Array.isArray(data.documents)) {
            const docMap: Record<string, UploadedDocInfo> = {};
            data.documents.forEach((d: UploadedDocInfo) => {
              docMap[d.doc_type] = d;
            });
            setUploadedDocs(docMap);
          }
        })
        .catch(() => {});
    } else {
      const fresh = `drf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      setDraftKey(fresh);
      if (typeof window !== "undefined") localStorage.setItem(storageKey, fresh);
    }
  }, []);

  // Auto-save draft whenever key state changes (debounced)
  useEffect(() => {
    if (!draftKey || receiptData) return;
    const timer = setTimeout(() => {
      fetch("/api/v1/inscription/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draft_key: draftKey,
          mode,
          branch_id: mode === "presentiel" ? selectedBranchId : null,
          payload: {
            firstName,
            lastName,
            birthDate,
            birthPlace,
            email,
            phone,
            guardianName,
            guardianRel,
            guardianPhone,
            guardianEmail,
            levelCategory,
            selectedLevelId,
            levelDetail,
            employeeSector,
            selections,
          },
        }),
      }).catch(() => {});
    }, 500);
    return () => clearTimeout(timer);
  }, [
    draftKey,
    mode,
    selectedBranchId,
    firstName,
    lastName,
    birthDate,
    birthPlace,
    email,
    phone,
    guardianName,
    guardianRel,
    guardianPhone,
    guardianEmail,
    levelCategory,
    selectedLevelId,
    levelDetail,
    employeeSector,
    selections,
    receiptData,
  ]);

  // Fetch formations for current branch/type/mode
  const fetchFormations = useCallback(async () => {
    if (mode === "presentiel" && !selectedBranchId) return;
    try {
      setLoadingFormations(true);
      const qs = new URLSearchParams({ mode });
      if (mode === "presentiel" && selectedBranchId) qs.set("branch_id", String(selectedBranchId));
      if (selectedTypeCode) qs.set("type_code", selectedTypeCode);
      const res = await fetch(`/api/v1/inscription/catalog/formations?${qs.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const list: FormationItem[] = await res.json();
        setFormations(list);
      }
    } catch {
      setFormations([]);
    } finally {
      setLoadingFormations(false);
    }
  }, [mode, selectedBranchId, selectedTypeCode]);

  useEffect(() => {
    fetchFormations();
  }, [fetchFormations]);

  // Fetch groups for activeFormation + refetch on window focus for real-time capacity & pricing
  const fetchGroups = useCallback(async () => {
    if (!activeFormation) return;
    try {
      setLoadingGroups(true);
      const qs = new URLSearchParams({
        formation_id: String(activeFormation.id),
        mode,
      });
      if (mode === "presentiel" && selectedBranchId) {
        qs.set("branch_id", String(selectedBranchId));
      }
      const res = await fetch(`/api/v1/inscription/catalog/groups?${qs.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data: GroupItem[] = await res.json();
        setGroups(data);
        // Sync updated capacity / price plans into any selected items from this formation
        setSelections((prev) =>
          prev.map((sel) => {
            const freshGroup = data.find((g) => g.id === sel.group.id);
            if (!freshGroup) return sel;
            return {
              ...sel,
              group: freshGroup,
              price_plan_id:
                freshGroup.price_plans.find((p) => p.id === sel.price_plan_id)?.id ||
                freshGroup.price_plans[0]?.id ||
                null,
            };
          })
        );
      }
    } catch {
      setGroups([]);
    } finally {
      setLoadingGroups(false);
    }
  }, [activeFormation, mode, selectedBranchId]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  // Real-time refresh on focus & step change
  useEffect(() => {
    const onFocus = () => {
      fetchConfig();
      fetchFormations();
      fetchGroups();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [fetchConfig, fetchFormations, fetchGroups]);

  // Live age computation
  useEffect(() => {
    if (!birthDate || birthDate.length < 10) {
      setComputedAge(null);
      return;
    }
    const dob = new Date(birthDate);
    if (Number.isNaN(dob.getTime())) {
      setComputedAge(null);
      return;
    }
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    setComputedAge(age);
  }, [birthDate]);

  // OTP resend cooldown timer
  useEffect(() => {
    if (otpCooldown <= 0) return;
    const t = setInterval(() => setOtpCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [otpCooldown]);

  const handleModeSwitch = (nextMode: TrackMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setSelections([]);
    setActiveFormation(null);
    setGroups([]);
    setStepIndex(0);
    setErrorMsg(null);
  };

  const toggleGroupSelection = (group: GroupItem) => {
    if (!activeFormation || group.is_full) return;
    setSelections((prev) => {
      const exists = prev.some((s) => s.group.id === group.id);
      if (exists) {
        return prev.filter((s) => s.group.id !== group.id);
      }
      return [
        ...prev,
        {
          formation: activeFormation,
          group,
          price_plan_id: group.price_plans[0]?.id || null,
        },
      ];
    });
  };

  const handleSelectPricePlan = (groupId: number, planId: number) => {
    setSelections((prev) =>
      prev.map((s) => (s.group.id === groupId ? { ...s, price_plan_id: planId } : s))
    );
  };

  const computedTotal = selections.reduce((sum, sel) => {
    const plan =
      sel.group.price_plans.find((p) => p.id === sel.price_plan_id) || sel.group.price_plans[0];
    return sum + (plan ? Number(plan.amount) : 0);
  }, 0);

  // File upload handler
  const handleFileUpload = async (
    docType: "national_id" | "photo" | "parental_authorization" | "level_certificate",
    file: File
  ) => {
    setErrorMsg(null);
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg(
        tr(
          "حجم الملف يتجاوز 5 ميغابايت.",
          "La taille du fichier dépasse 5 Mo.",
          "File size exceeds 5 MB."
        )
      );
      return;
    }
    try {
      setUploadingDocType(docType);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("draft_key", draftKey);
      fd.append("doc_type", docType);

      const res = await fetch("/api/v1/inscription/documents/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.details || data.detail || "Upload failed");
      }
      setUploadedDocs((prev) => ({ ...prev, [docType]: data }));
    } catch (err: any) {
      setErrorMsg(err.message || "تعذر رفع الملف");
    } finally {
      setUploadingDocType(null);
    }
  };

  const handleRemoveDoc = async (docType: string) => {
    const doc = uploadedDocs[docType];
    if (!doc) return;
    await fetch(
      `/api/v1/inscription/documents/${doc.id}?draft_key=${encodeURIComponent(draftKey)}`,
      { method: "DELETE" }
    ).catch(() => {});
    setUploadedDocs((prev) => {
      const next = { ...prev };
      delete next[docType];
      return next;
    });
  };

  // Validate current step before advancing
  const isCurrentStepValid = (): boolean => {
    if (currentStepId === "branch") return Boolean(selectedBranchId);
    if (currentStepId === "formation") return Boolean(activeFormation) || selections.length > 0;
    if (currentStepId === "groups") return selections.length > 0;
    if (currentStepId === "personal") {
      const baseOk =
        firstName.trim().length >= 2 &&
        lastName.trim().length >= 2 &&
        birthDate.length === 10 &&
        birthPlace.trim().length >= 2 &&
        email.includes("@") &&
        phone.trim().length >= 6 &&
        computedAge !== null &&
        computedAge >= 4;
      if (!baseOk) return false;
      if (isMinor) {
        return guardianName.trim().length >= 2 && guardianPhone.trim().length >= 6;
      }
      return true;
    }
    if (currentStepId === "level") {
      if (!levelCategory || !selectedLevelId) return false;
      if (levelCategory === "other" && levelDetail.trim().length < 2) return false;
      if (levelCategory === "employee" && employeeSector.trim().length < 2) return false;
      return true;
    }
    if (currentStepId === "price") {
      return selections.length > 0 && selections.every((s) => Boolean(s.price_plan_id));
    }
    if (currentStepId === "documents") {
      const hasBasic =
        Boolean(uploadedDocs.national_id) &&
        Boolean(uploadedDocs.photo) &&
        (mode === "online" || Boolean(uploadedDocs.level_certificate));
      if (!hasBasic) return false;
      if (mode === "presentiel" && isMinor && !uploadedDocs.parental_authorization) return false;
      return true;
    }
    return true;
  };

  const goToNextStep = () => {
    setErrorMsg(null);
    if (!isCurrentStepValid()) {
      setErrorMsg(
        tr(
          "يرجى إكمال جميع الحقول الإلزامية قبل المتابعة.",
          "Veuillez compléter tous les champs obligatoires avant de continuer.",
          "Please complete all required fields to proceed."
        )
      );
      return;
    }
    if (currentStepId === "review") {
      setShowConfirmModal(true);
      return;
    }
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToPrevStep = () => {
    setErrorMsg(null);
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSendOtp = async () => {
    setErrorMsg(null);
    try {
      setIsSendingOtp(true);
      const res = await fetch("/api/v1/inscription/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), purpose: "registration" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.details || data.detail || "Failed to send OTP");
      }
      setOtpSent(true);
      setOtpCooldown(data.cooldown_seconds || 60);
    } catch (err: any) {
      setErrorMsg(err.message || "تعذر إرسال رمز OTP");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleProceedFromConfirmModal = async () => {
    setShowConfirmModal(false);
    if (!idempotencyKey) {
      setIdempotencyKey(`idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);
    }
    const otpStepIdx = steps.findIndex((s) => s.id === "otp");
    if (otpStepIdx >= 0) {
      setStepIndex(otpStepIdx);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    await handleSendOtp();
  };

  const handleFinalizeRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (otpCode.trim().length !== 6) {
      setErrorMsg(tr("أدخل رمز التحقق المكون من 6 أرقام.", "Saisissez le code à 6 chiffres."));
      return;
    }
    try {
      setIsConfirming(true);
      const res = await fetch("/api/v1/inscription/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draft_key: draftKey,
          idempotency_key:
            idempotencyKey || `idem_${draftKey}_${Date.now()}`,
          mode,
          branch_id: mode === "presentiel" ? selectedBranchId : null,
          items: selections.map((s) => ({
            formation_id: s.formation.id,
            group_id: s.group.id,
            price_plan_id: s.price_plan_id,
          })),
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          birth_date: birthDate,
          birth_place: birthPlace.trim(),
          email: email.trim(),
          phone: phone.trim(),
          education_level_id: selectedLevelId,
          education_level_detail: levelDetail.trim() || null,
          employee_sector: employeeSector.trim() || null,
          guardian: isMinor
            ? {
                full_name: guardianName.trim(),
                relationship: guardianRel,
                phone: guardianPhone.trim(),
                email: guardianEmail.trim() || null,
                national_id: guardianIdNum.trim() || null,
              }
            : null,
          otp_code: otpCode.trim(),
          confirmed_dialog: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.details || data.detail || "فشل تأكيد التسجيل");
      }
      setReceiptData(data);
      if (typeof window !== "undefined") {
        localStorage.removeItem("inscription_draft_key_v2");
      }
      const receiptIdx = steps.findIndex((s) => s.id === "receipt");
      if (receiptIdx >= 0) setStepIndex(receiptIdx);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setErrorMsg(err.message || "خطأ في التحقق من OTP");
    } finally {
      setIsConfirming(false);
    }
  };

  const selectedBranch = branches.find((b) => b.id === selectedBranchId) || null;
  const subLevelsForCategory = educationLevels.filter((l) => l.category === levelCategory);
  const progressPercent = Math.round(((stepIndex + 1) / steps.length) * 100);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#FAF8FC] text-[#1F0B36]"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <Header
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
        activeTrack={mode}
        hideBottomBar
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-9 pb-28 sm:pb-12 space-y-6">
        {/* Track Selector Cards (Online vs Présentiel) - hidden once receipt issued */}
        {currentStepId !== "receipt" && (
          <section className="space-y-3 no-print">
            <div className="text-center space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF7DF] text-[#92400E] text-[11px] font-black border border-amber-200">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {tr(
                    "بوابة التسجيل الإلكتروني الرسمية",
                    "Portail d'inscription officiel",
                    "Official Registration Portal"
                  )}
                </span>
              </span>
              <h1 className="text-xl sm:text-3xl font-black text-[#1F0B36]">
                {tr(
                  "اختر مسار التسجيل المناسب لك",
                  "Choisissez votre mode d'inscription",
                  "Choose Your Registration Track"
                )}
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => handleModeSwitch("presentiel")}
                className={`min-h-[76px] p-4 sm:p-5 rounded-2xl border-2 text-start flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  mode === "presentiel"
                    ? "bg-[#FEF7DF] border-[#2D0C4E] shadow-md ring-2 ring-[#F5C443]/50"
                    : "bg-white border-purple-100 hover:border-purple-300"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      mode === "presentiel"
                        ? "bg-[#2D0C4E] text-[#F5C443]"
                        : "bg-[#F4EFFA] text-[#2D0C4E]"
                    }`}
                  >
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm sm:text-base font-black text-[#1F0B36] block">
                      {tr("التسجيل الحضوري (Présentiel)", "Inscription Présentiel", "In-Person (Présentiel)")}
                    </span>
                    <span className="text-xs text-[#5B4670] font-medium block truncate">
                      {tr(
                        "دراسة مباشرة في أقرب فرع معتمد مع اختيار الأفواج",
                        "Cours en centre dans la branche la plus proche",
                        "Attend classes at your nearest campus"
                      )}
                    </span>
                  </div>
                </div>
                {mode === "presentiel" && (
                  <CheckCircle2 className="w-6 h-6 text-[#2D0C4E] shrink-0" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleModeSwitch("online")}
                className={`min-h-[76px] p-4 sm:p-5 rounded-2xl border-2 text-start flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  mode === "online"
                    ? "bg-[#2D0C4E] text-white border-[#2D0C4E] shadow-md ring-2 ring-[#F5C443]/60"
                    : "bg-white border-purple-100 hover:border-purple-300"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      mode === "online"
                        ? "bg-[#F5C443] text-[#2D0C4E]"
                        : "bg-[#F4EFFA] text-[#2D0C4E]"
                    }`}
                  >
                    <Globe className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm sm:text-base font-black block">
                      {tr("التسجيل أونلاين (Online)", "Inscription Online", "Online Registration")}
                    </span>
                    <span
                      className={`text-xs font-medium block truncate ${
                        mode === "online" ? "text-purple-200" : "text-[#5B4670]"
                      }`}
                    >
                      {tr(
                        "دروس تفاعلية مباشرة عن بُعد مع أفواج مخصصة",
                        "Cours interactifs à distance sans déplacement",
                        "Live distance learning cohorts"
                      )}
                    </span>
                  </div>
                </div>
                {mode === "online" && (
                  <CheckCircle2 className="w-6 h-6 text-[#F5C443] shrink-0" />
                )}
              </button>
            </div>
          </section>
        )}

        {/* Responsive Stepper: Compact Progress Bar on Mobile (<640px), Pill Bar on Tablet/Desktop */}
        {currentStepId !== "receipt" && (
          <div className="surface-card p-3.5 sm:p-4 no-print">
            {/* Mobile Compact Bar */}
            <div className="sm:hidden space-y-2">
              <div className="flex items-center justify-between text-xs font-black text-[#1F0B36]">
                <span>
                  {tr(
                    `المرحلة ${stepIndex + 1} من ${steps.length}: ${currentStepObj?.label}`,
                    `Étape ${stepIndex + 1}/${steps.length} : ${currentStepObj?.label}`
                  )}
                </span>
                <span className="font-mono text-[#5C248B]">{progressPercent}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#F4EFFA] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#2D0C4E] to-[#F5C443] rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Tablet / Desktop Step Pills */}
            <div className="hidden sm:flex items-center gap-2 overflow-x-auto pb-1">
              {steps.map((st, idx) => {
                const isDone = idx < stepIndex;
                const isActive = idx === stepIndex;
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={idx > stepIndex}
                    onClick={() => {
                      if (idx < stepIndex) setStepIndex(idx);
                    }}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all ${
                      isActive
                        ? "bg-[#2D0C4E] text-[#F5C443] shadow-sm"
                        : isDone
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-pointer"
                          : "bg-[#FAF8FC] text-[#7C6A90] border border-purple-100 opacity-70 cursor-not-allowed"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-mono ${
                        isActive
                          ? "bg-[#F5C443] text-[#2D0C4E]"
                          : isDone
                            ? "bg-emerald-600 text-white"
                            : "bg-purple-100 text-[#5B4670]"
                      }`}
                    >
                      {isDone ? <Check className="w-3 h-3" /> : idx + 1}
                    </span>
                    <span>{st.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Selected Groups Persistent Chip Summary Bar */}
        {selections.length > 0 && currentStepId !== "receipt" && (
          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-purple-200/80 shadow-xs space-y-2 no-print">
            <div className="flex items-center justify-between gap-2 text-xs font-black text-[#2D0C4E]">
              <span>
                {tr(
                  `الاختيارات المحفوظة (${selections.length}):`,
                  `Sélections conservées (${selections.length}) :`
                )}
              </span>
              {currentStepId !== "formation" && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = steps.findIndex((s) => s.id === "formation");
                    if (idx >= 0) setStepIndex(idx);
                  }}
                  className="text-xs font-black text-[#5C248B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>{tr("إضافة تكوين آخر", "Ajouter une formation")}</span>
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {selections.map((sel) => (
                <span
                  key={sel.group.id}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F4EFFA] border border-purple-200 text-xs font-bold text-[#1F0B36]"
                >
                  <span>
                    {isRTL ? sel.formation.name_ar : sel.formation.name_fr} — {sel.group.group_code}
                  </span>
                  {sel.group.is_accelerated && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-black">
                      {tr("مكثف", "Accéléré")}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="Remove selection"
                    onClick={() =>
                      setSelections((prev) => prev.filter((x) => x.group.id !== sel.group.id))
                    }
                    className="p-0.5 rounded-full hover:bg-rose-100 text-rose-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ============================================================
            STEP VIEWS
           ============================================================ */}
        <div className="surface-card p-5 sm:p-8 space-y-6">
          {/* STEP: BRANCH (Présentiel only) */}
          {currentStepId === "branch" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-[#1F0B36]">
                  {tr(
                    "1. اختر أقرب فرع إليك للدراسة الحضورية",
                    "1. Choisissez le centre le plus proche"
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-[#5B4670] font-medium mt-1">
                  {tr(
                    "يتم عرض التكوينات والأفواج المتاحة فعلياً في الفرع المختار.",
                    "Les formations et groupes affichés dépendent directement du centre sélectionné."
                  )}
                </p>
              </div>

              {loadingConfig ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-32 rounded-2xl bg-[#F4EFFA] animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {branches.map((b) => {
                    const selected = selectedBranchId === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setSelectedBranchId(b.id);
                          setSelections([]);
                          setActiveFormation(null);
                        }}
                        className={`p-5 rounded-2xl border-2 text-start space-y-2.5 transition-all cursor-pointer ${
                          selected
                            ? "bg-[#FEF7DF]/60 border-[#2D0C4E] shadow-md"
                            : "bg-white border-purple-100 hover:border-purple-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-full bg-[#2D0C4E] text-[#F5C443] text-[11px] font-black">
                            {b.city || "الجزائر"}
                          </span>
                          {selected && <CheckCircle2 className="w-5 h-5 text-[#2D0C4E]" />}
                        </div>
                        <h3 className="text-base font-black text-[#1F0B36]">{b.name}</h3>
                        <p className="text-xs text-[#5B4670] font-medium flex items-start gap-1.5">
                          <MapPin className="w-4 h-4 text-[#5C248B] shrink-0 mt-0.5" />
                          <span>{b.address}</span>
                        </p>
                        {b.phone && (
                          <p className="text-xs font-mono font-bold text-[#1F0B36]" dir="ltr">
                            {b.phone}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP: FORMATION TYPE & AVAILABLE FORMATIONS (No prices shown here) */}
          {currentStepId === "formation" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-[#1F0B36]">
                  {mode === "presentiel"
                    ? tr(
                        "2. اختر نوع التكوين واللغة أو المادة المطلوبة",
                        "2. Choisissez le type et la formation souhaitée"
                      )
                    : tr(
                        "1. اختر التكوين المتاح أونلاين",
                        "1. Choisissez votre formation en ligne"
                      )}
                </h2>
                <p className="text-xs sm:text-sm text-[#5B4670] font-medium mt-1">
                  {tr(
                    "اختر أولاً بين اللغات الحية أو دروس الدعم، ثم حدد التخصص لعرض الأفواج المتاحة.",
                    "Sélectionnez d'abord Langues ou Cours de soutien, puis choisissez votre discipline."
                  )}
                </p>
              </div>

              {/* Formation Types: Languages vs Support */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {formationTypes.map((ft) => {
                  const active = selectedTypeCode === ft.code;
                  return (
                    <button
                      key={ft.id}
                      type="button"
                      onClick={() => {
                        setSelectedTypeCode(ft.code);
                        setActiveFormation(null);
                      }}
                      className={`min-h-[68px] p-4 rounded-2xl border-2 text-start flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        active
                          ? "bg-[#2D0C4E] text-white border-[#2D0C4E] shadow-md"
                          : "bg-[#FAF8FC] text-[#1F0B36] border-purple-100 hover:border-purple-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            active ? "bg-[#F5C443] text-[#2D0C4E]" : "bg-white text-[#5C248B]"
                          }`}
                        >
                          {ft.code === "languages" ? (
                            <BookOpen className="w-5 h-5" />
                          ) : (
                            <GraduationCap className="w-5 h-5" />
                          )}
                        </div>
                        <span className="text-sm sm:text-base font-black">
                          {isRTL ? ft.label_ar : isFR ? ft.label_fr : ft.label_en}
                        </span>
                      </div>
                      {active && <CheckCircle2 className="w-5 h-5 text-[#F5C443]" />}
                    </button>
                  );
                })}
              </div>

              {/* Available Formations from DB (No Prices) */}
              {loadingFormations ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-24 rounded-2xl bg-[#F4EFFA] animate-pulse" />
                  ))}
                </div>
              ) : formations.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#FAF8FC] border border-purple-100 text-center text-sm font-bold text-[#7C6A90]">
                  {tr(
                    "لا توجد تكوينات متاحة حالياً لهذا الاختيار.",
                    "Aucune formation disponible pour cette sélection."
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {formations.map((f) => {
                    const isPicked = activeFormation?.id === f.id;
                    const alreadyHasGroup = selections.some((s) => s.formation.id === f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setActiveFormation(f);
                          const grpIdx = steps.findIndex((s) => s.id === "groups");
                          if (grpIdx >= 0) setStepIndex(grpIdx);
                        }}
                        className={`p-4 sm:p-5 rounded-2xl border-2 text-start space-y-2 transition-all cursor-pointer ${
                          isPicked || alreadyHasGroup
                            ? "bg-[#FEF7DF]/60 border-[#2D0C4E] shadow-sm"
                            : "bg-white border-purple-100 hover:border-purple-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-[#F4EFFA] text-[#5C248B]">
                            {f.groups_count} {tr("أفواج متاحة", "groupe(s)")}
                          </span>
                          {alreadyHasGroup && (
                            <span className="text-[11px] font-black text-emerald-700 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> {tr("مختار", "Sélectionné")}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-[#1F0B36]">
                          {isRTL ? f.name_ar : f.name_fr}
                        </h3>
                        {f.description_ar && (
                          <p className="text-xs text-[#5B4670] line-clamp-2">
                            {isRTL ? f.description_ar : f.description_fr || f.description_ar}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP: GROUPS (Multi-select + "Choose something else" button) */}
          {currentStepId === "groups" && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-2xl font-black text-[#1F0B36]">
                    {tr(
                      "اختر الفوج أو الأفواج المناسبة لتوقيتك",
                      "Choisissez votre ou vos groupes"
                    )}
                  </h2>
                  {activeFormation && (
                    <p className="text-xs sm:text-sm text-[#5C248B] font-bold mt-0.5">
                      {isRTL ? activeFormation.name_ar : activeFormation.name_fr}
                    </p>
                  )}
                </div>
              </div>

              {loadingGroups ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-28 rounded-2xl bg-[#F4EFFA] animate-pulse" />
                  ))}
                </div>
              ) : groups.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#FAF8FC] border border-purple-100 text-center space-y-3">
                  <p className="text-sm font-bold text-[#7C6A90]">
                    {tr(
                      "اختر تكويناً من الخطوة السابقة لعرض أفواجه.",
                      "Veuillez sélectionner une formation pour voir ses groupes."
                    )}
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {groups.map((grp) => {
                    const selected = selections.some((s) => s.group.id === grp.id);
                    return (
                      <div key={grp.id} className="space-y-2">
                        <button
                          type="button"
                          disabled={grp.is_full}
                          onClick={() => toggleGroupSelection(grp)}
                          className={`w-full p-4 sm:p-5 rounded-2xl border-2 text-start transition-all ${
                            grp.is_full
                              ? "bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed"
                              : selected
                                ? "bg-[#FEF7DF]/70 border-[#2D0C4E] shadow-md cursor-pointer"
                                : "bg-white border-purple-100 hover:border-purple-300 cursor-pointer"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-black bg-[#2D0C4E] text-[#F5C443]">
                                {grp.group_code}
                              </span>
                              {grp.is_accelerated && (
                                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-900 inline-flex items-center gap-1">
                                  <Zap className="w-3 h-3" /> {tr("فوج مكثف", "Accéléré")}
                                </span>
                              )}
                              {grp.level_target && (
                                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F4EFFA] text-[#48286A]">
                                  {grp.level_target}
                                </span>
                              )}
                            </div>

                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                                grp.is_full
                                  ? "bg-rose-100 text-rose-700"
                                  : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {grp.is_full
                                ? tr("مكتمل (Full)", "Complet")
                                : tr(
                                    `${grp.remaining_seats} مقاعد متبقية`,
                                    `${grp.remaining_seats} places restantes`
                                  )}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <div className="space-y-1">
                              <h3 className="text-sm sm:text-base font-black text-[#1F0B36]">
                                {isRTL ? grp.name_ar : grp.name_fr}
                              </h3>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-[#5B4670] font-semibold">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-[#5C248B]" />
                                  {isRTL ? grp.schedule_ar : grp.schedule_fr}
                                </span>
                                {grp.teacher_name && (
                                  <span className="inline-flex items-center gap-1">
                                    <Users className="w-3.5 h-3.5 text-[#5C248B]" />
                                    {grp.teacher_name}
                                  </span>
                                )}
                              </div>
                            </div>

                            {selected && (
                              <CheckCircle2 className="w-6 h-6 text-[#2D0C4E] shrink-0" />
                            )}
                          </div>
                        </button>

                        {/* Required "If you want to choose something else, click here" button under each selected item */}
                        {selected && (
                          <div className="flex justify-start px-2">
                            <button
                              type="button"
                              onClick={() => {
                                const fIdx = steps.findIndex((s) => s.id === "formation");
                                if (fIdx >= 0) setStepIndex(fIdx);
                              }}
                              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#F4EFFA] hover:bg-purple-100 text-[#2D0C4E] text-xs font-black inline-flex items-center gap-2 border border-purple-200 cursor-pointer"
                            >
                              <PlusCircle className="w-4 h-4 text-[#5C248B]" />
                              <span>
                                {tr(
                                  "إذا أردت اختيار تكوين أو مادة أخرى اضغط هنا",
                                  "Si vous souhaitez choisir une autre formation, cliquez ici",
                                  "If you want to choose something else, click here"
                                )}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP: PERSONAL INFORMATION (+ Under-18 Mandatory Guardian Tab) */}
          {currentStepId === "personal" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-[#1F0B36]">
                  {tr("المعلومات الشخصية للطالب", "Informations personnelles")}
                </h2>
                <p className="text-xs sm:text-sm text-[#5B4670] font-medium mt-1">
                  {tr(
                    "يرجى إدخال بياناتك بدقة كما في وثائق الحالة المدنية.",
                    "Veuillez saisir vos informations exactes d'état civil."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#3D235A] mb-1.5">
                    {tr("الاسم (Prénom) *", "Prénom *", "First Name *")}
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder={tr("أدخل الاسم الشخصي", "Votre prénom")}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-purple-200 focus:border-[#2D0C4E] text-base sm:text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3D235A] mb-1.5">
                    {tr("اللقب (Nom) *", "Nom *", "Last Name *")}
                  </label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder={tr("أدخل اللقب العائلي", "Votre nom")}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-purple-200 focus:border-[#2D0C4E] text-base sm:text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3D235A] mb-1.5">
                    {tr("تاريخ الميلاد *", "Date de naissance *", "Date of Birth *")}
                  </label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-purple-200 focus:border-[#2D0C4E] text-base sm:text-sm font-bold outline-none"
                  />
                  {computedAge !== null && (
                    <span className="text-[11px] font-black text-[#5C248B] mt-1 inline-block">
                      {tr(`العمر المحسوب: ${computedAge} سنة`, `Âge calculé : ${computedAge} ans`)}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3D235A] mb-1.5">
                    {tr("مكان الميلاد *", "Lieu de naissance *", "Place of Birth *")}
                  </label>
                  <input
                    type="text"
                    required
                    value={birthPlace}
                    onChange={(e) => setBirthPlace(e.target.value)}
                    placeholder={tr("مثال: الشلف / الجزائر", "Ex: Chlef / Alger")}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-purple-200 focus:border-[#2D0C4E] text-base sm:text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3D235A] mb-1.5">
                    {tr("البريد الإلكتروني (لرمز OTP وبيانات الحساب) *", "Adresse E-mail *", "Email *")}
                  </label>
                  <input
                    type="email"
                    inputMode="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@email.com"
                    className="w-full min-h-[48px] px-4 rounded-xl border border-purple-200 focus:border-[#2D0C4E] text-base sm:text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3D235A] mb-1.5">
                    {tr("رقم الهاتف *", "Numéro de téléphone *", "Phone *")}
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0550 12 34 56"
                    className="w-full min-h-[48px] px-4 rounded-xl border border-purple-200 focus:border-[#2D0C4E] text-base sm:text-sm font-mono font-bold outline-none"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Mandatory Guardian Block ONLY if Age < 18 */}
              {isMinor && (
                <div className="p-5 sm:p-6 rounded-2xl bg-[#FEF7DF]/70 border-2 border-amber-400 space-y-4">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm sm:text-base font-black text-[#1F0B36]">
                        {tr(
                          "معلومات ولي الأمر (إلزامية لأن الطالب أقل من 18 سنة)",
                          "Informations du Tuteur Légal (Obligatoire - moins de 18 ans)"
                        )}
                      </h3>
                      <p className="text-xs text-[#5B4670] font-medium">
                        {tr(
                          "لا يمكن المتابعة دون ملء بيانات الولي القانوني.",
                          "Ces informations sont requises pour poursuivre l'inscription."
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {tr("الاسم الكامل لولي الأمر *", "Nom complet du tuteur *")}
                      </label>
                      <input
                        type="text"
                        required
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        className="w-full min-h-[48px] px-3.5 rounded-xl border border-amber-300 bg-white text-base sm:text-sm font-bold outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {tr("صلة القرابة *", "Lien de parenté *")}
                      </label>
                      <select
                        value={guardianRel}
                        onChange={(e) => setGuardianRel(e.target.value)}
                        className="w-full min-h-[48px] px-3.5 rounded-xl border border-amber-300 bg-white text-base sm:text-sm font-bold outline-none"
                      >
                        <option value="father">{tr("الأب", "Père")}</option>
                        <option value="mother">{tr("الأم", "Mère")}</option>
                        <option value="guardian">{tr("ولي شرعي", "Tuteur légal")}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {tr("هاتف ولي الأمر *", "Téléphone du tuteur *")}
                      </label>
                      <input
                        type="tel"
                        inputMode="tel"
                        required
                        value={guardianPhone}
                        onChange={(e) => setGuardianPhone(e.target.value)}
                        className="w-full min-h-[48px] px-3.5 rounded-xl border border-amber-300 bg-white text-base sm:text-sm font-mono font-bold outline-none"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {tr("بريد ولي الأمر (اختياري)", "Email du tuteur (optionnel)")}
                      </label>
                      <input
                        type="email"
                        inputMode="email"
                        value={guardianEmail}
                        onChange={(e) => setGuardianEmail(e.target.value)}
                        className="w-full min-h-[48px] px-3.5 rounded-xl border border-amber-300 bg-white text-base sm:text-sm font-bold outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP: EDUCATION LEVEL (Categories + Sub-levels from DB) */}
          {currentStepId === "level" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-[#1F0B36]">
                  {tr("المستوى الدراسي أو المهني", "Niveau scolaire ou professionnel")}
                </h2>
                <p className="text-xs sm:text-sm text-[#5B4670] font-medium mt-1">
                  {tr(
                    "اختر الطور المناسب ثم حدد السنة الدراسية أو التخصص بدقة.",
                    "Sélectionnez votre catégorie puis précisez votre niveau."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {[
                  { id: "primaire", ar: "ابتدائي", fr: "Primaire" },
                  { id: "moyen", ar: "متوسط", fr: "Moyen" },
                  { id: "secondaire", ar: "ثانوي", fr: "Secondaire" },
                  { id: "employee", ar: "موظف", fr: "Salarié / Employé" },
                  { id: "other", ar: "أخرى", fr: "Autre" },
                ].map((cat) => {
                  const active = levelCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        const c = cat.id as any;
                        setLevelCategory(c);
                        const matches = educationLevels.filter((l) => l.category === c);
                        setSelectedLevelId(matches[0]?.id || null);
                      }}
                      className={`min-h-[52px] px-3 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-black transition-all cursor-pointer ${
                        active
                          ? "bg-[#2D0C4E] text-[#F5C443] border-[#2D0C4E] shadow-sm"
                          : "bg-white text-[#1F0B36] border-purple-100 hover:border-purple-300"
                      }`}
                    >
                      {isRTL ? cat.ar : cat.fr}
                    </button>
                  );
                })}
              </div>

              {levelCategory && (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                    {subLevelsForCategory.map((lv) => {
                      const active = selectedLevelId === lv.id;
                      return (
                        <button
                          key={lv.id}
                          type="button"
                          onClick={() => setSelectedLevelId(lv.id)}
                          className={`min-h-[48px] px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold text-start flex items-center justify-between gap-2 cursor-pointer ${
                            active
                              ? "bg-[#FEF7DF] border-[#2D0C4E] text-[#1F0B36] font-black"
                              : "bg-[#FAF8FC] border-purple-100 text-[#48286A]"
                          }`}
                        >
                          <span>{isRTL ? lv.label_ar : isFR ? lv.label_fr : lv.label_en}</span>
                          {active && <CheckCircle2 className="w-4 h-4 text-[#2D0C4E] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {levelCategory === "employee" && (
                    <div>
                      <label className="block text-xs font-bold mb-1.5">
                        {tr("القطاع المهني أو الوظيفة *", "Secteur professionnel / Poste *")}
                      </label>
                      <input
                        type="text"
                        required
                        value={employeeSector}
                        onChange={(e) => setEmployeeSector(e.target.value)}
                        placeholder={tr("مثال: مهندس / قطاع الصحة / شركة خاصة", "Ex: Ingénieur / Santé")}
                        className="w-full min-h-[48px] px-4 rounded-xl border border-purple-200 text-base sm:text-sm font-bold outline-none"
                      />
                    </div>
                  )}

                  {levelCategory === "other" && (
                    <div>
                      <label className="block text-xs font-bold mb-1.5">
                        {tr("أدخل مستواك التعليمي أو الجامعي *", "Précisez votre niveau *")}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={levelDetail}
                        onChange={(e) => setLevelDetail(e.target.value)}
                        placeholder={tr("مثال: ليسانس إنجليزية / ماستر 2", "Ex: Licence / Master")}
                        className="w-full min-h-[48px] px-4 rounded-xl border border-purple-200 text-base sm:text-sm font-bold outline-none"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP: PRICE PLANS (Strict DB pricing, accelerated groups show accelerated plans only) */}
          {currentStepId === "price" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-[#1F0B36]">
                  {tr("اختيار خطة التسعيرة والتكلفة", "Sélection du tarif")}
                </h2>
                <p className="text-xs sm:text-sm text-[#5B4670] font-medium mt-1">
                  {tr(
                    "يتم عرض التسعيرة المعتمدة في قاعدة البيانات حسب نظام كل فوج (عادي أو مكثف).",
                    "Les tarifs affichés proviennent en temps réel de la base selon la formule du groupe (Standard ou Accéléré)."
                  )}
                </p>
              </div>

              <div className="space-y-4">
                {selections.map((sel) => (
                  <div
                    key={sel.group.id}
                    className="p-4 sm:p-5 rounded-2xl bg-[#FAF8FC] border border-purple-200/80 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-black text-[#5C248B] block">
                          {isRTL ? sel.formation.name_ar : sel.formation.name_fr}
                        </span>
                        <h3 className="text-sm sm:text-base font-black text-[#1F0B36]">
                          {isRTL ? sel.group.name_ar : sel.group.name_fr} ({sel.group.group_code})
                        </h3>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-black ${
                          sel.group.is_accelerated
                            ? "bg-amber-100 text-amber-900"
                            : "bg-purple-100 text-[#2D0C4E]"
                        }`}
                      >
                        {sel.group.is_accelerated
                          ? tr("تسعيرة الفوج المكثف", "Tarif Accéléré")
                          : tr("تسعيرة الفوج العادي", "Tarif Standard")}
                      </span>
                    </div>

                    {sel.group.price_plans.length === 0 ? (
                      <p className="text-xs text-rose-600 font-bold">
                        {tr(
                          "لم يتم تحديد تسعيرة لهذا الفوج من الإدارة بعد.",
                          "Aucun tarif configuré pour ce groupe."
                        )}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {sel.group.price_plans.map((plan) => {
                          const picked = sel.price_plan_id === plan.id;
                          return (
                            <button
                              key={plan.id}
                              type="button"
                              onClick={() => handleSelectPricePlan(sel.group.id, plan.id)}
                              className={`min-h-[64px] p-3.5 rounded-xl border-2 text-start flex items-center justify-between gap-3 cursor-pointer ${
                                picked
                                  ? "bg-white border-[#2D0C4E] shadow-sm ring-2 ring-[#F5C443]/50"
                                  : "bg-white/70 border-purple-100 hover:border-purple-300"
                              }`}
                            >
                              <div>
                                <span className="text-xs font-black text-[#1F0B36] block">
                                  {isRTL ? plan.label_ar : plan.label_fr}
                                </span>
                                <span className="text-[11px] text-[#7C6A90] font-semibold">
                                  {plan.billing_period}
                                </span>
                              </div>
                              <div className="text-end shrink-0">
                                <span className="text-base sm:text-lg font-black text-[#2D0C4E] font-mono">
                                  {Number(plan.amount).toLocaleString()} {plan.currency}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-[#2D0C4E] text-white flex items-center justify-between gap-4">
                <span className="text-sm font-black">
                  {tr("المبلغ الإجمالي للتكوينات المختارة:", "Total des formations choisies :")}
                </span>
                <span className="text-xl sm:text-2xl font-black text-[#F5C443] font-mono">
                  {computedTotal.toLocaleString()} DZD
                </span>
              </div>
            </div>
          )}

          {/* STEP: DOCUMENTS UPLOAD */}
          {currentStepId === "documents" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-[#1F0B36]">
                  {tr("رفع الوثائق الإدارية المطلوبة", "Téléversement des pièces justificatives")}
                </h2>
                <p className="text-xs sm:text-sm text-[#5B4670] font-medium mt-1">
                  {tr(
                    "الصيغ المقبولة: JPG, PNG, PDF (الحد الأقصى 5 ميغابايت لكل ملف).",
                    "Formats acceptés : JPG, PNG, PDF (max 5 Mo par fichier)."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    type: "national_id" as const,
                    label: tr("بطاقة التعريف الوطنية *", "Carte d'identité nationale *"),
                    required: true,
                    capture: undefined,
                  },
                  {
                    type: "photo" as const,
                    label: tr("صورة شمسية *", "Photo d'identité *"),
                    required: true,
                    capture: "user" as const,
                  },
                  ...(isMinor || mode === "presentiel"
                    ? isMinor
                      ? [
                          {
                            type: "parental_authorization" as const,
                            label: tr(
                              "ترخيص أبوي ممضى في البلدية (إلزامي < 18 سنة) *",
                              "Autorisation parentale légalisée (APC) *"
                            ),
                            required: true,
                            capture: undefined,
                          },
                        ]
                      : []
                    : []),
                  ...(mode === "presentiel"
                    ? [
                        {
                          type: "level_certificate" as const,
                          label: tr("شهادة إثبات المستوى / مدرسية *", "Certificat de scolarité / niveau *"),
                          required: true,
                          capture: undefined,
                        },
                      ]
                    : []),
                ].map((slot) => {
                  const uploaded = uploadedDocs[slot.type];
                  const isBusy = uploadingDocType === slot.type;
                  return (
                    <div
                      key={slot.type}
                      className={`p-4 rounded-2xl border-2 space-y-3 ${
                        uploaded
                          ? "bg-emerald-50/50 border-emerald-300"
                          : "bg-[#FAF8FC] border-dashed border-purple-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-black text-[#1F0B36]">
                          {slot.label}
                        </span>
                        {uploaded && <FileCheck2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                      </div>

                      {uploaded ? (
                        <div className="space-y-2.5">
                          <div className="p-2.5 rounded-xl bg-white border border-emerald-200 text-xs flex items-center justify-between gap-2">
                            <span className="truncate font-bold">{uploaded.original_name}</span>
                            <span className="text-[10px] font-mono text-gray-500 shrink-0">
                              {Math.round(uploaded.file_size / 1024)} KB
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <a
                              href={uploaded.preview_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[40px] flex-1 rounded-xl bg-white border border-purple-200 text-[#2D0C4E] font-bold text-xs inline-flex items-center justify-center gap-1.5"
                            >
                              <Eye className="w-3.5 h-3.5" /> {tr("معاينة", "Aperçu")}
                            </a>
                            <button
                              type="button"
                              onClick={() => handleRemoveDoc(slot.type)}
                              className="min-h-[40px] px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> {tr("حذف", "Retirer")}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label className="min-h-[52px] w-full rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-[#2D0C4E] font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors">
                          <UploadCloud className="w-4 h-4 text-[#5C248B]" />
                          <span>
                            {isBusy
                              ? tr("جاري الرفع...", "Téléversement...")
                              : tr("اختيار ملف أو التقاط صورة", "Choisir un fichier / Caméra")}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,application/pdf"
                            capture={slot.capture}
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileUpload(slot.type, file);
                            }}
                          />
                        </label>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP: REVIEW & CONFIRMATION */}
          {currentStepId === "review" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-[#1F0B36]">
                  {tr("مراجعة شاملة قبل التأكيد", "Récapitulatif de votre inscription")}
                </h2>
                <p className="text-xs sm:text-sm text-[#5B4670] font-medium mt-1">
                  {tr(
                    "راجع جميع بياناتك بدقة. يمكنك الرجوع لتعديل أي مرحلة دون فقدان اختياراتك.",
                    "Vérifiez vos informations avant d'envoyer le code de confirmation."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="p-4 rounded-2xl bg-[#FAF8FC] border border-purple-100 space-y-2">
                  <h3 className="font-black text-[#2D0C4E] border-b border-purple-100 pb-2">
                    {tr("معلومات الطالب", "Identité de l'apprenant")}
                  </h3>
                  <p>
                    <strong>{tr("الاسم واللقب:", "Nom complet :")}</strong> {firstName} {lastName}
                  </p>
                  <p>
                    <strong>{tr("الميلاد:", "Naissance :")}</strong> {birthDate} — {birthPlace}
                  </p>
                  <p>
                    <strong>{tr("البريد:", "Email :")}</strong> {email}
                  </p>
                  <p>
                    <strong>{tr("الهاتف:", "Téléphone :")}</strong> {phone}
                  </p>
                  {isMinor && (
                    <p className="text-amber-800 font-bold">
                      <strong>{tr("ولي الأمر:", "Tuteur :")}</strong> {guardianName} ({guardianPhone})
                    </p>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF8FC] border border-purple-100 space-y-2">
                  <h3 className="font-black text-[#2D0C4E] border-b border-purple-100 pb-2">
                    {tr("التفاصيل الأكاديمية والمالية", "Parcours & Tarification")}
                  </h3>
                  <p>
                    <strong>{tr("النظام:", "Mode :")}</strong>{" "}
                    {mode === "online" ? "Online" : selectedBranch?.name}
                  </p>
                  <div className="space-y-1">
                    {selections.map((s) => {
                      const pl = s.group.price_plans.find((p) => p.id === s.price_plan_id);
                      return (
                        <div key={s.group.id} className="flex justify-between font-bold">
                          <span>
                            {isRTL ? s.formation.name_ar : s.formation.name_fr} ({s.group.group_code})
                          </span>
                          <span className="font-mono">
                            {Number(pl?.amount || 0).toLocaleString()} DZD
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="pt-2 border-t border-purple-100 flex justify-between font-black text-base text-[#2D0C4E]">
                    <span>{tr("المجموع:", "Total :")}</span>
                    <span className="font-mono">{computedTotal.toLocaleString()} DZD</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP: OTP VERIFICATION */}
          {currentStepId === "otp" && (
            <form onSubmit={handleFinalizeRegistration} className="max-w-md mx-auto space-y-5 text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-[#F4EFFA] text-[#2D0C4E] flex items-center justify-center mx-auto">
                <KeyRound className="w-8 h-8 text-[#D97706]" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl font-black text-[#1F0B36]">
                  {tr("تأكيد الحساب برمز التحقق (OTP)", "Vérification par code OTP")}
                </h2>
                <p className="text-xs sm:text-sm text-[#5B4670] font-medium">
                  {tr(
                    `تم إرسال رمز مكون من 6 أرقام إلى ${email}`,
                    `Un code à 6 chiffres a été envoyé à ${email}`
                  )}
                </p>
              </div>

              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className="w-full min-h-[58px] text-center text-2xl sm:text-3xl tracking-[0.5em] font-mono font-black rounded-2xl border-2 border-purple-200 focus:border-[#2D0C4E] outline-none bg-[#FAF8FC]"
                dir="ltr"
              />

              <button
                type="submit"
                disabled={isConfirming || otpCode.length !== 6}
                className="w-full min-h-[50px] rounded-2xl bg-[#2D0C4E] hover:bg-[#431670] text-[#F5C443] font-black text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isConfirming
                  ? tr("جاري إنشاء الحساب والوصل...", "Confirmation en cours...")
                  : tr("تأكيد وإصدار البون بالـ QR", "Confirmer et générer le Bon QR")}
              </button>

              <button
                type="button"
                disabled={otpCooldown > 0 || isSendingOtp}
                onClick={handleSendOtp}
                className="text-xs font-black text-[#5C248B] hover:underline inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>
                  {otpCooldown > 0
                    ? tr(`إعادة الإرسال بعد ${otpCooldown} ثانية`, `Renvoyer dans ${otpCooldown}s`)
                    : otpSent
                      ? tr("إعادة إرسال الرمز", "Renvoyer le code")
                      : tr("إرسال الرمز", "Envoyer le code")}
                </span>
              </button>
            </form>
          )}

          {/* STEP: FINAL RECEIPT (البون) WITH UNIQUE QR CODE */}
          {currentStepId === "receipt" && receiptData && (
            <div className="space-y-6" id="printable-document">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 no-print">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <div>
                  <h2 className="text-sm sm:text-base font-black text-emerald-900">
                    {tr(
                      "تم تأكيد تسجيلك وإصدار وصل الحجز الرسمي (البون) بنجاح!",
                      "Votre inscription est confirmée et votre bon QR est prêt !"
                    )}
                  </h2>
                  <p className="text-xs text-emerald-800">
                    {tr(
                      "تم إرسال نسخة من بيانات الدخول ووصل التسجيل إلى بريدك الإلكتروني.",
                      "Vos identifiants et une copie du reçu ont été envoyés par email."
                    )}
                  </p>
                </div>
              </div>

              {/* Compact Voucher Card */}
              <div className="rounded-3xl border-2 border-[#2D0C4E] overflow-hidden bg-white shadow-lg">
                <div className="bg-[#2D0C4E] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold text-[#F5C443] uppercase">
                      المعهد الدولي لتعليم اللغات • وصل التسجيل الرسمي
                    </span>
                    <h3 className="text-lg sm:text-xl font-black mt-0.5 font-mono">
                      {receiptData.receipt_number}
                    </h3>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-[#F5C443] text-[#1F0B36] font-black text-xs w-fit">
                    {receiptData.mode === "online" ? "ONLINE" : "PRÉSENTIEL"}
                  </span>
                </div>

                <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-8 space-y-3 text-xs sm:text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <p>
                        <strong>{tr("الطالب:", "Étudiant :")}</strong> {receiptData.student?.full_name}
                      </p>
                      <p>
                        <strong>{tr("البريد:", "Email :")}</strong> {receiptData.student?.email}
                      </p>
                      <p>
                        <strong>{tr("الهاتف:", "Tél :")}</strong> {receiptData.student?.phone}
                      </p>
                      {receiptData.branch && (
                        <p>
                          <strong>{tr("الفرع:", "Centre :")}</strong> {receiptData.branch.name}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-purple-100 space-y-1.5">
                      {(receiptData.items || []).map((it: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between font-bold text-xs">
                          <span>
                            {isRTL ? it.formation_name_ar : it.formation_name_fr} ({it.group_code})
                          </span>
                          <span className="font-mono">
                            {Number(it.unit_amount).toLocaleString()} DZD
                          </span>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-purple-100 flex justify-between font-black text-base text-[#2D0C4E]">
                        <span>{tr("الإجمالي:", "Total :")}</span>
                        <span className="font-mono">
                          {Number(receiptData.total_amount).toLocaleString()} DZD
                        </span>
                      </div>
                    </div>

                    {receiptData.credentials && (
                      <div className="p-3 rounded-xl bg-[#FAF8FC] border border-purple-200 text-xs font-mono">
                        <strong>{tr("بيانات الدخول للمنصة:", "Identifiants :")}</strong>{" "}
                        {receiptData.credentials.username} / {receiptData.credentials.password}
                      </div>
                    )}
                  </div>

                  {/* Unique QR Code */}
                  <div className="md:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl bg-[#FAF8FC] border border-purple-100 text-center space-y-2">
                    <img
                      src={receiptData.qr_svg_url}
                      alt="Registration Verification QR"
                      className="w-36 h-36 bg-white p-1.5 rounded-xl border border-purple-200"
                    />
                    <span className="text-[10px] font-mono text-[#7C6A90] break-all">
                      {receiptData.qr_token}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 no-print">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <a
                    href={receiptData.pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs inline-flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>{tr("تحميل البون PDF", "Télécharger PDF")}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="min-h-[48px] px-5 rounded-xl border border-purple-200 bg-white hover:bg-[#F4EFFA] text-[#2D0C4E] font-black text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{tr("طباعة", "Imprimer")}</span>
                  </button>
                </div>

                <Link
                  href="/login"
                  className="min-h-[48px] px-6 rounded-xl bg-[#2D0C4E] hover:bg-[#431670] text-[#F5C443] font-black text-xs inline-flex items-center justify-center gap-2 shadow-md"
                >
                  <span>{tr("الدخول إلى فضاء الطالب", "Accéder à l'espace étudiant")}</span>
                  {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </Link>
              </div>
            </div>
          )}

          {/* Desktop Navigation Footer */}
          {currentStepId !== "otp" && currentStepId !== "receipt" && (
            <div className="hidden sm:flex items-center justify-between pt-6 border-t border-purple-100 no-print">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={goToPrevStep}
                className="min-h-[46px] px-6 rounded-xl border border-purple-200 text-[#2D0C4E] hover:bg-[#F4EFFA] font-black text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-40"
              >
                {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                <span>{tr("السابق", "Précédent", "Back")}</span>
              </button>

              <button
                type="button"
                disabled={!isCurrentStepValid()}
                onClick={goToNextStep}
                className="min-h-[46px] px-8 rounded-xl bg-[#2D0C4E] hover:bg-[#431670] text-[#F5C443] font-black text-sm shadow-md inline-flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span>
                  {currentStepId === "review"
                    ? tr("تأكيد وإرسال رمز التحقق", "Confirmer & Envoyer OTP")
                    : tr("متابعة", "Continuer", "Continue")}
                </span>
                {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Sticky Thumb-Reachable CTA Bar (<640px) */}
      {currentStepId !== "otp" && currentStepId !== "receipt" && (
        <div
          className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-purple-100 px-4 pt-2.5 pb-safe flex items-center gap-3 shadow-[0_-4px_20px_rgba(45,12,78,0.1)] no-print"
          dir={isRTL ? "rtl" : "ltr"}
        >
          {stepIndex > 0 && (
            <button
              type="button"
              onClick={goToPrevStep}
              className="min-h-[48px] px-4 rounded-xl border border-purple-200 text-[#2D0C4E] font-black text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{tr("رجوع", "Retour")}</span>
            </button>
          )}
          <button
            type="button"
            disabled={!isCurrentStepValid()}
            onClick={goToNextStep}
            className="min-h-[48px] flex-1 rounded-xl bg-[#2D0C4E] text-[#F5C443] font-black text-sm inline-flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-45"
          >
            <span>
              {currentStepId === "review"
                ? tr("تأكيد البيانات", "Confirmer")
                : tr("متابعة", "Continuer")}
            </span>
            {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      )}

      {/* Confirmation Dialog */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-[#1E0836]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-purple-100">
            <div className="w-14 h-14 rounded-2xl bg-[#FEF7DF] text-[#92400E] flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-black text-[#1F0B36]">
                {tr(
                  "هل أنت متأكد من المتابعة وهل تصادق على صحة المعلومات المدخلة؟",
                  "Êtes-vous sûr de vouloir continuer et validez-vous les informations saisies ?",
                  "Are you sure you want to continue and do you validate the entered information?"
                )}
              </h3>
              <p className="text-xs text-[#5B4670] font-medium">
                {tr(
                  "عند الموافقة سيتم إرسال رمز التحقق (OTP) إلى بريدك الإلكتروني لإتمام الحجز.",
                  "Un code OTP sera envoyé à votre adresse e-mail pour finaliser votre bon."
                )}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="min-h-[48px] flex-1 rounded-xl border border-purple-200 text-[#2D0C4E] font-black text-xs cursor-pointer"
              >
                {tr("رجوع وتعديل", "Revenir et modifier", "Go back and edit")}
              </button>
              <button
                type="button"
                onClick={handleProceedFromConfirmModal}
                className="min-h-[48px] flex-1 rounded-xl bg-[#2D0C4E] text-[#F5C443] font-black text-xs shadow-md cursor-pointer"
              >
                {tr("نعم، أؤكد وأتابع", "Oui, je confirme", "Yes, confirm")}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer currentLang={currentLang} />
    </div>
  );
}

export default function StudentRegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8FC] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-purple-200 border-t-[#2D0C4E] rounded-full animate-spin" />
        </div>
      }
    >
      <RegisterFlowContent />
    </Suspense>
  );
}
