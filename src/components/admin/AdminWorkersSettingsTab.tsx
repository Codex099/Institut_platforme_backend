"use client";

import React, { useState, useEffect } from "react";
import {
  UserCog,
  Plus,
  Search,
  Trash2,
  ShieldAlert,
  Check,
  X,
  FileEdit,
  Save,
  Settings,
  Download,
  ArrowRight,
  ShieldCheck,
  WalletCards,
  Percent,
  Edit3,
  Building2,
  MapPin,
  Image as ImageIcon,
  UploadCloud,
} from "lucide-react";
import {
  BranchItem,
  DirectorAccount,
  DirectorPrivileges,
  ApprovalRequest,
  TestimonialItem,
  authHeaders,
} from "./types";

interface AdminWorkersSettingsTabProps {
  mode: "workers" | "approvals" | "cms" | "settings";
  directors: DirectorAccount[];
  branches: BranchItem[];
  approvals: ApprovalRequest[];
  siteContent: any;
  setSiteContent: React.Dispatch<React.SetStateAction<any>>;
  testimonials: TestimonialItem[];
  adminName: string;
  setAdminName: (v: string) => void;
  dashboardLang: "ar" | "en";
  setDashboardLang: (v: "ar" | "en") => void;
  onRefreshAll: () => void;
  onToast: (msg: string) => void;
}

const PRIVILEGE_LABELS: { key: keyof DirectorPrivileges; label: string }[] = [
  { key: "can_manage_teacher_passwords", label: "إدارة كلمات مرور الأساتذة" },
  { key: "can_edit_create_groups", label: "إنشاء وتعديل الأفواج" },
  { key: "can_delete_groups", label: "حذف الأفواج الدراسية" },
  { key: "can_manage_vault", label: "إدارة خزينة الفرع" },
  { key: "can_close_daily_ledger", label: "إغلاق الصندوق اليومي" },
  { key: "can_grant_discounts", label: "منح الخصومات والتخفيضات" },
  { key: "can_delete_students", label: "حذف ملفات الطلبة" },
  { key: "can_refund_fees", label: "استرداد الرسوم المالية" },
];

