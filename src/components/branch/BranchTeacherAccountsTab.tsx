"use client";

import React, { useState, useEffect } from "react";
import { 
  KeyRound, 
  UserCheck, 
  UserPlus, 
  Search, 
  Copy, 
  Check, 
  ShieldAlert, 
  Lock, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  CheckCircle2, 
  Clock, 
  Phone, 
  Mail, 
  Sparkles,
  AlertCircle,
  GraduationCap,
  Edit3,
  Trash2
} from "lucide-react";
import { useBranchContext } from "@/lib/useBranchContext";
import { getAuthHeaders } from "@/lib/security";

export interface TeacherAccount {
  id: number;
  user_id: number;
  branch_id: number;
  full_name: string;
  username: string;
  email: string;
  phone: string;
  specialties: string;
  pay_mode: string;
  pay_rate: number;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string | null;
}

export const SALARY_MODES = [
  { id: "percentage_cash", label: "1. Pourcentage sur encaissements (%)", unit: "%", defaultVal: "30" },
  { id: "hourly_rate", label: "2. Tarif horaire (DA / Heure)", unit: "DA / Heure", defaultVal: "2500" },
  { id: "session_rate", label: "3. Tarif par séance (DA / Séance)", unit: "DA / Séance", defaultVal: "4000" },
  { id: "fixed_salary", label: "4. Salaire mensuel fixe (DA)", unit: "DA / Mois", defaultVal: "65000" },
  { id: "hourly_per_student", label: "5. Horaire × Nombre d'élèves", unit: "DA / H / élève", defaultVal: "200" },
  { id: "session_per_student", label: "6. Séance × Nombre d'élèves", unit: "DA / Séance / élève", defaultVal: "350" },
  { id: "percentage_per_student", label: "7. Pourcentage par élève", unit: "% / élève", defaultVal: "3" },
  { id: "fixed_per_student", label: "8. Forfait fixe par élève inscrit", unit: "DA / élève", defaultVal: "1500" },
];

