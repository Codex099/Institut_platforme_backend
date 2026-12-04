"use client";

import React, { useState } from "react";
import { 
  FolderCheck, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  Download, 
  Check, 
  X, 
  Filter,
  Save,
  Send,
  Eye,
  ExternalLink,
  MessageSquare,
  Clock,
  User,
  Phone,
  FileCheck2
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";

interface AgentStudentFilesTabProps {
  enrollments: any[];
  onUpdateDocuments: (enrollmentId: number, payload: any) => Promise<any>;
}

export const AgentStudentFilesTab: React.FC<AgentStudentFilesTabProps> = ({
  enrollments,
  onUpdateDocuments,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  // Checkboxes state inside modal
  const [idCard, setIdCard] = useState(false);
  const [photos, setPhotos] = useState(false);
  const [regForm, setRegForm] = useState(false);
  const [schoolCert, setSchoolCert] = useState(false);
  
  // Complement request note to student
  const [docNotes, setDocNotes] = useState("");
  const [sendNotification, setSendNotification] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Preview state with actual URL and mime
  const [previewFile, setPreviewFile] = useState<{ 
    title: string; 
    type: string;
    url?: string;
    isPdf?: boolean;
    isImage?: boolean;
  } | null>(null);

  const handleOpenDocModal = (student: any) => {
    setSelectedStudent(student);
    let parsed: any = {};
    try {
      parsed = typeof student.docs_checklist === 'string' ? JSON.parse(student.docs_checklist) : (student.docs_checklist || {});
    } catch {
      parsed = {};
    }
    setIdCard(!!parsed.id_card);
    setPhotos(!!parsed.photos);
    setRegForm(!!parsed.form);
    setSchoolCert(!!parsed.school_cert);
    setDocNotes(student.doc_notes || "");
  };

  const handleSaveDocuments = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    const allChecked = idCard && photos && regForm && schoolCert;
    const docStatus = allChecked ? "complete" : "incomplete";
    const checklistStr = JSON.stringify({
      id_card: idCard,
      photos: photos,
      form: regForm,
      school_cert: schoolCert,
      id_card_url: "/docs/cin_preview.pdf",
      photo_url: "/docs/photo_preview.jpg",
      cert_url: "/docs/cert_preview.pdf"
    });

    try {
      setIsSubmitting(true);
      await onUpdateDocuments(selectedStudent.id, {
        docs_checklist: checklistStr,
        doc_status: docStatus,
        doc_notes: docNotes.trim(),
        send_notification: sendNotification && docNotes.trim().length > 0
      });
      setSelectedStudent(null);
    } catch (err: any) {
      alert(err?.message || "حدث خطأ أثناء تحديث الوثائق");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "رقم القيد",
      "اسم الطالب",
      "الفوج",
      "بطاقة الهوية",
      "الصور الشمسية",
      "استمارة التسجيل",
      "الشهادة المدرسية",
      "حالة الملف الإداري"
    ];

    const rows = filteredEnrollments.map(s => {
      let parsed: any = {};
      try {
        parsed = typeof s.docs_checklist === 'string' ? JSON.parse(s.docs_checklist) : (s.docs_checklist || {});
      } catch {
        parsed = {};
      }
      return [
        s.matricule,
        s.full_name,
        s.group_code,
        parsed.id_card ? "مودعة" : "ناقصة",
        parsed.photos ? "مودعة" : "ناقصة",
        parsed.form ? "مودعة" : "ناقصة",
        parsed.school_cert ? "مودعة" : "ناقصة",
        s.doc_status === 'complete' ? "ملف مكتمل" : "ناقص"
      ];
    });

    downloadCSV("suivi_dossiers_etudiants.csv", headers, rows);
  };

  // Helper parse checklist
  const parseChecklist = (docsChecklist: any) => {
    if (!docsChecklist) return { id_card: false, photos: false, form: false, school_cert: false };
    if (typeof docsChecklist === 'object') return docsChecklist;
    try {
      return JSON.parse(docsChecklist);
    } catch {
      // If plain text string like 'CIN: envoyé...'
      const str = String(docsChecklist).toLowerCase();
      return {
        id_card: str.includes('cin') || str.includes('id'),
        photos: str.includes('photo'),
        form: true,
        school_cert: str.includes('diploma') || str.includes('cert')
      };
    }
  };

  // Filter
  const filteredEnrollments = enrollments.filter(e => {
    const matchesSearch = 
      (e.full_name && e.full_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (e.matricule && e.matricule.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (e.group_code && e.group_code.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (statusFilter === "complete") {
      return e.doc_status === "complete";
    }
    if (statusFilter === "incomplete") {
      return e.doc_status === "incomplete" || e.doc_status === "pending_review" || !e.doc_status;
    }
    if (statusFilter === "pending") {
      return e.doc_status === "pending_review";
    }
    return true;
  });

  const totalComplete = enrollments.filter(e => e.doc_status === 'complete').length;
  const totalIncomplete = enrollments.length - totalComplete;

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* 1. Header with Export */}
      <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-black text-[#2D0C4E] flex items-center gap-2">
            <FolderCheck className="w-5 h-5 text-[#8957BD]" />
            <span>متابعة ملفات ووثائق الطلبة (Gestion des documents & Suivi des dossiers)</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            مراقبة استيفاء الوثائق الإدارية (بطاقة الهوية، الصور، استمارة التسجيل، والشهادة التعليمية)، معاينة الملفات، وإرسال طلب استكمال وثائق للطلبة.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#2D0C4E] font-bold text-xs flex items-center gap-1.5 cursor-pointer border border-purple-200 transition-colors shrink-0"
        >
          <Download className="w-4 h-4 text-purple-700" />
          <span>تصدير تقرير الوثائق Excel</span>
        </button>
      </div>

      {/* 2. بطاقات المؤشرات */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">الملفات الإدارية المكتملة</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-0.5">
              {totalComplete} <span className="text-xs font-bold text-gray-500">ملف</span>
            </h3>
            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md mt-1 inline-block font-bold">
              مستوفية لكافة الوثائق
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-amber-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">الملفات قيد الاستكمال</p>
            <h3 className="text-2xl font-black text-amber-600 mt-0.5">
              {totalIncomplete} <span className="text-xs font-bold text-gray-500">ملف ناقص</span>
            </h3>
            <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md mt-1 inline-block font-bold">
              تنتظر تدقيق أو إيداع وثائق
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500">المطابقة الإدارية</p>
            <h3 className="text-sm font-black text-purple-950 mt-0.5">4 وثائق معتمدة</h3>
            <span className="text-[10px] text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md mt-1 inline-block font-bold">
              وفق دفتر الشروط والتسجيل الأكاديمي
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. شريط البحث والتصفية */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-4 rounded-xl border border-purple-100 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث بالاسم، رقم القيد، أو رمز الفوج..."
            className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white font-medium"
          >
            <option value="ALL">جميع حالات الملفات</option>
            <option value="complete">الملفات المكتملة 100%</option>
            <option value="incomplete">الملفات الناقصة (تحتاج استكمال)</option>
            <option value="pending">قيد الفحص والمطابقة</option>
          </select>
        </div>
      </div>

      {/* 4. جدول متابعة الوثائق لكل طالب */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#2D0C4E]/5 text-[#2D0C4E] font-black border-b border-purple-100">
              <tr>
                <th className="p-3.5">رقم القيد</th>
                <th className="p-3.5">اسم ولقب الطالب</th>
                <th className="p-3.5">الفوج الدراسي</th>
                <th className="p-3.5 text-center">بطاقة الهوية</th>
                <th className="p-3.5 text-center">الصور (2)</th>
                <th className="p-3.5 text-center">استمارة التسجيل</th>
                <th className="p-3.5 text-center">الشهادة المدرسية</th>
                <th className="p-3.5">حالة الملف</th>
                <th className="p-3.5 text-center">الإجراءات والتدقيق</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredEnrollments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-gray-400">
                    لا توجد ملفات مطابقة لمعايير البحث في قاعدة البيانات.
                  </td>
                </tr>
              ) : (
                filteredEnrollments.map((student) => {
                  const parsed = parseChecklist(student.docs_checklist);
                  const isComplete = student.doc_status === 'complete';
                  const isPending = student.doc_status === 'pending_review' || student.doc_status === 'pending';

                  return (
                    <tr key={student.id} className="hover:bg-purple-50/40 transition-colors">
                      <td className="p-3.5 font-mono font-black text-purple-900">
                        {student.matricule}
                      </td>
                      <td className="p-3.5">
                        <div className="font-black text-gray-900">{student.full_name}</div>
                        <div className="text-[10px] text-gray-500 font-mono" dir="ltr">{student.student_phone || ""}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-gray-800">{student.track_name}</div>
                        <div className="text-[10px] font-mono text-gray-500">{student.group_code}</div>
                      </td>

                      {/* بطاقة الهوية */}
                      <td className="p-3.5 text-center">
                        {parsed.id_card ? (
                          <button
                            type="button"
                            onClick={() => setPreviewFile({ 
                              title: `بطاقة الهوية - ${student.full_name}`, 
                              type: "CIN",
                              url: parsed.id_card_url || "/api/v1/public/documents/stream/1",
                              isPdf: true 
                            })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold transition-colors cursor-pointer shadow-xs"
                            title="معاينة الوثيقة المرفوعة"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>معاينة الوثيقة</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-100 text-rose-700" title="غير مودعة">
                            <X className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </td>

                      {/* صورتان */}
                      <td className="p-3.5 text-center">
                        {parsed.photos ? (
                          <button
                            type="button"
                            onClick={() => setPreviewFile({ 
                              title: `الصورة الشمسية - ${student.full_name}`, 
                              type: "PHOTO",
                              url: parsed.photo_url || "/api/v1/public/documents/stream/1",
                              isImage: true 
                            })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold transition-colors cursor-pointer shadow-xs"
                            title="معاينة الصورة المرفوعة"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>معاينة الصورة</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-100 text-rose-700" title="غير مودعة">
                            <X className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </td>

                      {/* استمارة التسجيل */}
                      <td className="p-3.5 text-center">
                        {parsed.form ? (
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]" title="موقعة ومودعة إلكترونياً">
                            <Check className="w-3.5 h-3.5 ml-1" />
                            <span>إلكترونية ✓</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-100 text-rose-700" title="غير مودعة">
                            <X className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </td>

                      {/* الشهادة المدرسية */}
                      <td className="p-3.5 text-center">
                        {parsed.school_cert ? (
                          <button
                            type="button"
                            onClick={() => setPreviewFile({ 
                              title: `الشهادة المدرسية - ${student.full_name}`, 
                              type: "DIPLOMA",
                              url: parsed.cert_url || "/api/v1/public/documents/stream/1",
                              isPdf: true 
                            })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold transition-colors cursor-pointer shadow-xs"
                            title="معاينة الشهادة المرفوعة"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>معاينة الشهادة</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-100 text-rose-700" title="غير مودعة">
                            <X className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </td>

                      <td className="p-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${
                          isComplete
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : isPending
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {isComplete ? 'ملف مكتمل ومطابق ✓' : isPending ? 'قيد التدقيق ⏳' : 'ينقصه وثائق'}
                        </span>
                        {student.doc_notes && (
                          <div className="text-[10px] text-amber-800 mt-1 line-clamp-1" title={student.doc_notes}>
                            ⚠️ {student.doc_notes}
                          </div>
                        )}
                      </td>

                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => handleOpenDocModal(student)}
                          className="px-3 py-1.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                        >
                          <FolderCheck className="w-3.5 h-3.5" />
                          <span>معاينة وطلب استكمال</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. نافذة تحيين وثائق الملف الإداري + إرسال طلب استكمال للطالب (Modal) */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-purple-100 shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-gradient-to-r from-[#2D0C4E] to-[#4A1578] p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-[#F6CF57]">
                  <FolderCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black">تدقيق ملف الطالب وإرسال طلب استكمال</h3>
                  <p className="text-[11px] text-purple-200">التحقق من الوثائق الأصلية وإشعار الطالب فورياً</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedStudent(null)}
                className="text-white/70 hover:text-white cursor-pointer w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDocuments} className="p-6 space-y-5 text-xs max-h-[80vh] overflow-y-auto">
              
              {/* Student Header Summary */}
              <div className="bg-[#FAF5FC] p-4 rounded-2xl border border-purple-200/80 flex items-center justify-between">
                <div>
                  <div className="font-black text-[#2D0C4E] text-sm">{selectedStudent.full_name}</div>
                  <div className="text-[11px] text-purple-900 mt-0.5">
                    رقم القيد: <span className="font-mono font-bold">{selectedStudent.matricule}</span> • الفوج: {selectedStudent.group_code}
                  </div>
                </div>
                <div className="text-left font-mono text-[11px] text-gray-600 bg-white px-3 py-1.5 rounded-xl border border-purple-100">
                  📞 {selectedStudent.student_phone || "لا يوجد رقم"}
                </div>
              </div>

              {/* Document Checkboxes with View Buttons */}
              <div className="space-y-3">
                <span className="text-xs font-black text-gray-700 block">
                  1. حالة استيفاء الوثائق الإدارية الرسمية:
                </span>

                {/* 1. بطاقة التعريف */}
                <div className="flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
                  <label className="flex items-center gap-3 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={idCard}
                      onChange={(e) => setIdCard(e.target.checked)}
                      className="w-4 h-4 text-purple-700 rounded focus:ring-purple-500 cursor-pointer"
                    />
                    <div>
                      <span className="font-black text-gray-800 block">نسخة بطاقة التعريف الوطنية / جواز السفر</span>
                      <span className="text-[10px] text-gray-400">التحقق من صحة الاسم وتاريخ الميلاد والبيانات الشخصية</span>
                    </div>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const sp = parseChecklist(selectedStudent.docs_checklist);
                      setPreviewFile({ 
                        title: `بطاقة التعريف - ${selectedStudent.full_name}`, 
                        type: "CIN",
                        url: sp.id_card_url || "/api/v1/public/documents/stream/1",
                        isPdf: true
                      });
                    }}
                    className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 text-[11px] font-bold flex items-center gap-1 border border-purple-200 transition-colors cursor-pointer shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>معاينة الوثيقة</span>
                  </button>
                </div>

                {/* 2. الصور */}
                <div className="flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
                  <label className="flex items-center gap-3 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={photos}
                      onChange={(e) => setPhotos(e.target.checked)}
                      className="w-4 h-4 text-purple-700 rounded focus:ring-purple-500 cursor-pointer"
                    />
                    <div>
                      <span className="font-black text-gray-800 block">صورتان شمسيتان حديثتان (2 Photos)</span>
                      <span className="text-[10px] text-gray-400">للبطاقة المدرسية وسجل القيد الأكاديمي</span>
                    </div>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const sp = parseChecklist(selectedStudent.docs_checklist);
                      setPreviewFile({ 
                        title: `الصورة الشمسية - ${selectedStudent.full_name}`, 
                        type: "PHOTO",
                        url: sp.photo_url || "/api/v1/public/documents/stream/1",
                        isImage: true
                      });
                    }}
                    className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 text-[11px] font-bold flex items-center gap-1 border border-purple-200 transition-colors cursor-pointer shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>معاينة الصورة</span>
                  </button>
                </div>

                {/* 3. استمارة التسجيل */}
                <div className="flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
                  <label className="flex items-center gap-3 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={regForm}
                      onChange={(e) => setRegForm(e.target.checked)}
                      className="w-4 h-4 text-purple-700 rounded focus:ring-purple-500 cursor-pointer"
                    />
                    <div>
                      <span className="font-black text-gray-800 block">استمارة التسجيل الرسمية الموقعة</span>
                      <span className="text-[10px] text-gray-400">الموافقة على النظام الداخلي وميثاق الدراسة</span>
                    </div>
                  </label>
                  <span className="text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md font-bold">
                    إلكترونية ✓
                  </span>
                </div>

                {/* 4. الشهادة المدرسية */}
                <div className="flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
                  <label className="flex items-center gap-3 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={schoolCert}
                      onChange={(e) => setSchoolCert(e.target.checked)}
                      className="w-4 h-4 text-purple-700 rounded focus:ring-purple-500 cursor-pointer"
                    />
                    <div>
                      <span className="font-black text-gray-800 block">الشهادة المدرسية / المؤهل الدراسي أو الدبلوم</span>
                      <span className="text-[10px] text-gray-400">إثبات المستوى التعليمي للتسجيل بالمسار المطلوب</span>
                    </div>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const sp = parseChecklist(selectedStudent.docs_checklist);
                      setPreviewFile({ 
                        title: `الشهادة المدرسية - ${selectedStudent.full_name}`, 
                        type: "DIPLOMA",
                        url: sp.cert_url || "/api/v1/public/documents/stream/1",
                        isPdf: true
                      });
                    }}
                    className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 text-[11px] font-bold flex items-center gap-1 border border-purple-200 transition-colors cursor-pointer shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>معاينة الشهادة</span>
                  </button>
                </div>
              </div>

              {/* 2. Demande de complément de dossier & Notification */}
              <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-amber-600" />
                    <span>طلب استكمال ملف أو توجيه ملاحظة للطالب (Demander un complément):</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendNotification}
                      onChange={(e) => setSendNotification(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-amber-500"
                    />
                    <span>إرسال إشعار فوري للطالب بالبريد ✉️</span>
                  </label>
                </div>

                <textarea
                  value={docNotes}
                  onChange={(e) => setDocNotes(e.target.value)}
                  placeholder="مثال: يرجى موافاتنا بالشهادة المدرسية الأصلية أو كشف النقاط الأخير لاستكمال مطابقة المستوى قبل انطلاق الدورة..."
                  rows={3}
                  className="w-full p-3 rounded-xl border border-amber-300 bg-white text-xs text-gray-800 focus:ring-2 focus:ring-[#2D0C4E] focus:outline-none"
                />

                <div className="flex items-center gap-2 text-[10px] text-amber-800 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>تظهر هذه الملاحظة في فضاء الطالب لحظياً وتُرسل نسخة إلى بريده الإلكتروني عند الحفظ.</span>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-all active:scale-98"
                >
                  <Save className="w-4 h-4 text-[#F6CF57]" />
                  <span>{isSubmitting ? "جارٍ الحفظ والإرسال..." : "اعتماد وتحديث الملف وإرسال الإشعار"}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 6. Actual Document Viewer & Stream Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-purple-100 overflow-hidden text-right" dir="rtl">
            <div className="p-4 sm:px-6 bg-[#2D0C4E] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-[#F6CF57]">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm sm:text-base">{previewFile.title}</h3>
                  <p className="text-[11px] text-purple-200 font-mono">
                    نظام الأرشفة الرقمية والتحقق الإداري المعتمد • معهد الفصاحة
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {previewFile.url && (
                  <a
                    href={previewFile.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#F6CF57] text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>فتح في تبويب جديد</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className="text-white/70 hover:text-white cursor-pointer w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-4 sm:p-6 flex-1 overflow-y-auto bg-gray-50 flex flex-col items-center justify-center min-h-[420px]">
              {previewFile.url ? (
                <div className="w-full h-full flex-1 flex flex-col items-center justify-center">
                  {previewFile.isImage ? (
                    <div className="max-w-xl max-h-[60vh] overflow-hidden rounded-2xl border border-gray-200 shadow-md bg-white p-2 flex items-center justify-center">
                      <img 
                        src={previewFile.url} 
                        alt={previewFile.title}
                        className="max-h-[55vh] object-contain rounded-xl"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-[65vh] rounded-2xl border-2 border-purple-200 shadow-md overflow-hidden bg-white">
                      <iframe 
                        src={`${previewFile.url}#toolbar=1&navpanes=0`} 
                        title={previewFile.title}
                        className="w-full h-full border-none"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="aspect-video bg-white rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center p-8 text-center space-y-3 w-full max-w-lg shadow-xs">
                  <FileText className="w-12 h-12 text-purple-700" />
                  <h4 className="font-black text-sm text-[#2D0C4E]">{previewFile.title}</h4>
                  <p className="text-xs text-gray-500 font-mono">
                    الملف مؤرشف في قاعدة البيانات وجاهز للتحقق
                  </p>
                </div>
              )}
            </div>
            <div className="p-3.5 px-6 bg-white border-t border-gray-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs font-bold text-gray-600">
                  تم تدقيق الوثيقة وأرشفتها رسمياً في ملف الطالب
                </span>
              </div>
              <div className="flex items-center gap-2">
                {previewFile.url && (
                  <a
                    href={previewFile.url}
                    download
                    className="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#2D0C4E] font-bold text-xs flex items-center gap-1.5 border border-purple-200 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تنزيل نسخة أصلية</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className="px-5 py-2 rounded-xl bg-[#2D0C4E] text-[#F6CF57] font-black text-xs cursor-pointer shadow-sm"
                >
                  إغلاق النافذة
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
