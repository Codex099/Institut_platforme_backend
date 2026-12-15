"use client";

import React, { useState } from "react";
import { UniversalPrintModal } from "@/components/print/UniversalPrintModal";
import { downloadCSV } from "@/lib/exportExcel";
import { 
  FileCheck2, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Search, 
  FileText, 
  Download, 
  Eye, 
  Filter, 
  UserCheck, 
  Calendar, 
  ShieldAlert, 
  Check, 
  X, 
  FileSpreadsheet, 
  Printer,
  ChevronDown,
  Plus,
  Trash2
} from "lucide-react";

interface JustificationRecord {
  id: string;
  studentName: string;
  studentNumber: string;
  avatarText: string;
  groupName: string;
  missedSessionDate: string;
  missedSessionTime: string;
  submissionDate: string;
  justificationType: "medical" | "academic" | "family";
  typeLabel: string;
  reason: string;
  documentTitle: string;
  documentSize: string;
  status: "pending" | "approved" | "rejected";
  adminNote?: string;
}

const INITIAL_JUSTIFICATIONS: JustificationRecord[] = [];

export const TeacherJustificationsTab: React.FC = () => {
  const [justifications, setJustifications] = useState<JustificationRecord[]>(INITIAL_JUSTIFICATIONS);
  const [activeFilter, setActiveFilter] = useState<"ALL" | "pending" | "approved" | "rejected">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRecordForPreview, setSelectedRecordForPreview] = useState<JustificationRecord | null>(null);
  const [rejectionModalRecord, setRejectionModalRecord] = useState<JustificationRecord | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Add justification modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newGroupName, setNewGroupName] = useState("");
  const [newJustificationType, setNewJustificationType] = useState<"medical" | "academic" | "family">("medical");
  const [newReason, setNewReason] = useState("");
  const [newMissedDate, setNewMissedDate] = useState("اليوم");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // KPI Calculations
  const pendingCount = justifications.filter(j => j.status === "pending").length;
  const approvedCount = justifications.filter(j => j.status === "approved").length;
  const rejectedCount = justifications.filter(j => j.status === "rejected").length;
  const totalCount = justifications.length;
  const approvalRate = totalCount > 0 ? ((approvedCount / (approvedCount + rejectedCount || 1)) * 100).toFixed(1) : "0.0";

  // Actions
  const handleApprove = (id: string) => {
    setJustifications(prev => prev.map(item => {
      if (item.id === id) {
        return {
          ...item,
          status: "approved",
          adminNote: "تمت المصادقة وقبول العذر بيداغوجياً من طرف الأستاذ المشرف."
        };
      }
      return item;
    }));
    showToast("تمت المصادقة على المبرر واعتماده رسمياً في سجل الطالب.");
  };

  const handleOpenRejectModal = (record: JustificationRecord) => {
    setRejectionModalRecord(record);
    setRejectionReasonInput("مرفوض لعدم استيفاء الشروط القانونية المحددة في النظام الداخلي للمعهد.");
  };

  const handleConfirmReject = () => {
    if (!rejectionModalRecord) return;
    setJustifications(prev => prev.map(item => {
      if (item.id === rejectionModalRecord.id) {
        return {
          ...item,
          status: "rejected",
          adminNote: rejectionReasonInput || "تم رفض التبرير لعدم ثبوت العذر قانونياً."
        };
      }
      return item;
    }));
    setRejectionModalRecord(null);
    showToast("تم تسجيل رفض المبرر وإشعار الطالب بسبب الرفض.");
  };

  const handleDeleteJustification = (id: string, name: string) => {
    if (window.confirm(`هل أنت متأكد من حذف تبرير الطالب "${name}"؟`)) {
      setJustifications(prev => prev.filter(j => j.id !== id));
      showToast("تم حذف سجل التبرير بنجاح.");
    }
  };

  const handleAddJustification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newReason.trim()) return;

    const typeLabels = {
      medical: "شهادة طبية رسمية",
      academic: "استدعاء رسمي أو مهمة",
      family: "عذر عائلي طارئ"
    };

    const newRecord: JustificationRecord = {
      id: `just-${Date.now()}`,
      studentName: newStudentName.trim(),
      studentNumber: `STD-0${Math.floor(100 + Math.random() * 900)}`,
      avatarText: newStudentName.trim().charAt(0),
      groupName: newGroupName.trim() || "فوج معتمد",
      missedSessionDate: newMissedDate,
      missedSessionTime: "10:00 - 12:00",
      submissionDate: "اليوم",
      justificationType: newJustificationType,
      typeLabel: typeLabels[newJustificationType],
      reason: newReason.trim(),
      documentTitle: `Document_${newStudentName.trim().replace(/\s+/g, "_")}.pdf`,
      documentSize: "1.2 MB",
      status: "pending"
    };

    setJustifications(prev => [newRecord, ...prev]);
    setShowAddModal(false);
    setNewStudentName("");
    setNewGroupName("");
    setNewReason("");
    showToast("تم تسجيل طلب التبرير بنجاح وهو قيد التدقيق.");
  };

  // Filtered List
  const filteredRecords = justifications.filter(item => {
    const matchesFilter = activeFilter === "ALL" || item.status === activeFilter;
    const matchesSearch = 
      item.studentName.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      item.studentNumber.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      item.groupName.toLowerCase().includes(searchQuery.toLowerCase().trim());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header with Page Title & Action Buttons */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
              بوابة الأستاذ المشرف
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
              السداسي الأول 2024/2025
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
              قسم المتابعة البيداغوجية
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            سجل الغيابات والتبريرات الرسمية
          </h2>
          <p className="text-xs sm:text-sm text-[#705886] font-medium mt-1">
            دراسة الشهادات الطبية والاستدعاءات الرسمية لطلبة الأفواج والمصادقة الأكاديمية عليها
          </p>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-full bg-[#F6CF57] hover:bg-[#e4be42] text-[#2D0C4E] text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>تسجيل تبرير جديد</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="px-4 py-2.5 rounded-full border border-purple-200 bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة السجل الرسمي</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const headers = [
                "#",
                "اسم ولقب الطالب",
                "رقم القيد",
                "الفوج والمقرر",
                "تاريخ الحصة المتغيب عنها",
                "نوع المبرر",
                "سبب الغياب بالتفصيل",
                "حالة المبرر والاعتماد",
                "تاريخ تقديم الطلب"
              ];
              const rows = filteredRecords.map((j: JustificationRecord, idx: number) => [
                idx + 1,
                j.studentName,
                j.studentNumber,
                j.groupName,
                j.missedSessionDate,
                j.typeLabel,
                j.reason,
                j.status === "approved" ? "معتمد ومقبول" : j.status === "rejected" ? "مرفوض" : "قيد الدراسة والتدقيق",
                j.submissionDate
              ]);
              const dateStr = new Date().toISOString().slice(0, 10);
              downloadCSV(`سجل_تبريرات_الغياب_${dateStr}.csv`, headers, rows);
              showToast("تم تنزيل سجل المبررات بصيغة Excel بنجاح! 📊");
            }}
            className="px-4 py-2.5 rounded-full border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
            title="تنزيل سجل المبررات مباشرة بصيغة Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>تصدير Excel</span>
          </button>
        </div>
      </div>

      {/* 2. Four Metric KPI Cards (مطابقة تماماً للصورة 2) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: مبررات قيد التدقيق */}
        <div className="bg-white rounded-3xl p-5 border border-amber-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-700">مبررات قيد التدقيق</span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 font-mono">
            0{pendingCount}
          </div>
          <p className="text-[11px] font-bold text-gray-500 mt-1">
            تتطلب معاينة الوثيقة والبت
          </p>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-amber-400" />
        </div>

        {/* KPI 2: مصادق عليها رسمياً */}
        <div className="bg-white rounded-3xl p-5 border border-emerald-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-700">مصادق عليها رسمياً</span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 font-mono">
            {approvedCount > 9 ? approvedCount : `0${approvedCount}`}
          </div>
          <p className="text-[11px] font-bold text-gray-500 mt-1">
            معتمدة ومعفاة من الإنذار
          </p>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-emerald-500" />
        </div>

        {/* KPI 3: طلبات مرفوضة */}
        <div className="bg-white rounded-3xl p-5 border border-rose-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-rose-700">طلبات مرفوضة</span>
            <div className="w-9 h-9 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-600 font-mono">
            0{rejectedCount}
          </div>
          <p className="text-[11px] font-bold text-gray-500 mt-1">
            لتجاوز المهلة أو عدم الثبوت
          </p>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-rose-500" />
        </div>

        {/* KPI 4: معدل التبرير الإجمالي */}
        <div className="bg-[#2D0C4E] rounded-3xl p-5 text-white shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-purple-200">معدل التبرير الإجمالي</span>
            <div className="w-9 h-9 rounded-2xl bg-white/10 text-[#F6CF57] flex items-center justify-center">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#F6CF57] font-mono">
            {approvalRate}%
          </div>
          <p className="text-[11px] font-bold text-purple-300 mt-1">
            مؤشر التزام الطلبة بالقوانين
          </p>
          <div className="absolute bottom-0 right-0 left-0 h-1 bg-[#F6CF57]" />
        </div>

      </div>

      {/* 3. Strict Pedagogical Regulation Banner (المادة 18 - مطابقة للصورة 2) */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 rounded-3xl p-5 sm:p-6 shadow-sm flex items-start gap-4">
        <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-black text-amber-950 flex items-center gap-2">
            <span>تنبيه نظام الغيابات والمواظبة الأكاديمية (المادة 18)</span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-black">
              إجراء إلزامي
            </span>
          </h3>
          <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed font-medium">
            تنص المادة 18 من النظام الداخلي لمعهد الفصاحة الدولي على أن **ثلاث (03) غيابات متتالية أو خمسة (05) غيابات غير مبررة** خلال السداسي الواحد تعرض الطالب تلقائياً للإقصاء النهائي وحرمانه من اجتياز الامتحان التقييمي، ما لم يودع تبريراً رسمياً أو شهادة طبية معتمدة عبر المنصة أو لدى الإدارة في أجل أقصاه **72 ساعة** من تاريخ الحصة.
          </p>
        </div>
      </div>

      {/* 4. Search and Filter Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-purple-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3.5">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute top-1/2 right-3 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم الطالب، الفوج، أو الرمز..."
            className="w-full pl-4 pr-9 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-[#2D0C4E] text-right"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <button
            type="button"
            onClick={() => setActiveFilter("ALL")}
            className={`px-3.5 py-2 rounded-xl cursor-pointer transition-all whitespace-nowrap ${
              activeFilter === "ALL"
                ? "bg-[#2D0C4E] text-white shadow-sm font-black"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            الكل ({justifications.length})
          </button>
          
          <button
            type="button"
            onClick={() => setActiveFilter("pending")}
            className={`px-3.5 py-2 rounded-xl cursor-pointer transition-all whitespace-nowrap ${
              activeFilter === "pending"
                ? "bg-amber-500 text-white shadow-sm font-black"
                : "bg-amber-50 text-amber-800 hover:bg-amber-100"
            }`}
          >
            قيد التدقيق ({pendingCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter("approved")}
            className={`px-3.5 py-2 rounded-xl cursor-pointer transition-all whitespace-nowrap ${
              activeFilter === "approved"
                ? "bg-emerald-600 text-white shadow-sm font-black"
                : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
            }`}
          >
            مصادق عليها ({approvedCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter("rejected")}
            className={`px-3.5 py-2 rounded-xl cursor-pointer transition-all whitespace-nowrap ${
              activeFilter === "rejected"
                ? "bg-rose-600 text-white shadow-sm font-black"
                : "bg-rose-50 text-rose-800 hover:bg-rose-100"
            }`}
          >
            مرفوضة ({rejectedCount})
          </button>
        </div>
      </div>

      {/* 5. Detailed Justifications Roster Table (مطابقة لتصميم الصورة 2) */}
      <div className="bg-white rounded-3xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-purple-100/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-black text-base text-[#2D0C4E]">
              قائمة التبريرات والملفات المودعة
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
              {filteredRecords.length} سجل
            </span>
          </div>
          <span className="text-xs text-gray-500 font-medium">
            تحديث مباشر للملف البيداغوجي
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#FAF5FC] text-[#2D0C4E] font-black border-b border-purple-100">
              <tr>
                <th className="py-4 px-4">الطالب والفوج</th>
                <th className="py-4 px-3">تاريخ ووقت الحصة</th>
                <th className="py-4 px-3">نوع المبرر والسبب</th>
                <th className="py-4 px-3">الوثيقة والمرفق</th>
                <th className="py-4 px-3">تاريخ الإيداع</th>
                <th className="py-4 px-3 text-center">حالة القرار</th>
                <th className="py-4 px-4 text-center">الإجراءات الأكاديمية</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-100/60 font-medium text-gray-800">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 font-bold">
                    لا توجد سجلات تبرير تطابق معايير البحث الحالية
                  </td>
                </tr>
              ) : (
                filteredRecords.map((item) => (
                  <tr key={item.id} className="hover:bg-purple-50/40 transition-colors">
                    
                    {/* الطالب والفوج */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] font-black flex items-center justify-center text-xs shrink-0 shadow-sm">
                          {item.avatarText}
                        </div>
                        <div>
                          <div className="font-black text-sm text-[#2D0C4E]">
                            {item.studentName}
                          </div>
                          <div className="text-[11px] text-gray-500 flex items-center gap-2 mt-0.5">
                            <span className="font-mono">{item.studentNumber}</span>
                            <span>•</span>
                            <span className="text-purple-700 font-bold">{item.groupName}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* تاريخ الحصة والوقت */}
                    <td className="py-4 px-3 whitespace-nowrap">
                      <div className="font-black text-gray-900">{item.missedSessionDate}</div>
                      <div className="text-[11px] text-gray-500 font-mono mt-0.5">{item.missedSessionTime}</div>
                    </td>

                    {/* نوع المبرر والسبب */}
                    <td className="py-4 px-3 max-w-xs">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black mb-1 ${
                        item.justificationType === "medical"
                          ? "bg-emerald-100 text-emerald-800"
                          : item.justificationType === "academic"
                          ? "bg-purple-100 text-[#2D0C4E]"
                          : "bg-amber-100 text-amber-800"
                      }`}>
                        {item.typeLabel}
                      </span>
                      <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed">
                        {item.reason}
                      </p>
                      {item.adminNote && (
                        <div className="mt-1 text-[10px] font-bold text-purple-900 bg-purple-50 p-1.5 rounded-lg border border-purple-100">
                          {item.adminNote}
                        </div>
                      )}
                    </td>

                    {/* الوثيقة المرفقة */}
                    <td className="py-4 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedRecordForPreview(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-purple-200 bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] text-[11px] font-bold transition-all cursor-pointer shadow-sm group"
                      >
                        <FileText className="w-3.5 h-3.5 text-purple-600 group-hover:scale-110 transition-transform" />
                        <span>معاينة PDF</span>
                        <span className="text-[10px] text-gray-400 font-mono">({item.documentSize})</span>
                      </button>
                    </td>

                    {/* تاريخ الإيداع */}
                    <td className="py-4 px-3 whitespace-nowrap">
                      <span className="text-[11px] font-bold text-gray-600 block">
                        {item.submissionDate}
                      </span>
                    </td>

                    {/* حالة القرار */}
                    <td className="py-4 px-3 text-center whitespace-nowrap">
                      {item.status === "pending" && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black">
                          <Clock className="w-3 h-3" />
                          <span>قيد التدقيق</span>
                        </span>
                      )}
                      {item.status === "approved" && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>مصادق عليه</span>
                        </span>
                      )}
                      {item.status === "rejected" && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-black">
                          <XCircle className="w-3 h-3" />
                          <span>مرفوض</span>
                        </span>
                      )}
                    </td>

                    {/* إجراءات الأستاذ */}
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        {item.status === "pending" ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleApprove(item.id)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black flex items-center gap-1 shadow-sm transition-all cursor-pointer active:scale-95"
                              title="قبول العذر والمصادقة"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>قبول العذر</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenRejectModal(item)}
                              className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-black flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                              title="رفض المبرر"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>رفض</span>
                            </button>
                          </>
                        ) : (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedRecordForPreview(item)}
                              className="px-2.5 py-1.5 rounded-xl text-gray-500 hover:text-[#2D0C4E] hover:bg-purple-100 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>تفاصيل</span>
                            </button>
                            {item.status === "approved" && (
                              <button
                                type="button"
                                onClick={() => handleOpenRejectModal(item)}
                                className="px-2 py-1 text-[10px] text-gray-400 hover:text-rose-600 transition-colors"
                                title="إعادة النظر والرفض"
                              >
                                تعديل
                              </button>
                            )}
                            {item.status === "rejected" && (
                              <button
                                type="button"
                                onClick={() => handleApprove(item.id)}
                                className="px-2 py-1 text-[10px] text-gray-400 hover:text-emerald-600 transition-colors"
                                title="إعادة النظر والقبول"
                              >
                                إعادة قبول
                              </button>
                            )}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteJustification(item.id, item.studentName)}
                          className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="حذف سجل التبرير"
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

      {/* 6. Document Preview Modal */}
      {selectedRecordForPreview && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-purple-200 animate-in fade-in zoom-in-95 text-right">
            
            <div className="flex items-center justify-between pb-4 border-b border-purple-100 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 text-[#2D0C4E] flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-[#2D0C4E]">
                    معاينة الوثيقة الإدارية المرفقة
                  </h3>
                  <p className="text-xs text-gray-500 font-mono">
                    {selectedRecordForPreview.documentTitle} ({selectedRecordForPreview.documentSize})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecordForPreview(null)}
                className="w-9 h-9 rounded-2xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Simulated Document Preview Card */}
            <div className="bg-gray-50 rounded-2xl p-6 border-2 border-dashed border-purple-200 mb-6 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-purple-100 text-[#2D0C4E] flex items-center justify-center mx-auto shadow-inner">
                <FileCheck2 className="w-8 h-8 text-[#2D0C4E]" />
              </div>
              <h4 className="font-black text-base text-[#2D0C4E]">
                {selectedRecordForPreview.typeLabel}
              </h4>
              <p className="text-xs text-gray-600 max-w-md mx-auto leading-relaxed">
                {selectedRecordForPreview.reason}
              </p>
              
              <div className="bg-white rounded-xl p-3 border border-purple-100 max-w-sm mx-auto text-xs text-gray-700 space-y-1">
                <div className="flex justify-between">
                  <span className="font-bold text-gray-400">الطالب:</span>
                  <span className="font-black text-[#2D0C4E]">{selectedRecordForPreview.studentName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-gray-400">تاريخ الحصة:</span>
                  <span className="font-bold">{selectedRecordForPreview.missedSessionDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-gray-400">توقيت الحصة:</span>
                  <span className="font-bold font-mono">{selectedRecordForPreview.missedSessionTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-gray-400">ختم وتوقيع الهيئة:</span>
                  <span className="font-bold text-emerald-700">✓ ختم رسمي ومصادق عليه</span>
                </div>
              </div>

              <div className="pt-2">
                <span className="text-[11px] text-gray-400">
                  وثيقة بصيغة PDF مشفرة ومؤمنة بالنظام البيداغوجي لمعهد الفصاحة
                </span>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => showToast("تم تنزيل نسخة الوثيقة بنجاح!")}
                className="px-4 py-2.5 rounded-full border border-purple-200 bg-[#FAF5FC] hover:bg-purple-100 text-[#2D0C4E] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تحميل النسخة الأصلية</span>
              </button>

              <div className="flex items-center gap-2">
                {selectedRecordForPreview.status === "pending" && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleApprove(selectedRecordForPreview.id);
                        setSelectedRecordForPreview(null);
                      }}
                      className="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>قبول واعتماد المبرر</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleOpenRejectModal(selectedRecordForPreview);
                        setSelectedRecordForPreview(null);
                      }}
                      className="px-4 py-2.5 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-xs font-black flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                      <span>رفض المبرر</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedRecordForPreview(null)}
                  className="px-4 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  إغلاق
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 7. Rejection Reason Modal */}
      {rejectionModalRecord && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-rose-200 animate-in fade-in zoom-in-95 text-right">
            
            <div className="flex items-center justify-between pb-4 border-b border-rose-100 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-rose-950">
                    رفض التبرير المقدم
                  </h3>
                  <p className="text-xs text-gray-500">
                    الطالب: {rejectionModalRecord.studentName} ({rejectionModalRecord.studentNumber})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRejectionModalRecord(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-600 mb-3 font-medium">
              يرجى تحديد أو تعديل سبب الرفض البيداغوجي الذي سيتم إدراجه في السجل وإشعاره للطالب:
            </p>

            <textarea
              rows={3}
              value={rejectionReasonInput}
              onChange={(e) => setRejectionReasonInput(e.target.value)}
              className="w-full p-3 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-800 font-medium focus:ring-2 focus:ring-rose-500 text-right leading-relaxed mb-4"
              placeholder="اكتب سبب الرفض هنا..."
            />

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setRejectionModalRecord(null)}
                className="px-4 py-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-md cursor-pointer"
              >
                تأكيد الرفض الرسمي
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Modal: إضافة تبرير جديد */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in" dir="rtl">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-purple-100 space-y-4 text-right">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <h4 className="text-base font-black text-[#2D0C4E] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#8957BD]" />
                <span>تسجيل طلب تبرير غياب جديد</span>
              </h4>
              <button 
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddJustification} className="space-y-3 text-xs font-bold text-gray-700">
              <div>
                <label className="block mb-1">اسم الطالب المعني *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: يونس بن مسعود"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 text-right bg-gray-50 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">الفوج التدريسي</label>
                  <input
                    type="text"
                    placeholder="فوج الألمانية B2"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 text-right bg-gray-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block mb-1">نوع المبرر *</label>
                  <select
                    value={newJustificationType}
                    onChange={(e) => setNewJustificationType(e.target.value as any)}
                    className="w-full p-3 rounded-xl border border-gray-200 text-right bg-gray-50 cursor-pointer"
                  >
                    <option value="medical">شهادة طبية رسمية</option>
                    <option value="academic">استدعاء امتحان رسمي</option>
                    <option value="family">عذر عائلي قاهر</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1">تاريخ الحصة التي غاب عنها</label>
                <input
                  type="text"
                  value={newMissedDate}
                  onChange={(e) => setNewMissedDate(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 text-right bg-gray-50 focus:bg-white"
                  placeholder="مثال: 05 مارس 2025"
                />
              </div>

              <div>
                <label className="block mb-1">سبب الغياب وتفاصيل الشهادة *</label>
                <textarea
                  rows={3}
                  required
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  placeholder="تدوين تفاصيل الوعكة أو المسابقة الرسمية ورقم الشهادة..."
                  className="w-full p-3 rounded-xl border border-gray-200 text-right bg-gray-50 focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black hover:bg-[#431475] cursor-pointer shadow-md"
                >
                  تسجيل التبرير
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="justifications_register"
        data={{
          branchName: "فرع الشلف - الشطية",
          branchCity: "الشلف",
          date: new Date().toISOString().split("T")[0],
          justifications: justifications,
          supervisorName: (typeof window !== "undefined" ? localStorage.getItem("user_name") : null) || "",
        }}
      />

    </div>
  );
};
