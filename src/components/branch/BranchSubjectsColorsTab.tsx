"use client";

import React, { useState, useEffect } from "react";
import { 
  Palette, 
  Sparkles, 
  CheckCircle2, 
  Save, 
  Building2, 
  Check, 
  RefreshCw,
  Plus,
  Trash2,
  Edit3,
  X
} from "lucide-react";
import { useBranchContext } from "@/lib/useBranchContext";
import { getAuthHeaders } from "@/lib/security";

export interface SubjectColorConfig {
  code: string;
  nameAr: string;
  color: string;
  bgClass?: string;
  badgeClass?: string;
}

const COLOR_SWATCHES = [
  { name: "أزرق سماوي", hex: "#0284c7" },
  { name: "بنفسجي ملكي", hex: "#7c3aed" },
  { name: "أخضر زمردي", hex: "#059669" },
  { name: "كهرماني ذهبي", hex: "#d97706" },
  { name: "أحمر قرمزي", hex: "#dc2626" },
  { name: "نيلي داكن", hex: "#4338ca" },
  { name: "تيل / فيروزي", hex: "#0d9488" },
  { name: "وردي أنيق", hex: "#e11d48" },
  { name: "برتقالي مشرق", hex: "#ea580c" },
  { name: "أزرق كحلي", hex: "#1e3a8a" },
  { name: "رمادي فحمي", hex: "#334155" },
];

