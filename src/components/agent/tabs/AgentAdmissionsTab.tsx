"use client";

import React, { useState } from "react";
import { 
  UserPlus, 
  Search, 
  Filter, 
  Download, 
  Printer, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Phone,
  Calendar,
  X,
  Users
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";

interface AgentAdmissionsTabProps {
  enrollments: any[];
  availableSlots: any[];
  onEnrollStudent: (payload: any) => Promise<any>;
  onUpdateEnrollment: (id: number, payload: any) => Promise<any>;
  onDeleteEnrollment: (id: number) => Promise<any>;
  onPrintReceipt: (data: any) => void;
  onPrintForm: (data: any) => void;
}

export const AgentAdmissionsTab: React.FC<AgentAdmissionsTabProps> = ({
  enrollments,
  availableSlots,
  onEnrollStudent,
  onUpdateEnrollment,
  onDeleteEnrollment,
  onPrintReceipt,
  onPrintForm,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("ALL");
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState("ALL");

  // New Student Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("ذكر");
  const [schoolLevel, setSchoolLevel] = useState("ثانوي");
  const [studentPhone, setStudentPhone] = useState("");
  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [address, setAddress] = useState("");
  const [trackName, setTrackName] = useState("اللغة الإنجليزية للكبار");
  const [groupCode, setGroupCode] = useState(availableSlots[0]?.group_code || "ENG-B1-G1");
  const [feeAmount, setFeeAmount] = useState<number>(3500);
  const [paidAmount, setPaidAmount] = useState<number>(3500);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit Form State
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editParentPhone, setEditParentPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editSchoolLevel, setEditSchoolLevel] = useState("");
  const [editStatus, setEditStatus] = useState("active");

  const handleOpenAddModal = () => {
    setFirstName("");
    setLastName("");
    setStudentPhone("");
    setParentName("");
    setParentPhone("");
    setAddress("");
    setFeeAmount(3500);
    setPaidAmount(3500);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (student: any) => {
    setEditingStudent(student);
    setEditFirstName(student.first_name || "");
    setEditLastName(student.last_name || "");
    setEditPhone(student.student_phone || "");
    setEditParentPhone(student.parent_phone || "");
    setEditAddress(student.address || "");
    setEditSchoolLevel(student.school_level || "ثانوي");
    setEditStatus(student.status || "active");
    setShowEditModal(true);
  };

  const handleSaveNewStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      alert("يرجى إدخال الاسم واللقب!");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await onEnrollStudent({
        branch_id: 1,
        first_name: firstName,
        last_name: lastName,
        gender,
        school_level: schoolLevel,
        student_phone: studentPhone,
        parent_name: parentName,
        parent_phone: parentPhone,
        address,
        track_name: trackName,
        group_code: groupCode,
        fee_amount: feeAmount,
        paid_amount: paidAmount,
        payment_status: paidAmount >= feeAmount ? "paid" : (paidAmount > 0 ? "partial" : "pending"),
        payment_method: paymentMethod,
        status: "active",
      });

      setShowAddModal(false);
      // Offer instant print of receipt if paid
      if (paidAmount > 0) {
        onPrintReceipt({
          receiptNumber: `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          studentName: `${firstName} ${lastName}`,
          studentMatricule: res?.matricule || "EDU-2026",
          groupName: `${trackName} (${groupCode})`,
          amount: paidAmount,
          totalFee: feeAmount,
          remainingDebt: Math.max(0, feeAmount - paidAmount),
          paymentMethod: paymentMethod === 'cash' ? 'نقداً (كاش)' : 'بطاقة ذهبية / تحويل',
          notes: 'تسجيل رسمي بشباك الاستقبال والقبض',
        });
      }
    } catch (err: any) {
      alert(err?.message || "حدث خطأ أثناء تسجيل الطالب");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    try {
      setIsSubmitting(true);
      await onUpdateEnrollment(editingStudent.id, {
        first_name: editFirstName,
        last_name: editLastName,
        student_phone: editPhone,
        parent_phone: editParentPhone,
        address: editAddress,
        school_level: editSchoolLevel,
        status: editStatus,
      });
      setShowEditModal(false);
      setEditingStudent(null);
    } catch (err: any) {
      alert(err?.message || "حدث خطأ أثناء تعديل بيانات الطالب");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (student: any) => {
    if (confirm(`هل أنت متأكد من حذف اشتراك الطالب "${student.full_name}"؟`)) {
      await onDeleteEnrollment(student.id);
    }
  };

  // Export to Excel
  const handleExportCSV = () => {
    const headers = [
      "رقم القيد",
      "الاسم الكامل",
      "المستوى الدراسي",
      "الهاتف",
      "هاتف الولي",
      "العنوان",
      "المسار والفوج",
      "الأستاذ",
      "الرسوم (دج)",
      "المسدد (دج)",
      "حالة الدفع",
      "حالة الاشتراك",
      "تاريخ التسجيل"
    ];

    const rows = filteredEnrollments.map(s => [
      s.matricule,
      s.full_name,
      s.school_level,
      s.student_phone,
      s.parent_phone,
      s.address,
      `${s.track_name} - ${s.group_code}`,
      s.teacher_name,
      s.fee_amount,
      s.paid_amount,
      s.payment_status === 'paid' ? 'مسدد' : 'غير مسدد/دفعة جزئية',
      s.status === 'active' ? 'نشط' : 'معلق',
      s.created_at
    ]);

    downloadCSV("سجل_ملفات_الطلبة_المسجلين", headers, rows);
  };

  // Filtered List
  const filteredEnrollments = enrollments.filter(e => {
    const matchSearch = searchTerm === "" || 
      e.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.matricule?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.student_phone?.includes(searchTerm);
    
    const matchGroup = selectedGroup === "ALL" || e.group_code === selectedGroup;
    const matchPay = selectedPaymentStatus === "ALL" || e.payment_status === selectedPaymentStatus;

    return matchSearch && matchGroup && matchPay;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. ترويسة الصفحة والإجراءات الرئيسية */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs">
        <div>
          <h2 className="text-lg font-black text-[#2D0C4E] flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-purple-700" />
            <span>تسجيل وإنشاء ملفات الطلبة (Création des dossiers)</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            تسجيل الطلاب في الأفواج المتاحة، إصدار رقم القيد الجامعي / المدرسي، وتعديل البيانات الإدارية المسموحة.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-gray-500" />
            <span>تصدير Excel</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] text-xs font-black shadow-sm flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
          >
            <UserPlus className="w-4 h-4 text-[#F6CF57]" />
            <span>تسجيل طالب جديد +</span>
          </button>
        </div>
      </div>

      {/* 2. شريط البحث والتصفية */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-xl border border-purple-100 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث بالاسم، رقم القيد، أو الهاتف..."
            className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white"
          />
        </div>

        <div>
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white font-medium"
          >
            <option value="ALL">جميع الأفواج الدراسية</option>
            {availableSlots.map(s => (
              <option key={s.id} value={s.group_code}>
                {s.group_code} - {s.subject_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedPaymentStatus}
            onChange={(e) => setSelectedPaymentStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white font-medium"
          >
            <option value="ALL">جميع حالات التسديد</option>
            <option value="paid">مسدد بالكامل</option>
            <option value="partial">دفعة جزئية / متبقي</option>
            <option value="pending">غير مسدد</option>
          </select>
        </div>
      </div>

      {/* 3. جدول الطلبة المسجلين بالفرع */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#2D0C4E]/5 text-[#2D0C4E] font-black border-b border-purple-100">
              <tr>
                <th className="p-3.5">رقم القيد</th>
                <th className="p-3.5">اسم ولقب الطالب</th>
                <th className="p-3.5">المستوى & الهاتف</th>
                <th className="p-3.5">الفوج والمسار الدراسي</th>
                <th className="p-3.5">الأستاذ</th>
                <th className="p-3.5">الرسوم والتسديد</th>
                <th className="p-3.5">حالة الملف</th>
                <th className="p-3.5 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredEnrollments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">
                    لا يوجد طلبة مطابقين لمعايير البحث في قاعدة البيانات.
                  </td>
                </tr>
              ) : (
                filteredEnrollments.map((student) => {
                  const isPaid = student.payment_status === "paid";
                  const remaining = Math.max(0, (student.fee_amount || 0) - (student.paid_amount || 0));

                  return (
                    <tr key={student.id} className="hover:bg-purple-50/40 transition-colors">
                      <td className="p-3.5 font-mono font-bold text-purple-900">
                        {student.matricule}
                      </td>
                      <td className="p-3.5">
                        <div className="font-black text-gray-900">{student.full_name}</div>
                        <div className="text-[10px] text-gray-500">{student.gender || "ذكر"}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-gray-800">{student.school_level || "ثانوي"}</div>
                        <div className="text-[11px] text-gray-500 font-mono">{student.student_phone || "-"}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-purple-800">{student.track_name}</div>
                        <div className="text-[10px] font-mono text-gray-500 bg-purple-50 px-1.5 py-0.5 rounded inline-block">
                          {student.group_code}
                        </div>
                      </td>
                      <td className="p-3.5 text-gray-700 font-medium">
                        {student.teacher_name || "أستاذ المادة"}
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-black text-gray-900">
                            {Number(student.paid_amount || 0).toLocaleString("ar-DZ")} دج
                          </span>
                          <span className="text-[10px] text-gray-400">/ {Number(student.fee_amount || 0).toLocaleString("ar-DZ")}</span>
                        </div>
                        <span className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded mt-0.5 ${
                          isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {isPaid ? 'مسدد بالكامل' : `متبقي: ${remaining} دج`}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          student.doc_status === 'complete'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {student.doc_status === 'complete' ? 'ملف مكتمل' : 'قيد الاستكمال'}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* طباعة الوصل */}
                          <button
                            onClick={() => onPrintReceipt({
                              receiptNumber: `REC-2026-${student.id}`,
                              studentName: student.full_name,
                              studentMatricule: student.matricule,
                              groupName: `${student.track_name} (${student.group_code})`,
                              amount: student.paid_amount || 0,
                              totalFee: student.fee_amount || 0,
                              remainingDebt: remaining,
                              paymentMethod: student.payment_method === 'cash' ? 'نقداً (كاش)' : 'بطاقة / تحويل',
                              notes: 'وصل اشتراك رسمي صادر عن شباك الاستقبال',
                            })}
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                            title="طباعة وصل القبض A4"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          {/* طباعة استمارة التسجيل */}
                          <button
                            onClick={() => onPrintForm({
                              studentName: student.full_name,
                              matricule: student.matricule,
                              phone: student.student_phone,
                              parentPhone: student.parent_phone,
                              schoolLevel: student.school_level,
                              address: student.address,
                              groupName: `${student.track_name} (${student.group_code})`,
                              teacherName: student.teacher_name,
                              feeAmount: student.fee_amount,
                              paidAmount: student.paid_amount,
                            })}
                            className="p-1.5 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 cursor-pointer"
                            title="طباعة استمارة التسجيل الرسمية A4"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>

                          {/* تعديل البيانات المسموحة */}
                          <button
                            onClick={() => handleOpenEditModal(student)}
                            className="p-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                            title="تعديل معلومات الطالب المصرح بها"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* حذف الاشتراك */}
                          <button
                            onClick={() => handleDelete(student)}
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                            title="حذف القيد"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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

      {/* 4. نافذة إنشاء ملف وتسجيل طالب جديد (Modal) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-purple-100 shadow-xl w-full max-w-2xl overflow-hidden my-8">
            <div className="bg-[#2D0C4E] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#F6CF57]" />
                <h3 className="text-sm font-black">تسجيل طالب جديد وإنشاء الملف الإداري</h3>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewStudent} className="p-6 space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-black text-gray-700 mb-1">الاسم الشخصي *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="مثال: محمد"
                    className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">اللقب العائلي *</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="مثال: بوعلام"
                    className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-black text-gray-700 mb-1">الجنس</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white"
                  >
                    <option value="ذكر">ذكر</option>
                    <option value="أنثى">أنثى</option>
                  </select>
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">المستوى الدراسي</label>
                  <select
                    value={schoolLevel}
                    onChange={(e) => setSchoolLevel(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white"
                  >
                    <option value="ابتدائي">ابتدائي</option>
                    <option value="متوسط">متوسط</option>
                    <option value="ثانوي (1AS / 2AS / 3AS)">ثانوي</option>
                    <option value="جامعي">جامعي</option>
                    <option value="تكوين مهني / حر">تكوين حر</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-black text-gray-700 mb-1">هاتف الطالب</label>
                  <input
                    type="tel"
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    placeholder="05 / 06 / 07..."
                    className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">اسم وهاتف الولي</label>
                  <input
                    type="tel"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    placeholder="هاتف الولي للتواصل والطوارئ"
                    className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">العنوان السكني</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="مثال: الشطية، الشلف"
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white"
                />
              </div>

              {/* اختيار الفوج والمادة */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-purple-50/50 p-4 rounded-xl border border-purple-100">
                <div>
                  <label className="block font-black text-purple-900 mb-1">المسار / المادة *</label>
                  <input
                    type="text"
                    required
                    value={trackName}
                    onChange={(e) => setTrackName(e.target.value)}
                    placeholder="مثال: اللغة الإنجليزية العامة B1"
                    className="w-full p-2.5 rounded-xl border border-purple-200 bg-white"
                  />
                </div>

                <div>
                  <label className="block font-black text-purple-900 mb-1">الفوج المتاح *</label>
                  <select
                    value={groupCode}
                    onChange={(e) => {
                      setGroupCode(e.target.value);
                      const slot = availableSlots.find(s => s.group_code === e.target.value);
                      if (slot?.subject_name) {
                        setTrackName(slot.subject_name);
                      }
                    }}
                    className="w-full p-2.5 rounded-xl border border-purple-200 bg-white font-bold"
                  >
                    {availableSlots.length === 0 ? (
                      <option value="ENG-B1-G1">ENG-B1-G1 (فوج عام)</option>
                    ) : (
                      availableSlots.map(s => (
                        <option key={s.id} value={s.group_code}>
                          {s.group_code} - {s.subject_name} ({s.enrolled_students || 0}/{s.max_capacity || 16})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              {/* الشق المالي والدفع المباشر */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
                <div>
                  <label className="block font-black text-emerald-900 mb-1">رسوم الدورة (دج)</label>
                  <input
                    type="number"
                    value={feeAmount}
                    onChange={(e) => setFeeAmount(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-emerald-200 bg-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-black text-emerald-900 mb-1">المبلغ المقبوض الآن (دج)</label>
                  <input
                    type="number"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-emerald-200 bg-white font-mono font-bold text-emerald-700"
                  />
                </div>

                <div>
                  <label className="block font-black text-emerald-900 mb-1">طريقة الدفع</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-2 rounded-lg border border-emerald-200 bg-white font-bold"
                  >
                    <option value="cash">نقداً (كاش بالصندوق)</option>
                    <option value="edahabia">بطاقة ذهبية (TPE)</option>
                    <option value="ccp">حوالة بريدية (CCP)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <UserPlus className="w-4 h-4 text-[#F6CF57]" />
                  <span>{isSubmitting ? "جارٍ الحفظ..." : "تأكيد التسجيل وإصدار الوصل"}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 5. نافذة تعديل بيانات الطالب المصرح بها (Edit Modal) */}
      {showEditModal && editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-purple-100 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="bg-[#2D0C4E] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#F6CF57]" />
                <h3 className="text-sm font-black">تعديل بيانات الطالب ({editingStudent.matricule})</h3>
              </div>
              <button 
                onClick={() => setShowEditModal(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">الاسم</label>
                  <input
                    type="text"
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-black text-gray-700 mb-1">اللقب</label>
                  <input
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">هاتف الطالب</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 font-mono"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">هاتف الولي / الطوارئ</label>
                <input
                  type="text"
                  value={editParentPhone}
                  onChange={(e) => setEditParentPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 font-mono"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">العنوان السكني</label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">المستوى الدراسي</label>
                <input
                  type="text"
                  value={editSchoolLevel}
                  onChange={(e) => setEditSchoolLevel(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">حالة الطالب</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 font-bold"
                >
                  <option value="active">نشط بالدراسة</option>
                  <option value="suspended">موقوف مؤقتاً</option>
                  <option value="completed">أنهى الدورة بنجاح</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "جارٍ الحفظ..." : "حفظ التعديلات"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