export const AdminWorkersSettingsTab: React.FC<AdminWorkersSettingsTabProps> = ({
  mode,
  directors,
  branches,
  approvals,
  siteContent,
  setSiteContent,
  testimonials,
  adminName,
  setAdminName,
  dashboardLang,
  setDashboardLang,
  onRefreshAll,
  onToast,
}) => {
  // Workers (Directors & Staff) state
  const [workerSearch, setWorkerSearch] = useState("");
  const [selectedWorker, setSelectedWorker] = useState<DirectorAccount | null>(null);
  const [isAddWorkerOpen, setIsAddWorkerOpen] = useState(false);
  const [wName, setWName] = useState("");
  const [wPhone, setWPhone] = useState("");
  const [wEmail, setWEmail] = useState("");
  const [wUsername, setWUsername] = useState("");
  const [wPassword, setWPassword] = useState("");
  const [wBranchId, setWBranchId] = useState<number | "">("");

  // CMS saving
  const [savingCMS, setSavingCMS] = useState(false);
  const [cmsSubTab, setCmsSubTab] = useState<"site" | "branches">("site");
  const [cmsBranchSearch, setCmsBranchSearch] = useState("");
  const [cmsBranchPage, setCmsBranchPage] = useState(1);
  const [cmsBranchDrafts, setCmsBranchDrafts] = useState<Record<number, Partial<BranchItem>>>({});
  const [savingBranchId, setSavingBranchId] = useState<number | null>(null);

  useEffect(() => {
    const drafts: Record<number, Partial<BranchItem>> = {};
    branches.forEach((b) => {
      drafts[b.id] = {
        name: b.name || "",
        city: b.city || "",
        address: b.address || "",
        phone: b.phone || "",
        email: b.email || "",
        image_url: b.image_url || "",
        google_maps_url: b.google_maps_url || "",
      };
    });
    setCmsBranchDrafts(drafts);
  }, [branches]);

  // Settings
  const [academicYear, setAcademicYear] = useState("2025 / 2026");

  // Teacher Payout Methods (applied across all branches)
  const [payoutMethods, setPayoutMethods] = useState<
    { id: string; name: string; description: string; is_active: boolean }[]
  >([
    { id: "percentage", name: "1. النسبة المئوية من المقبوضات (%)", description: "نسبة مئوية من إجمالي تحصيل التلاميذ", is_active: true },
    { id: "hourly", name: "2. التعريفة بالساعة (دج / ساعة)", description: "احتساب الأجر حسب الساعات المنجزة", is_active: true },
    { id: "per_session", name: "3. التعريفة بالحصة (دج / حصة)", description: "مبلغ محدد عن كل حصة تدريسية", is_active: true },
    { id: "fixed", name: "4. الراتب الشهري الثابت (دج)", description: "أجر شهري قار متفق عليه", is_active: true },
    { id: "hourly_x_students", name: "5. بالساعة × عدد التلاميذ", description: "تعريفة الساعة مضروبة في عدد الطلبة الحاضرين", is_active: true },
    { id: "session_x_students", name: "6. بالحصة × عدد التلاميذ", description: "تعريفة الحصة مضروبة في عدد الطلبة", is_active: true },
    { id: "percentage_per_student", name: "7. النسبة المئوية لكل تلميذ (%)", description: "نسبة مئوية محتسبة على اشتراك كل تلميذ", is_active: true },
    { id: "fixed_per_student", name: "8. مبلغ ثابت لكل تلميذ مسجل (دج)", description: "مبلغ مقطوع عن كل تلميذ مسجل في الفوج", is_active: true },
  ]);
  const [newPayoutName, setNewPayoutName] = useState("");
  const [newPayoutDesc, setNewPayoutDesc] = useState("");
  const [editingPayoutId, setEditingPayoutId] = useState<string | null>(null);
  const [editPayoutName, setEditPayoutName] = useState("");
  const [editPayoutDesc, setEditPayoutDesc] = useState("");

  // Allowed Student Discount Types (applied in Agent registrations)
  const [discountTypes, setDiscountTypes] = useState<
    { id: string; name: string; discount_type: "percent" | "fixed"; value: number; is_active: boolean }[]
  >([
    { id: "sibling", name: "تخفيض الإخوة", discount_type: "percent", value: 15, is_active: true },
    { id: "early_bird", name: "التسجيل المبكر", discount_type: "percent", value: 10, is_active: true },
    { id: "excellence", name: "تخفيض المتفوقين", discount_type: "percent", value: 20, is_active: true },
    { id: "social", name: "منحة اجتماعية / يتيم", discount_type: "percent", value: 50, is_active: true },
  ]);
  const [newDiscountName, setNewDiscountName] = useState("");
  const [newDiscountKind, setNewDiscountKind] = useState<"percent" | "fixed">("percent");
  const [newDiscountValue, setNewDiscountValue] = useState<number>(10);
  const [editingDiscountId, setEditingDiscountId] = useState<string | null>(null);
  const [editDiscountName, setEditDiscountName] = useState("");
  const [editDiscountKind, setEditDiscountKind] = useState<"percent" | "fixed">("percent");
  const [editDiscountValue, setEditDiscountValue] = useState<number>(10);

  useEffect(() => {
    if (mode !== "settings") return;
    fetch("/api/v1/approvals/settings", { headers: authHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.academic_year) setAcademicYear(data.academic_year);
        if (Array.isArray(data.teacher_payout_methods) && data.teacher_payout_methods.length > 0) {
          setPayoutMethods(data.teacher_payout_methods);
        }
        if (Array.isArray(data.student_discount_types) && data.student_discount_types.length > 0) {
          setDiscountTypes(data.student_discount_types);
        }
      })
      .catch(() => {});
  }, [mode]);

  // 1. WORKERS & PERMISSIONS (Stitch view-workers)
  if (mode === "workers") {
    const handleTogglePrivilege = async (dir: DirectorAccount, key: keyof DirectorPrivileges) => {
      const updatedPrivs = { ...dir.privileges, [key]: !dir.privileges[key] };
      try {
        const res = await fetch(`/api/v1/approvals/directors/accounts/${dir.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ privileges: updatedPrivs }),
        });
        if (res.ok) {
          onToast("تم تحديث الصلاحية بنجاح");
          if (selectedWorker?.id === dir.id) {
            setSelectedWorker({ ...dir, privileges: updatedPrivs });
          }
          onRefreshAll();
        }
      } catch {
        onToast("تعذر تحديث الصلاحية");
      }
    };

    const handleCreateWorker = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!wName.trim() || !wUsername.trim()) return;
      try {
        const res = await fetch("/api/v1/approvals/directors/accounts", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({
            full_name: wName.trim(),
            username: wUsername.trim(),
            password: wPassword.trim() || "123456",
            phone: wPhone.trim(),
            email: wEmail.trim() || `${wUsername.trim()}@fasaha.dz`,
            branch_id: wBranchId === "" ? (branches[0]?.id || 1) : Number(wBranchId),
          }),
        });
        if (res.ok) {
          onToast(`تمت إضافة المسؤول "${wName}" بنجاح`);
          setIsAddWorkerOpen(false);
          setWName("");
          setWUsername("");
          setWPassword("");
          setWPhone("");
          setWEmail("");
          onRefreshAll();
        } else {
          onToast("تعذر إنشاء الحساب");
        }
      } catch {
        onToast("خطأ في الاتصال بالخادم");
      }
    };

    const handleDeleteWorker = async (d: DirectorAccount) => {
      if (!confirm(`هل أنت متأكد من حذف حساب "${d.full_name}"؟`)) return;
      try {
        const res = await fetch(`/api/v1/approvals/directors/accounts/${d.id}`, {
          method: "DELETE",
          headers: authHeaders(),
        });
        if (res.ok) {
          onToast("تم حذف الحساب بنجاح");
          if (selectedWorker?.id === d.id) setSelectedWorker(null);
          onRefreshAll();
        }
      } catch {
        onToast("خطأ في الاتصال بالخادم");
      }
    };

    if (selectedWorker) {
      return (
        <div className="flex flex-col gap-6 text-right" dir="rtl">
          <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#2f003b]">{selectedWorker.full_name}</h2>
              <p className="text-xs text-[#715c08] font-bold mt-1">
                {selectedWorker.branch_name || "فرع معتمد"} • {selectedWorker.username}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedWorker(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4a1257] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة لقائمة العمال والصلاحيات</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-[#2f003b] pb-3 border-b border-[#ffe7ff]">
              مصفوفة الصلاحيات والتحكم الفوري
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRIVILEGE_LABELS.map((p) => {
                const enabled = Boolean(selectedWorker.privileges?.[p.key]);
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => handleTogglePrivilege(selectedWorker, p.key)}
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-bold cursor-pointer transition-all ${
                      enabled
                        ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                        : "bg-[#fff7fb] border-[#ffe7ff] text-[#4e444e]"
                    }`}
                  >
                    <span>{p.label}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        enabled ? "bg-emerald-600 text-white" : "bg-[#ffe7ff] text-[#4e444e]"
                      }`}
                    >
                      {enabled ? "مفعل ✓" : "معطل"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    const filteredWorkers = directors.filter((d) => {
      const q = workerSearch.trim().toLowerCase();
      return (
        !q ||
        d.full_name.toLowerCase().includes(q) ||
        d.username.toLowerCase().includes(q) ||
        (d.branch_name || "").toLowerCase().includes(q)
      );
    });

    return (
      <div className="flex flex-col gap-6 text-right" dir="rtl">
        <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#2f003b] flex items-center gap-2">
              <UserCog className="w-6 h-6 text-[#4a1257]" />
              <span>إدارة العمال، المدراء والصلاحيات ({directors.length})</span>
            </h2>
            <p className="text-xs text-[#4e444e] mt-1">
              إنشاء حسابات مدراء الفروع والمسؤولين وتخصيص مصفوفة الصلاحيات لكل حساب
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAddWorkerOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 text-[#fee083]" />
            <span>إضافة مسؤول / مدير فرع</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#ffe7ff] shadow-sm">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#80737f] absolute top-1/2 right-3 -translate-y-1/2" />
            <input
              type="text"
              value={workerSearch}
              onChange={(e) => setWorkerSearch(e.target.value)}
              placeholder="بحث بالاسم، اسم المستخدم، أو الفرع..."
              className="w-full pr-9 pl-4 py-2 rounded-xl bg-[#fff7fb] border border-[#d1c2cf]/50 text-xs outline-none"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#ffe7ff] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
                <tr>
                  <th className="py-3.5 px-5">المسؤول</th>
                  <th className="py-3.5 px-4">اسم المستخدم</th>
                  <th className="py-3.5 px-4">الفرع</th>
                  <th className="py-3.5 px-4">الهاتف</th>
                  <th className="py-3.5 px-5 text-center">الصلاحيات والإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ffe7ff]">
                {filteredWorkers.map((d) => (
                  <tr key={d.id} className="hover:bg-[#fff7fb]">
                    <td className="py-3.5 px-5 font-bold text-[#2f003b]">{d.full_name}</td>
                    <td className="py-3.5 px-4 font-mono text-[#4a1257]" dir="ltr">
                      {d.username}
                    </td>
                    <td className="py-3.5 px-4 font-semibold">{d.branch_name || "المركز الرئيسي"}</td>
                    <td className="py-3.5 px-4 font-mono" dir="ltr">
                      {d.phone || "—"}
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedWorker(d)}
                          className="px-3 py-1.5 rounded-lg bg-[#4a1257] hover:bg-[#2f003b] text-white font-bold text-[11px] cursor-pointer"
                        >
                          ضبط الصلاحيات
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteWorker(d)}
                          className="p-1.5 rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredWorkers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-[#80737f]">
                      لا يوجد عمال أو مدراء مطابقون للبحث.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {isAddWorkerOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#ffe7ff] text-right" dir="rtl">
              <div className="flex items-center justify-between pb-4 border-b border-[#ffe7ff] mb-4">
                <h3 className="font-extrabold text-base text-[#2f003b]">إضافة مدير فرع / مسؤول جديد</h3>
                <button type="button" onClick={() => setIsAddWorkerOpen(false)} className="p-1 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreateWorker} className="space-y-3 text-xs font-bold">
                <div>
                  <label className="block mb-1">الاسم الكامل *</label>
                  <input type="text" required value={wName} onChange={(e) => setWName(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block mb-1">اسم المستخدم *</label>
                    <input type="text" required value={wUsername} onChange={(e) => setWUsername(e.target.value)} dir="ltr" className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono" />
                  </div>
                  <div>
                    <label className="block mb-1">كلمة المرور *</label>
                    <input type="text" required value={wPassword} onChange={(e) => setWPassword(e.target.value)} dir="ltr" className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block mb-1">الهاتف</label>
                    <input type="text" value={wPhone} onChange={(e) => setWPhone(e.target.value)} dir="ltr" className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
                  </div>
                  <div>
                    <label className="block mb-1">الفرع</label>
                    <select value={wBranchId} onChange={(e) => setWBranchId(e.target.value ? Number(e.target.value) : "")} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]">
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block mb-1">البريد الإلكتروني</label>
                  <input type="email" value={wEmail} onChange={(e) => setWEmail(e.target.value)} dir="ltr" className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <button type="button" onClick={() => setIsAddWorkerOpen(false)} className="px-4 py-2 rounded-xl border border-[#d1c2cf] cursor-pointer">إلغاء</button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-[#4a1257] text-[#fee083] font-extrabold cursor-pointer">حفظ الحساب</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2. APPROVALS GATE
  if (mode === "approvals") {
    const handleAction = async (id: number, decision: "approved" | "rejected") => {
      try {
        const res = await fetch(`/api/v1/approvals/${id}/action`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ status: decision, review_note: decision === "approved" ? "اعتماد المدير العام" : "مرفوض" }),
        });
        if (res.ok) {
          onToast(decision === "approved" ? "تمت الموافقة على العملية الحساسة" : "تم رفض الطلب");
          onRefreshAll();
        }
      } catch {
        onToast("خطأ في الاتصال بالخادم");
      }
    };

    return (
      <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm space-y-5 text-right" dir="rtl">
        <div className="pb-4 border-b border-[#ffe7ff]">
          <h2 className="text-xl font-extrabold text-[#2f003b] flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-[#4a1257]" />
            <span>بوابة موافقات المدير العام على العمليات الحساسة</span>
          </h2>
          <p className="text-xs text-[#4e444e] mt-1">
            مراجعة طلبات استرداد الرسوم، حذف الطلبة أو تفكيك الأفواج المرفوعة من مدراء الفروع
          </p>
        </div>

        {approvals.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#80737f] space-y-2">
            <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto" />
            <div>لا توجد عمليات حساسة معلقة حالياً.</div>
          </div>
        ) : (
          <div className="space-y-3">
            {approvals.map((req) => (
              <div key={req.id} className="p-4 rounded-2xl border border-[#ffe7ff] bg-[#fff7fb] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#2f003b]">{req.action_type} #{req.id}</span>
                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                    req.status === "pending" ? "bg-[#fee083] text-[#231b00]" : req.status === "approved" ? "bg-emerald-100 text-emerald-800" : "bg-[#ffdad6] text-[#ba1a1a]"
                  }`}>
                    {req.status === "pending" ? "معلق" : req.status === "approved" ? "معتمد" : "مرفوض"}
                  </span>
                </div>
                <div>الفرع: <strong>{req.branch_name}</strong> • مقدم الطلب: <strong>{req.requested_by}</strong></div>
                <div>العنصر: <strong>{req.target_item}</strong> • السبب: {req.reason}</div>
                {req.status === "pending" && (
                  <div className="flex items-center gap-2 pt-2">
                    <button type="button" onClick={() => handleAction(req.id, "approved")} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1 cursor-pointer">
                      <Check className="w-3.5 h-3.5" /> موافقة
                    </button>
                    <button type="button" onClick={() => handleAction(req.id, "rejected")} className="px-3.5 py-1.5 rounded-xl bg-[#ba1a1a] text-white font-bold flex items-center gap-1 cursor-pointer">
                      <X className="w-3.5 h-3.5" /> رفض
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 3. CMS EDITOR
  if (mode === "cms") {
    const handleSaveCMS = async (e: React.FormEvent) => {
      e.preventDefault();
      setSavingCMS(true);
      try {
        const res = await fetch("/api/v1/public/site-content", {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify(siteContent),
        });
        if (res.ok) {
          onToast("تم حفظ وتحديث محتوى الموقع العام بنجاح!");
        } else {
          onToast("تعذر حفظ محتوى الموقع");
        }
      } catch {
        onToast("خطأ في الاتصال بالخادم");
      } finally {
        setSavingCMS(false);
      }
    };

    const filteredCmsBranches = branches.filter((b) => {
      const q = cmsBranchSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        (b.name || "").toLowerCase().includes(q) ||
        (b.city || "").toLowerCase().includes(q)
      );
    });
    const cmsBranchesPerPage = 6;
    const totalCmsBranchPages = Math.max(1, Math.ceil(filteredCmsBranches.length / cmsBranchesPerPage));
    const safeCmsBranchPage = Math.min(cmsBranchPage, totalCmsBranchPages);
    const paginatedCmsBranches = filteredCmsBranches.slice(
      (safeCmsBranchPage - 1) * cmsBranchesPerPage,
      safeCmsBranchPage * cmsBranchesPerPage
    );

    const handleLocalBranchImage = (branchId: number, file: File | undefined) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === "string" ? reader.result : "";
        if (!result) return;
        const img = new window.Image();
        img.onload = () => {
          const maxW = 1000;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const compressed = canvas.toDataURL("image/jpeg", 0.82);
            setCmsBranchDrafts((prev) => ({
              ...prev,
              [branchId]: { ...(prev[branchId] || {}), image_url: compressed },
            }));
          } else {
            setCmsBranchDrafts((prev) => ({
              ...prev,
              [branchId]: { ...(prev[branchId] || {}), image_url: result },
            }));
          }
        };
        img.src = result;
      };
      reader.readAsDataURL(file);
    };

    return (
      <div className="flex flex-col gap-6 text-right" dir="rtl">
        {/* الترويسة + أزرار التبديل بين محتوى الموقع وتفاصيل الفروع */}
        <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#2f003b] flex items-center gap-2">
                <FileEdit className="w-6 h-6 text-[#4a1257]" />
                <span>محرر محتوى الموقع العام (CMS)</span>
              </h2>
              <p className="text-xs text-[#4e444e] mt-1">
                تعديل نصوص الواجهة الرئيسية أو إدارة تفاصيل وصور الفروع المعروضة على الموقع
              </p>
            </div>
            {cmsSubTab === "site" && (
              <button
                type="button"
                onClick={(e) => handleSaveCMS(e as unknown as React.FormEvent)}
                disabled={savingCMS}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] text-xs font-extrabold cursor-pointer shadow-sm self-start sm:self-auto"
              >
                <Save className="w-4 h-4" />
                <span>{savingCMS ? "جاري الحفظ..." : "نشر التعديلات على الموقع"}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#ffe7ff]">
            <button
              type="button"
              onClick={() => setCmsSubTab("site")}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                cmsSubTab === "site"
                  ? "bg-[#2f003b] text-[#fee083] shadow-sm"
                  : "bg-[#ffeffd] text-[#2f003b] hover:bg-[#ffe7ff]"
              }`}
            >
              <FileEdit className="w-3.5 h-3.5" />
              <span>محتوى الموقع العام</span>
            </button>
            <button
              type="button"
              onClick={() => setCmsSubTab("branches")}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                cmsSubTab === "branches"
                  ? "bg-[#2f003b] text-[#fee083] shadow-sm"
                  : "bg-[#ffeffd] text-[#2f003b] hover:bg-[#ffe7ff]"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>تفاصيل الفروع</span>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold">
                {branches.length}
              </span>
            </button>
          </div>
        </div>

        {/* القسم 1: محتوى الموقع العام */}
        {cmsSubTab === "site" && (
          <form onSubmit={handleSaveCMS} className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
            <div>
              <label className="block mb-1 text-[#4e444e]">اسم المعهد</label>
              <input type="text" value={siteContent.institute_name || ""} onChange={(e) => setSiteContent({ ...siteContent, institute_name: e.target.value })} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
            </div>
            <div>
              <label className="block mb-1 text-[#4e444e]">الشعار الوصفي (Slogan)</label>
              <input type="text" value={siteContent.institute_slogan || ""} onChange={(e) => setSiteContent({ ...siteContent, institute_slogan: e.target.value })} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
            </div>
            <div className="md:col-span-2">
              <label className="block mb-1 text-[#4e444e]">الشريط الإخباري العلوي (Ticker)</label>
              <input type="text" value={siteContent.ticker_text || ""} onChange={(e) => setSiteContent({ ...siteContent, ticker_text: e.target.value })} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
            </div>
            <div>
              <label className="block mb-1 text-[#4e444e]">عنوان الواجهة الرئيسية (Hero Title)</label>
              <input type="text" value={siteContent.hero_title || ""} onChange={(e) => setSiteContent({ ...siteContent, hero_title: e.target.value })} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
            </div>
            <div>
              <label className="block mb-1 text-[#4e444e]">النص الفرعي (Hero Subtitle)</label>
              <input type="text" value={siteContent.hero_subtitle || ""} onChange={(e) => setSiteContent({ ...siteContent, hero_subtitle: e.target.value })} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
            </div>
            <div>
              <label className="block mb-1 text-[#4e444e]">رقم الهاتف</label>
              <input type="text" value={siteContent.phone || ""} onChange={(e) => setSiteContent({ ...siteContent, phone: e.target.value })} dir="ltr" className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
            </div>
            <div>
              <label className="block mb-1 text-[#4e444e]">البريد الإلكتروني</label>
              <input type="email" value={siteContent.email || ""} onChange={(e) => setSiteContent({ ...siteContent, email: e.target.value })} dir="ltr" className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
            </div>

            {/* روابط وعناوين فيديوهات الصفحة الرئيسية */}
            <div className="md:col-span-2 pt-4 mt-2 border-t border-[#ffe7ff] space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-[#2f003b]">المكتبة المرئية (روابط وعناوين الفيديوهات بالصفحة الرئيسية)</h3>
                <p className="text-[11px] text-[#4e444e] mt-0.5">
                  أدخل روابط YouTube أو Vimeo أو Facebook للفيديوهات الثلاثة الظاهرة في الواجهة الرئيسية
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-[#4e444e]">عنوان قسم الفيديوهات</label>
                  <input type="text" value={siteContent.home_videos_title || ""} onChange={(e) => setSiteContent({ ...siteContent, home_videos_title: e.target.value })} placeholder="أجواء التعلم التفاعلي داخل المعهد" className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
                </div>
                <div>
                  <label className="block mb-1 text-[#4e444e]">الوصف الفرعي لقسم الفيديوهات</label>
                  <input type="text" value={siteContent.home_videos_subtitle || ""} onChange={(e) => setSiteContent({ ...siteContent, home_videos_subtitle: e.target.value })} placeholder="شاهد مقتطفات من الحصص التفاعلية..." className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[1, 2, 3].map((num) => {
                  const titleKey = `home_video_${num}_title`;
                  const urlKey = `home_video_${num}_url`;
                  return (
                    <div key={num} className="p-3.5 rounded-2xl bg-[#fff7fb] border border-[#ffe7ff] space-y-2.5">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#2f003b] text-[#fee083] text-[10px] font-extrabold">
                        الفيديو رقم {num}
                      </span>
                      <div>
                        <label className="block mb-1 text-[11px] text-[#4e444e]">عنوان الفيديو</label>
                        <input
                          type="text"
                          value={siteContent[titleKey] || ""}
                          onChange={(e) => setSiteContent({ ...siteContent, [titleKey]: e.target.value })}
                          placeholder={`عنوان الفيديو ${num}`}
                          className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white"
                        />
                      </div>
                      <div>
                        <label className="block mb-1 text-[11px] text-[#4e444e]">رابط الفيديو (URL)</label>
                        <input
                          type="url"
                          dir="ltr"
                          value={siteContent[urlKey] || ""}
                          onChange={(e) => setSiteContent({ ...siteContent, [urlKey]: e.target.value })}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white font-mono text-[11px]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-2 pt-4 mt-2 border-t border-[#ffe7ff] space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-[#2f003b]">أرقام وإحصائيات المدرسة (3 بطاقات)</h3>
                <p className="text-[11px] text-[#4e444e] mt-0.5">
                  تعديل الأرقام والعناوين الثلاثة الظاهرة في قسم الإحصائيات بالصفحة الرئيسية
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { num: 1, defaultCount: "15,000+", defaultLabel: "طالب وخريج متميز", defaultTag: "ثقة متواصلة" },
                  { num: 2, defaultCount: "45+", defaultLabel: "أستاذ ومؤطر معتمد", defaultTag: "كفاءة دولية" },
                  { num: 3, defaultCount: "8", defaultLabel: "لغات حية ومواد دعم", defaultTag: "معايير CEFR" },
                ].map((st) => (
                  <div key={st.num} className="p-3.5 rounded-2xl bg-[#fff7fb] border border-[#ffe7ff] space-y-2.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#2f003b] text-[#fee083] text-[10px] font-extrabold">
                      البطاقة رقم {st.num}
                    </span>
                    <div>
                      <label className="block mb-1 text-[11px] text-[#4e444e]">الرقم</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={siteContent[`stat_${st.num}_count`] || ""}
                        onChange={(e) => setSiteContent({ ...siteContent, [`stat_${st.num}_count`]: e.target.value })}
                        placeholder={st.defaultCount}
                        className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-[11px] text-[#4e444e]">العنوان</label>
                      <input
                        type="text"
                        value={siteContent[`stat_${st.num}_label`] || ""}
                        onChange={(e) => setSiteContent({ ...siteContent, [`stat_${st.num}_label`]: e.target.value })}
                        placeholder={st.defaultLabel}
                        className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-[11px] text-[#4e444e]">الشارة</label>
                      <input
                        type="text"
                        value={siteContent[`stat_${st.num}_tag`] || ""}
                        onChange={(e) => setSiteContent({ ...siteContent, [`stat_${st.num}_tag`]: e.target.value })}
                        placeholder={st.defaultTag}
                        className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 pt-4 mt-2 border-t border-[#ffe7ff] space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-[#2f003b]">وثيقة تصريح التسجيل في بوابة التسجيل (الوثيقة النموذج)</h3>
                <p className="text-[11px] text-[#4e444e] mt-0.5">
                  تحديد عنوان خيار التصريح ورفع ملف النموذج (PDF أو صورة) الذي يقوم الطلبة بتحميله وطباعته والإمضاء عليه ثم إعادة رفعه
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#fff7fb] border border-[#ffe7ff]">
                <div>
                  <label className="block mb-1.5 text-[#2f003b] font-bold">عنوان الخيار في استمارة التسجيل</label>
                  <input
                    type="text"
                    value={siteContent.registration_declaration_title || ""}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, registration_declaration_title: e.target.value })
                    }
                    placeholder="تصريح التسجيل"
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[#2f003b] font-bold">الوثيقة النموذج للتحميل (PDF / Word / صورة)</label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-white font-bold text-xs cursor-pointer transition-colors">
                      <UploadCloud className="w-4 h-4 text-[#fee083]" />
                      <span>
                        {siteContent.registration_declaration_file_url
                          ? "تغيير الوثيقة النموذج"
                          : "رفع الوثيقة النموذج"}
                      </span>
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx,image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === "string") {
                              setSiteContent((prev: any) => ({
                                ...prev,
                                registration_declaration_file_url: reader.result,
                                registration_declaration_file_name: file.name,
                              }));
                              onToast(`تم تحميل النموذج "${file.name}" — اضغط حفظ التغييرات لنشره`);
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>

                    {siteContent.registration_declaration_file_url && (
                      <>
                        <a
                          href={siteContent.registration_declaration_file_url}
                          download={siteContent.registration_declaration_file_name || "declaration_template.pdf"}
                          className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs hover:bg-emerald-100"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span className="max-w-[160px] truncate">
                            {siteContent.registration_declaration_file_name || "النموذج الحالي"}
                          </span>
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            setSiteContent((prev: any) => ({
                              ...prev,
                              registration_declaration_file_url: "",
                              registration_declaration_file_name: "",
                            }))
                          }
                          className="p-2.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                          title="حذف النموذج"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-2 pt-2 border-t border-[#ffe7ff]">
              <span className="text-[#4a1257]">آراء الطلاب المسجلة: {testimonials.length} شهادة نشطة</span>
            </div>
          </form>
        )}

        {/* القسم 2: تفاصيل الفروع (عمودي - فرعين في كل صفحة + بحث بالاسم + رفع صورة من الجهاز) */}
        {cmsSubTab === "branches" && (
          <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ffe7ff]">
              <div>
                <h3 className="text-base font-extrabold text-[#2f003b] flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#4a1257]" />
                  <span>تفاصيل الفروع المعروضة في الموقع العام</span>
                </h3>
                <p className="text-xs text-[#4e444e] mt-1">
                  اختر صورة الفرع مباشرة من جهازك، وعدّل بيانات التواصل والخريطة الظاهرة للزوار
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#80737f] absolute top-1/2 right-3 -translate-y-1/2" />
                <input
                  type="text"
                  value={cmsBranchSearch}
                  onChange={(e) => {
                    setCmsBranchSearch(e.target.value);
                    setCmsBranchPage(1);
                  }}
                  placeholder="ابحث باسم الفرع أو المدينة..."
                  className="w-full pr-9 pl-4 py-2 rounded-xl bg-[#fff7fb] border border-[#d1c2cf] text-xs outline-none focus:border-[#4a1257]"
                />
              </div>
            </div>

            {paginatedCmsBranches.length === 0 ? (
              <div className="py-10 text-center text-xs font-bold text-[#80737f]">
                لا توجد فروع مطابقة لبحثك.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {paginatedCmsBranches.map((branch) => {
                  const draft = cmsBranchDrafts[branch.id] || branch;
                  const updateDraft = (field: keyof BranchItem, val: string) => {
                    setCmsBranchDrafts((prev) => ({
                      ...prev,
                      [branch.id]: {
                        ...(prev[branch.id] || {}),
                        [field]: val,
                      },
                    }));
                  };

                  const handleSaveBranchCMS = async () => {
                    setSavingBranchId(branch.id);
                    try {
                      const res = await fetch(`/api/v1/approvals/branches/${branch.id}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json", ...authHeaders() },
                        body: JSON.stringify({
                          name: (draft.name || branch.name).trim(),
                          city: (draft.city || "").trim(),
                          address: (draft.address || "").trim(),
                          phone: (draft.phone || "").trim(),
                          email: (draft.email || "").trim(),
                          director_id: branch.director_id ?? null,
                          capacity: branch.capacity || "500 مقعد",
                          image_url: (draft.image_url || "").trim(),
                          google_maps_url: (draft.google_maps_url || "").trim(),
                        }),
                      });
                      if (res.ok) {
                        onToast(`تم تحديث تفاصيل فرع "${draft.name || branch.name}" على الموقع بنجاح!`);
                        onRefreshAll();
                      } else {
                        onToast("تعذر حفظ تفاصيل الفرع");
                      }
                    } catch {
                      onToast("خطأ في الاتصال بالخادم");
                    } finally {
                      setSavingBranchId(null);
                    }
                  };

                  return (
                    <div
                      key={branch.id}
                      className="rounded-2xl border border-[#ffe7ff] bg-[#fff7fb]/60 p-4 flex flex-col justify-between gap-4 shadow-2xs"
                    >
                      <div className="space-y-3.5">
                        {/* صورة الفرع أعلى البطاقة مع أزرار الرفع والإزالة */}
                        <div className="relative h-36 w-full rounded-xl bg-[#2f003b] text-[#fee083] overflow-hidden flex items-center justify-center border border-[#ffe7ff]">
                          {draft.image_url ? (
                            <img
                              src={draft.image_url}
                              alt={draft.name || branch.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-8 h-8 opacity-80" />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                          <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#2f003b]/90 text-[#fee083] text-[10px] font-extrabold border border-white/20">
                            {draft.city || "الجزائر"}
                          </span>
                          <div className="absolute bottom-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2">
                            <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/95 hover:bg-white text-[#2f003b] text-[11px] font-extrabold cursor-pointer shadow-xs">
                              <UploadCloud className="w-3.5 h-3.5 text-[#4a1257]" />
                              <span>تغيير الصورة</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleLocalBranchImage(branch.id, e.target.files?.[0])}
                              />
                            </label>
                            {draft.image_url && (
                              <button
                                type="button"
                                onClick={() => updateDraft("image_url", "")}
                                className="px-2.5 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-600 text-white text-[11px] font-bold cursor-pointer shadow-xs"
                              >
                                إزالة
                              </button>
                            )}
                          </div>
                        </div>

                        {/* عنوان البطاقة */}
                        <div className="pb-2 border-b border-[#ffe7ff]">
                          <h4 className="text-sm font-extrabold text-[#2f003b] truncate">
                            {draft.name || branch.name}
                          </h4>
                          <p className="text-[11px] text-[#4e444e] truncate mt-0.5">
                            المدير: {branch.director || "غير معين"}
                          </p>
                        </div>

                        {/* حقول التعديل */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-bold">
                          <div className="sm:col-span-2">
                            <label className="block mb-1 text-[11px] text-[#4e444e]">اسم الفرع الظاهر بالموقع</label>
                            <input
                              type="text"
                              value={draft.name || ""}
                              onChange={(e) => updateDraft("name", e.target.value)}
                              className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white"
                            />
                          </div>
                          <div>
                            <label className="block mb-1 text-[11px] text-[#4e444e]">الولاية / المدينة</label>
                            <input
                              type="text"
                              value={draft.city || ""}
                              onChange={(e) => updateDraft("city", e.target.value)}
                              className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white"
                            />
                          </div>
                          <div>
                            <label className="block mb-1 text-[11px] text-[#4e444e]">رقم الهاتف</label>
                            <input
                              type="text"
                              dir="ltr"
                              value={draft.phone || ""}
                              onChange={(e) => updateDraft("phone", e.target.value)}
                              className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block mb-1 text-[11px] text-[#4e444e]">البريد الإلكتروني</label>
                            <input
                              type="email"
                              dir="ltr"
                              value={draft.email || ""}
                              onChange={(e) => updateDraft("email", e.target.value)}
                              className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block mb-1 text-[11px] text-[#4e444e]">العنوان التفصيلي</label>
                            <input
                              type="text"
                              value={draft.address || ""}
                              onChange={(e) => updateDraft("address", e.target.value)}
                              className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block mb-1 text-[11px] text-[#4e444e] flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#4a1257]" />
                              <span>رابط الخريطة (Google Maps)</span>
                            </label>
                            <input
                              type="url"
                              dir="ltr"
                              value={draft.google_maps_url || ""}
                              onChange={(e) => updateDraft("google_maps_url", e.target.value)}
                              placeholder="https://maps.google.com/..."
                              className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white font-mono text-[11px]"
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleSaveBranchCMS}
                        disabled={savingBranchId === branch.id}
                        className="w-full py-2.5 rounded-xl bg-[#2f003b] hover:bg-[#4a1257] text-[#fee083] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{savingBranchId === branch.id ? "جاري الحفظ..." : "حفظ تفاصيل الفرع"}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* أزرار التنقل بين الصفحات (فرعين في كل صفحة) */}
            {totalCmsBranchPages > 1 && (
              <div className="flex items-center justify-between pt-3 border-t border-[#ffe7ff] text-xs font-bold">
                <button
                  type="button"
                  disabled={safeCmsBranchPage <= 1}
                  onClick={() => setCmsBranchPage((p) => Math.max(1, p - 1))}
                  className="px-4 py-2 rounded-xl bg-[#ffeffd] text-[#2f003b] hover:bg-[#ffe7ff] disabled:opacity-40 cursor-pointer"
                >
                  السابق
                </button>
                <span className="text-[#4e444e]">
                  صفحة {safeCmsBranchPage} من {totalCmsBranchPages} ({filteredCmsBranches.length} فروع)
                </span>
                <button
                  type="button"
                  disabled={safeCmsBranchPage >= totalCmsBranchPages}
                  onClick={() => setCmsBranchPage((p) => Math.min(totalCmsBranchPages, p + 1))}
                  className="px-4 py-2 rounded-xl bg-[#ffeffd] text-[#2f003b] hover:bg-[#ffe7ff] disabled:opacity-40 cursor-pointer"
                >
                  التالي
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // 4. PLATFORM SETTINGS (Stitch view-settings)
  const persistGlobalSettings = async (
    nextPayouts = payoutMethods,
    nextDiscounts = discountTypes,
    msg = "تم حفظ إعدادات المنصة والمدير العام بنجاح"
  ) => {
    try {
      const res = await fetch("/api/v1/approvals/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          admin_name: adminName,
          dashboard_lang: dashboardLang,
          academic_year: academicYear,
          teacher_payout_methods: nextPayouts,
          student_discount_types: nextDiscounts,
        }),
      });
      if (res.ok) {
        onToast(msg);
      } else {
        onToast("تعذر الحفظ في الخادم");
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    }
  };

  const handleSaveSettings = () => persistGlobalSettings();

  const handleAddPayoutMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPayoutName.trim()) return;
    const item = {
      id: `custom_${Date.now()}`,
      name: newPayoutName.trim(),
      description: newPayoutDesc.trim() || "طريقة دفع مخصصة معتمدة من المدير العام",
      is_active: true,
    };
    const next = [...payoutMethods, item];
    setPayoutMethods(next);
    setNewPayoutName("");
    setNewPayoutDesc("");
    persistGlobalSettings(next, discountTypes, `تمت إضافة طريقة الدفع "${item.name}" وتعميمها على جميع الفروع`);
  };

  const handleTogglePayout = (id: string) => {
    const next = payoutMethods.map((m) => (m.id === id ? { ...m, is_active: !m.is_active } : m));
    setPayoutMethods(next);
    persistGlobalSettings(next, discountTypes, "تم تحديث حالة طريقة الدفع على مستوى جميع الفروع");
  };

  const handleDeletePayout = (id: string) => {
    const next = payoutMethods.filter((m) => m.id !== id);
    setPayoutMethods(next);
    persistGlobalSettings(next, discountTypes, "تم حذف طريقة الدفع");
  };

  const handleSaveEditPayout = (id: string) => {
    if (!editPayoutName.trim()) return;
    const next = payoutMethods.map((m) =>
      m.id === id
        ? { ...m, name: editPayoutName.trim(), description: editPayoutDesc.trim() }
        : m
    );
    setPayoutMethods(next);
    setEditingPayoutId(null);
    persistGlobalSettings(next, discountTypes, "تم تحديث طريقة الدفع وتعميمها على الفروع");
  };

  const handleAddDiscountType = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDiscountName.trim() || newDiscountValue <= 0) return;
    const item = {
      id: `disc_${Date.now()}`,
      name: newDiscountName.trim(),
      discount_type: newDiscountKind,
      value: Number(newDiscountValue),
      is_active: true,
    };
    const next = [...discountTypes, item];
    setDiscountTypes(next);
    setNewDiscountName("");
    setNewDiscountValue(10);
    persistGlobalSettings(payoutMethods, next, `تمت إضافة التخفيض "${item.name}" وتفعيله لدى أعوان الاستقبال`);
  };

  const handleToggleDiscount = (id: string) => {
    const next = discountTypes.map((d) => (d.id === id ? { ...d, is_active: !d.is_active } : d));
    setDiscountTypes(next);
    persistGlobalSettings(payoutMethods, next, "تم تحديث حالة التخفيض المسموح");
  };

  const handleDeleteDiscount = (id: string) => {
    const next = discountTypes.filter((d) => d.id !== id);
    setDiscountTypes(next);
    persistGlobalSettings(payoutMethods, next, "تم حذف نوع التخفيض");
  };

  const handleSaveEditDiscount = (id: string) => {
    if (!editDiscountName.trim() || editDiscountValue <= 0) return;
    const next = discountTypes.map((d) =>
      d.id === id
        ? {
            ...d,
            name: editDiscountName.trim(),
            discount_type: editDiscountKind,
            value: Number(editDiscountValue),
          }
        : d
    );
    setDiscountTypes(next);
    setEditingDiscountId(null);
    persistGlobalSettings(payoutMethods, next, "تم تحديث التخفيض المسموح بنجاح");
  };

  const handleBackupJSON = () => {
    const blob = new Blob(
      [JSON.stringify({ exported_at: new Date().toISOString(), branches, directors, siteContent }, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fasaha_backup_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast("تم تصدير النسخة الاحتياطية (JSON) بنجاح");
  };

  return (
    <div className="flex flex-col gap-6 text-right" dir="rtl">
      <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#2f003b] flex items-center gap-2">
            <Settings className="w-6 h-6 text-[#4a1257]" />
            <span>إعدادات المنصة والحساب التنفيذي</span>
          </h2>
          <p className="text-xs text-[#4e444e] mt-1">
            تخصيص لغة الداشبورد، السنة الأكاديمية، وتصدير النسخ الاحتياطية
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={handleBackupJSON} className="px-4 py-2.5 rounded-xl bg-[#ffe7ff] text-[#2f003b] text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Download className="w-4 h-4" />
            <span>نسخة احتياطية JSON</span>
          </button>
          <button type="button" onClick={handleSaveSettings} className="px-5 py-2.5 rounded-xl bg-[#4a1257] text-[#fee083] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
            <Save className="w-4 h-4" />
            <span>حفظ الإعدادات</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-[#ffe7ff] shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
        <div>
          <label className="block mb-1 text-[#4e444e]">اسم المدير العام الظاهر</label>
          <input type="text" value={adminName} onChange={(e) => setAdminName(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
        </div>
        <div>
          <label className="block mb-1 text-[#4e444e]">السنة الأكاديمية النشطة</label>
          <input type="text" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb]" />
        </div>
        <div>
          <label className="block mb-1 text-[#4e444e]">لغة لوحة التحكم</label>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setDashboardLang("ar")} className={`flex-1 py-2 rounded-xl border cursor-pointer ${dashboardLang === "ar" ? "bg-[#4a1257] text-[#fee083]" : "bg-[#fff7fb]"}`}>العربية</button>
            <button type="button" onClick={() => setDashboardLang("en")} className={`flex-1 py-2 rounded-xl border cursor-pointer ${dashboardLang === "en" ? "bg-[#4a1257] text-[#fee083]" : "bg-[#fff7fb]"}`}>English</button>
          </div>
        </div>
      </div>

      {/* Side-by-Side Vertical Modern Grid: Payout Methods & Student Discounts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Column 1: Teacher Payout Methods (Vertical Stack) */}
        <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#ffe7ff]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#4a1257] text-[#fee083] flex items-center justify-center shadow-xs shrink-0">
                <WalletCards className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#2f003b]">
                  طرق دفع رواتب الأساتذة
                </h3>
                <p className="text-[11px] text-[#4e444e]">
                  تطبق تلقائياً على جميع الفروع ({branches.length})
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#fee083] text-[#231b00] text-[10px] font-extrabold shrink-0">
              {payoutMethods.filter((m) => m.is_active).length} مفعلة
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {payoutMethods.map((m) => (
              <div
                key={m.id}
                className={`p-3.5 rounded-2xl border transition-all text-xs ${
                  m.is_active
                    ? "bg-[#fff7fb] border-[#ffe7ff] hover:border-[#4a1257]/30"
                    : "bg-gray-50 border-gray-200 opacity-70"
                }`}
              >
                {editingPayoutId === m.id ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editPayoutName}
                      onChange={(e) => setEditPayoutName(e.target.value)}
                      className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white font-bold outline-none focus:border-[#4a1257]"
                    />
                    <input
                      type="text"
                      value={editPayoutDesc}
                      onChange={(e) => setEditPayoutDesc(e.target.value)}
                      placeholder="الوصف"
                      className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white outline-none focus:border-[#4a1257]"
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingPayoutId(null)}
                        className="px-3 py-1 rounded-lg border border-[#d1c2cf] text-[#4e444e] font-bold cursor-pointer"
                      >
                        إلغاء
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEditPayout(m.id)}
                        className="px-3 py-1 rounded-lg bg-[#4a1257] text-[#fee083] font-bold cursor-pointer"
                      >
                        حفظ
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-extrabold text-[#2f003b] truncate">{m.name}</div>
                      <div className="text-[11px] text-[#4e444e] truncate mt-0.5">{m.description}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleTogglePayout(m.id)}
                        className={`px-2.5 py-1 rounded-lg font-bold text-[10px] cursor-pointer ${
                          m.is_active ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {m.is_active ? "مفعل" : "معطل"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPayoutId(m.id);
                          setEditPayoutName(m.name);
                          setEditPayoutDesc(m.description);
                        }}
                        className="p-1.5 rounded-lg text-[#4a1257] hover:bg-[#ffe7ff] cursor-pointer"
                        title="تعديل"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePayout(m.id)}
                        className="p-1.5 rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6] cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleAddPayoutMethod} className="pt-3 border-t border-[#ffe7ff] flex flex-col gap-2.5 text-xs font-bold">
            <input
              type="text"
              required
              value={newPayoutName}
              onChange={(e) => setNewPayoutName(e.target.value)}
              placeholder="اسم طريقة الدفع الجديدة..."
              className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newPayoutDesc}
                onChange={(e) => setNewPayoutDesc(e.target.value)}
                placeholder="وصف مختصر..."
                className="flex-1 p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة</span>
              </button>
            </div>
          </form>
        </div>

        {/* Column 2: Allowed Student Discount Types (Vertical Stack) */}
        <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#ffe7ff]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#fee083] text-[#231b00] flex items-center justify-center shadow-xs shrink-0">
                <Percent className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#2f003b]">
                  أنواع التخفيضات المسموحة للتلاميذ
                </h3>
                <p className="text-[11px] text-[#4e444e]">
                  تطبق آلياً في تسجيلات عون الاستقبال
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#ffe7ff] text-[#4a1257] text-[10px] font-extrabold shrink-0">
              {discountTypes.filter((d) => d.is_active).length} مفعلة
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {discountTypes.map((d) => (
              <div
                key={d.id}
                className={`p-3.5 rounded-2xl border transition-all text-xs ${
                  d.is_active
                    ? "bg-[#fff7fb] border-[#ffe7ff] hover:border-[#4a1257]/30"
                    : "bg-gray-50 border-gray-200 opacity-70"
                }`}
              >
                {editingDiscountId === d.id ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editDiscountName}
                      onChange={(e) => setEditDiscountName(e.target.value)}
                      className="w-full p-2 rounded-xl border border-[#d1c2cf] bg-white font-bold outline-none focus:border-[#4a1257]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={editDiscountKind}
                        onChange={(e) => setEditDiscountKind(e.target.value as "percent" | "fixed")}
                        className="p-2 rounded-xl border border-[#d1c2cf] bg-white font-bold"
                      >
                        <option value="percent">نسبة (%)</option>
                        <option value="fixed">مبلغ (دج)</option>
                      </select>
                      <input
                        type="number"
                        min={1}
                        value={editDiscountValue}
                        onChange={(e) => setEditDiscountValue(Number(e.target.value))}
                        className="p-2 rounded-xl border border-[#d1c2cf] bg-white font-mono font-bold"
                      />
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingDiscountId(null)}
                        className="px-3 py-1 rounded-lg border border-[#d1c2cf] text-[#4e444e] font-bold cursor-pointer"
                      >
                        إلغاء
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEditDiscount(d.id)}
                        className="px-3 py-1 rounded-lg bg-[#4a1257] text-[#fee083] font-bold cursor-pointer"
                      >
                        حفظ
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex items-center gap-2.5">
                      <span className="px-2.5 py-1 rounded-lg bg-[#fee083]/60 text-[#231b00] font-mono font-extrabold text-[11px] shrink-0">
                        {d.discount_type === "percent" ? `${d.value}%` : `${d.value.toLocaleString()} دج`}
                      </span>
                      <span className="font-extrabold text-[#2f003b] truncate">{d.name}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleDiscount(d.id)}
                        className={`px-2.5 py-1 rounded-lg font-bold text-[10px] cursor-pointer ${
                          d.is_active ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {d.is_active ? "مفعل" : "معطل"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDiscountId(d.id);
                          setEditDiscountName(d.name);
                          setEditDiscountKind(d.discount_type);
                          setEditDiscountValue(d.value);
                        }}
                        className="p-1.5 rounded-lg text-[#4a1257] hover:bg-[#ffe7ff] cursor-pointer"
                        title="تعديل"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDiscount(d.id)}
                        className="p-1.5 rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6] cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleAddDiscountType} className="pt-3 border-t border-[#ffe7ff] flex flex-col gap-2.5 text-xs font-bold">
            <input
              type="text"
              required
              value={newDiscountName}
              onChange={(e) => setNewDiscountName(e.target.value)}
              placeholder="اسم التخفيض الجديد (مثال: تخفيض عائلة)..."
              className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
            />
            <div className="flex gap-2">
              <select
                value={newDiscountKind}
                onChange={(e) => setNewDiscountKind(e.target.value as "percent" | "fixed")}
                className="p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
              >
                <option value="percent">نسبة %</option>
                <option value="fixed">مبلغ دج</option>
              </select>
              <input
                type="number"
                required
                min={1}
                value={newDiscountValue}
                onChange={(e) => setNewDiscountValue(Number(e.target.value))}
                placeholder="القيمة"
                className="w-24 p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] font-mono outline-none focus:border-[#4a1257]"
              />
              <button
                type="submit"
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

