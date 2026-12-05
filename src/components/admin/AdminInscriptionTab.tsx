"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Layers,
  Users2,
  WalletCards,
  FileCheck2,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  QrCode,
  ExternalLink,
  RefreshCw,
  Zap,
  Globe,
  Building2,
  Settings2,
} from "lucide-react";

interface AdminBranch {
  id: number;
  name: string;
  city?: string;
}

interface AdminFormation {
  id: number;
  code: string;
  type_code: "languages" | "support";
  name_ar: string;
  name_fr: string;
  mode: "online" | "presentiel" | "both";
  is_active: boolean;
  branch_ids: number[];
}

interface AdminGroup {
  id: number;
  formation_id: number;
  formation_name: string;
  branch_id: number | null;
  branch_name: string;
  mode: "online" | "presentiel";
  group_code: string;
  name_ar: string;
  name_fr: string;
  schedule_ar: string;
  teacher_name: string;
  room_name: string;
  capacity: number;
  enrolled_count: number;
  is_accelerated: boolean;
  is_active: boolean;
}

interface AdminPricePlan {
  id: number;
  formation_id: number | null;
  formation_name: string;
  group_id: number | null;
  mode: "online" | "presentiel" | "both";
  label_ar: string;
  label_fr: string;
  amount: number;
  currency: string;
  billing_period: string;
  is_accelerated_rate: boolean;
  is_active: boolean;
}

