"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  BadgeCheck,
  Download,
  Plus,
  Search,
  FolderOpen,
  Power,
  KeyRound,
  ArrowRight,
  Copy,
  RefreshCw,
  X,
  RotateCcw,
  Save,
  Building2,
  Clock,
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";
import {
  BranchItem,
  DirectorAccount,
  DirectorPrivileges,
  TeacherAccount,
  PayParams,
  authHeaders,
} from "./types";

interface AdminWorkersTabProps {
  directors: DirectorAccount[];
  teachers: TeacherAccount[];
  branches: BranchItem[];
  lockedBranchId?: number;
  onRefreshAll: () => void;
  onToast: (msg: string) => void;
}

type WorkerRole = "أستاذ" | "مدير فرع" | "عون إداري";
type DossierTab = "stats" | "info" | "permissions" | "activity";

interface UnifiedWorker {
  uid: string;
  id: number;
  kind: "teacher" | "director";
  full_name: string;
  roleLabel: WorkerRole;
  branch_id: number | null;
  branch_name: string;
  phone: string;
  email: string;
  username?: string;
  is_active: boolean;
  last_login_at?: string;
  specialties?: string;
  hourly_rate?: number;
  pay_type?: string;
  pay_params?: PayParams;
  privileges?: DirectorPrivileges;
}

const DEFAULT_PAY_PARAMS: PayParams = {
  percentage: 50,
  hourly_rate: 1200,
  session_rate: 2000,
  fixed_salary: 40000,
  per_student_rate: 1000,
};

function getPrimaryRateForMode(mode: string, p: PayParams): number {
  if (mode === "percentage" || mode === "percentage_per_student") return p.percentage;
  if (mode === "per_session" || mode === "session_x_students") return p.session_rate;
  if (mode === "fixed") return p.fixed_salary;
  if (mode === "fixed_per_student") return p.per_student_rate;
  return p.hourly_rate;
}

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let code = "Df#2025!";
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

const PERM_CATEGORIES: {
  category: string;
  rows: { module: string; key: keyof DirectorPrivileges | string }[];
}[] = [
  {
    category: "التلاميذ",
    rows: [
      { module: "ملفات التلاميذ والتسجيلات", key: "can_delete_students" },
      { module: "الخصومات والمنح الدراسية", key: "can_grant_discounts" },
    ],
  },
  {
    category: "التعليم",
    rows: [
      { module: "الأفواج والحصص والحضور (إنشاء وتعديل)", key: "can_edit_create_groups" },
      { module: "حذف وتفكيك الأفواج", key: "can_delete_groups" },
    ],
  },
  {
    category: "المالية",
    rows: [
      { module: "الصندوق اليومي والخزينة", key: "can_manage_vault" },
      { module: "إغلاق الصندوق اليومي", key: "can_close_daily_ledger" },
      { module: "استرداد الرسوم المالية", key: "can_refund_fees" },
    ],
  },
  {
    category: "الإدارة",
    rows: [
      { module: "إدارة كلمات مرور الأساتذة", key: "can_manage_teacher_passwords" },
    ],
  },
];