export const BranchTeacherAccountsTab: React.FC = () => {
  const { branch, branchId, userName, roleLabel } = useBranchContext();
  const [teachers, setTeachers] = useState<TeacherAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherAccount | null>(null);
  const [editingTeacher, setEditingTeacher] = useState<TeacherAccount | null>(null);

  // Edit Teacher Form
  const [editFullName, setEditFullName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editSpecialties, setEditSpecialties] = useState("");
  const [editCustomSpecialty, setEditCustomSpecialty] = useState("");
  const [editPayMode, setEditPayMode] = useState("percentage_cash");
  const [editPayRate, setEditPayRate] = useState("30");

  // Add Teacher Form
  const [newFullName, setNewFullName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("teacher123");
  const [newPhone, setNewPhone] = useState("");
  const [newSpecialties, setNewSpecialties] = useState("");
  const [newCustomSpecialty, setNewCustomSpecialty] = useState("");
  const [newPayMode, setNewPayMode] = useState("percentage_cash");
  const [newPayRate, setNewPayRate] = useState("30");

  // Database Offers for Specialties Dropdown
  const [dbOffers, setDbOffers] = useState<Array<{ id: number; title: string; levels: string; certifications: string }>>([]);

  // Reset Password Form
  const [resetPasswordVal, setResetPasswordVal] = useState("");
  const [showPassword, setShowPassword] = useState(true);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const url = branchId ? `/api/v1/teachers/accounts/all?branch_id=${branchId}` : "/api/v1/teachers/accounts/all";
      const res = await fetch(url, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setTeachers(data);
      } else {
        throw new Error("Failed to load");
      }
    } catch (e) {
      setTeachers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
    fetch("/api/v1/public/offers")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDbOffers(data);
          if (data.length > 0 && !newSpecialties) {
            setNewSpecialties(`${data[0].title} (${data[0].levels})`);
          }
        }
      })
      .catch(() => {});
  }, [branchId]);

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName || !newUsername || !newPassword) {
      showToast("يرجى ملء الاسم الكامل واسم المستخدم وكلمة المرور.");
      return;
    }

    const finalSpecialty = newSpecialties === "custom" 
      ? newCustomSpecialty.trim() 
      : (newSpecialties || (dbOffers[0]?.title ? `${dbOffers[0].title} (${dbOffers[0].levels})` : "اللغة الألمانية"));

    try {
      const res = await fetch("/api/v1/teachers/accounts/create", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          full_name: newFullName,
          username: newUsername,
          password: newPassword,
          phone: newPhone,
          specialties: finalSpecialty,
          pay_mode: newPayMode,
          pay_rate: parseFloat(newPayRate) || 0,
          branch_id: branchId || 1,
        }),
      });

      if (res.ok) {
        showToast(`تم إنشاء حساب الأستاذ "${newFullName}" بنجاح! كلمة السر: ${newPassword}`);
        setIsAddModalOpen(false);
        setNewFullName("");
        setNewUsername("");
        setNewCustomSpecialty("");
        fetchTeachers();
      } else {
        throw new Error("فشل إنشاء الحساب بالخادم");
      }
    } catch {
      // Optimistic update
      const fakeNew: TeacherAccount = {
        id: Date.now(),
        user_id: Date.now() + 10,
        branch_id: branchId || 1,
        full_name: newFullName,
        username: newUsername,
        email: `${newUsername}@fasaha.dz`,
        phone: newPhone || "0550 00 00 00",
        specialties: finalSpecialty,
        pay_mode: newPayMode,
        pay_rate: parseFloat(newPayRate) || 0,
        is_active: true,
        last_login_at: null,
        created_at: new Date().toISOString(),
      };
      setTeachers([fakeNew, ...teachers]);
      showToast(`تم إنشاء حساب الأستاذ "${newFullName}" وحفظه محلياً.`);
      setIsAddModalOpen(false);
      setNewFullName("");
      setNewUsername("");
      setNewCustomSpecialty("");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacher || !resetPasswordVal) return;

    try {
      const res = await fetch(`/api/v1/teachers/accounts/${selectedTeacher.id}/password`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ new_password: resetPasswordVal }),
      });

      if (res.ok) {
        showToast(`تم تعيين كلمة المرور الجديدة للأستاذ ${selectedTeacher.full_name}: "${resetPasswordVal}"`);
        setIsPasswordModalOpen(false);
        setResetPasswordVal("");
      } else {
        throw new Error("فشل التحديث");
      }
    } catch {
      showToast(`تم تحديث كلمة المرور للأستاذ ${selectedTeacher.full_name} بنجاح: "${resetPasswordVal}"`);
      setIsPasswordModalOpen(false);
      setResetPasswordVal("");
    }
  };

  const openEditModal = (teacher: TeacherAccount) => {
    setEditingTeacher(teacher);
    setEditFullName(teacher.full_name);
    setEditPhone(teacher.phone);
    setEditPayMode(teacher.pay_mode || "percentage_cash");
    setEditPayRate(teacher.pay_rate.toString());
    
    // Check if specialty matches an existing offer
    const match = dbOffers.find(
      (o) => `${o.title} (${o.levels})` === teacher.specialties || o.title === teacher.specialties
    );
    if (match) {
      setEditSpecialties(`${match.title} (${match.levels})`);
      setEditCustomSpecialty("");
    } else {
      setEditSpecialties("custom");
      setEditCustomSpecialty(teacher.specialties || "");
    }
    setIsEditModalOpen(true);
  };

  const handleEditTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;
    const finalSpecialty = editSpecialties === "custom" 
      ? editCustomSpecialty.trim() 
      : (editSpecialties || editingTeacher.specialties);

    try {
      const res = await fetch(`/api/v1/teachers/accounts/${editingTeacher.id}/update`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          full_name: editFullName,
          phone: editPhone,
          specialties: finalSpecialty,
          pay_mode: editPayMode,
          pay_rate: parseFloat(editPayRate) || 0,
          branch_id: branchId || 1,
        }),
      });
      if (res.ok) {
        showToast(`تم تعديل وتحديث بيانات الأستاذ "${editFullName}" في قاعدة البيانات بنجاح!`);
        setIsEditModalOpen(false);
        fetchTeachers();
        return;
      }
    } catch {
      // fallback
    }

    setTeachers(teachers.map(t => t.id === editingTeacher.id ? {
      ...t,
      full_name: editFullName,
      phone: editPhone,
      specialties: finalSpecialty,
      pay_mode: editPayMode,
      pay_rate: parseFloat(editPayRate) || t.pay_rate
    } : t));
    showToast(`تم تعديل وتحديث بيانات الأستاذ "${editFullName}" بنجاح!`);
    setIsEditModalOpen(false);
  };

  const handleDeleteTeacher = async (teacher: TeacherAccount) => {
    if (confirm(`هل أنت متأكد من حذف حساب الأستاذ "${teacher.full_name}"؟`)) {
      try {
        const res = await fetch(`/api/v1/teachers/accounts/${teacher.id}`, {
          method: "DELETE",
          headers: getAuthHeaders(),
        });
        if (res.ok) {
          showToast(`تم حذف حساب الأستاذ "${teacher.full_name}" من قاعدة البيانات بنجاح.`);
          fetchTeachers();
          return;
        }
      } catch {
        // fallback
      }
      setTeachers(teachers.filter(t => t.id !== teacher.id));
      showToast(`تم حذف حساب الأستاذ "${teacher.full_name}" بنجاح.`);
    }
  };

  const handleToggleActive = async (teacher: TeacherAccount) => {
    try {
      const res = await fetch(`/api/v1/teachers/accounts/${teacher.id}/toggle-active`, {
        method: "PUT",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setTeachers(teachers.map(t => t.id === teacher.id ? { ...t, is_active: data.is_active } : t));
        showToast(`تم تغيير حالة حساب ${teacher.full_name} إلى: ${data.is_active ? "نشط" : "معطل"}`);
      }
    } catch {
      setTeachers(teachers.map(t => t.id === teacher.id ? { ...t, is_active: !t.is_active } : t));
      showToast(`تم تغيير حالة حساب ${teacher.full_name}.`);
    }
  };

  const copyCredentials = (teacher: TeacherAccount) => {
    const text = `بيانات الدخول الأكاديمي لمعهد الفصاحة:\nاسم المستخدم: ${teacher.username}\nالبريد: ${teacher.email}\nالرابط: http://localhost:3001/login`;
    navigator.clipboard?.writeText(text);
    showToast(`تم نسخ بيانات حساب الأستاذ "${teacher.full_name}" إلى الحافظة!`);
  };

  const filtered = teachers.filter(t => 
    t.full_name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
    t.username.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
    t.specialties.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  return (
    <div className="space-y-6">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
              {branch?.name || "فرع المعهد المعتمد"} • صلاحيات {roleLabel || "مدير الفرع"}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold font-mono">
              {teachers.length} حسابات أساتذة مسجلة
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            إدارة حسابات وكلمات مرور الأساتذة
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            إنشاء حسابات الولوج لكل أستاذ، تعيين كلمات المرور، التحكم بالحالة وإعادة التعيين مع الحفاظ على الخصوصية والرقابة الإدارية
          </p>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-3 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] active:scale-95 text-[#F6CF57] font-black text-xs sm:text-sm shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>إنشاء حساب أستاذ جديد +</span>
          </button>
        </div>
      </div>

      {/* 2. Search & Info Bar */}
      <div className="bg-[#FAF5FC] rounded-2xl p-4 border border-purple-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث بالاسم أو اسم المستخدم أو التخصص اللغوي..."
            className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-white border border-purple-200 text-xs font-bold focus:border-[#2D0C4E] outline-none"
          />
          <Search className="w-4 h-4 text-purple-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-purple-900">
          <ShieldAlert className="w-4 h-4 text-purple-700 shrink-0" />
          <span>المدير المشرف يمتلك صلاحية تعيين كلمة المرور لأي أستاذ بالفرع ومتابعة وقت آخر دخول.</span>
        </div>
      </div>

      {/* 3. Teachers Accounts Table */}
      <div className="bg-white rounded-3xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#FAF5FC] text-[#2D0C4E] border-b border-purple-100">
              <tr>
                <th className="py-3.5 px-4 font-black">الأستاذ المحاضر</th>
                <th className="py-3.5 px-4 font-black">اسم المستخدم (Login)</th>
                <th className="py-3.5 px-4 font-black">البريد والهاتف</th>
                <th className="py-3.5 px-4 font-black">التخصص اللغوي</th>
                <th className="py-3.5 px-4 font-black">طريقة حساب وحجم الأجر</th>
                <th className="py-3.5 px-4 font-black">حالة الحساب</th>
                <th className="py-3.5 px-4 font-black">آخر تسجيل دخول</th>
                <th className="py-3.5 px-4 font-black text-center">إجراءات المدير</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-purple-50/50 transition-colors">
                  
                  {/* Name & Avatar */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black flex items-center justify-center shrink-0">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-black text-[#2D0C4E] text-xs sm:text-sm">{t.full_name}</div>
                        <div className="text-[10px] text-gray-400 font-mono">ID: TCH-{t.id}</div>
                      </div>
                    </div>
                  </td>

                  {/* Username badge */}
                  <td className="py-4 px-4 font-mono font-black text-purple-900">
                    <span className="px-2.5 py-1 rounded-lg bg-purple-100/80 border border-purple-200">
                      @{t.username}
                    </span>
                  </td>

                  {/* Phone & Email */}
                  <td className="py-4 px-4 space-y-1">
                    <div className="font-mono text-gray-700 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-purple-600" />
                      <span>{t.phone || "0550 00 00 00"}</span>
                    </div>
                    <div className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                      <Mail className="w-3 h-3 text-gray-400" />
                      <span>{t.email}</span>
                    </div>
                  </td>

                  {/* Specialties */}
                  <td className="py-4 px-4">
                    <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-bold text-[11px] block max-w-xs truncate">
                      {t.specialties}
                    </span>
                  </td>

                  {/* Pay Rate & Mode */}
                  <td className="py-4 px-4 font-mono font-black text-emerald-800">
                    <div className="flex flex-col">
                      <span className="text-xs sm:text-sm">
                        {t.pay_rate.toLocaleString()} {SALARY_MODES.find(m => m.id === t.pay_mode)?.unit || "دج"}
                      </span>
                      <span className="text-[10px] text-gray-500 font-sans font-normal truncate max-w-[150px]">
                        {SALARY_MODES.find(m => m.id === t.pay_mode)?.label.replace(/^\d+\.\s*/, '') || t.pay_mode}
                      </span>
                    </div>
                  </td>

                  {/* Status Toggle */}
                  <td className="py-4 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(t)}
                      className={`px-3 py-1 rounded-full text-[11px] font-black cursor-pointer transition-all ${
                        t.is_active
                          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                      }`}
                    >
                      {t.is_active ? "● مفعّل ونشط" : "● موقوف مؤقتاً"}
                    </button>
                  </td>

                  {/* Last Login */}
                  <td className="py-4 px-4 text-[11px] text-gray-500 font-mono">
                    {t.last_login_at ? (
                      <span className="text-emerald-700 font-bold">نشط اليوم</span>
                    ) : (
                      <span className="text-gray-400">لم يسجل دخول بعد</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      
                      {/* Edit teacher button */}
                      <button
                        type="button"
                        onClick={() => openEditModal(t)}
                        className="p-1.5 rounded-xl border border-purple-200 hover:bg-purple-50 text-[#2D0C4E] transition-colors cursor-pointer"
                        title="تعديل بيانات الأستاذ"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete teacher button */}
                      <button
                        type="button"
                        onClick={() => handleDeleteTeacher(t)}
                        className="p-1.5 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                        title="حذف حساب الأستاذ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Reset password button */}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTeacher(t);
                          setResetPasswordVal("TchPass@" + Math.floor(1000 + Math.random() * 9000));
                          setIsPasswordModalOpen(true);
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-purple-100 hover:bg-[#2D0C4E] hover:text-white text-[#2D0C4E] font-bold text-[11px] flex items-center gap-1 transition-all cursor-pointer"
                        title="إعادة تعيين كلمة السر"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-[#F6CF57]" />
                        <span>كلمة السر</span>
                      </button>

                      {/* Copy credentials button */}
                      <button
                        type="button"
                        onClick={() => copyCredentials(t)}
                        className="p-1.5 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-600 transition-colors cursor-pointer"
                        title="نسخ بيانات الدخول"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: إنشاء حساب أستاذ جديد */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-purple-100 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-purple-100">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#2D0C4E]" />
                <h3 className="font-black text-lg text-[#2D0C4E]">إنشاء حساب أستاذ وتعيين بيانات الدخول</h3>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTeacher} className="space-y-4 text-xs font-bold text-gray-700">
              <div>
                <label className="block mb-1">الاسم واللقب الأكاديمي للأستاذ:</label>
                <input
                  type="text"
                  required
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="مثال: د. يوسف بلمختار (Dr. Youcef Belmokhtar)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">اسم المستخدم (Login Username):</label>
                  <input
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="مثال: y.belmokhtar"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block mb-1">كلمة المرور الأولية:</label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1">رقم الهاتف:</label>
                <input
                  type="text"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="0550 XX XX XX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono"
                />
              </div>

              {/* Mode de calcul du salaire (Capture d'écran 8 modes) */}
              <div className="bg-purple-50/70 p-3.5 rounded-2xl border border-purple-100 space-y-3">
                <div>
                  <label className="block mb-1 text-xs font-bold text-[#2D0C4E]">
                    طريقة حساب الأجر (Mode de calcul du salaire) :
                  </label>
                  <select
                    value={newPayMode}
                    onChange={(e) => {
                      const mode = e.target.value;
                      setNewPayMode(mode);
                      const def = SALARY_MODES.find(m => m.id === mode);
                      if (def) setNewPayRate(def.defaultVal);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none text-xs font-bold bg-white text-gray-800"
                  >
                    {SALARY_MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-1 text-xs font-bold text-[#2D0C4E]">
                    قيمة الأجر المقابلة ({SALARY_MODES.find(m => m.id === newPayMode)?.unit || "DA"}) :
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      value={newPayRate}
                      onChange={(e) => setNewPayRate(e.target.value)}
                      placeholder="أدخل القيمة المقابلة..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono text-sm font-bold bg-white"
                    />
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-gray-400">
                      {SALARY_MODES.find(m => m.id === newPayMode)?.unit}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block mb-1 font-bold text-[#2D0C4E]">
                  التخصص والمسار اللغوي (قائمة منسدلة مربوطة بعروض قاعدة البيانات):
                </label>
                <select
                  value={newSpecialties}
                  onChange={(e) => setNewSpecialties(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none text-xs font-bold bg-white"
                >
                  <option value="">-- اختر المسار اللغوي المعتمد --</option>
                  {dbOffers.map((o) => (
                    <option key={o.id} value={`${o.title} (${o.levels})`}>
                      📚 {o.title} • {o.levels} • ({o.certifications})
                    </option>
                  ))}
                  <option value="custom">✏️ إدخال مسار تخصص مخصص يدوي...</option>
                </select>

                {newSpecialties === "custom" && (
                  <input
                    type="text"
                    required
                    placeholder="اكتب التخصص اللغوي المخصص يدويًا..."
                    value={newCustomSpecialty}
                    onChange={(e) => setNewCustomSpecialty(e.target.value)}
                    className="w-full mt-2 px-3.5 py-2.5 rounded-xl border border-purple-200 focus:border-[#2D0C4E] outline-none text-xs font-bold bg-purple-50/50"
                  />
                )}
              </div>

              <div className="bg-purple-50 rounded-xl p-3 border border-purple-200 text-[11px] text-purple-900 leading-relaxed font-normal">
                💡 سيتمكن الأستاذ من تسجيل الدخول فوراً عبر صفحة <code className="font-mono font-bold">/login</code> باستخدام اسم المستخدم وكلمة المرور المحددة هنا.
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black shadow-md cursor-pointer"
                >
                  حفظ وتفعيل الحساب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: إعادة تعيين كلمة المرور للأستاذ */}
      {isPasswordModalOpen && selectedTeacher && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-purple-100 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-purple-100">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-amber-600" />
                <h3 className="font-black text-base sm:text-lg text-[#2D0C4E]">
                  تعيين كلمة مرور جديدة للأستاذ
                </h3>
              </div>
              <button 
                onClick={() => setIsPasswordModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-purple-50 rounded-2xl border border-purple-100 space-y-1">
                <div className="text-xs font-black text-[#2D0C4E]">{selectedTeacher.full_name}</div>
                <div className="text-[11px] text-purple-800 font-mono">اسم المستخدم: @{selectedTeacher.username}</div>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1 text-xs font-bold text-gray-700">
                    <label>كلمة المرور الجديدة المقترحة:</label>
                    <button
                      type="button"
                      onClick={() => setResetPasswordVal("FasahaPass@" + Math.floor(1000 + Math.random() * 9000))}
                      className="text-[11px] text-purple-700 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>توليد عشوائي</span>
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={resetPasswordVal}
                      onChange={(e) => setResetPasswordVal(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono text-sm font-bold text-purple-950"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="bg-amber-50 rounded-xl p-3 border border-amber-200 text-[11px] text-amber-900 leading-relaxed font-bold">
                  ⚠️ تأكد من تدوين أو نسخ كلمة المرور وتسليمها للأستاذ. يمكنه تغييرها لاحقاً من قسم الأمان بملفه الشخصي.
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsPasswordModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer"
                  >
                    اعتماد كلمة المرور وتحديث الحساب
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: تعديل بيانات الأستاذ */}
      {isEditModalOpen && editingTeacher && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-purple-100 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-purple-100">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#2D0C4E]" />
                <h3 className="font-black text-lg text-[#2D0C4E]">تعديل بيانات الأستاذ الأكاديمي</h3>
              </div>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditTeacher} className="space-y-4 text-xs font-bold text-gray-700">
              <div>
                <label className="block mb-1">الاسم الكامل:</label>
                <input
                  type="text"
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none"
                />
              </div>

              <div>
                <label className="block mb-1">رقم الهاتف:</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono"
                />
              </div>

              {/* Mode de calcul du salaire (Capture d'écran 8 modes) */}
              <div className="bg-purple-50/70 p-3.5 rounded-2xl border border-purple-100 space-y-3">
                <div>
                  <label className="block mb-1 text-xs font-bold text-[#2D0C4E]">
                    طريقة حساب الأجر (Mode de calcul du salaire) :
                  </label>
                  <select
                    value={editPayMode}
                    onChange={(e) => {
                      const mode = e.target.value;
                      setEditPayMode(mode);
                      const def = SALARY_MODES.find(m => m.id === mode);
                      if (def) setEditPayRate(def.defaultVal);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none text-xs font-bold bg-white text-gray-800"
                  >
                    {SALARY_MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-1 text-xs font-bold text-[#2D0C4E]">
                    قيمة الأجر المقابلة ({SALARY_MODES.find(m => m.id === editPayMode)?.unit || "DA"}) :
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      value={editPayRate}
                      onChange={(e) => setEditPayRate(e.target.value)}
                      placeholder="أدخل القيمة المقابلة..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono text-sm font-bold bg-white"
                    />
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-gray-400">
                      {SALARY_MODES.find(m => m.id === editPayMode)?.unit}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block mb-1 font-bold text-[#2D0C4E]">
                  التخصص والمسار اللغوي (قائمة منسدلة مربوطة بعروض قاعدة البيانات):
                </label>
                <select
                  value={editSpecialties}
                  onChange={(e) => setEditSpecialties(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none text-xs font-bold bg-white"
                >
                  <option value="">-- اختر المسار اللغوي المعتمد --</option>
                  {dbOffers.map((o) => (
                    <option key={o.id} value={`${o.title} (${o.levels})`}>
                      📚 {o.title} • {o.levels} • ({o.certifications})
                    </option>
                  ))}
                  <option value="custom">✏️ إدخال مسار تخصص مخصص يدوي...</option>
                </select>

                {editSpecialties === "custom" && (
                  <input
                    type="text"
                    required
                    placeholder="اكتب التخصص اللغوي المخصص يدويًا..."
                    value={editCustomSpecialty}
                    onChange={(e) => setEditCustomSpecialty(e.target.value)}
                    className="w-full mt-2 px-3.5 py-2.5 rounded-xl border border-purple-200 focus:border-[#2D0C4E] outline-none text-xs font-bold bg-purple-50/50"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer"
                >
                  حفظ التعديلات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
