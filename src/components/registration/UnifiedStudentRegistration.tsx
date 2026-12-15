"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Building2,
  Globe,
  MapPin,
  BookOpen,
  CheckCircle2,
  User,
  Users,
  Upload,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Lock,
  Sparkles,
  Printer,
  RotateCcw,
  FileText,
  Percent,
  Download,
} from "lucide-react";

export interface UnifiedRegistrationProps {
  channelMode: "public" | "agent";
  allowAllBranches?: boolean;
  agentBranchId?: number;
  agentBranchName?: string;
  onAgentComplete?: (payload: any, receiptInfo: any) => Promise<void> | void;
  onPrintReceipt?: (receipt: any) => void;
}

interface CatalogFormation {
  id: number;
  code: string;
  name_ar: string;
  name_fr?: string;
  mode: "online" | "presentiel" | "both";
  type_code?: string;
  base_price?: number;
}

interface CatalogGroup {
  id: number;
  formation_id: number;
  branch_id: number | null;
  branch_name?: string;
  mode: "online" | "presentiel";
  group_code: string;
  name_ar: string;
  schedule_ar?: string;
  teacher_name?: string;
  room_name?: string;
  capacity?: number;
  enrolled_count?: number;
  price?: number;
  price_plans?: { id: number; amount: number }[];
}

interface UploadedDoc {
  doc_type: string;
  label: string;
  file_name: string;
  file?: File;
  server_id?: number;
}