export const BranchSubjectsColorsTab: React.FC = () => {
  const { branch } = useBranchContext();
  const [subjects, setSubjects] = useState<SubjectColorConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<SubjectColorConfig | null>(null);

  // Add Form state
  const [newNameAr, setNewNameAr] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newColorHex, setNewColorHex] = useState("#0284c7");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchColors = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/v1/branch-portal/subject-colors", {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setSubjects(data);
      }
    } catch {
      showToast("تعذر تحميل ألوان المواد من الخادم.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColors();
  }, []);

  const saveToDatabase = async (updatedList: SubjectColorConfig[]) => {
    try {
      setSaving(true);
      const res = await fetch("/api/v1/branch-portal/subject-colors", {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify(updatedList),
      });

      if (res.ok) {
        setSubjects(updatedList);
        showToast("تم تحديث وحفظ ألوان وتصنيفات المواد في قاعدة البيانات بنجاح! 🎨");
      } else {
        showToast("تعذر حفظ الألوان بقاعدة البيانات.");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم.");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNameAr.trim() || !newCode.trim()) return;

    const codeClean = newCode.trim().toLowerCase().replace(/\s+/g, "_");
    const exists = subjects.some((s) => s.code === codeClean);
    if (exists) {
      alert("رمز المادة أو المسار موجود مسبقاً، يرجى اختيار رمز فريد.");
      return;
    }

    const newSubject: SubjectColorConfig = {
      code: codeClean,
      nameAr: newNameAr.trim(),
      color: newColorHex,
      bgClass: "border-purple-500/40 bg-purple-950/40 text-purple-100",
      badgeClass: "bg-purple-600 text-white",
    };

    const updated = [...subjects, newSubject];
    await saveToDatabase(updated);
    setIsAddModalOpen(false);
    setNewNameAr("");
    setNewCode("");
    setNewColorHex("#0284c7");
  };

  const handleUpdateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject) return;

    const updated = subjects.map((s) => (s.code === editingSubject.code ? editingSubject : s));
    await saveToDatabase(updated);
    setEditingSubject(null);
  };

  const handleDeleteSubject = async (code: string, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف تصنيف ومسار "${name}" من قاعدة البيانات؟`)) return;

    const updated = subjects.filter((s) => s.code !== code);
    await saveToDatabase(updated);
  };

  const handleDirectColorChange = (code: string, hexColor: string) => {
    const updated = subjects.map((s) => (s.code === code ? { ...s, color: hexColor } : s));
    setSubjects(updated);
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2.5 border border-[#F6CF57] animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-purple-700" />
              <span>نظام التمييز البصري واللوني للمواد</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
              مربوط بقاعدة البيانات الحية
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            تخصيص ألوان وتصنيفات المواد (Color Palette & Tracks)
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            إمكانية إضافة مسارات جديدة، واختيار لون المادة بحرية عبر لوحة الألوان (Color Palette)، وتعديل أو حذف أي مادة بالداتابايز.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#2D0C4E] font-black text-xs flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4 text-purple-800" />
            <span>إضافة مادة / مسار جديد</span>
          </button>

          <button
            type="button"
            onClick={() => saveToDatabase(subjects)}
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-2 transition-all disabled:opacity-60"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin text-[#F6CF57]" /> : <Save className="w-4 h-4 text-[#F6CF57]" />}
            <span>حفظ جميع الألوان في الداتابايز</span>
          </button>
        </div>
      </div>

      {/* 2. Subjects Color Mapping Grid */}
      {loading ? (
        <div className="p-12 text-center text-sm font-bold text-purple-900 bg-white rounded-3xl border border-purple-100">
          جاري تحميل التصنيفات اللونية من قاعدة البيانات...
        </div>
      ) : subjects.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-purple-100 space-y-3">
          <Palette className="w-12 h-12 text-gray-300 mx-auto" />
          <h4 className="font-black text-[#2D0C4E] text-base">لا توجد مواد مسجلة حالياً</h4>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            انقر على زر &quot;إضافة مادة / مسار جديد&quot; لبدء تهيئة الهوية البصرية.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {subjects.map((subj) => {
            const isHex = subj.color && subj.color.startsWith("#");
            const activeColor = isHex ? subj.color : "#7c3aed";

            return (
              <div
                key={subj.code}
                className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-4 flex flex-col justify-between hover:border-purple-300 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-purple-50">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: activeColor }}
                      />
                      <span className="font-black text-[#2D0C4E] text-sm">{subj.nameAr}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingSubject(subj)}
                        className="p-1.5 rounded-lg text-gray-500 hover:bg-purple-50 hover:text-purple-700 cursor-pointer transition-colors"
                        title="تعديل اسم أو لون المادة"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteSubject(subj.code, subj.nameAr)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer transition-colors"
                        title="حذف المادة من الداتابايز"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* معاينة شارة المادة باللون الفعلي */}
                  <div className="my-3">
                    <span className="text-[11px] font-bold text-gray-400 block mb-1">
                      معاينة الهوية البصرية (Live Preview):
                    </span>
                    <div
                      className="p-3 rounded-2xl border text-xs font-black flex items-center justify-between shadow-2xs"
                      style={{
                        borderColor: `${activeColor}80`,
                        backgroundColor: `${activeColor}15`,
                        color: "#2D0C4E",
                      }}
                    >
                      <span>{subj.nameAr}</span>
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[10px] text-white font-mono uppercase"
                        style={{ backgroundColor: activeColor }}
                      >
                        {subj.code}
                      </span>
                    </div>
                  </div>

                  {/* لوحة الألوان السريعة + Color Picker */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-bold text-gray-600">
                        اختيار لون المادة (Color Palette):
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-gray-400">{activeColor}</span>
                        <input
                          type="color"
                          value={activeColor}
                          onChange={(e) => handleDirectColorChange(subj.code, e.target.value)}
                          className="w-6 h-6 rounded-lg border-0 cursor-pointer p-0"
                          title="اختر أي لون مخصص"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {COLOR_SWATCHES.map((swatch) => (
                        <button
                          key={swatch.hex}
                          type="button"
                          onClick={() => handleDirectColorChange(subj.code, swatch.hex)}
                          className={`w-5 h-5 rounded-full border transition-all cursor-pointer ${
                            activeColor === swatch.hex ? "scale-125 border-black shadow-xs ring-2 ring-purple-300" : "border-white/50 hover:scale-110"
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                          title={swatch.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-purple-50 text-[10px] text-gray-400 font-mono flex items-center justify-between">
                  <span>الرمز: {subj.code}</span>
                  <span className="text-emerald-700 font-bold">جاهز للحفظ</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Modal: إضافة مادة / مسار جديد */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in" dir="rtl">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-7 border border-purple-100 space-y-4 text-right">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <h3 className="text-base font-black text-[#2D0C4E]">
                إضافة مسار أو مادة جديدة بالداتابايز
              </h3>
            </div>

            <form onSubmit={handleCreateSubject} className="space-y-4 text-xs font-bold text-gray-700">
              <div>
                <label className="block mb-1 text-gray-800">
                  اسم المادة / المسار بالعربية:
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: اللغة الصينية، اللغة الروسية..."
                  value={newNameAr}
                  onChange={(e) => setNewNameAr(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 font-bold outline-none focus:border-purple-600 focus:bg-white text-right"
                />
              </div>

              <div>
                <label className="block mb-1 text-gray-800">
                  الرمز البرمجي للمادة (Code بالإنجليزية):
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: chinese, russian, math..."
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold outline-none focus:border-purple-600 focus:bg-white text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-gray-800">لون المادة (Color Palette):</label>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-gray-400">{newColorHex}</span>
                    <input
                      type="color"
                      value={newColorHex}
                      onChange={(e) => setNewColorHex(e.target.value)}
                      className="w-7 h-7 rounded-lg border-0 cursor-pointer p-0"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {COLOR_SWATCHES.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setNewColorHex(swatch.hex)}
                      className={`w-6 h-6 rounded-full border transition-all cursor-pointer ${
                        newColorHex === swatch.hex ? "scale-120 border-black ring-2 ring-purple-300" : "border-white/50"
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                      title={swatch.name}
                    />
                  ))}
                </div>
              </div>

              {/* معاينة الشارة */}
              <div
                className="p-3 rounded-2xl border text-xs font-black flex items-center justify-between"
                style={{
                  borderColor: `${newColorHex}80`,
                  backgroundColor: `${newColorHex}15`,
                  color: "#2D0C4E",
                }}
              >
                <span>{newNameAr || "اسم المادة"}</span>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10px] text-white font-mono uppercase"
                  style={{ backgroundColor: newColorHex }}
                >
                  {newCode || "CODE"}
                </span>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] disabled:opacity-60 text-[#F6CF57] font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>تثبيت وإضافة المادة في قاعدة البيانات</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Modal: تعديل مادة موجودة */}
      {editingSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in" dir="rtl">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-7 border border-purple-100 space-y-4 text-right">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <button
                type="button"
                onClick={() => setEditingSubject(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <h3 className="text-base font-black text-[#2D0C4E]">
                تعديل المادة: {editingSubject.nameAr}
              </h3>
            </div>

            <form onSubmit={handleUpdateSubject} className="space-y-4 text-xs font-bold text-gray-700">
              <div>
                <label className="block mb-1 text-gray-800">
                  اسم المادة بالعربية:
                </label>
                <input
                  type="text"
                  required
                  value={editingSubject.nameAr}
                  onChange={(e) => setEditingSubject({ ...editingSubject, nameAr: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 font-bold outline-none focus:border-purple-600 focus:bg-white text-right"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-gray-800">اختيار اللون الجديد (Palette):</label>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-gray-400">{editingSubject.color}</span>
                    <input
                      type="color"
                      value={editingSubject.color.startsWith("#") ? editingSubject.color : "#7c3aed"}
                      onChange={(e) => setEditingSubject({ ...editingSubject, color: e.target.value })}
                      className="w-7 h-7 rounded-lg border-0 cursor-pointer p-0"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {COLOR_SWATCHES.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setEditingSubject({ ...editingSubject, color: swatch.hex })}
                      className={`w-6 h-6 rounded-full border transition-all cursor-pointer ${
                        editingSubject.color === swatch.hex ? "scale-120 border-black ring-2 ring-purple-300" : "border-white/50"
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                      title={swatch.name}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] disabled:opacity-60 text-[#F6CF57] font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>حفظ التعديلات في قاعدة البيانات</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
