"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useBranchContext } from "@/lib/useBranchContext";
import { getAuthHeaders } from "@/lib/security";
import { UniversalPrintModal, PrintTemplateType } from "@/components/print/UniversalPrintModal";
import { downloadCSV } from "@/lib/exportExcel";
import { 
  Users, 
  Search, 
  UserPlus, 
  FileSpreadsheet, 
  Printer, 
  RefreshCw, 
  Trash2, 
  Edit3, 
  Receipt, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  GraduationCap, 
  BookOpen, 
  DollarSign, 
  Calendar, 
  Phone, 
  MapPin, 
  User, 
  Check, 
  X,
  CreditCard,
  Banknote
} from "lucide-react";

export interface EnrollmentItem {
  id: number;
  matricule: string;
  first_name: string;
  last_name: string;
  full_name: string;
  gender: string;
  school_level: string;
  student_phone: string;
  parent_name: string;
  parent_phone: string;
  address: string;
  track_name: string;
  group_code: string;
  group_name: string;
  teacher_name: string;
  fee_amount: number;
  paid_amount: number;
  payment_status: string;
  payment_method: string;
  status: string;
  attendance_rate: number;
  created_at: string;
  formatted_date: string;
}

export const BranchStudentsEnrollmentsTab: React.FC = () => {
  const { branch, branchId, userName } = useBranchContext();
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EnrollmentItem | null>(null);
  const [receiptItem, setReceiptItem] = useState<EnrollmentItem | null>(null);
  const [printModalConfig, setPrintModalConfig] = useState<{
    isOpen: boolean;
    templateType: PrintTemplateType;
    data: any;
  }>({
    isOpen: false,
    templateType: "group_roster",
    data: null,
  });

  // Add Form state (Image 4)
  const [matricule, setMatricule] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("ذكر");
  const [schoolLevel, setSchoolLevel] = useState("ثانوي");
  const [studentPhone, setStudentPhone] = useState("");
  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [address, setAddress] = useState("");
  const [trackName, setTrackName] = useState("");
  const [groupCode, setGroupCode] = useState("");
  const [feeAmount, setFeeAmount] = useState("3500");
  const [paymentMethod, setPaymentMethod] = useState("cash");

  // Edit Form state
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editParentPhone, setEditParentPhone] = useState("");
  const [editFeeAmount, setEditFeeAmount] = useState("");
  const [editStatus, setEditStatus] = useState("active");

  // DB Dropdowns
  const [dbOffers, setDbOffers] = useState<Array<{ id: number; title: string; levels: string; price_da: number }>>([]);
  const [dbSlots, setDbSlots] = useState<Array<{ id: number; group_code: string; subject_name: string; time_range: string; teacher_name: string }>>([]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchEnrollments = useCallback(async () => {
    if (!branchId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/v1/branch-portal/enrollments?branch_id=${branchId}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setEnrollments(data);
      }
    } catch {
      showToast("تعذر تحميل قائمة اشتراكات الطلبة من الخادم.");
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    fetchEnrollments();

    // Fetch DB offers
    fetch("/api/v1/public/offers")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setDbOffers(data);
          setTrackName(data[0].title);
          if (data[0].price_da) setFeeAmount(data[0].price_da.toString());
        }
      })
      .catch(() => {});

    // Fetch branch timetable slots for groups dropdown
    if (branchId) {
      fetch(`/api/v1/branch-portal/timetable-slots?branch_id=${branchId}`, {
        headers: getAuthHeaders(),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((slots) => {
          if (Array.isArray(slots) && slots.length > 0) {
            setDbSlots(slots);
            setGroupCode(slots[0].group_code);
          }
        })
        .catch(() => {});
    }
  }, [fetchEnrollments, branchId]);

  const handleCreateEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      showToast("يرجى ملء الاسم واللقب.");
      return;
    }
    const finalMatricule = matricule.trim() || `EDU-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const fee = parseFloat(feeAmount) || 3500;

    try {
      const res = await fetch("/api/v1/branch-portal/enrollments", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          branch_id: branchId,
          matricule: finalMatricule,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          gender,
          school_level: schoolLevel,
          student_phone: studentPhone.trim(),
          parent_name: parentName.trim(),
          parent_phone: parentPhone.trim(),
          address: address.trim(),
          track_name: trackName.trim(),
          group_code: groupCode.trim() || "FOUJ-01",
          fee_amount: fee,
          paid_amount: fee,
          payment_status: "paid",
          payment_method: paymentMethod,
          status: "active",
        }),
      });

      if (res.ok) {
        showToast(`تم تسجيل الطالب "${firstName} ${lastName}" برقم قيد ${finalMatricule} بنجاح!`);
        setIsAddModalOpen(false);
        setMatricule("");
        setFirstName("");
        setLastName("");
        setStudentPhone("");
        setParentName("");
        setParentPhone("");
        setAddress("");
        fetchEnrollments();
      } else {
        showToast("فشل تسجيل الطالب بقاعدة البيانات.");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم.");
    }
  };

  const openEditModal = (item: EnrollmentItem) => {
    setEditingItem(item);
    setEditFirstName(item.first_name);
    setEditLastName(item.last_name);
    setEditPhone(item.student_phone);
    setEditParentPhone(item.parent_phone);
    setEditFeeAmount(item.fee_amount.toString());
    setEditStatus(item.status);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      const res = await fetch(`/api/v1/branch-portal/enrollments/${editingItem.id}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          first_name: editFirstName.trim(),
          last_name: editLastName.trim(),
          student_phone: editPhone.trim(),
          parent_phone: editParentPhone.trim(),
          fee_amount: parseFloat(editFeeAmount) || editingItem.fee_amount,
          status: editStatus,
        }),
      });

      if (res.ok) {
        showToast(`تم تحديث بيانات الطالب "${editFirstName} ${editLastName}" بنجاح!`);
        setIsEditModalOpen(false);
        fetchEnrollments();
      } else {
        showToast("فشل تحديث البيانات بالخادم.");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم.");
    }
  };

  const handleDelete = async (item: EnrollmentItem) => {
    if (confirm(`هل أنت متأكد من إلغاء وحذف تسجيل الطالب "${item.full_name}"؟`)) {
      try {
        const res = await fetch(`/api/v1/branch-portal/enrollments/${item.id}`, {
          method: "DELETE",
          headers: getAuthHeaders(),
        });
        if (res.ok) {
          showToast(`تم إلغاء تسجيل الطالب "${item.full_name}" بنجاح.`);
          fetchEnrollments();
        }
      } catch {
        showToast("خطأ أثناء حذف التسجيل.");
      }
    }
  };

  // Filter logic
  const filtered = enrollments.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      item.full_name.toLowerCase().includes(q) ||
      item.matricule.toLowerCase().includes(q) ||
      item.student_phone.toLowerCase().includes(q) ||
      item.group_code.toLowerCase().includes(q) ||
      item.track_name.toLowerCase().includes(q) ||
      item.teacher_name.toLowerCase().includes(q);

    const matchGroup = selectedGroup === "ALL" || item.group_code === selectedGroup;
    const matchStatus = selectedStatus === "ALL" || item.status === selectedStatus;

    return matchSearch && matchGroup && matchStatus;
  });

  const activeCount = enrollments.filter((e) => e.status === "active").length;
  const totalMonthlyDA = enrollments
    .filter((e) => e.status === "active")
    .reduce((acc, e) => acc + e.fee_amount, 0);

  const distinctGroups = Array.from(new Set(enrollments.map((e) => e.group_code)));

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Card (مطابق للعنوان والأزرار بالصورة 5) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
              {branch?.name || "فرع المعهد المعتمد"}
            </span>
            <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-900 text-xs font-bold font-mono">
              {enrollments.length} Inscription(s)
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold font-mono">
              {activeCount} Active(s)
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold font-mono">
              {totalMonthlyDA.toLocaleString()} DA / mois
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            تسجيلات واشتراكات الطلبة بالأفواج (Inscriptions aux Groupes)
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            متابعة قوائم الطلبة المسجلين في كل دورة، حالة الدفعات الشهرية، واستخراج وصولات التسديد الرسمية
          </p>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-3 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] active:scale-95 text-white font-black text-xs sm:text-sm shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-white" />
            <span>Inscription dans les groupes (Multi-inscriptions) +</span>
          </button>
        </div>
      </div>

      {/* 2. Search & Filters Bar (مطابق للصورة 5) */}
      <div className="bg-[#FAF5FC] rounded-2xl p-4 border border-purple-200/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par élève, matricule, tél, groupe, matière, prof..."
            className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-white border border-purple-200 text-xs font-bold focus:border-[#2D0C4E] outline-none"
          />
          <Search className="w-4 h-4 text-purple-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Dropdown Filters */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Groups Filter */}
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-purple-200 text-xs font-bold text-gray-700 outline-none"
          >
            <option value="ALL">Tous les groupes (كل الأفواج)</option>
            {distinctGroups.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-purple-200 text-xs font-bold text-gray-700 outline-none"
          >
            <option value="ALL">Tous les statuts (الكل)</option>
            <option value="active">Actifs (نشط)</option>
            <option value="inactive">Inactifs (معلق)</option>
          </select>

          {/* Refresh */}
          <button
            type="button"
            onClick={fetchEnrollments}
            className="p-2.5 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 text-purple-800 transition-colors cursor-pointer"
            title="تحديث البيانات"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Excel Export */}
          <button
            type="button"
            onClick={() => {
              const headers = [
                "#",
                "رقم التسجيل (Matricule)",
                "اسم ولقب الطالب",
                "المستوى الدراسي",
                "الفوج الدراسي",
                "المسار والمقرر",
                "الأستاذ المشرف",
                "المبلغ المستحق (دج)",
                "المبلغ المسدد (دج)",
                "طريقة الدفع",
                "حالة التسديد",
                "حالة الملف",
                "تاريخ التسجيل",
                "هاتف الطالب",
                "هاتف الولي",
                "العنوان"
              ];
              const rows = filtered.map((item, idx) => [
                idx + 1,
                item.matricule,
                item.full_name,
                item.school_level,
                item.group_code,
                item.track_name,
                item.teacher_name,
                item.fee_amount,
                item.paid_amount,
                item.payment_method === "baridimob" ? "بريدي موب" : item.payment_method === "card" ? "بطاقة بنكية" : "نقداً",
                item.payment_status === "paid" ? "مسدد بالكامل" : "معلق / غير مسدد",
                item.status === "active" ? "نشط" : "غير نشط",
                item.formatted_date,
                item.student_phone,
                item.parent_phone,
                item.address
              ]);
              const dateStr = new Date().toISOString().slice(0, 10);
              downloadCSV(`قائمة_تسجيلات_طلبة_${branch?.name || "الفرع"}_${dateStr}.csv`, headers, rows);
              showToast("تم تنزيل ملف Excel بنجاح! 📊");
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95 transition-all"
            title="تنزيل جدول الاشتراكات مباشرة بصيغة Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>

          {/* Print */}
          <button
            type="button"
            onClick={() => {
              setPrintModalConfig({
                isOpen: true,
                templateType: "group_roster",
                data: {
                  branchName: branch?.name || "فرع الشلف - الشطية",
                  branchCity: branch?.city || "الشلف",
                  date: new Date().toISOString().split("T")[0],
                  groupCode: selectedGroup === "ALL" ? "جميع الأفواج" : selectedGroup,
                  subjectName: selectedGroup === "ALL" ? "القائمة العامة للتسجيلات المعتمدة" : (dbSlots.find(s => s.group_code === selectedGroup)?.subject_name || "تطوير المهارات اللغوية"),
                  teacherName: dbSlots.find(s => s.group_code === selectedGroup)?.teacher_name || "هيئة التدريس المعتمدة",
                  roomName: "القاعات الأكاديمية",
                  students: filtered.map((enr: EnrollmentItem, idx: number) => ({
                    order: idx + 1,
                    matricule: enr.matricule,
                    name: enr.full_name,
                    phone: enr.student_phone || enr.parent_phone || "—",
                    schoolLevel: enr.school_level || "ثانوي",
                    registrationDate: enr.formatted_date || new Date().toISOString().split("T")[0],
                    paidAmount: enr.paid_amount,
                    paymentStatus: enr.payment_status === "paid" ? "مسدد بالكامل" : enr.payment_status === "partial" ? "تسديد جزئي" : "معلق / غير مسدد",
                  })),
                  supervisorName: branch?.director_name || "مدير الفرع",
                }
              });
            }}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة القائمة A4</span>
          </button>
        </div>
      </div>

      {/* 3. Inscriptions Table (مطابق لأعمدة الصورة 5) */}
      <div className="bg-white rounded-3xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#FAF5FC] text-[#2D0C4E] border-b border-purple-100 uppercase font-black text-[11px]">
              <tr>
                <th className="py-3.5 px-3 text-center">#</th>
                <th className="py-3.5 px-4">DATE</th>
                <th className="py-3.5 px-4">ÉLÈVE</th>
                <th className="py-3.5 px-3">MATRICULE</th>
                <th className="py-3.5 px-4">GROUPE / COURS</th>
                <th className="py-3.5 px-4">MATIÈRE & ENSEIGNANT</th>
                <th className="py-3.5 px-4 font-mono">TARIF NET (DA)</th>
                <th className="py-3.5 px-3 text-center">STATUT</th>
                <th className="py-3.5 px-4 text-center">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50 font-medium">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-500 bg-[#FAF5FC]/30">
                    <Users className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                    <p className="text-sm font-black text-[#2D0C4E]">لا توجد تسجيلات مطابقة حالياً</p>
                    <p className="text-xs text-gray-400 mt-1">انقر على زر &quot;Inscription dans les groupes +&quot; لتسجيل أول طالب في هذا الفوج.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((item, index) => (
                  <tr key={item.id} className="hover:bg-purple-50/50 transition-colors">
                    {/* Index */}
                    <td className="py-3.5 px-3 text-center font-bold text-gray-400">
                      {index + 1}
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-gray-600 font-mono whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        <span>{item.formatted_date}</span>
                      </div>
                    </td>

                    {/* Élève */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#0284C7] text-white font-black text-xs flex items-center justify-center shrink-0">
                          {item.first_name[0]?.toUpperCase() || "E"}
                        </div>
                        <div>
                          <div className="font-black text-gray-900 text-xs sm:text-sm">{item.full_name}</div>
                          <div className="text-[10px] text-gray-400 flex items-center gap-1 font-mono">
                            <Phone className="w-3 h-3 text-purple-500" />
                            <span>{item.student_phone || item.parent_phone || "—"}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Matricule Badge */}
                    <td className="py-3.5 px-3 font-mono">
                      <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-800 border border-sky-200 text-[11px] font-bold">
                        {item.matricule}
                      </span>
                    </td>

                    {/* Groupe / Cours */}
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-[#0284C7] block">
                        {item.group_name || item.group_code}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {item.group_code}
                      </span>
                    </td>

                    {/* Matière & Enseignant */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-gray-800">{item.track_name}</div>
                      <div className="text-[10px] text-gray-500 flex items-center gap-1">
                        <User className="w-3 h-3 text-purple-600" />
                        <span>{item.teacher_name}</span>
                      </div>
                    </td>

                    {/* Tarif Net (DA) */}
                    <td className="py-3.5 px-4 font-mono font-black text-emerald-700 whitespace-nowrap">
                      {item.fee_amount.toLocaleString()} DA
                    </td>

                    {/* Statut Badge */}
                    <td className="py-3.5 px-3 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        item.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-gray-100 text-gray-600"
                      }`}>
                        {item.status === "active" ? "Actif" : "Inactif"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        
                        {/* Receipt Button */}
                        <button
                          type="button"
                          onClick={() => setReceiptItem(item)}
                          className="p-1.5 rounded-xl border border-emerald-200 text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                          title="عرض الوصل المالي"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                        </button>

                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-xl border border-purple-200 text-[#2D0C4E] hover:bg-purple-50 transition-colors cursor-pointer"
                          title="تعديل بيانات التسجيل"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="حذف وإلغاء الاشتراك"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Inscrire un Nouvel Élève (مطابق تماماً للصورة 4) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl border border-purple-100 space-y-5 animate-in fade-in zoom-in-95 my-8">
            <div className="flex justify-between items-center pb-3 border-b border-purple-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#2D0C4E]" />
                <h3 className="font-black text-lg text-[#2D0C4E]">
                  Inscrire un Nouvel Élève (تسجيل طالب جديد)
                </h3>
              </div>
              <button 
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEnrollment} className="space-y-4 text-xs font-bold text-gray-700">
              
              {/* Matricule */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-gray-700">Matricule (Numéro de Carte / Code-barres):</label>
                  <span className="text-[10px] text-gray-400 font-normal">Laissez vide pour génération automatique</span>
                </div>
                <input
                  type="text"
                  placeholder="Automatique (ex: EDU-2026-0024)"
                  value={matricule}
                  onChange={(e) => setMatricule(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono bg-gray-50/50"
                />
              </div>

              {/* Prénom & Nom */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Prénom * (الاسم):</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: ياسمين"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1">Nom de famille * (اللقب):</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: زروقي"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none"
                  />
                </div>
              </div>

              {/* Genre & Niveau Scolaire */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Genre (الجنس):</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none bg-white"
                  >
                    <option value="Masculin">Masculin (ذكر)</option>
                    <option value="Féminin">Féminin (أنثى)</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1">Niveau Scolaire (المستوى الدراسي):</label>
                  <select
                    value={schoolLevel}
                    onChange={(e) => setSchoolLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none bg-white"
                  >
                    <option value="Primaire">Primaire (ابتدائي)</option>
                    <option value="CEM">CEM (متوسط)</option>
                    <option value="Lycée">Lycée (ثانوي)</option>
                    <option value="Universitaire">Universitaire (جامعي)</option>
                    <option value="Professionnel">Professionnel (مهني / موظف)</option>
                  </select>
                </div>
              </div>

              {/* Téléphones */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Téléphone de l'Élève (هاتف الطالب):</label>
                  <input
                    type="tel"
                    placeholder="05/06/07..."
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block mb-1">Téléphone du Parent / Tuteur (هاتف الولي):</label>
                  <input
                    type="tel"
                    placeholder="05/06/07..."
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono"
                  />
                </div>
              </div>

              {/* Parent & Adresse */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Nom du Parent / Tuteur (اسم الولي):</label>
                  <input
                    type="text"
                    placeholder="Nom complet du responsable..."
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1">Adresse de résidence (عنوان الإقامة):</label>
                  <input
                    type="text"
                    placeholder="Commune, Ville..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none"
                  />
                </div>
              </div>

              {/* Groupe & Matière */}
              <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200/70 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block mb-1 text-purple-900">المسار الأكاديمي والبرنامج (Offres DB):</label>
                    <select
                      value={trackName}
                      onChange={(e) => {
                        const tr = e.target.value;
                        setTrackName(tr);
                        const match = dbOffers.find(o => o.title === tr);
                        if (match && match.price_da) setFeeAmount(match.price_da.toString());
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 focus:border-[#2D0C4E] outline-none bg-white text-xs font-bold"
                    >
                      {dbOffers.map(o => (
                        <option key={o.id} value={o.title}>
                          {o.title} ({o.levels}) — {o.price_da?.toLocaleString()} DA
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block mb-1 text-purple-900">Groupe / Cours (الأفواج المتاحة):</label>
                    <select
                      value={groupCode}
                      onChange={(e) => setGroupCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 focus:border-[#2D0C4E] outline-none bg-white text-xs font-mono font-bold"
                    >
                      {dbSlots.length === 0 ? (
                        <option value="FOUJ-01">Fouj-01</option>
                      ) : (
                        dbSlots.map(s => (
                          <option key={s.id} value={s.group_code}>
                            {s.group_code} — {s.subject_name} ({s.time_range})
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block mb-1 text-purple-900">Tarif Net DA (رسوم الاشتراك):</label>
                    <input
                      type="number"
                      required
                      value={feeAmount}
                      onChange={(e) => setFeeAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 focus:border-[#2D0C4E] outline-none font-mono bg-white font-black text-emerald-800"
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-purple-900">Mode de Paiement (طريقة الدفع):</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 focus:border-[#2D0C4E] outline-none bg-white text-xs font-bold"
                    >
                      <option value="cash">نقداً بالصندوق (Espèce)</option>
                      <option value="baridimob">بريدي موب (BaridiMob)</option>
                      <option value="check">شيك بنكي (Chèque)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-purple-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  Annuler (إلغاء)
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-black text-xs shadow-md cursor-pointer transition-all active:scale-95"
                >
                  Enregistrer l'Élève (حفظ وتسجيل الطالب) ✓
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Modal: Modifier l'inscription */}
      {isEditModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-purple-100 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-purple-100">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#2D0C4E]" />
                <h3 className="font-black text-lg text-[#2D0C4E]">تعديل بيانات اشتراك الطالب</h3>
              </div>
              <button 
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs font-bold text-gray-700">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">الاسم الأول:</label>
                  <input
                    type="text"
                    required
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1">اللقب:</label>
                  <input
                    type="text"
                    required
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">هاتف الطالب:</label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block mb-1">هاتف الولي:</label>
                  <input
                    type="tel"
                    value={editParentPhone}
                    onChange={(e) => setEditParentPhone(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">المبلغ / الرسوم (DA):</label>
                  <input
                    type="number"
                    value={editFeeAmount}
                    onChange={(e) => setEditFeeAmount(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none font-mono font-black text-emerald-800"
                  />
                </div>
                <div>
                  <label className="block mb-1">حالة الاشتراك:</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-[#2D0C4E] outline-none bg-white"
                  >
                    <option value="active">Actif (نشط)</option>
                    <option value="inactive">Inactif (معلق)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-purple-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer"
                >
                  تأكيد التعديل ✓
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: وصل القبض المالي الرسمي */}
      {receiptItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-purple-100 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center pb-3 border-b border-purple-100">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-lg text-[#2D0C4E]">وصل استلام اشتراك رسمي</h3>
              </div>
              <button 
                type="button"
                onClick={() => setReceiptItem(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF5FC] border border-purple-100 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">رقم القيد:</span>
                <span className="font-mono font-bold text-[#0284C7]">{receiptItem.matricule}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">اسم الطالب:</span>
                <span className="font-black text-gray-900">{receiptItem.full_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">الفوج الدراسي:</span>
                <span className="font-bold text-purple-900">{receiptItem.group_code}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">المادة / المسار:</span>
                <span className="font-bold text-gray-800">{receiptItem.track_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">تاريخ التسجيل:</span>
                <span className="font-mono text-gray-700">{receiptItem.formatted_date}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-purple-200">
                <span className="text-gray-700 font-bold">المبلغ المسدد:</span>
                <span className="font-mono font-black text-base text-emerald-700">
                  {receiptItem.fee_amount.toLocaleString()} DA
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (!receiptItem) return;
                  setPrintModalConfig({
                    isOpen: true,
                    templateType: "student_receipt",
                    data: {
                      branchName: branch?.name || "فرع الشلف - الشطية",
                      branchCity: branch?.city || "الشلف",
                      receiptNumber: `REC-${receiptItem.id.toString().padStart(5, "0")}`,
                      date: receiptItem.formatted_date || new Date().toISOString().split("T")[0],
                      studentName: receiptItem.full_name,
                      studentMatricule: receiptItem.matricule,
                      trackName: receiptItem.track_name,
                      groupCode: receiptItem.group_code,
                      feeAmount: receiptItem.fee_amount,
                      paidAmount: receiptItem.paid_amount || receiptItem.fee_amount,
                      paymentMethod: receiptItem.payment_method === "baridimob" ? "بريدي موب (BaridiMob)" : receiptItem.payment_method === "card" ? "بطاقة CIB / بنكية" : "نقداً (Espèce)",
                      cashierName: branch?.director_name || "أمين الصندوق والتحصيل",
                    }
                  });
                }}
                className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer hover:bg-[#431475] transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة الوصل الرسمي A4</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={printModalConfig.isOpen}
        onClose={() => setPrintModalConfig(prev => ({ ...prev, isOpen: false }))}
        templateType={printModalConfig.templateType}
        data={printModalConfig.data}
      />

    </div>
  );
};