export const AdminInscriptionTab: React.FC<{
  branches: AdminBranch[];
  onToast: (msg: string) => void;
}> = ({ branches, onToast }) => {
  const [subTab, setSubTab] = useState<"formations" | "groups" | "plans" | "registrations">("formations");
  const [loading, setLoading] = useState(true);
  const [formations, setFormations] = useState<AdminFormation[]>([]);
  const [groups, setGroups] = useState<AdminGroup[]>([]);
  const [plans, setPlans] = useState<AdminPricePlan[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [onlineConfig, setOnlineConfig] = useState({ requires_documents: false, requires_level: false });

  // Formation form
  const [fType, setFType] = useState<"languages" | "support">("languages");
  const [fNameAr, setFNameAr] = useState("");
  const [fNameFr, setFNameFr] = useState("");
  const [fMode, setFMode] = useState<"both" | "online" | "presentiel">("both");
  const [fBranchIds, setFBranchIds] = useState<number[]>([]);

  // Group form
  const [gFormationId, setGFormationId] = useState<number>(0);
  const [gMode, setGMode] = useState<"presentiel" | "online">("presentiel");
  const [gBranchId, setGBranchId] = useState<number>(branches[0]?.id || 1);
  const [gCode, setGCode] = useState("");
  const [gNameAr, setGNameAr] = useState("");
  const [gScheduleAr, setGScheduleAr] = useState("");
  const [gTeacher, setGTeacher] = useState("");
  const [gRoom, setGRoom] = useState("");
  const [gCapacity, setGCapacity] = useState("20");
  const [gAccelerated, setGAccelerated] = useState(false);

  // Price plan form
  const [pFormationId, setPFormationId] = useState<number>(0);
  const [pMode, setPMode] = useState<"both" | "online" | "presentiel">("both");
  const [pLabelAr, setPLabelAr] = useState("");
  const [pLabelFr, setPLabelFr] = useState("");
  const [pAmount, setPAmount] = useState("");
  const [pPeriod, setPPeriod] = useState("session");
  const [pAcceleratedRate, setPAcceleratedRate] = useState(false);

  const authHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/v1/inscription/admin/overview", { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setFormations(data.formations || []);
        setGroups(data.groups || []);
        setPlans(data.price_plans || []);
        setRegistrations(data.registrations || []);
        if (data.online_config) setOnlineConfig(data.online_config);
        if ((data.formations || []).length > 0) {
          setGFormationId((prev) => prev || data.formations[0].id);
          setPFormationId((prev) => prev || data.formations[0].id);
        }
      }
    } catch {
      onToast("تعذر تحميل بيانات كتالوج التسجيل.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    if (branches.length > 0 && fBranchIds.length === 0) {
      setFBranchIds(branches.map((b) => b.id));
      setGBranchId(branches[0].id);
    }
  }, [branches]);

  const handleCreateFormation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fNameAr.trim()) return;
    const res = await fetch("/api/v1/inscription/admin/formations", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        type_code: fType,
        name_ar: fNameAr.trim(),
        name_fr: (fNameFr || fNameAr).trim(),
        mode: fMode,
        branch_ids: fMode === "online" ? [] : fBranchIds,
        is_active: true,
      }),
    });
    if (res.ok) {
      onToast("تم إضافة التكوين في قاعدة البيانات بنجاح.");
      setFNameAr("");
      setFNameFr("");
      fetchOverview();
    } else {
      onToast("خطأ في إضافة التكوين (تأكد من تسجيل الدخول كمدير).");
    }
  };

  const handleDeleteFormation = async (id: number) => {
    if (!confirm("تعطيل هذا التكوين من الظهور للطلبة؟")) return;
    const res = await fetch(`/api/v1/inscription/admin/formations/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (res.ok) {
      onToast("تم تعطيل التكوين.");
      fetchOverview();
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gFormationId || !gCode.trim() || !gNameAr.trim() || !gScheduleAr.trim()) return;
    const res = await fetch("/api/v1/inscription/admin/groups", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        formation_id: gFormationId,
        branch_id: gMode === "presentiel" ? gBranchId : null,
        mode: gMode,
        group_code: gCode.trim(),
        name_ar: gNameAr.trim(),
        name_fr: gNameAr.trim(),
        schedule_ar: gScheduleAr.trim(),
        teacher_name: gTeacher.trim(),
        room_name: gRoom.trim(),
        capacity: parseInt(gCapacity, 10) || 20,
        is_accelerated: gAccelerated,
        is_active: true,
      }),
    });
    if (res.ok) {
      onToast("تم إنشاء الفوج الدراسي بنجاح.");
      setGCode("");
      setGNameAr("");
      setGScheduleAr("");
      fetchOverview();
    } else {
      onToast("تعذر إنشاء الفوج.");
    }
  };

  const handleDeleteGroup = async (id: number) => {
    if (!confirm("تعطيل هذا الفوج؟")) return;
    const res = await fetch(`/api/v1/inscription/admin/groups/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (res.ok) {
      onToast("تم تعطيل الفوج.");
      fetchOverview();
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pFormationId || !pLabelAr.trim() || !pAmount) return;
    const res = await fetch("/api/v1/inscription/admin/price-plans", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        formation_id: pFormationId,
        mode: pMode,
        label_ar: pLabelAr.trim(),
        label_fr: (pLabelFr || pLabelAr).trim(),
        amount: parseFloat(pAmount) || 0,
        billing_period: pPeriod,
        is_accelerated_rate: pAcceleratedRate,
        is_active: true,
      }),
    });
    if (res.ok) {
      onToast("تم حفظ خطة السعر في قاعدة البيانات.");
      setPLabelAr("");
      setPLabelFr("");
      setPAmount("");
      fetchOverview();
    } else {
      onToast("تعذر حفظ السعر.");
    }
  };

  const handleDeletePlan = async (id: number) => {
    if (!confirm("حذف / تعطيل خطة السعر؟")) return;
    const res = await fetch(`/api/v1/inscription/admin/price-plans/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (res.ok) {
      onToast("تم تعطيل خطة السعر.");
      fetchOverview();
    }
  };

  const handleReviewRegistration = async (regId: number, status: "approved" | "rejected") => {
    const note = status === "rejected" ? prompt("سبب الرفض (اختياري):") || "" : "";
    const res = await fetch(`/api/v1/inscription/admin/registrations/${regId}/review`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ status, review_note: note }),
    });
    if (res.ok) {
      onToast(status === "approved" ? "تم اعتماد التسجيل." : "تم رفض التسجيل.");
      fetchOverview();
    }
  };

  const handleReviewDocument = async (docId: number, status: "approved" | "rejected") => {
    const res = await fetch(`/api/v1/inscription/admin/documents/${docId}/review`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      onToast("تم تحديث حالة الوثيقة.");
      fetchOverview();
    }
  };

  const handleSaveOnlineConfig = async (next: { requires_documents: boolean; requires_level: boolean }) => {
    setOnlineConfig(next);
    const res = await fetch("/api/v1/inscription/admin/online-config", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(next),
    });
    if (res.ok) {
      onToast("تم تحديث إعدادات التسجيل أونلاين.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Sub-Tabs */}
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#1F0B36]">
              إدارة كتالوج التسجيل (حضوري & أونلاين)، الأسعار والأفواج
            </h2>
            <p className="text-xs text-[#5B4670] font-medium mt-0.5">
              كل الأسعار والأفواج والتكوينات والوثائق مرتبطة لحظياً بصفحة التسجيل `/register`.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchOverview}
            className="min-h-[44px] px-4 rounded-xl bg-[#F4EFFA] hover:bg-purple-100 text-[#2D0C4E] font-black text-xs inline-flex items-center gap-2 cursor-pointer self-start"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>تحديث مباشر</span>
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: "formations", label: `التكوينات (${formations.length})`, icon: Layers },
            { id: "groups", label: `الأفواج (${groups.length})`, icon: Users2 },
            { id: "plans", label: `الأسعار (${plans.length})`, icon: WalletCards },
            { id: "registrations", label: `طلبات التسجيل (${registrations.length})`, icon: FileCheck2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id as any)}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-black inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-all ${
                  active
                    ? "bg-[#2D0C4E] text-[#F5C443] shadow-sm"
                    : "bg-[#FAF8FC] text-[#48286A] border border-purple-100 hover:bg-purple-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUBTAB 1: FORMATIONS */}
      {subTab === "formations" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateFormation} className="lg:col-span-5 surface-card p-5 space-y-4 h-fit">
            <h3 className="text-sm font-black text-[#1F0B36] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#5C248B]" />
              <span>إضافة تكوين جديد (لغة أو دعم)</span>
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFType("languages")}
                className={`min-h-[44px] rounded-xl text-xs font-black border cursor-pointer ${
                  fType === "languages"
                    ? "bg-[#2D0C4E] text-[#F5C443] border-[#2D0C4E]"
                    : "bg-white text-[#48286A] border-purple-200"
                }`}
              >
                اللغات الحية
              </button>
              <button
                type="button"
                onClick={() => setFType("support")}
                className={`min-h-[44px] rounded-xl text-xs font-black border cursor-pointer ${
                  fType === "support"
                    ? "bg-[#2D0C4E] text-[#F5C443] border-[#2D0C4E]"
                    : "bg-white text-[#48286A] border-purple-200"
                }`}
              >
                دروس الدعم
              </button>
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">اسم التكوين (عربي) *</label>
              <input
                type="text"
                required
                value={fNameAr}
                onChange={(e) => setFNameAr(e.target.value)}
                placeholder="مثال: اللغة الإنجليزية المكثفة أو الرياضيات"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-purple-200 text-xs font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">Nom de la formation (FR)</label>
              <input
                type="text"
                value={fNameFr}
                onChange={(e) => setFNameFr(e.target.value)}
                placeholder="Ex: Anglais / Mathématiques"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-purple-200 text-xs font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">نمط التدريس المتاح</label>
              <select
                value={fMode}
                onChange={(e) => setFMode(e.target.value as any)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-purple-200 text-xs font-bold bg-white"
              >
                <option value="both">حضوري + أونلاين (Both)</option>
                <option value="presentiel">حضوري فقط (Présentiel)</option>
                <option value="online">أونلاين فقط (Online)</option>
              </select>
            </div>

            {fMode !== "online" && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold block">الفروع التي توفر هذا التكوين:</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {branches.map((b) => {
                    const checked = fBranchIds.includes(b.id);
                    return (
                      <label
                        key={b.id}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl border border-purple-100 bg-[#FAF8FC] flex items-center gap-2 text-xs font-bold cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setFBranchIds((prev) =>
                              checked ? prev.filter((id) => id !== b.id) : [...prev, b.id]
                            )
                          }
                        />
                        <span className="truncate">{b.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#2D0C4E] hover:bg-[#431670] text-[#F5C443] font-black text-xs cursor-pointer"
            >
              حفظ التكوين في قاعدة البيانات
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {formations.map((f) => (
              <div key={f.id} className="surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#F4EFFA] text-[#2D0C4E]">
                      {f.type_code === "support" ? "دروس الدعم" : "اللغات"}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#FEF7DF] text-[#92400E]">
                      {f.mode}
                    </span>
                    {!f.is_active && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-100 text-rose-700 font-bold">
                        معطّل
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-black text-[#1F0B36]">{f.name_ar}</h4>
                  <p className="text-xs text-[#7C6A90] font-semibold">{f.name_fr}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteFormation(f.id)}
                  className="min-h-[40px] px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer self-end sm:self-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>تعطيل</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 2: GROUPS (with Accelerated Flag) */}
      {subTab === "groups" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateGroup} className="lg:col-span-5 surface-card p-5 space-y-3.5 h-fit">
            <h3 className="text-sm font-black text-[#1F0B36] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#5C248B]" />
              <span>إضافة فوج دراسي (عادي / مكثف)</span>
            </h3>

            <div>
              <label className="text-xs font-bold block mb-1">التكوين *</label>
              <select
                value={gFormationId}
                onChange={(e) => setGFormationId(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-bold bg-white"
              >
                {formations.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name_ar}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGMode("presentiel")}
                className={`min-h-[44px] rounded-xl text-xs font-black border inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  gMode === "presentiel"
                    ? "bg-[#F5C443] text-[#1F0B36] border-[#2D0C4E]"
                    : "bg-white text-[#48286A] border-purple-200"
                }`}
              >
                <Building2 className="w-3.5 h-3.5" /> حضوري
              </button>
              <button
                type="button"
                onClick={() => setGMode("online")}
                className={`min-h-[44px] rounded-xl text-xs font-black border inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  gMode === "online"
                    ? "bg-[#2D0C4E] text-[#F5C443] border-[#2D0C4E]"
                    : "bg-white text-[#48286A] border-purple-200"
                }`}
              >
                <Globe className="w-3.5 h-3.5" /> أونلاين
              </button>
            </div>

            {gMode === "presentiel" && (
              <div>
                <label className="text-xs font-bold block mb-1">الفرع *</label>
                <select
                  value={gBranchId}
                  onChange={(e) => setGBranchId(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-bold bg-white"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold block mb-1">رمز الفوج *</label>
                <input
                  type="text"
                  required
                  value={gCode}
                  onChange={(e) => setGCode(e.target.value)}
                  placeholder="ENG-ACC-01"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">السعة القصوى *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={gCapacity}
                  onChange={(e) => setGCapacity(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">اسم الفوج *</label>
              <input
                type="text"
                required
                value={gNameAr}
                onChange={(e) => setGNameAr(e.target.value)}
                placeholder="فوج الإنجليزية المكثف B2"
                className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">التوقيت الأسبوعي *</label>
              <input
                type="text"
                required
                value={gScheduleAr}
                onChange={(e) => setGScheduleAr(e.target.value)}
                placeholder="الأحد والثلاثاء | 17:00 - 19:00"
                className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={gTeacher}
                onChange={(e) => setGTeacher(e.target.value)}
                placeholder="الأستاذ (اختياري)"
                className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-bold"
              />
              <input
                type="text"
                value={gRoom}
                onChange={(e) => setGRoom(e.target.value)}
                placeholder="القاعة (اختياري)"
                className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-bold"
              />
            </div>

            <label className="min-h-[44px] p-3 rounded-xl border border-amber-300 bg-[#FEF7DF] flex items-center gap-2.5 text-xs font-black text-[#92400E] cursor-pointer">
              <input
                type="checkbox"
                checked={gAccelerated}
                onChange={(e) => setGAccelerated(e.target.checked)}
              />
              <Zap className="w-4 h-4 text-amber-600" />
              <span>فوج مكثف (Accelerated Group — يخضع لتسعيرة المكثف)</span>
            </label>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#2D0C4E] hover:bg-[#431670] text-[#F5C443] font-black text-xs cursor-pointer"
            >
              إضافة الفوج في قاعدة البيانات
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {groups.map((g) => (
              <div key={g.id} className="surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#2D0C4E] text-[#F5C443]">
                      {g.group_code}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F4EFFA] text-[#48286A]">
                      {g.mode === "online" ? "أونلاين" : g.branch_name}
                    </span>
                    {g.is_accelerated && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 inline-flex items-center gap-1">
                        <Zap className="w-3 h-3" /> مكثف (Accéléré)
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-black text-[#1F0B36]">{g.name_ar}</h4>
                  <p className="text-xs text-[#5B4670] font-semibold">
                    {g.schedule_ar} • المقاعد: {g.enrolled_count}/{g.capacity}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteGroup(g.id)}
                  className="min-h-[40px] px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer self-end sm:self-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>تعطيل</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 3: PRICE PLANS (Standard vs Accelerated) */}
      {subTab === "plans" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreatePlan} className="lg:col-span-5 surface-card p-5 space-y-3.5 h-fit">
            <h3 className="text-sm font-black text-[#1F0B36] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#5C248B]" />
              <span>إضافة خطة تسعيرة (Price Plan)</span>
            </h3>

            <div>
              <label className="text-xs font-bold block mb-1">التكوين المرتبط *</label>
              <select
                value={pFormationId}
                onChange={(e) => setPFormationId(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-bold bg-white"
              >
                {formations.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name_ar}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold block mb-1">التسمية (عربي) *</label>
                <input
                  type="text"
                  required
                  value={pLabelAr}
                  onChange={(e) => setPLabelAr(e.target.value)}
                  placeholder="الدفعة الكاملة للدورة"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Libellé (FR)</label>
                <input
                  type="text"
                  value={pLabelFr}
                  onChange={(e) => setPLabelFr(e.target.value)}
                  placeholder="Tarif session complète"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold block mb-1">السعر (دج) *</label>
                <input
                  type="number"
                  min={0}
                  step="100"
                  required
                  value={pAmount}
                  onChange={(e) => setPAmount(e.target.value)}
                  placeholder="18500"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">الدورة / المدة</label>
                <select
                  value={pPeriod}
                  onChange={(e) => setPPeriod(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-bold bg-white"
                >
                  <option value="session">للدورة الكاملة (Session)</option>
                  <option value="month">شهري (Mensuel)</option>
                  <option value="trimester">ثلاثي (Trimestriel)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">النمط</label>
              <select
                value={pMode}
                onChange={(e) => setPMode(e.target.value as any)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-purple-200 text-xs font-bold bg-white"
              >
                <option value="both">حضوري وأونلاين</option>
                <option value="presentiel">حضوري فقط</option>
                <option value="online">أونلاين فقط</option>
              </select>
            </div>

            <label className="min-h-[44px] p-3 rounded-xl border border-amber-300 bg-[#FEF7DF] flex items-center gap-2.5 text-xs font-black text-[#92400E] cursor-pointer">
              <input
                type="checkbox"
                checked={pAcceleratedRate}
                onChange={(e) => setPAcceleratedRate(e.target.checked)}
              />
              <Zap className="w-4 h-4 text-amber-600" />
              <span>سعر خاص بالأفواج المكثفة (Accéléré Rate)</span>
            </label>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#2D0C4E] hover:bg-[#431670] text-[#F5C443] font-black text-xs cursor-pointer"
            >
              اعتماد السعر في قاعدة البيانات
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {plans.map((p) => (
              <div key={p.id} className="surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#F4EFFA] text-[#2D0C4E]">
                      {p.formation_name}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        p.is_accelerated_rate
                          ? "bg-amber-100 text-amber-900"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {p.is_accelerated_rate ? "تسعيرة مكثف" : "تسعيرة عادية"}
                    </span>
                    <span className="text-[10px] font-bold text-[#7C6A90]">{p.mode}</span>
                  </div>
                  <h4 className="text-sm font-black text-[#1F0B36]">
                    {p.label_ar} — <span className="font-mono text-[#2D0C4E]">{Number(p.amount).toLocaleString()} {p.currency}</span>
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePlan(p.id)}
                  className="min-h-[40px] px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer self-end sm:self-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 4: REGISTRATIONS, DOCUMENTS REVIEW & ONLINE CONFIG */}
      {subTab === "registrations" && (
        <div className="space-y-5">
          {/* Online Rules Configuration */}
          <div className="surface-card p-5 space-y-3">
            <h3 className="text-sm font-black text-[#1F0B36] flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-[#5C248B]" />
              <span>إعدادات مسار التسجيل أونلاين (Online Track Options)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="min-h-[44px] p-3 rounded-xl bg-[#FAF8FC] border border-purple-100 flex items-center gap-2.5 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlineConfig.requires_level}
                  onChange={(e) =>
                    handleSaveOnlineConfig({ ...onlineConfig, requires_level: e.target.checked })
                  }
                />
                <span>إلزامية اختيار المستوى الدراسي في التسجيل أونلاين</span>
              </label>
              <label className="min-h-[44px] p-3 rounded-xl bg-[#FAF8FC] border border-purple-100 flex items-center gap-2.5 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlineConfig.requires_documents}
                  onChange={(e) =>
                    handleSaveOnlineConfig({ ...onlineConfig, requires_documents: e.target.checked })
                  }
                />
                <span>إلزامية رفع الوثائق في التسجيل أونلاين</span>
              </label>
            </div>
          </div>

          {registrations.length === 0 ? (
            <div className="surface-card p-10 text-center text-sm font-bold text-[#7C6A90]">
              لا توجد تسجيلات مؤكدة حتى الآن.
            </div>
          ) : (
            <div className="space-y-4">
              {registrations.map((r) => (
                <div key={r.registration_id} className="surface-card p-5 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-purple-100 pb-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-black bg-[#2D0C4E] text-[#F5C443]">
                          {r.receipt_number}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#F4EFFA] text-[#48286A]">
                          {r.mode === "online" ? "أونلاين" : r.branch?.name || "حضوري"}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                            r.registration_status === "approved"
                              ? "bg-emerald-100 text-emerald-800"
                              : r.registration_status === "rejected"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {r.registration_status}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-[#1F0B36]">
                        {r.student?.full_name} —{" "}
                        <span className="font-mono text-xs text-[#5B4670]">{r.student?.email}</span>
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/verify/${r.qr_token}`}
                        target="_blank"
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#F4EFFA] text-[#2D0C4E] text-xs font-black inline-flex items-center gap-1.5"
                      >
                        <QrCode className="w-4 h-4" />
                        <span>التحقق QR</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleReviewRegistration(r.registration_id, "approved")}
                        className="min-h-[40px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" /> قبول
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewRegistration(r.registration_id, "rejected")}
                        className="min-h-[40px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" /> رفض
                      </button>
                    </div>
                  </div>

                  {/* Items & Total */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap gap-2">
                      {(r.items || []).map((it: any, idx: number) => (
                        <span key={idx} className="px-3 py-1 rounded-xl bg-[#FAF8FC] border border-purple-100 font-bold">
                          {it.formation_name_ar} ({it.group_code}) • {Number(it.unit_amount).toLocaleString()} دج
                        </span>
                      ))}
                    </div>
                    <div className="font-black text-sm text-[#2D0C4E] font-mono">
                      المجموع: {Number(r.total_amount).toLocaleString()} دج
                    </div>
                  </div>

                  {/* Uploaded Documents */}
                  {(r.documents || []).length > 0 && (
                    <div className="pt-2 space-y-2">
                      <p className="text-xs font-black text-[#5B4670]">الوثائق المرفوعة:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {r.documents.map((doc: any) => (
                          <div
                            key={doc.id}
                            className="p-3 rounded-xl bg-[#FAF8FC] border border-purple-100 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-black block truncate">{doc.doc_type}</span>
                              <span className="text-[11px] text-[#7C6A90] truncate block">{doc.original_name}</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <a
                                href={doc.preview_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 rounded-lg bg-white border border-purple-200 text-[#2D0C4E] font-bold inline-flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" /> معاينة
                              </a>
                              <button
                                type="button"
                                onClick={() => handleReviewDocument(doc.id, "approved")}
                                className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800 cursor-pointer"
                                title="Approve document"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReviewDocument(doc.id, "rejected")}
                                className="p-1.5 rounded-lg bg-rose-100 text-rose-800 cursor-pointer"
                                title="Reject document"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