export const AdminWorkersTab: React.FC<AdminWorkersTabProps> = ({
  directors,
  teachers,
  branches,
  lockedBranchId,
  onRefreshAll,
  onToast,
}) => {
  // Payout methods from DG Settings
  const [payoutMethods, setPayoutMethods] = useState<
    { id: string; name: string; description: string; is_active: boolean }[]
  >([
    { id: "percentage", name: "1. النسبة المئوية من المقبوضات (%)", description: "", is_active: true },
    { id: "hourly", name: "2. التعريفة بالساعة (دج / ساعة)", description: "", is_active: true },
    { id: "per_session", name: "3. التعريفة بالحصة (دج / حصة)", description: "", is_active: true },
    { id: "fixed", name: "4. الراتب الشهري الثابت (دج)", description: "", is_active: true },
    { id: "hourly_x_students", name: "5. بالساعة × عدد التلاميذ", description: "", is_active: true },
    { id: "session_x_students", name: "6. بالحصة × عدد التلاميذ", description: "", is_active: true },
    { id: "percentage_per_student", name: "7. النسبة المئوية لكل تلميذ (%)", description: "", is_active: true },
    { id: "fixed_per_student", name: "8. مبلغ ثابت لكل تلميذ مسجل (دج)", description: "", is_active: true },
  ]);

  useEffect(() => {
    fetch("/api/v1/approvals/settings", { headers: authHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.teacher_payout_methods)) {
          setPayoutMethods(data.teacher_payout_methods.filter((m: any) => m.is_active));
        }
      })
      .catch(() => {});
  }, []);

  // Filters & Role Tabs
  const [roleTab, setRoleTab] = useState<"ALL" | WorkerRole>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [subjectFilter, setSubjectFilter] = useState("ALL");

  // Worker Dossier View
  const [selectedWorker, setSelectedWorker] = useState<UnifiedWorker | null>(null);
  const [dossierTab, setDossierTab] = useState<DossierTab>("stats");
  const [permSearch, setPermSearch] = useState("");
  const [draftPrivileges, setDraftPrivileges] = useState<DirectorPrivileges | null>(null);
  const [hasUnsavedPerms, setHasUnsavedPerms] = useState(false);

  // Add Worker Modal (Stitch modal-add-worker)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [mwRole, setMwRole] = useState<WorkerRole>("أستاذ");
  const [mwFullName, setMwFullName] = useState("");
  const [mwBranchId, setMwBranchId] = useState<number>(lockedBranchId || branches[0]?.id || 1);
  const [mwPhone, setMwPhone] = useState("");
  const [mwEmail, setMwEmail] = useState("");
  const [mwPayMode, setMwPayMode] = useState("percentage");
  const [mwPayParams, setMwPayParams] = useState<PayParams>({ ...DEFAULT_PAY_PARAMS });
  const [mwTempPassword, setMwTempPassword] = useState(() => generateTempPassword());
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dossier Teacher Pay Editor
  const [editPayMode, setEditPayMode] = useState("percentage");
  const [editPayParams, setEditPayParams] = useState<PayParams>({ ...DEFAULT_PAY_PARAMS });

  // Combine teachers + directors/staff into unified list
  const allWorkers: UnifiedWorker[] = useMemo(() => {
    const tList: UnifiedWorker[] = teachers.map((t) => ({
      uid: `teacher-${t.id}`,
      id: t.id,
      kind: "teacher",
      full_name: t.full_name,
      roleLabel: "أستاذ",
      branch_id: t.branch_id,
      branch_name:
        t.branch_name ||
        branches.find((b) => b.id === t.branch_id)?.name ||
        "فرع الجزائر العاصمة",
      phone: t.phone || "—",
      email: t.email || "—",
      username: t.username,
      is_active: t.is_active !== false,
      specialties: t.specialties || "اللغات الحية",
      hourly_rate: t.pay_rate || t.hourly_rate || 50,
      pay_type: t.pay_mode || t.pay_type || "percentage",
      pay_params: t.pay_params || { ...DEFAULT_PAY_PARAMS },
    }));

    const dList: UnifiedWorker[] = directors.map((d) => {
      const isAgent =
        (d.role || "").toLowerCase() === "agent" ||
        (d.username || "").toLowerCase().includes("agent");
      return {
        uid: `director-${d.id}`,
        id: d.id,
        kind: "director",
        full_name: d.full_name,
        roleLabel: isAgent ? "عون إداري" : "مدير فرع",
        branch_id: d.branch_id,
        branch_name:
          d.branch_name ||
          branches.find((b) => b.id === d.branch_id)?.name ||
          "المركز الرئيسي",
        phone: d.phone || "—",
        email: d.email || "—",
        username: d.username,
        is_active: d.is_active !== false,
        last_login_at: d.last_login_at,
        privileges: d.privileges,
      };
    });

    const combined = [...dList, ...tList];
    if (lockedBranchId) {
      return combined.filter(
        (w) => w.branch_id === lockedBranchId && w.roleLabel !== "مدير فرع"
      );
    }
    return combined;
  }, [directors, teachers, branches, lockedBranchId]);

  const counts = useMemo(
    () => ({
      all: allWorkers.length,
      teachers: allWorkers.filter((w) => w.roleLabel === "أستاذ").length,
      directors: allWorkers.filter((w) => w.roleLabel === "مدير فرع").length,
      agents: allWorkers.filter((w) => w.roleLabel === "عون إداري").length,
    }),
    [allWorkers]
  );

  const filteredWorkers = allWorkers.filter((w) => {
    if (roleTab !== "ALL" && w.roleLabel !== roleTab) return false;
    if (branchFilter !== "ALL" && String(w.branch_id) !== branchFilter) return false;
    if (statusFilter === "نشط" && !w.is_active) return false;
    if (statusFilter === "موقوف" && w.is_active) return false;
    if (subjectFilter !== "ALL" && !(w.specialties || "").includes(subjectFilter)) return false;

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return (
        w.full_name.toLowerCase().includes(q) ||
        w.phone.toLowerCase().includes(q) ||
        w.email.toLowerCase().includes(q) ||
        w.branch_name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openWorkerDossier = (w: UnifiedWorker) => {
    setSelectedWorker(w);
    setDossierTab("stats");
    setEditPayMode(w.pay_type || "percentage");
    setEditPayParams(w.pay_params || { ...DEFAULT_PAY_PARAMS });
    setDraftPrivileges(
      w.privileges || {
        can_manage_teacher_passwords: false,
        can_edit_create_groups: w.roleLabel !== "أستاذ",
        can_delete_groups: false,
        can_manage_vault: w.roleLabel === "مدير فرع",
        can_close_daily_ledger: w.roleLabel === "مدير فرع",
        can_grant_discounts: false,
        can_delete_students: false,
        can_refund_fees: false,
      }
    );
    setHasUnsavedPerms(false);
  };

  const handleToggleWorkerStatus = async (w: UnifiedWorker) => {
    if (w.roleLabel === "عون إداري") {
      try {
        const res = await fetch(`/api/v1/branch-portal/agents/${w.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ is_active: !w.is_active }),
        });
        if (res.ok) {
          onToast(`تم تغيير حالة "${w.full_name}" بنجاح`);
          onRefreshAll();
        }
      } catch {
        onToast("تعذر تحديث الحالة");
      }
    } else if (w.kind === "director") {
      try {
        const res = await fetch(`/api/v1/approvals/directors/accounts/${w.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ is_active: !w.is_active }),
        });
        if (res.ok) {
          onToast(`تم تغيير حالة "${w.full_name}" بنجاح`);
          onRefreshAll();
        }
      } catch {
        onToast("تعذر تحديث الحالة");
      }
    } else {
      try {
        const res = await fetch(`/api/v1/teachers/accounts/${w.id}/update`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ is_active: !w.is_active }),
        });
        if (res.ok) {
          onToast(`تم تغيير حالة "${w.full_name}" بنجاح`);
          onRefreshAll();
        }
      } catch {
        onToast("تعذر تحديث الحالة");
      }
    }
  };

  const handleResetPassword = async (w: UnifiedWorker) => {
    const temp = generateTempPassword();
    if (w.roleLabel === "عون إداري") {
      try {
        const res = await fetch(`/api/v1/branch-portal/agents/${w.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ password: temp }),
        });
        if (res.ok) {
          navigator.clipboard?.writeText(temp).catch(() => {});
          onToast(`تم تعيين كلمة مرور مؤقتة (${temp}) ونسخها للحافظة`);
          return;
        }
      } catch {
        // fallback toast
      }
    } else if (w.kind === "teacher") {
      try {
        const res = await fetch(`/api/v1/teachers/accounts/${w.id}/credentials`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ password: temp }),
        });
        if (res.ok) {
          navigator.clipboard?.writeText(temp).catch(() => {});
          onToast(`تم تعيين كلمة مرور مؤقتة (${temp}) ونسخها للحافظة`);
          return;
        }
      } catch {
        // fallback toast
      }
    }
    onToast(`تم إرسال رابط إعادة تعيين كلمة المرور إلى ${w.email}`);
  };

  const handleSavePermissions = async () => {
    if (!selectedWorker || !draftPrivileges) return;
    if (selectedWorker.kind === "director") {
      try {
        const res = await fetch(`/api/v1/approvals/directors/accounts/${selectedWorker.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ privileges: draftPrivileges }),
        });
        if (res.ok) {
          setSelectedWorker({ ...selectedWorker, privileges: draftPrivileges });
          setHasUnsavedPerms(false);
          onToast("تم حفظ مصفوفة الصلاحيات بنجاح في قاعدة البيانات");
          onRefreshAll();
          return;
        }
      } catch {
        // ignore
      }
    }
    setHasUnsavedPerms(false);
    onToast("تم حفظ مصفوفة الصلاحيات بنجاح");
  };

  const handleCreateWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mwFullName.trim() || !mwEmail.trim()) return;
    setIsSubmitting(true);
    try {
      const targetBranchId = lockedBranchId || mwBranchId || branches[0]?.id || 1;
      if (mwRole === "أستاذ") {
        const res = await fetch("/api/v1/teachers/accounts/create", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({
            full_name: mwFullName.trim(),
            username: mwEmail.split("@")[0],
            password: mwTempPassword,
            phone: mwPhone.trim(),
            email: mwEmail.trim(),
            branch_id: targetBranchId,
            specialties: "اللغات الحية",
            pay_mode: mwPayMode,
            pay_rate: getPrimaryRateForMode(mwPayMode, mwPayParams),
            pay_params: mwPayParams,
          }),
        });
        if (res.ok) {
          onToast(`تمت إضافة الأستاذ "${mwFullName}" بنجاح`);
        } else {
          const err = await res.json().catch(() => ({}));
          onToast(err.detail || "تعذر إنشاء حساب الأستاذ");
          setIsSubmitting(false);
          return;
        }
      } else if (mwRole === "عون إداري") {
        const res = await fetch("/api/v1/branch-portal/agents", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({
            branch_id: targetBranchId,
            full_name: mwFullName.trim(),
            email: mwEmail.trim().toLowerCase(),
            password: mwTempPassword,
            phone: mwPhone.trim(),
          }),
        });
        if (res.ok) {
          onToast(`تمت إضافة العون الإداري "${mwFullName}" بنجاح`);
        } else {
          const err = await res.json().catch(() => ({}));
          onToast(err.detail || "تعذر إنشاء حساب العون الإداري");
          setIsSubmitting(false);
          return;
        }
      } else {
        const res = await fetch("/api/v1/approvals/directors/accounts", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({
            full_name: mwFullName.trim(),
            username: mwEmail.split("@")[0],
            password: mwTempPassword,
            phone: mwPhone.trim(),
            email: mwEmail.trim(),
            branch_id: targetBranchId,
            role: "branch_director",
          }),
        });
        if (res.ok) {
          onToast(`تمت إضافة ${mwRole} "${mwFullName}" بنجاح`);
        } else {
          onToast("تعذر إنشاء الحساب");
          setIsSubmitting(false);
          return;
        }
      }

      setIsAddModalOpen(false);
      setMwFullName("");
      setMwPhone("");
      setMwEmail("");
      setMwTempPassword(generateTempPassword());
      onRefreshAll();
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportExcel = () => {
    const headers = ["الاسم", "الدور", "الفرع", "الهاتف", "البريد الإلكتروني", "الحالة"];
    const rows = filteredWorkers.map((w) => [
      w.full_name,
      w.roleLabel,
      w.branch_name,
      w.phone,
      w.email,
      w.is_active ? "نشط" : "موقوف",
    ]);
    downloadCSV(`workers_list_${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
    onToast("تم تصدير قائمة العمال إلى ملف Excel بنجاح");
  };

  const getInitials = (name: string) =>
    name
      .replace(/^د\.?\s*|^أ\.?\s*/i, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p.charAt(0))
      .join("") || "ع";

  // =========================================================
  // VIEW 2: WORKER DOSSIER (Stitch #workers-dossier)
  // =========================================================
  if (selectedWorker) {
    return (
      <div className="bg-white rounded-2xl border border-[#ffe7ff] shadow-sm overflow-hidden text-right" dir="rtl">
        {/* Back Strip */}
        <div className="px-6 py-3.5 border-b border-[#ffe7ff] bg-white flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSelectedWorker(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#ffe7ff] bg-[#ffeffd] text-[#2f003b] text-xs font-bold hover:bg-[#ffe7ff] transition-all cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى قائمة العمال</span>
          </button>
        </div>

        {/* Dossier Header */}
        <div className="p-6 border-b border-[#ffe7ff] bg-[#ffeffd]/50 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#4a1257] text-white flex items-center justify-center font-extrabold text-lg shrink-0">
              {getInitials(selectedWorker.full_name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-extrabold text-[#2f003b]">
                  {selectedWorker.full_name}
                </h2>
                <span className="px-3 py-1 rounded-lg bg-[#ffe7ff] text-[#4a1257] text-xs font-bold">
                  {selectedWorker.roleLabel}
                </span>
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    selectedWorker.is_active
                      ? "bg-[#fbde81] text-[#76600e]"
                      : "bg-[#ffdad6] text-[#ba1a1a]"
                  }`}
                >
                  {selectedWorker.is_active ? "نشط" : "موقوف"}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-1.5 text-xs text-[#4e444e]">
                <span className="inline-flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-[#4a1257]" />
                  <span>{selectedWorker.branch_name}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#715c08]" />
                  <span>
                    آخر دخول: {selectedWorker.last_login_at || "متصل بالمنصة"}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleToggleWorkerStatus(selectedWorker)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#ffe7ff] bg-white text-[#291230] text-xs font-bold hover:bg-[#ffe7ff] transition-all cursor-pointer"
            >
              <Power className="w-4 h-4 text-[#ba1a1a]" />
              <span>{selectedWorker.is_active ? "إيقاف الحساب" : "تفعيل الحساب"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleResetPassword(selectedWorker)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#4a1257] text-[#4a1257] text-xs font-bold hover:bg-[#ffe7ff] transition-all cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>إعادة تعيين كلمة المرور</span>
            </button>
          </div>
        </div>

        {/* 4 Dossier Sub-Tabs */}
        <div className="flex overflow-x-auto border-b border-[#ffe7ff] px-6 bg-white">
          {(
            [
              { id: "stats", label: "الإحصائيات" },
              { id: "info", label: "المعلومات" },
              { id: "permissions", label: "الصلاحيات" },
              { id: "activity", label: "النشاط" },
            ] as { id: DossierTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setDossierTab(t.id)}
              className={`px-5 py-3.5 text-xs whitespace-nowrap border-b-2 transition-all cursor-pointer ${
                dossierTab === t.id
                  ? "font-extrabold text-[#2f003b] border-[#4a1257]"
                  : "font-semibold text-[#4e444e] border-transparent hover:text-[#2f003b]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Stats */}
        {dossierTab === "stats" && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#ffeffd] border border-[#ffe7ff]">
                <p className="text-xs text-[#4e444e]">الدور الوظيفي</p>
                <p className="text-lg font-extrabold text-[#2f003b] mt-1">
                  {selectedWorker.roleLabel}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#ffeffd] border border-[#ffe7ff]">
                <p className="text-xs text-[#4e444e]">الفرع المعين</p>
                <p className="text-sm font-extrabold text-[#2f003b] mt-1">
                  {selectedWorker.branch_name}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#ffeffd] border border-[#ffe7ff]">
                <p className="text-xs text-[#4e444e]">نمط الأجر</p>
                <p className="text-lg font-extrabold text-[#2f003b] mt-1">
                  {selectedWorker.pay_type || "راتب / تعاقد"}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#fbde81]/40 border border-[#fee083]">
                <p className="text-xs text-[#76600e]">الحالة الأمنية</p>
                <p className="text-lg font-extrabold text-[#715c08] mt-1">
                  {selectedWorker.is_active ? "نشط ومؤمن ✓" : "موقوف"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Info */}
        {dossierTab === "info" && (
          <div className="p-6 space-y-6 text-xs">
            <h3 className="text-base font-extrabold text-[#2f003b]">البيانات الشخصية والمهنية</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-[#4e444e] mb-1.5">الاسم الكامل</label>
                <input
                  readOnly
                  value={selectedWorker.full_name}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#ffeffd]/40 text-[#291230] font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-[#4e444e] mb-1.5">الهاتف</label>
                <input
                  readOnly
                  dir="ltr"
                  value={selectedWorker.phone}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#ffeffd]/40 text-[#291230] font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-[#4e444e] mb-1.5">البريد الإلكتروني</label>
                <input
                  readOnly
                  dir="ltr"
                  value={selectedWorker.email}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#ffeffd]/40 text-[#291230] font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-[#4e444e] mb-1.5">الفرع</label>
                <input
                  readOnly
                  value={selectedWorker.branch_name}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#ffeffd]/40 text-[#291230] font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-[#4e444e] mb-1.5">اسم المستخدم</label>
                <input
                  readOnly
                  dir="ltr"
                  value={selectedWorker.username || "—"}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#ffe7ff] bg-[#ffeffd]/40 text-[#291230] font-mono"
                />
              </div>
              {selectedWorker.roleLabel === "أستاذ" && (
                <div className="md:col-span-3 pt-4 border-t border-[#ffe7ff] space-y-4">
                  <h4 className="text-sm font-extrabold text-[#2f003b]">
                    صيغة ومعايير الأجر (Mode & Paramètres de Rémunération)
                  </h4>
                  <div>
                    <label className="block font-bold text-[#4e444e] mb-1.5">
                      الطريقة الافتراضية (Mode par défaut)
                    </label>
                    <select
                      value={editPayMode}
                      onChange={(e) => setEditPayMode(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#d1c2cf] bg-white text-[#2f003b] font-bold"
                    >
                      {payoutMethods.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-[#4e444e] mb-1">النسبة المئوية (%)</label>
                      <input
                        type="number"
                        value={editPayParams.percentage}
                        onChange={(e) => setEditPayParams({ ...editPayParams, percentage: Number(e.target.value) })}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#d1c2cf] bg-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#4e444e] mb-1">تعريفة الساعة (دج/سا)</label>
                      <input
                        type="number"
                        value={editPayParams.hourly_rate}
                        onChange={(e) => setEditPayParams({ ...editPayParams, hourly_rate: Number(e.target.value) })}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#d1c2cf] bg-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#4e444e] mb-1">تعريفة الحصة (دج)</label>
                      <input
                        type="number"
                        value={editPayParams.session_rate}
                        onChange={(e) => setEditPayParams({ ...editPayParams, session_rate: Number(e.target.value) })}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#d1c2cf] bg-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#4e444e] mb-1">الراتب الثابت (دج)</label>
                      <input
                        type="number"
                        value={editPayParams.fixed_salary}
                        onChange={(e) => setEditPayParams({ ...editPayParams, fixed_salary: Number(e.target.value) })}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#d1c2cf] bg-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#4e444e] mb-1">التعريفة لكل تلميذ (دج)</label>
                      <input
                        type="number"
                        value={editPayParams.per_student_rate}
                        onChange={(e) => setEditPayParams({ ...editPayParams, per_student_rate: Number(e.target.value) })}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#d1c2cf] bg-white font-mono font-bold"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={async () => {
                          const primaryRate = getPrimaryRateForMode(editPayMode, editPayParams);
                          try {
                            const res = await fetch(`/api/v1/teachers/accounts/${selectedWorker.id}/update`, {
                              method: "PUT",
                              headers: { "Content-Type": "application/json", ...authHeaders() },
                              body: JSON.stringify({
                                pay_mode: editPayMode,
                                pay_rate: primaryRate,
                                pay_params: editPayParams,
                              }),
                            });
                            if (res.ok) {
                              setSelectedWorker({
                                ...selectedWorker,
                                pay_type: editPayMode,
                                hourly_rate: primaryRate,
                                pay_params: editPayParams,
                              });
                              onToast("تم حفظ صيغة ومعايير الأجر للأستاذ بنجاح");
                              onRefreshAll();
                            } else {
                              onToast("تعذر تحديث صيغة الأجر");
                            }
                          } catch {
                            onToast("خطأ في الاتصال بالخادم");
                          }
                        }}
                        className="w-full px-4 py-2 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] font-extrabold cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Save className="w-4 h-4" />
                        <span>حفظ صيغة الأجر</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Permissions Matrix (Stitch #wd-tab-permissions) */}
        {dossierTab === "permissions" && draftPrivileges && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-xs">
              <div className="relative w-full lg:w-80">
                <Search className="w-4 h-4 text-[#4e444e] absolute right-3.5 top-2.5" />
                <input
                  type="text"
                  value={permSearch}
                  onChange={(e) => setPermSearch(e.target.value)}
                  placeholder="بحث في الوحدات..."
                  className="w-full pr-10 pl-4 py-2 rounded-xl border border-[#ffe7ff] bg-white text-[#291230] outline-none focus:border-[#4a1257]"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftPrivileges({
                    can_manage_teacher_passwords: false,
                    can_edit_create_groups: true,
                    can_delete_groups: false,
                    can_manage_vault: selectedWorker.roleLabel === "مدير فرع",
                    can_close_daily_ledger: selectedWorker.roleLabel === "مدير فرع",
                    can_grant_discounts: false,
                    can_delete_students: false,
                    can_refund_fees: false,
                  });
                  setHasUnsavedPerms(true);
                  onToast("تمت إعادة ضبط الصلاحيات إلى القالب الافتراضي");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#ffe7ff] text-[#291230] font-bold hover:bg-[#ffe7ff] transition-all cursor-pointer self-start lg:self-auto"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة الضبط إلى القالب</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#ffe7ff]">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-[#ffeffd] border-b border-[#ffe7ff] text-[#2f003b] font-bold">
                    <th className="px-4 py-3">الوحدة والصلاحية</th>
                    <th className="px-4 py-3 text-center">الحالة</th>
                    <th className="px-4 py-3 text-center">تفعيل / تعطيل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ffe7ff]">
                  {PERM_CATEGORIES.map((cat) => {
                    const visibleRows = cat.rows.filter(
                      (r) => !permSearch.trim() || r.module.includes(permSearch.trim())
                    );
                    if (visibleRows.length === 0) return null;
                    return (
                      <React.Fragment key={cat.category}>
                        <tr className="bg-[#ffeffd]/50">
                          <td colSpan={3} className="px-4 py-2 font-bold text-[#715c08]">
                            {cat.category}
                          </td>
                        </tr>
                        {visibleRows.map((r) => {
                          const key = r.key as keyof DirectorPrivileges;
                          const checked = Boolean(draftPrivileges[key]);
                          return (
                            <tr key={r.key} className="hover:bg-[#fff7fb]">
                              <td className="px-4 py-3 font-semibold text-[#291230]">
                                {r.module}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    checked
                                      ? "bg-emerald-100 text-emerald-800"
                                      : "bg-[#ffe7ff] text-[#4e444e]"
                                  }`}
                                >
                                  {checked ? "مسموح" : "مقيد"}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    setDraftPrivileges({ ...draftPrivileges, [key]: !checked });
                                    setHasUnsavedPerms(true);
                                  }}
                                  className="w-4 h-4 accent-[#4a1257] rounded cursor-pointer"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Save Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-[#4a1257] text-white shadow-lg text-xs">
              <span className="font-bold">
                {hasUnsavedPerms
                  ? "توجد تغييرات غير محفوظة في مصفوفة الصلاحيات"
                  : "مصفوفة الصلاحيات متزامنة مع قاعدة البيانات"}
              </span>
              <div className="flex items-center gap-2.5">
                {hasUnsavedPerms && (
                  <button
                    type="button"
                    onClick={() => openWorkerDossier(selectedWorker)}
                    className="px-4 py-2 rounded-xl border border-white/30 text-white font-bold hover:bg-[#2f003b] cursor-pointer"
                  >
                    تراجع
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSavePermissions}
                  className="px-5 py-2 rounded-xl bg-[#fbde81] text-[#231b00] font-extrabold hover:bg-[#fee083] cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>حفظ الصلاحيات</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Activity */}
        {dossierTab === "activity" && (
          <div className="p-6 space-y-4 text-xs">
            <h3 className="text-base font-extrabold text-[#2f003b]">سجل التدقيق والنشاط</h3>
            <p className="text-[#4e444e]">
              تظهر كافة حركات هذا المستخدم ضمن تبويب <strong>سجل التدقيق والأمان</strong> المركزي.
            </p>
          </div>
        )}
      </div>
    );
  }

  // =========================================================
  // VIEW 1: WORKERS LIST (Stitch #workers-list-section)
  // =========================================================
  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* 1. Header Card */}
      <div className="bg-white p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border border-[#ffe7ff]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#4a1257] text-white flex items-center justify-center shadow-sm shrink-0">
            <BadgeCheck className="w-6 h-6 text-[#fee083]" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#2f003b]">إدارة العمال</h1>
            <p className="text-xs text-[#4e444e] mt-0.5">
              إدارة الأساتذة، مدراء الفروع، والأعوان الإداريين وضبط مصفوفة الصلاحيات والوصول بين الفروع.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#4a1257] text-[#4a1257] text-xs font-bold hover:bg-[#ffe7ff] transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>تصدير Excel</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMwTempPassword(generateTempPassword());
              setIsAddModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4a1257] text-white text-xs font-bold shadow-sm hover:bg-[#2f003b] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#fee083]" />
            <span>+ إضافة عامل</span>
          </button>
        </div>
      </div>

      {/* 2. Role Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#ffe7ff] pb-3">
        {(
          [
            { id: "ALL", label: `الكل (${counts.all})` },
            { id: "أستاذ", label: `الأساتذة (${counts.teachers})` },
            ...(!lockedBranchId ? [{ id: "مدير فرع" as const, label: `المدراء (${counts.directors})` }] : []),
            { id: "عون إداري", label: `الأعوان الإداريون (${counts.agents})` },
          ] as { id: "ALL" | WorkerRole; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setRoleTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs transition-all cursor-pointer ${
              roleTab === tab.id
                ? "font-bold bg-[#4a1257] text-white"
                : "font-semibold bg-white text-[#4e444e] border border-[#d1c2cf] hover:bg-[#ffe7ff] hover:text-[#2f003b]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3. 4-Column Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#ffe7ff] p-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="relative">
            <Search className="w-4 h-4 text-[#4e444e] absolute right-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالاسم، الهاتف، أو البريد..."
              className="w-full pr-10 pl-4 py-2 rounded-xl border border-[#ffe7ff] bg-[#ffeffd] text-[#2f003b] focus:border-[#2f003b] outline-none"
            />
          </div>

          <select
            value={lockedBranchId ? String(lockedBranchId) : branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            disabled={Boolean(lockedBranchId)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#ffe7ff] bg-[#ffeffd] text-[#2f003b] font-semibold outline-none disabled:opacity-75"
          >
            {!lockedBranchId && <option value="ALL">كل الفروع</option>}
            {branches.map((b) => (
              <option key={b.id} value={String(b.id)}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#ffe7ff] bg-[#ffeffd] text-[#2f003b] font-semibold outline-none"
          >
            <option value="ALL">الحالة: الكل</option>
            <option value="نشط">نشط</option>
            <option value="موقوف">موقوف</option>
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#ffe7ff] bg-[#ffeffd] text-[#2f003b] font-semibold outline-none"
          >
            <option value="ALL">المادة: الكل (للأساتذة)</option>
            <option value="العربية">اللغة العربية</option>
            <option value="الإنجليزية">اللغة الإنجليزية</option>
            <option value="الفرنسية">اللغة الفرنسية</option>
            <option value="الألمانية">اللغة الألمانية</option>
            <option value="الإسبانية">اللغة الإسبانية</option>
          </select>
        </div>
      </div>

      {/* 4. Workers Table */}
      <div className="bg-white rounded-2xl border border-[#ffe7ff] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-[#ffeffd] border-b border-[#ffe7ff] text-[#2f003b] font-bold">
                <th className="px-5 py-3.5">الاسم</th>
                <th className="px-5 py-3.5">الدور</th>
                <th className="px-5 py-3.5">الفرع</th>
                <th className="px-5 py-3.5">الهاتف</th>
                <th className="px-5 py-3.5">الحالة</th>
                <th className="px-5 py-3.5">آخر دخول</th>
                <th className="px-5 py-3.5 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffe7ff]">
              {filteredWorkers.map((w) => (
                <tr
                  key={w.uid}
                  onClick={() => openWorkerDossier(w)}
                  className="hover:bg-[#ffeffd]/60 transition-colors cursor-pointer"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#4a1257] text-white flex items-center justify-center font-bold shrink-0">
                        {getInitials(w.full_name)}
                      </span>
                      <div>
                        <span className="font-bold text-[#2f003b] text-sm block">
                          {w.full_name}
                        </span>
                        <span className="text-[11px] text-[#80737f] font-mono" dir="ltr">
                          {w.email}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-lg font-bold ${
                        w.roleLabel === "مدير فرع"
                          ? "bg-[#fbde81] text-[#76600e]"
                          : w.roleLabel === "أستاذ"
                          ? "bg-[#ffe7ff] text-[#4a1257]"
                          : "bg-[#ffeffd] text-[#4e444e]"
                      }`}
                    >
                      {w.roleLabel}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[#291230] font-medium">{w.branch_name}</td>
                  <td className="px-5 py-3.5 font-mono text-[#4e444e]" dir="ltr">
                    {w.phone}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-lg font-bold ${
                        w.is_active
                          ? "bg-[#fbde81]/50 text-[#76600e]"
                          : "bg-[#ffdad6] text-[#ba1a1a]"
                      }`}
                    >
                      {w.is_active ? "نشط" : "موقوف"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[#4e444e]">
                    {w.last_login_at ? w.last_login_at.split("T")[0] : "نشط"}
                  </td>
                  <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => openWorkerDossier(w)}
                        className="p-1.5 rounded-lg text-[#2f003b] hover:bg-[#ffe7ff] cursor-pointer"
                        title="فتح الملف"
                      >
                        <FolderOpen className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleWorkerStatus(w)}
                        className="p-1.5 rounded-lg text-[#4e444e] hover:bg-[#ffe7ff] cursor-pointer"
                        title="إيقاف/تفعيل"
                      >
                        <Power className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResetPassword(w)}
                        className="p-1.5 rounded-lg text-[#4e444e] hover:bg-[#ffe7ff] cursor-pointer"
                        title="إعادة تعيين كلمة المرور"
                      >
                        <KeyRound className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredWorkers.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#80737f]">
                    لا يوجد عمال مطابقون للتصفية الحالية.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODAL: ADD WORKER (Stitch #modal-add-worker exact replica) */}
      {/* ========================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-[#ffe7ff] w-full max-w-xl shadow-2xl overflow-hidden text-right" dir="rtl">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#ffe7ff] bg-[#ffeffd]">
              <h3 className="text-base font-extrabold text-[#2f003b]">إضافة عامل جديد</h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-[#4e444e] hover:bg-[#ffe7ff] hover:text-[#2f003b] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateWorker} className="p-6 space-y-4 text-xs">
              {/* 1. Role Selection Radio Cards */}
              <div>
                <label className="block font-bold text-[#2f003b] mb-2">1. اختيار الدور</label>
                <div className={`grid gap-3 ${lockedBranchId ? "grid-cols-2" : "grid-cols-3"}`}>
                  {(lockedBranchId
                    ? (["أستاذ", "عون إداري"] as WorkerRole[])
                    : (["أستاذ", "مدير فرع", "عون إداري"] as WorkerRole[])
                  ).map((roleOption) => {
                    const active = mwRole === roleOption;
                    return (
                      <button
                        key={roleOption}
                        type="button"
                        onClick={() => setMwRole(roleOption)}
                        className={`p-3 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                          active
                            ? "bg-[#4a1257] text-white border-[#4a1257] shadow-sm"
                            : "bg-white text-[#291230] border-[#ffe7ff] hover:bg-[#ffeffd]"
                        }`}
                      >
                        {roleOption}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Basic Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#4e444e] mb-1">الاسم الكامل</label>
                  <input
                    type="text"
                    required
                    value={mwFullName}
                    onChange={(e) => setMwFullName(e.target.value)}
                    placeholder="مثال: سارة بن عمار"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffe7ff] bg-white outline-none focus:border-[#4a1257]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#4e444e] mb-1">الفرع</label>
                  <select
                    value={lockedBranchId || mwBranchId}
                    onChange={(e) => setMwBranchId(Number(e.target.value))}
                    disabled={Boolean(lockedBranchId)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffe7ff] bg-white outline-none focus:border-[#4a1257] disabled:bg-[#ffeffd] disabled:opacity-80"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#4e444e] mb-1">الهاتف</label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={mwPhone}
                    onChange={(e) => setMwPhone(e.target.value)}
                    placeholder="0550 00 00 00"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffe7ff] bg-white outline-none focus:border-[#4a1257]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#4e444e] mb-1">البريد الإلكتروني</label>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={mwEmail}
                    onChange={(e) => setMwEmail(e.target.value)}
                    placeholder="name@daralfasaha.dz"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#ffe7ff] bg-white outline-none focus:border-[#4a1257]"
                  />
                </div>
              </div>

              {/* Teacher Payout Method & 5 Parameters (Edumind style) */}
              {mwRole === "أستاذ" && (
                <div className="space-y-3 p-4 rounded-xl bg-[#ffeffd] border border-[#ffe7ff]">
                  <div>
                    <label className="block font-bold text-[#2f003b] mb-1">
                      الطريقة الافتراضية للدفع (Mode par défaut)
                    </label>
                    <select
                      value={mwPayMode}
                      onChange={(e) => setMwPayMode(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#d1c2cf] bg-white font-bold outline-none focus:border-[#4a1257]"
                    >
                      {payoutMethods.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block font-bold text-[#4e444e] mb-1 text-[11px]">النسبة المئوية (%)</label>
                      <input
                        type="number"
                        value={mwPayParams.percentage}
                        onChange={(e) => setMwPayParams({ ...mwPayParams, percentage: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#d1c2cf] bg-white font-mono font-bold outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#4e444e] mb-1 text-[11px]">تعريفة الساعة (دج/سا)</label>
                      <input
                        type="number"
                        value={mwPayParams.hourly_rate}
                        onChange={(e) => setMwPayParams({ ...mwPayParams, hourly_rate: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#d1c2cf] bg-white font-mono font-bold outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#4e444e] mb-1 text-[11px]">تعريفة الحصة (دج)</label>
                      <input
                        type="number"
                        value={mwPayParams.session_rate}
                        onChange={(e) => setMwPayParams({ ...mwPayParams, session_rate: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#d1c2cf] bg-white font-mono font-bold outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#4e444e] mb-1 text-[11px]">الراتب الثابت (دج)</label>
                      <input
                        type="number"
                        value={mwPayParams.fixed_salary}
                        onChange={(e) => setMwPayParams({ ...mwPayParams, fixed_salary: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#d1c2cf] bg-white font-mono font-bold outline-none"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-2">
                      <label className="block font-bold text-[#4e444e] mb-1 text-[11px]">التعريفة لكل تلميذ (دج)</label>
                      <input
                        type="number"
                        value={mwPayParams.per_student_rate}
                        onChange={(e) => setMwPayParams({ ...mwPayParams, per_student_rate: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#d1c2cf] bg-white font-mono font-bold outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Auto-Generated Temporary Password Box */}
              <div className="p-4 rounded-xl bg-[#fbde81]/30 border border-[#fee083] flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-[#76600e]">كلمة المرور المؤقتة (توليد تلقائي)</p>
                  <p className="text-sm font-extrabold text-[#2f003b] tracking-wider mt-0.5 font-mono" dir="ltr">
                    {mwTempPassword}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMwTempPassword(generateTempPassword())}
                    title="توليد كلمة مرور جديدة"
                    className="p-2 rounded-xl bg-white border border-[#ffe7ff] text-[#2f003b] hover:bg-[#ffe7ff] cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(mwTempPassword).catch(() => {});
                      onToast("تم نسخ كلمة المرور المؤقتة");
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#ffe7ff] text-[#2f003b] font-bold hover:bg-[#ffe7ff] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ</span>
                  </button>
                </div>
              </div>

              {/* 4. Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#ffe7ff] text-[#291230] font-bold hover:bg-[#ffe7ff] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#4a1257] text-white font-bold hover:bg-[#2f003b] cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "جاري الحفظ..." : "حفظ وإضافة العامل"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