export const UnifiedStudentRegistration: React.FC<UnifiedRegistrationProps> = ({
  channelMode,
  allowAllBranches = false,
  agentBranchId = 1,
  agentBranchName = "الفرع المعتمد",
  onAgentComplete,
  onPrintReceipt,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | "success">(1);
  const [studyMode, setStudyMode] = useState<"presentiel" | "online">("presentiel");
  const [selectedBranchId, setSelectedBranchId] = useState<number>(agentBranchId);

  // Catalog Data from DB
  const [branches, setBranches] = useState<{ id: number; name: string; city?: string; phone?: string }[]>([]);
  const [formations, setFormations] = useState<CatalogFormation[]>([]);
  const [groups, setGroups] = useState<CatalogGroup[]>([]);
  const [pricePlans, setPricePlans] = useState<any[]>([]);
  const [allowedDiscounts, setAllowedDiscounts] = useState<
    { id: string; name: string; discount_type: "percent" | "fixed"; value: number; is_active: boolean }[]
  >([]);

  // Step 1 Selections: formation_id -> selected group_id (or null)
  const [selectedFormations, setSelectedFormations] = useState<Record<number, number | null>>({});

  // Step 2 Form State
  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("ذكر");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [address, setAddress] = useState("");
  const [schoolLevel, setSchoolLevel] = useState("ثانوي");

  // Minor / Guardian State
  const [guardianName, setGuardianName] = useState("");
  const [guardianRelation, setGuardianRelation] = useState("الأب");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");

  // Documents & Consent
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, UploadedDoc>>({});
  const [consentChecked, setConsentChecked] = useState(channelMode === "agent");

  // Step 3 Agent Payment & Discount State
  const [selectedDiscountId, setSelectedDiscountId] = useState("");
  const [customDiscountVal, setCustomDiscountVal] = useState<number>(0);
  const [customDiscountType, setCustomDiscountType] = useState<"fixed" | "percent">("fixed");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [internalNote, setInternalNote] = useState("");

  // Submission & Result
  const [submitting, setSubmitting] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any>(null);

  // CMS Declaration Template Config
  const [declarationTitle, setDeclarationTitle] = useState("تصريح التسجيل");
  const [declarationFileUrl, setDeclarationFileUrl] = useState("");
  const [declarationFileName, setDeclarationFileName] = useState("تصريح_التسجيل.pdf");

  // Email OTP Verification (for public registration)
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);

  const handleSendRegOtp = async () => {
    if (!email.includes("@")) return;
    setOtpBusy(true);
    setOtpMessage(null);
    try {
      const res = await fetch("/api/v1/inscription/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), purpose: "registration" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || data.details || "تعذر إرسال رمز OTP");
      setOtpSent(true);
      setOtpMessage("تم إرسال رمز التحقق (6 أرقام) إلى بريدك");
    } catch (err: any) {
      setOtpMessage(err?.message || "تعذر إرسال رمز OTP");
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyRegOtp = async () => {
    if (otpInput.trim().length !== 6) return;
    setOtpBusy(true);
    setOtpMessage(null);
    try {
      const res = await fetch("/api/v1/inscription/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp_code: otpInput.trim(),
          purpose: "registration",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || data.details || "رمز التحقق غير صحيح");
      setOtpVerified(true);
      setOtpMessage("تم التحقق من البريد الإلكتروني بنجاح");
    } catch (err: any) {
      setOtpMessage(err?.message || "رمز التحقق غير صحيح");
    } finally {
      setOtpBusy(false);
    }
  };

  const requiredDocs = useMemo(
    () => [
      { key: "photo", label: "صورة شخصية" },
      { key: "birth_cert", label: "شهادة ميلاد" },
      { key: "registration_declaration", label: declarationTitle || "تصريح التسجيل" },
    ],
    [declarationTitle]
  );

  // 1. Load Branches, Settings & Site Content on mount
  useEffect(() => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("access_token")
        : null;
    const authHdr: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

    Promise.all([
      fetch("/api/v1/public/branches").then((r) => (r.ok ? r.json() : [])),
      channelMode === "agent"
        ? fetch("/api/v1/approvals/settings", { headers: authHdr }).then((r) => (r.ok ? r.json() : null))
        : Promise.resolve(null),
      fetch("/api/v1/public/site-content").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([brs, settings, cmsData]) => {
        if (Array.isArray(brs) && brs.length > 0) {
          setBranches(brs);
          if (channelMode === "public") {
            setSelectedBranchId((prev) => prev || brs[0].id);
          }
        }
        if (settings && Array.isArray(settings.student_discount_types)) {
          setAllowedDiscounts(settings.student_discount_types.filter((d: any) => d.is_active));
        }
        if (cmsData) {
          if (cmsData.registration_declaration_title) {
            setDeclarationTitle(cmsData.registration_declaration_title);
          }
          if (cmsData.registration_declaration_file_url) {
            setDeclarationFileUrl(cmsData.registration_declaration_file_url);
          }
          if (cmsData.registration_declaration_file_name) {
            setDeclarationFileName(cmsData.registration_declaration_file_name);
          }
        }
      })
      .catch(() => {});
  }, [channelMode]);

  // 2. Load Formations, Groups & Price Plans whenever studyMode or selectedBranchId changes
  useEffect(() => {
    if (studyMode === "presentiel" && !selectedBranchId) return;
    let cancelled = false;
    setLoadingCatalog(true);
    const branchParam = studyMode === "presentiel" ? `&branch_id=${selectedBranchId}` : "";

    fetch(`/api/v1/inscription/catalog/formations?mode=${studyMode}${branchParam}`)
      .then((r) => (r.ok ? r.json() : []))
      .then(async (fms) => {
        if (cancelled) return;
        const list = Array.isArray(fms) ? fms : [];
        setFormations(list);

        if (list.length === 0) {
          setGroups([]);
          setPricePlans([]);
          return;
        }

        const groupArrays = await Promise.all(
          list.map((fm: any) =>
            fetch(`/api/v1/inscription/catalog/groups?formation_id=${fm.id}&mode=${studyMode}${branchParam}`)
              .then((r) => (r.ok ? r.json() : []))
              .catch(() => [])
          )
        );
        if (cancelled) return;

        const allGroups = groupArrays.flat().filter(Boolean);
        setGroups(allGroups);

        const extractedPlans: any[] = [];
        allGroups.forEach((g: any) => {
          if (Array.isArray(g.price_plans)) {
            g.price_plans.forEach((p: any) => {
              extractedPlans.push({ ...p, formation_id: g.formation_id, group_id: g.id });
            });
          }
        });
        setPricePlans(extractedPlans);
      })
      .catch(() => {
        if (!cancelled) {
          setFormations([]);
          setGroups([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingCatalog(false);
      });

    return () => {
      cancelled = true;
    };
  }, [studyMode, selectedBranchId]);

  // Auto-detect minor (< 18 years)
  const isMinor = useMemo(() => {
    if (!dob) return false;
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age < 18;
  }, [dob]);

  // Helper: get price for a formation
  const getFormationPrice = (fId: number) => {
    const plan = pricePlans.find((p) => Number(p.formation_id) === Number(fId));
    if (plan && plan.amount) return Number(plan.amount);
    const grp = groups.find((g) => Number(g.formation_id) === Number(fId));
    if (grp?.price_plans?.[0]?.amount) return Number(grp.price_plans[0].amount);
    const fm = formations.find((f) => f.id === fId);
    return fm?.base_price ? Number(fm.base_price) : 4500;
  };

  // Filtered formations by studyMode
  const visibleFormations = useMemo(
    () => formations.filter((f) => !f.mode || f.mode === "both" || f.mode === studyMode),
    [formations, studyMode]
  );

  // Selected items summary
  const selectedItems = useMemo(() => {
    return Object.entries(selectedFormations).map(([fIdStr, gId]) => {
      const fId = Number(fIdStr);
      const fm = formations.find((f) => f.id === fId);
      const grp = groups.find((g) => g.id === gId);
      const price = grp?.price || getFormationPrice(fId);
      return {
        formation_id: fId,
        formation_name: fm?.name_ar || "مادة / تكوين",
        group_id: gId,
        group_code: grp?.group_code || "توجيه تلقائي",
        schedule_ar: grp?.schedule_ar || "حسب الجدول",
        price,
      };
    });
  }, [selectedFormations, formations, groups, pricePlans]);

  const subtotal = useMemo(
    () => selectedItems.reduce((sum, it) => sum + Number(it.price || 0), 0),
    [selectedItems]
  );

  // Discount calculation (GM allowed discount or custom agent discount)
  const discountAmount = useMemo(() => {
    if (channelMode !== "agent") return 0;
    if (selectedDiscountId) {
      const disc = allowedDiscounts.find((d) => d.id === selectedDiscountId);
      if (disc) {
        return disc.discount_type === "percent"
          ? Math.round((subtotal * disc.value) / 100)
          : Math.min(subtotal, disc.value);
      }
    }
    if (customDiscountVal > 0) {
      return customDiscountType === "percent"
        ? Math.round((subtotal * customDiscountVal) / 100)
        : Math.min(subtotal, customDiscountVal);
    }
    return 0;
  }, [channelMode, selectedDiscountId, allowedDiscounts, customDiscountVal, customDiscountType, subtotal]);

  const finalPrice = Math.max(0, subtotal - discountAmount);

  useEffect(() => {
    if (channelMode === "agent") {
      setPaidAmount(finalPrice);
    }
  }, [finalPrice, channelMode]);

  const toggleFormation = (fId: number) => {
    setSelectedFormations((prev) => {
      const copy = { ...prev };
      if (fId in copy) {
        delete copy[fId];
      } else {
        const matchingGroups = groups.filter(
          (g) =>
            Number(g.formation_id) === fId &&
            (studyMode === "online" ? g.mode === "online" : !g.branch_id || Number(g.branch_id) === Number(selectedBranchId))
        );
        copy[fId] = matchingGroups[0]?.id || null;
      }
      return copy;
    });
  };

  const handleFilePick = (docKey: string, label: string, file: File | null) => {
    if (!file) return;
    setUploadedDocs((prev) => ({
      ...prev,
      [docKey]: { doc_type: docKey, label, file_name: file.name, file },
    }));
  };

  const sanitizeName = (val: string) => val.replace(/[^\u0600-\u06FFa-zA-Z\s'-]/g, "");
  const sanitizePhone = (val: string) => val.replace(/[^\d+\s-]/g, "");

  const maxDobStr = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 4);
    return d.toISOString().split("T")[0];
  }, []);
  const minDobStr = "1940-01-01";

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (firstName.trim().length < 2 || lastName.trim().length < 2) {
      setErrorMsg("يرجى إدخال الاسم واللقب بالحروف فقط (حرفين على الأقل)");
      return;
    }
    if (!dob || dob < minDobStr || dob > maxDobStr) {
      setErrorMsg(`يرجى إدخال تاريخ ميلاد صحيح (بين ${minDobStr} و ${maxDobStr})`);
      return;
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 9 || phoneDigits.length > 13) {
      setErrorMsg("يرجى إدخال رقم هاتف صحيح مكون من أرقام فقط (مثال: 0550123456)");
      return;
    }
    if (channelMode === "public" && (!email.trim() || !email.includes("@"))) {
      setErrorMsg("يرجى إدخال بريد إلكتروني صحيح لتأكيد التسجيل برمز التحقق (OTP)");
      return;
    }
    if (isMinor) {
      if (guardianName.trim().length < 2) {
        setErrorMsg("الطالب قاصر: يرجى إدخال اسم الولي الكامل بالحروف فقط");
        return;
      }
      const gDigits = guardianPhone.replace(/\D/g, "");
      if (gDigits.length < 9 || gDigits.length > 13) {
        setErrorMsg("الطالب قاصر: يرجى إدخال رقم هاتف ولي صحيح مكون من أرقام فقط");
        return;
      }
    }
    const missingDocs = requiredDocs.filter((d) => !uploadedDocs[d.key]);
    if (missingDocs.length > 0) {
      setErrorMsg(`رفع جميع الوثائق الإجبارية مطلوب للمتابعة (${missingDocs.map((d) => d.label).join("، ")})`);
      return;
    }
    if (!consentChecked) {
      setErrorMsg("يرجى الموافقة على شروط التسجيل للمتابعة");
      return;
    }
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirm = async () => {
    if (channelMode === "public" && !otpVerified) {
      setErrorMsg("يرجى إرسال وتأكيد رمز التحقق (OTP) المرسل إلى بريدك الإلكتروني قبل تأكيد التسجيل.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    const activeBranch =
      branches.find((b) => Number(b.id) === Number(selectedBranchId)) || {
        id: selectedBranchId,
        name: agentBranchName,
        phone: "0550 00 00 00",
      };

    try {
      if (channelMode === "agent" && onAgentComplete) {
        const refNumber = `REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const firstItem = selectedItems[0];
        const payload = {
          branch_id: selectedBranchId,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          gender,
          school_level: schoolLevel,
          student_phone: phone.trim(),
          parent_name: guardianName.trim(),
          parent_phone: guardianPhone.trim(),
          address: `${wilaya} ${address}`.trim(),
          track_name: selectedItems.map((i) => i.formation_name).join(" + ") || "اللغة الإنجليزية",
          group_code: firstItem?.group_code || "GEN-01",
          fee_amount: finalPrice,
          paid_amount: paidAmount,
          payment_status: paidAmount >= finalPrice ? "paid" : paidAmount > 0 ? "partial" : "pending",
          payment_method: paymentMethod,
          status: "active",
        };
        const receiptInfo = {
          receiptNumber: refNumber,
          date: new Date().toISOString().split("T")[0],
          studentName: `${firstName} ${lastName}`,
          studentPhone: phone,
          branchName: activeBranch.name,
          trackName: payload.track_name,
          groupCode: payload.group_code,
          amount: paidAmount,
          totalFee: finalPrice,
          remainingDebt: Math.max(0, finalPrice - paidAmount),
          paymentMethod,
        };
        await onAgentComplete(payload, receiptInfo);
        setSuccessData({
          reference: refNumber,
          studentName: `${firstName} ${lastName}`,
          branchName: activeBranch.name,
          branchPhone: activeBranch.phone || "0550 00 00 00",
          items: selectedItems,
          docsCount: Object.keys(uploadedDocs).length,
          finalPrice,
          receiptInfo,
        });
        setStep("success");
        return;
      }

      // PUBLIC REGISTRATION FLOW:
      // 1. Create Pre-Registration (48h) so it appears immediately in Agent & GM Portals
      const firstItem = selectedItems[0];
      const preRes = await fetch("/api/v1/public/pre-registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branch_id: studyMode === "presentiel" ? Number(selectedBranchId) : 1,
          branch_name: studyMode === "online" ? "التعليم عن بُعد (أونلاين)" : activeBranch.name,
          student_name: `${firstName.trim()} ${lastName.trim()}`,
          phone: phone.trim(),
          email: email.trim(),
          parent_phone: isMinor ? guardianPhone.trim() : "",
          track_name: selectedItems.map((i) => i.formation_name).join(" + ") || "مسار تكويني",
          group_code: firstItem?.group_code || "GEN-01",
          fee_amount: finalPrice,
          notes: `تسجيل أولي عبر الموقع (${studyMode === "online" ? "أونلاين" : "حضوري"}) • المستوى: ${schoolLevel}${email.trim() ? ` • ${email.trim()}` : ""}`,
        }),
      });

      if (!preRes.ok) {
        const errData = await preRes.json().catch(() => ({}));
        throw new Error(errData.detail || "تعذر حفظ طلب التسجيل الأولي");
      }
      const preData = await preRes.json();

      // 2. Also save draft + upload attached files to inscription catalog
      const draftRes = await fetch("/api/v1/inscription/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: studyMode,
          branch_id: studyMode === "presentiel" ? Number(selectedBranchId) : null,
          payload: {
            pre_code: preData.pre_code,
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            phone: phone.trim(),
            email: email.trim() || undefined,
            birth_date: dob || undefined,
            gender,
            address: `${wilaya} ${address}`.trim(),
            education_level_detail: schoolLevel,
            guardian_name: isMinor ? guardianName.trim() : undefined,
            guardian_phone: isMinor ? guardianPhone.trim() : undefined,
            items: selectedItems.map((it) => ({
              formation_id: it.formation_id,
              group_id: it.group_id,
            })),
          },
        }),
      }).catch(() => null);

      const draftData = draftRes && draftRes.ok ? await draftRes.json() : null;
      const draftKey = draftData?.draft_key;

      if (draftKey) {
        for (const doc of Object.values(uploadedDocs)) {
          if (doc.file) {
            const fd = new FormData();
            fd.append("draft_key", draftKey);
            fd.append("doc_type", doc.doc_type);
            fd.append("file", doc.file);
            await fetch("/api/v1/inscription/documents/upload", { method: "POST", body: fd }).catch(() => {});
          }
        }
      }

      setSuccessData({
        reference: preData?.pre_code || `PRE-${Math.floor(100000 + Math.random() * 900000)}`,
        studentName: `${firstName} ${lastName}`,
        branchName: studyMode === "online" ? "الدراسة عن بعد (أونلاين)" : activeBranch.name,
        branchPhone: activeBranch.phone || "0550 00 00 00",
        items: selectedItems,
        docsCount: Object.keys(uploadedDocs).length,
        finalPrice,
      });
      setStep("success");
    } catch (err: any) {
      setErrorMsg(err?.message || "تعذر إرسال طلب التسجيل، يرجى المحاولة مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetWizard = () => {
    setStep(1);
    setSelectedFormations({});
    setLastName("");
    setFirstName("");
    setDob("");
    setPhone("");
    setEmail("");
    setWilaya("");
    setAddress("");
    setGuardianName("");
    setGuardianPhone("");
    setUploadedDocs({});
    setSelectedDiscountId("");
    setCustomDiscountVal(0);
    setInternalNote("");
    setSuccessData(null);
  };

  return (
    <div
      className={`max-w-5xl mx-auto space-y-5 sm:space-y-6 text-right ${
        channelMode === "public" ? "px-3 sm:px-6 py-4 sm:py-8" : ""
      }`}
      dir="rtl"
    >
      {/* Header & Stepper (Matches Stitch 3-Step Prototype) */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-[#ffe7ff] shadow-sm space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fee083] text-[#231b00] text-xs font-extrabold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {channelMode === "agent"
                  ? "تسجيل مباشر عبر شباك عون الاستقبال"
                  : "بوابة التسجيل الإلكتروني الموحدة"}
              </span>
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#2f003b]">
              بوابة تسجيل الطلبة الموحدة
            </h1>
          </div>

          {step !== "success" && (
            <div className="text-xs font-bold text-[#4e444e]">
              الخطوة <span className="text-[#2f003b] font-extrabold">{step}</span> من 3
            </div>
          )}
        </div>

        {/* 3-Step Visual Stepper */}
        {step !== "success" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-2">
            {[
              { num: 1, label: "الدراسة والمسار التعليمي" },
              { num: 2, label: "البيانات الشخصية والوثائق" },
              { num: 3, label: "المراجعة والتأكيد" },
            ].map((s) => {
              const isDone = typeof step === "number" && step > s.num;
              const isCurrent = step === s.num;
              return (
                <div
                  key={s.num}
                  className={`p-3 rounded-2xl border flex items-center gap-2.5 transition-all ${
                    isCurrent
                      ? "bg-[#4a1257] text-white border-[#4a1257] shadow-sm"
                      : isDone
                      ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                      : "bg-[#ffeffd]/60 text-[#4e444e] border-[#ffe7ff]"
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 ${
                      isCurrent
                        ? "bg-[#fee083] text-[#231b00]"
                        : isDone
                        ? "bg-emerald-600 text-white"
                        : "bg-white text-[#2f003b]"
                    }`}
                  >
                    {isDone ? "✓" : s.num}
                  </span>
                  <span className="text-xs font-bold truncate">{s.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-[#ffdad6] border border-[#ba1a1a]/30 text-[#ba1a1a] text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {/* ========================================================= */}
      {/* STEP 1: STUDY MODE, BRANCH & SUBJECTS/GROUPS              */}
      {/* ========================================================= */}
      {step === 1 && (
        <div className="space-y-6">
          {/* 1. Study Mode */}
          <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-4">
            <h2 className="text-base font-extrabold text-[#2f003b]">1. يرجى اختيار نوع الدراسة</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setStudyMode("presentiel")}
                className={`p-5 rounded-2xl border-2 text-right flex items-center gap-4 transition-all cursor-pointer ${
                  studyMode === "presentiel"
                    ? "border-[#4a1257] bg-[#ffeffd] shadow-sm"
                    : "border-[#ffe7ff] bg-white hover:bg-[#fff7fb]"
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-[#4a1257] text-[#fee083] flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-extrabold text-sm text-[#2f003b]">التعليم الحضوري بالمعهد</div>
                  <div className="text-xs text-[#4e444e] mt-0.5">حضور مباشر في قاعات الفروع المعتمدة</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setStudyMode("online")}
                className={`p-5 rounded-2xl border-2 text-right flex items-center gap-4 transition-all cursor-pointer ${
                  studyMode === "online"
                    ? "border-[#4a1257] bg-[#ffeffd] shadow-sm"
                    : "border-[#ffe7ff] bg-white hover:bg-[#fff7fb]"
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-[#fee083] text-[#231b00] flex items-center justify-center shrink-0">
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-extrabold text-sm text-[#2f003b]">التعليم عن بُعد (أونلاين)</div>
                  <div className="text-xs text-[#4e444e] mt-0.5">حصص تفاعلية مباشرة عبر المنصة الرقمية</div>
                </div>
              </button>
            </div>
          </div>

          {/* 2. Branch Selection (for presentiel) */}
          {studyMode === "presentiel" && (
            <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#2f003b]">2. يرجى اختيار الفرع</h2>
                {channelMode === "agent" && !allowAllBranches && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#ffe7ff] text-[#4a1257] text-[11px] font-bold">
                    <Lock className="w-3 h-3" />
                    <span>فرع العون: {agentBranchName}</span>
                  </span>
                )}
                {allowAllBranches && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                    <Building2 className="w-3 h-3" />
                    <span>جميع الفروع متاحة للاختيار</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {branches.map((b) => {
                  const active = Number(selectedBranchId) === Number(b.id);
                  const locked = channelMode === "agent" && !allowAllBranches && Number(agentBranchId) !== Number(b.id);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      disabled={locked}
                      onClick={() => setSelectedBranchId(b.id)}
                      className={`p-4 rounded-2xl border text-right transition-all cursor-pointer ${
                        active
                          ? "border-[#4a1257] bg-[#4a1257] text-white shadow-sm"
                          : locked
                          ? "border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed opacity-50"
                          : "border-[#ffe7ff] bg-[#fff7fb] text-[#2f003b] hover:border-[#4a1257]/40"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-extrabold text-xs">
                        <MapPin className={`w-4 h-4 ${active ? "text-[#fee083]" : "text-[#4a1257]"}`} />
                        <span>{b.name}</span>
                      </div>
                      <div className={`text-[11px] mt-1 ${active ? "text-[#fddfff]" : "text-[#4e444e]"}`}>
                        {b.city || "فرع معتمد"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Subjects & Groups Selection */}
          <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-4">
            <h2 className="text-base font-extrabold text-[#2f003b]">
              {studyMode === "presentiel" ? "3. يرجى اختيار المسار التعليمي" : "2. يرجى اختيار المسار التعليمي"}
            </h2>

            {loadingCatalog ? (
              <div className="p-8 text-center text-xs text-[#80737f]">
                جاري تحميل البرامج والمواد المتاحة...
              </div>
            ) : visibleFormations.length === 0 ? (
              <div className="p-8 text-center text-xs font-bold text-[#80737f]">
                لا توجد مواد أو أفواج متاحة لهذا الفرع حالياً.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleFormations.map((fm) => {
                  const isSelected = fm.id in selectedFormations;

                  return (
                    <div
                      key={fm.id}
                      onClick={() => toggleFormation(fm.id)}
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? "border-[#4a1257] bg-[#ffeffd]/70"
                          : "border-[#ffe7ff] bg-white hover:border-[#d1c2cf]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            isSelected ? "bg-[#4a1257] text-[#fee083]" : "bg-[#ffe7ff] text-[#4a1257]"
                          }`}
                        >
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div className="font-extrabold text-sm text-[#2f003b]">{fm.name_ar}</div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-extrabold shrink-0 ${
                          isSelected ? "bg-[#4a1257] text-[#fee083]" : "bg-[#ffe7ff] text-[#4a1257]"
                        }`}
                      >
                        {isSelected ? "مختارة ✓" : "اختيار"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 1 Summary Footer Bar */}
          <div className="bg-[#2f003b] text-white rounded-3xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-[#fddfff]">
                ملخص الاختيارات: <strong className="text-[#fee083]">{selectedItems.length}</strong> مواد مختارة
              </div>
              <div className="text-[11px] text-[#fbd7ff]">
                {selectedItems.map((i) => i.formation_name).join(" • ") || "اختر مادة واحدة على الأقل للمتابعة"}
              </div>
            </div>

            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={() => {
                setStep(2);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="px-6 py-3 rounded-2xl bg-[#fee083] hover:bg-[#e1c46b] text-[#231b00] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>التالي: البيانات والوثائق</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STEP 2: PERSONAL INFO, GUARDIAN & DOCUMENTS               */}
      {/* ========================================================= */}
      {step === 2 && (
        <form onSubmit={handleStep2Submit} className="space-y-6">
          {/* Student Data */}
          <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-4">
            <h2 className="text-base font-extrabold text-[#2f003b] flex items-center gap-2">
              <User className="w-5 h-5 text-[#4a1257]" />
              <span>بيانات الطالب</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-bold">
              <div>
                <label className="block text-[#4e444e] mb-1">اللقب *</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(sanitizeName(e.target.value))}
                  placeholder="مثال: بن يوسف"
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                />
              </div>
              <div>
                <label className="block text-[#4e444e] mb-1">الاسم *</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(sanitizeName(e.target.value))}
                  placeholder="مثال: أمين"
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                />
              </div>
              <div>
                <label className="block text-[#4e444e] mb-1">تاريخ الميلاد *</label>
                <input
                  type="date"
                  required
                  min={minDobStr}
                  max={maxDobStr}
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]"
                />
              </div>
              <div>
                <label className="block text-[#4e444e] mb-1">الجنس</label>
                <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]">
                  <option value="ذكر">ذكر</option>
                  <option value="أنثى">أنثى</option>
                </select>
              </div>
              <div>
                <label className="block text-[#4e444e] mb-1">رقم الهاتف *</label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  inputMode="tel"
                  maxLength={14}
                  value={phone}
                  onChange={(e) => setPhone(sanitizePhone(e.target.value))}
                  placeholder="0550 00 00 00"
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono"
                />
              </div>
              <div>
                <label className="block text-[#4e444e] mb-1">
                  البريد الإلكتروني {channelMode === "public" && <span className="text-[#ba1a1a]">*</span>}
                </label>
                <input
                  type="email"
                  required={channelMode === "public"}
                  dir="ltr"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setOtpSent(false);
                    setOtpVerified(false);
                    setOtpMessage(null);
                  }}
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[#4e444e] mb-1">العنوان</label>
                <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
              </div>
              <div>
                <label className="block text-[#4e444e] mb-1">المستوى الدراسي الحالي</label>
                <select value={schoolLevel} onChange={(e) => setSchoolLevel(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]">
                  <option value="ابتدائي">ابتدائي</option>
                  <option value="متوسط">متوسط</option>
                  <option value="ثانوي">ثانوي</option>
                  <option value="جامعي">جامعي</option>
                  <option value="مهني / موظف">مهني / موظف</option>
                </select>
              </div>
            </div>
          </div>

          {/* Minor Guardian Section (Auto-shown if < 18) */}
          {isMinor && (
            <div className="bg-[#ffeffd] rounded-3xl p-6 border border-[#4a1257]/30 shadow-sm space-y-4">
              <h2 className="text-base font-extrabold text-[#2f003b] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#4a1257]" />
                <span>بيانات الولي (طالب قاصر أقل من 18 سنة)</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-bold">
                <div>
                  <label className="block text-[#4e444e] mb-1">اسم الولي الكامل *</label>
                  <input type="text" required value={guardianName} onChange={(e) => setGuardianName(sanitizeName(e.target.value))} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-white" />
                </div>
                <div>
                  <label className="block text-[#4e444e] mb-1">صلة القرابة *</label>
                  <select value={guardianRelation} onChange={(e) => setGuardianRelation(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-white">
                    <option value="الأب">الأب</option>
                    <option value="الأم">الأم</option>
                    <option value="الوصي الشرعي">الوصي الشرعي</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#4e444e] mb-1">رقم هاتف الولي *</label>
                  <input type="tel" required dir="ltr" inputMode="tel" maxLength={14} value={guardianPhone} onChange={(e) => setGuardianPhone(sanitizePhone(e.target.value))} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-white font-mono" />
                </div>
                <div>
                  <label className="block text-[#4e444e] mb-1">البريد الإلكتروني للولي</label>
                  <input type="email" dir="ltr" value={guardianEmail} onChange={(e) => setGuardianEmail(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-white font-mono" />
                </div>
              </div>
            </div>
          )}

          {/* Required Documents */}
          <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#2f003b]">الوثائق المطلوبة *</h2>
              <span className="text-[11px] font-bold text-[#ba1a1a]">
                رفع جميع الوثائق الثلاث إجباري لإتمام التسجيل
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {requiredDocs.map((doc) => {
                const uploaded = uploadedDocs[doc.key];
                const isDeclaration = doc.key === "registration_declaration";

                const handleDownloadDefaultDeclaration = () => {
                  const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${doc.label}</title><style>body{font-family:Arial,sans-serif;padding:40px;line-height:2;max-width:720px;margin:auto;}h2{text-align:center;color:#2f003b;border-bottom:2px solid #2f003b;padding-bottom:10px;}.box{border:1px dashed #999;padding:20px;margin-top:30px;height:100px;}</style></head><body><h2>${doc.label}</h2><p>أنا الموقع(ة) أدناه، السيد(ة): .......................................................</p><p>تاريخ ومكان الميلاد: .............................. رقم الهاتف: ..............................</p><p>أصرّح بشرفي بصحة المعلومات المقدمة وألتزم بالنظام الداخلي للمعهد الدولي لتعليم اللغات.</p><div class="box">التاريخ والإمضاء:</div></body></html>`;
                  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${doc.label.replace(/\s+/g, "_")}.html`;
                  a.click();
                  URL.revokeObjectURL(url);
                };

                return (
                  <div key={doc.key} className="p-3 rounded-xl border border-[#ffe7ff] bg-[#fff7fb] space-y-2 text-xs flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="font-extrabold text-[#2f003b] flex items-center justify-between gap-1">
                        <span className="truncate">{doc.label} <span className="text-[#ba1a1a]">*</span></span>
                        {uploaded && (
                          <button
                            type="button"
                            onClick={() => {
                              const copy = { ...uploadedDocs };
                              delete copy[doc.key];
                              setUploadedDocs(copy);
                            }}
                            className="text-[#ba1a1a] cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {isDeclaration && (
                        <div className="flex items-center justify-between gap-2">
                          {declarationFileUrl ? (
                            <a
                              href={declarationFileUrl}
                              download={declarationFileName || "تصريح_التسجيل.pdf"}
                              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-[#2f003b] hover:bg-[#4a1257] text-[#fee083] font-extrabold text-[11px] transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>تحميل وثيقة النموذج</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={handleDownloadDefaultDeclaration}
                              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-[#2f003b] hover:bg-[#4a1257] text-[#fee083] font-extrabold text-[11px] transition-colors cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>تحميل وثيقة النموذج</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {uploaded ? (
                      <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 font-bold truncate text-[11px]">
                        ✓ {uploaded.file_name}
                      </div>
                    ) : (
                      <label className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-dashed border-[#4a1257]/40 bg-white text-[#4a1257] font-bold text-[11px] cursor-pointer hover:bg-[#ffeffd]">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isDeclaration ? "رفع الوثيقة الممضاة" : "اختيار ملف / صورة"}</span>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFilePick(doc.key, doc.label, e.target.files?.[0] || null)}
                        />
                      </label>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Optional Document: School Certificate / Transcript */}
            <div className="pt-2 border-t border-[#ffe7ff]">
              <div className="p-3 rounded-xl border border-[#d1c2cf]/60 bg-[#FAF8FC] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                <div className="font-extrabold text-[#2f003b] flex items-center gap-2">
                  <span>شهادة مدرسية أو كشف نقاط</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#ffeffd] text-[#4a1257] border border-[#ffe7ff] text-[10px] font-bold">
                    اختياري
                  </span>
                </div>

                {uploadedDocs.school_cert ? (
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold truncate max-w-[200px] text-[11px]">
                      ✓ {uploadedDocs.school_cert.file_name}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = { ...uploadedDocs };
                        delete copy.school_cert;
                        setUploadedDocs(copy);
                      }}
                      className="text-[#ba1a1a] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-1.5 py-1.5 px-3.5 rounded-lg border border-dashed border-[#80737f]/40 bg-white text-[#4e444e] font-bold text-[11px] cursor-pointer hover:bg-[#ffeffd] hover:text-[#2f003b] shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>اختيار ملف / صورة (اختياري)</span>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*,.pdf"
                      onChange={(e) =>
                        handleFilePick("school_cert", "شهادة مدرسية أو كشف نقاط", e.target.files?.[0] || null)
                      }
                    />
                  </label>
                )}
              </div>
            </div>

            <label className="flex items-center gap-2.5 pt-2 text-xs font-bold text-[#291230] cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="w-4 h-4 accent-[#4a1257] rounded"
              />
              <span>
                أقرّ بصحة جميع المعلومات المدخلة، وأوافق على شروط التسجيل وسياسة استعمال البيانات الخاصة بالمعهد.
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-5 py-3 rounded-2xl bg-white border border-[#d1c2cf] text-[#2f003b] font-bold text-xs flex items-center gap-2 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>السابق</span>
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-2xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-md"
            >
              <span>التالي: المراجعة والتأكيد</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* ========================================================= */}
      {/* STEP 3: REVIEW, AGENT DISCOUNTS & CONFIRMATION            */}
      {/* ========================================================= */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Review Items & Student */}
            <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-4 text-xs">
              <h3 className="text-base font-extrabold text-[#2f003b] pb-2 border-b border-[#ffe7ff]">
                ملخص الدراسة والمسار التعليمي
              </h3>
              <div className="space-y-2">
                {selectedItems.map((it, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#fff7fb] border border-[#ffe7ff] flex items-center justify-between">
                    <div>
                      <div className="font-extrabold text-[#2f003b]">{it.formation_name}</div>
                      <div className="text-[#4e444e]">{it.group_code} • {it.schedule_ar}</div>
                    </div>
                    <span className="font-mono font-extrabold text-[#4a1257]">
                      {Number(it.price).toLocaleString("ar-DZ")} د.ج
                    </span>
                  </div>
                ))}
              </div>

              <h3 className="text-base font-extrabold text-[#2f003b] pt-2 pb-2 border-b border-[#ffe7ff]">
                بيانات الطالب {isMinor ? "والولي" : ""} والوثائق
              </h3>
              <div className="space-y-1 text-[#4e444e]">
                <div>الاسم الكامل: <strong className="text-[#2f003b]">{firstName} {lastName}</strong></div>
                <div>الهاتف: <strong className="font-mono" dir="ltr">{phone}</strong></div>
                <div>الفرع / النمط: <strong>{studyMode === "online" ? "أونلاين" : branches.find((b) => Number(b.id) === Number(selectedBranchId))?.name}</strong></div>
                <div>الوثائق الإجبارية المرفقة: <strong>{requiredDocs.filter((d) => uploadedDocs[d.key]).length} / {requiredDocs.length}</strong></div>
              </div>
            </div>

            {/* Price Summary & Agent-Only Fields */}
            <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm space-y-4 text-xs">
              <h3 className="text-base font-extrabold text-[#2f003b] pb-2 border-b border-[#ffe7ff]">
                ملخص السعر والتأكيد
              </h3>

              {channelMode === "agent" && (
                <div className="p-4 rounded-2xl bg-[#ffeffd] border border-[#ffe7ff] space-y-3">
                  <div>
                    <label className="block font-bold text-[#2f003b] mb-1 flex items-center gap-1">
                      <Percent className="w-3.5 h-3.5 text-[#715c08]" />
                      <span>التخفيض المعتمد من المدير العام</span>
                    </label>
                    <select
                      value={selectedDiscountId}
                      onChange={(e) => {
                        setSelectedDiscountId(e.target.value);
                        if (e.target.value) setCustomDiscountVal(0);
                      }}
                      className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-white font-bold"
                    >
                      <option value="">بدون تخفيض (أو خصم يدوي)</option>
                      {allowedDiscounts.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.discount_type === "percent" ? `${d.value}%` : `${d.value} د.ج`})
                        </option>
                      ))}
                    </select>
                  </div>

                  {!selectedDiscountId && (
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={0}
                        value={customDiscountVal}
                        onChange={(e) => setCustomDiscountVal(Number(e.target.value))}
                        placeholder="خصم يدوي"
                        className="p-2 rounded-xl border border-[#d1c2cf] bg-white font-mono"
                      />
                      <select
                        value={customDiscountType}
                        onChange={(e) => setCustomDiscountType(e.target.value as "fixed" | "percent")}
                        className="p-2 rounded-xl border border-[#d1c2cf] bg-white font-bold"
                      >
                        <option value="fixed">د.ج</option>
                        <option value="percent">%</option>
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-[#4e444e] mb-1">المبلغ المقبوض الآن (د.ج)</label>
                      <input
                        type="number"
                        value={paidAmount}
                        onChange={(e) => setPaidAmount(Number(e.target.value))}
                        className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white font-mono font-bold text-emerald-700"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#4e444e] mb-1">طريقة الدفع</label>
                      <div className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-[#ffeffd] font-bold text-[#2f003b]">
                        نقداً (كاش بالصندوق فقط)
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-[#4e444e] mb-1">ملاحظة داخلية للعون</label>
                    <input
                      type="text"
                      value={internalNote}
                      onChange={(e) => setInternalNote(e.target.value)}
                      placeholder="ملاحظة إدارية..."
                      className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-2">
                <div className="flex justify-between">
                  <span className="text-[#4e444e]">المبلغ الفرعي:</span>
                  <span className="font-mono font-bold">{subtotal.toLocaleString("ar-DZ")} د.ج</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>التخفيض المطبق:</span>
                    <span className="font-mono">- {discountAmount.toLocaleString("ar-DZ")} د.ج</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-[#2f003b] pt-2 border-t border-[#ffe7ff]">
                  <span>الإجمالي المستحق:</span>
                  <span className="font-mono">{finalPrice.toLocaleString("ar-DZ")} د.ج</span>
                </div>
              </div>

              {/* Email OTP Verification in Step 3 (Review & Confirm) */}
              {channelMode === "public" && (
                <div className="p-4 rounded-2xl bg-[#fff7fb] border border-[#4a1257]/30 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <div className="font-extrabold text-[#2f003b] flex items-center gap-1.5">
                        <span>تأكيد البريد الإلكتروني برمز التحقق (OTP)</span>
                        <span className="text-[#ba1a1a]">*</span>
                      </div>
                      <div className="text-[11px] text-[#4e444e] font-mono" dir="ltr">
                        {email}
                      </div>
                    </div>
                    {!otpVerified && (
                      <button
                        type="button"
                        disabled={otpBusy}
                        onClick={handleSendRegOtp}
                        className="px-3.5 py-2 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] font-bold text-[11px] cursor-pointer disabled:opacity-60"
                      >
                        {otpBusy ? "جاري الإرسال..." : otpSent ? "إعادة إرسال الرمز" : "إرسال رمز التحقق (OTP)"}
                      </button>
                    )}
                  </div>

                  {otpSent && !otpVerified && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        dir="ltr"
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        placeholder="أدخل الرمز (6 أرقام)"
                        className="flex-1 p-2.5 rounded-xl border border-[#4a1257]/40 bg-white font-mono text-center text-xs font-bold"
                      />
                      <button
                        type="button"
                        disabled={otpBusy || otpInput.length !== 6}
                        onClick={handleVerifyRegOtp}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
                      >
                        تأكيد الرمز
                      </button>
                    </div>
                  )}

                  {otpVerified ? (
                    <div className="text-xs text-emerald-700 font-bold">
                      ✓ تم التحقق من البريد الإلكتروني بنجاح
                    </div>
                  ) : (
                    <div className="text-[11px] text-[#ba1a1a] font-bold">
                      إدخال وتأكيد رمز التحقق (OTP) إجباري لإتمام التسجيل.
                    </div>
                  )}
                  {otpMessage && !otpVerified && (
                    <div className="text-[11px] text-[#4a1257] font-semibold">{otpMessage}</div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-3 gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-3 rounded-2xl border border-[#d1c2cf] text-[#2f003b] font-bold cursor-pointer"
                >
                  السابق
                </button>
                <button
                  type="button"
                  disabled={submitting || (channelMode === "public" && !otpVerified)}
                  onClick={handleConfirm}
                  className="flex-1 px-6 py-3 rounded-2xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] font-extrabold text-sm cursor-pointer shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting
                    ? "جاري الحفظ والتأكيد..."
                    : channelMode === "agent"
                    ? "تأكيد التسجيل وإصدار الوصل"
                    : "تأكيد وإرسال طلب التسجيل"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STEP 4: SUCCESS SCREEN (Matches Stitch #success-container) */}
      {/* ========================================================= */}
      {step === "success" && successData && (
        <div className="bg-white rounded-3xl p-8 border border-[#ffe7ff] shadow-sm text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold text-[#2f003b]">
              {channelMode === "agent"
                ? "تم تسجيل الطالب وتأكيد القيد بنجاح"
                : "تم استلام طلب التسجيل بنجاح"}
            </h2>
            <p className="text-xs text-[#4e444e]">
              رقم المرجع:{" "}
              <span className="px-2.5 py-0.5 rounded-lg bg-[#fee083] text-[#231b00] font-mono font-extrabold" dir="ltr">
                {successData.reference}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-right bg-[#fff7fb] p-5 rounded-2xl border border-[#ffe7ff]">
            <div>
              <span className="text-[#80737f] block">الطالب:</span>
              <strong className="text-[#2f003b]">{successData.studentName}</strong>
            </div>
            <div>
              <span className="text-[#80737f] block">الفرع / النمط:</span>
              <strong className="text-[#2f003b]">{successData.branchName}</strong>
            </div>
            <div>
              <span className="text-[#80737f] block">الإجمالي المعتمد:</span>
              <strong className="font-mono text-emerald-700">
                {Number(successData.finalPrice || 0).toLocaleString("ar-DZ")} د.ج
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {channelMode === "agent" && onPrintReceipt && successData.receiptInfo && (
              <button
                type="button"
                onClick={() => onPrintReceipt(successData.receiptInfo)}
                className="px-5 py-2.5 rounded-xl bg-[#4a1257] text-[#fee083] text-xs font-extrabold flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة وصل الدفع الرسمي</span>
              </button>
            )}
            {successData.pdfUrl && (
              <a
                href={successData.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                <span>تحميل وصل التسجيل PDF</span>
              </a>
            )}
            <button
              type="button"
              onClick={resetWizard}
              className="px-5 py-2.5 rounded-xl bg-[#ffe7ff] text-[#2f003b] text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>تسجيل طالب جديد</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

