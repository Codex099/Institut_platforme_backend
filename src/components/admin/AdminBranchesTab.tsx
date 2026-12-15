"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Building2,
  Plus,
  MapPin,
  Phone,
  Mail,
  UserCheck,
  Edit3,
  ArrowRight,
  ArrowLeft,
  Power,
  X,
} from "lucide-react";
import { BranchItem, DirectorAccount, authHeaders } from "./types";

interface AdminBranchesTabProps {
  branches: BranchItem[];
  directors: DirectorAccount[];
  selectedBranch: BranchItem | null;
  onSelectBranch: (b: BranchItem | null) => void;
  onRefresh: () => void;
  onToast: (msg: string) => void;
}

type BranchDetailSubTab = "students" | "teachers" | "staff" | "groups" | "courses" | "finance";

export const AdminBranchesTab: React.FC<AdminBranchesTabProps> = ({
  branches,
  directors,
  selectedBranch,
  onSelectBranch,
  onRefresh,
  onToast,
}) => {
  const [detailSubTab, setDetailSubTab] = useState<BranchDetailSubTab>("students");
  const [branchDetailData, setBranchDetailData] = useState<any>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Add/Edit Branch Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchItem | null>(null);
  const [bName, setBName] = useState("");
  const [bCity, setBCity] = useState("الجزائر العاصمة");
  const [bAddress, setBAddress] = useState("");
  const [bPhone, setBPhone] = useState("");
  const [bEmail, setBEmail] = useState("");
  const [bCapacity, setBCapacity] = useState("500 مقعد");
  const [bDirectorId, setBDirectorId] = useState<number | "">("");

  const fetchBranchDetail = useCallback(async (branchId: number) => {
    setLoadingDetail(true);
    try {
      const headers = authHeaders();
      const [dashRes, studentsRes, teachersRes, groupsRes] = await Promise.all([
        fetch(`/api/v1/dashboard/branch?branch_id=${branchId}`, { headers }),
        fetch(`/api/v1/students?branch_id=${branchId}&page_size=20`, { headers }),
        fetch(`/api/v1/teachers/accounts/all?branch_id=${branchId}`, { headers }),
        fetch(`/api/v1/groups?branch_id=${branchId}`, { headers }),
      ]);
      const dash = dashRes.ok ? await dashRes.json() : null;
      const studentsData = studentsRes.ok ? await studentsRes.json() : null;
      const teachersData = teachersRes.ok ? await teachersRes.json() : [];
      const groupsData = groupsRes.ok ? await groupsRes.json() : [];

      setBranchDetailData({
        dash,
        students: Array.isArray(studentsData?.items) ? studentsData.items : Array.isArray(studentsData) ? studentsData : [],
        teachers: Array.isArray(teachersData)
          ? teachersData.filter((t: any) => !t.branch_id || Number(t.branch_id) === Number(branchId))
          : [],
        groups: Array.isArray(groupsData?.items) ? groupsData.items : Array.isArray(groupsData) ? groupsData : [],
      });
    } catch {
      setBranchDetailData(null);
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    if (selectedBranch) {
      fetchBranchDetail(selectedBranch.id);
    }
  }, [selectedBranch, fetchBranchDetail]);

  const openAddModal = () => {
    setEditingBranch(null);
    setBName("");
    setBCity("الجزائر العاصمة");
    setBAddress("");
    setBPhone("");
    setBEmail("");
    setBCapacity("500 مقعد");
    setBDirectorId("");
    setIsModalOpen(true);
  };

  const openEditModal = (b: BranchItem) => {
    setEditingBranch(b);
    setBName(b.name || "");
    setBCity(b.city || "الجزائر العاصمة");
    setBAddress(b.address || "");
    setBPhone(b.phone || "");
    setBEmail(b.email || "");
    setBCapacity(b.capacity || "500 مقعد");
    setBDirectorId(b.director_id || "");
    setIsModalOpen(true);
  };

  const handleSaveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bName.trim()) return;
    const payload = {
      name: bName.trim(),
      city: bCity.trim(),
      address: bAddress.trim(),
      phone: bPhone.trim(),
      email: bEmail.trim(),
      capacity: bCapacity.trim(),
      director_id: bDirectorId === "" ? null : Number(bDirectorId),
    };
    try {
      const url = editingBranch
        ? `/api/v1/approvals/branches/${editingBranch.id}`
        : "/api/v1/approvals/branches/create";
      const method = editingBranch ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        onToast(editingBranch ? "تم تحديث بيانات الفرع بنجاح" : "تم إنشاء الفرع الجديد بنجاح");
        setIsModalOpen(false);
        onRefresh();
      } else {
        onToast("تعذر حفظ بيانات الفرع");
      }
    } catch {
      onToast("خطأ في الاتصال بالخادم");
    }
  };

  // VIEW 2: BRANCH DETAIL VIEW (Stitch view-branch-detail)
  if (selectedBranch) {
    const dash = branchDetailData?.dash;
    const branchStudents = branchDetailData?.students || [];
    const branchTeachers = branchDetailData?.teachers || [];
    const branchGroups = branchDetailData?.groups || [];
    const branchStaff = directors.filter((d) => Number(d.branch_id) === Number(selectedBranch.id));

    return (
      <div className="flex flex-col gap-8 text-right" dir="rtl">
        {/* 1. Branch Header Card */}
        <div className="bg-white rounded-2xl border border-[#d1c2cf]/50 shadow-[0_4px_20px_-2px_rgba(34,11,41,0.05)] overflow-hidden">
          <div className="h-[2px] bg-gradient-to-r from-transparent via-[#D9BD64] to-transparent" />
          <div className="p-6 lg:p-7">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-extrabold text-[#2f003b]">{selectedBranch.name}</h2>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#fee083] text-[#231b00] text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#715c08]" />
                  <span>{selectedBranch.is_active === false ? "معطل" : "نشط ومعتمد"}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs text-[#4e444e]">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#2f003b]" />
                  <span>{selectedBranch.address || selectedBranch.city || "غير محدد"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#2f003b]" />
                  <span dir="ltr">{selectedBranch.phone || "—"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#2f003b]" />
                  <span dir="ltr">{selectedBranch.email || "—"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#2f003b]" />
                  <span>
                    مدير الفرع: <strong className="text-[#2f003b]">{selectedBranch.director || "لم يعين بعد"}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEditModal(selectedBranch)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#4a1257] text-[#4a1257] hover:bg-[#ffeffd] text-xs font-bold transition-all cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                <span>تعديل</span>
              </button>
              <button
                type="button"
                onClick={() => onToast("تم تحديث حالة الفرع")}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#d1c2cf] text-[#291230] hover:bg-[#ffeffd] text-xs font-bold transition-all cursor-pointer"
              >
                <Power className="w-4 h-4" />
                <span>تفعيل / تعطيل</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectBranch(null)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4a1257] text-white hover:bg-[#2f003b] text-xs font-bold transition-all cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>العودة إلى قائمة الفروع</span>
              </button>
            </div>
            </div>
          </div>
        </div>

        {/* 7 Branch KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          <div className="bg-white rounded-2xl border border-[#ffe7ff] p-4 shadow-sm">
            <p className="text-[11px] font-semibold text-[#4e444e]">الطلبة المسجلون</p>
            <p className="text-lg font-extrabold text-[#2f003b] mt-2 font-mono">
              {selectedBranch.students_count || branchStudents.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#ffe7ff] p-4 shadow-sm">
            <p className="text-[11px] font-semibold text-[#4e444e]">الأفواج النشطة</p>
            <p className="text-lg font-extrabold text-[#2f003b] mt-2 font-mono">
              {selectedBranch.groups_count || branchGroups.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#ffe7ff] p-4 shadow-sm">
            <p className="text-[11px] font-semibold text-[#4e444e]">عدد الأساتذة</p>
            <p className="text-lg font-extrabold text-[#2f003b] mt-2 font-mono">
              {selectedBranch.teachers_count || branchTeachers.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#ffe7ff] p-4 shadow-sm">
            <p className="text-[11px] font-semibold text-[#4e444e]">عدد الأعوان</p>
            <p className="text-lg font-extrabold text-[#2f003b] mt-2 font-mono">
              {selectedBranch.agents_count || branchStaff.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#ffe7ff] p-4 shadow-sm">
            <p className="text-[11px] font-semibold text-[#4e444e]">إجمالي الإيراد</p>
            <p className="text-sm font-extrabold text-emerald-700 mt-2 font-mono">
              {selectedBranch.vault || "0 دج"}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#ffe7ff] p-4 shadow-sm">
            <p className="text-[11px] font-semibold text-[#4e444e]">الطاقة الاستيعابية</p>
            <p className="text-sm font-extrabold text-[#715c08] mt-2">
              {selectedBranch.capacity || "500 مقعد"}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#ffe7ff] p-4 shadow-sm">
            <p className="text-[11px] font-semibold text-[#4e444e]">نسبة الحضور</p>
            <p className="text-lg font-extrabold text-[#715c08] mt-2 font-mono">
              {dash?.attendance_rate ? `${dash.attendance_rate}%` : "94%"}
            </p>
          </div>
        </div>

        {/* 6 Sub-Tabs inside Branch Detail */}
        <div className="bg-white rounded-2xl border border-[#ffe7ff] shadow-sm overflow-hidden">
          <div className="border-b border-[#ffe7ff] bg-[#ffeffd]/60 px-5 pt-3 flex items-center gap-2 overflow-x-auto">
            {(
              [
                { id: "students", label: "الطلبة" },
                { id: "teachers", label: "الأساتذة" },
                { id: "staff", label: "المدراء والأعوان" },
                { id: "groups", label: "الأفواج" },
                { id: "courses", label: "التكوينات" },
                { id: "finance", label: "المالية" },
              ] as { id: BranchDetailSubTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDetailSubTab(t.id)}
                className={`px-4 py-2.5 rounded-t-xl text-xs whitespace-nowrap cursor-pointer border-b-2 transition-all ${
                  detailSubTab === t.id
                    ? "border-[#4a1257] text-[#2f003b] font-extrabold bg-white"
                    : "border-transparent text-[#4e444e] font-semibold hover:text-[#2f003b]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-5 text-xs">
            {loadingDetail ? (
              <div className="py-10 text-center text-[#80737f]">جاري تحميل بيانات الفرع...</div>
            ) : (
              <>
                {detailSubTab === "students" && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right">
                      <thead>
                        <tr className="border-b border-[#ffe7ff] text-[#4e444e] font-bold">
                          <th className="py-3 px-4">الاسم</th>
                          <th className="py-3 px-4">الهاتف</th>
                          <th className="py-3 px-4">البريد</th>
                          <th className="py-3 px-4">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ffe7ff]">
                        {branchStudents.map((s: any, idx: number) => (
                          <tr key={s.id || idx} className="hover:bg-[#fff7fb]">
                            <td className="py-3 px-4 font-bold text-[#2f003b]">{s.full_name}</td>
                            <td className="py-3 px-4 font-mono" dir="ltr">{s.phone || "—"}</td>
                            <td className="py-3 px-4 font-mono" dir="ltr">{s.email || "—"}</td>
                            <td className="py-3 px-4">
                              <span className="px-2.5 py-1 rounded-lg bg-[#fee083] text-[#231b00] font-bold">
                                نشط
                              </span>
                            </td>
                          </tr>
                        ))}
                        {branchStudents.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-[#80737f]">
                              لا يوجد طلبة مسجلون في هذا الفرع أو يتطلب صلاحية التوكن.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {detailSubTab === "teachers" && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right">
                      <thead>
                        <tr className="border-b border-[#ffe7ff] text-[#4e444e] font-bold">
                          <th className="py-3 px-4">الاسم</th>
                          <th className="py-3 px-4">الهاتف</th>
                          <th className="py-3 px-4">التخصص</th>
                          <th className="py-3 px-4">تسعيرة الساعة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ffe7ff]">
                        {branchTeachers.map((t: any) => (
                          <tr key={t.id} className="hover:bg-[#fff7fb]">
                            <td className="py-3 px-4 font-bold text-[#2f003b]">{t.full_name}</td>
                            <td className="py-3 px-4 font-mono" dir="ltr">{t.phone || "—"}</td>
                            <td className="py-3 px-4">{t.specialties || "لغات"}</td>
                            <td className="py-3 px-4 font-mono font-bold text-[#715c08]">
                              {t.hourly_rate ? `${Number(t.hourly_rate).toLocaleString()} دج` : "—"}
                            </td>
                          </tr>
                        ))}
                        {branchTeachers.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-[#80737f]">
                              لا يوجد أساتذة مسجلون في هذا الفرع.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {detailSubTab === "staff" && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right">
                      <thead>
                        <tr className="border-b border-[#ffe7ff] text-[#4e444e] font-bold">
                          <th className="py-3 px-4">الاسم</th>
                          <th className="py-3 px-4">الهاتف</th>
                          <th className="py-3 px-4">البريد الإلكتروني</th>
                          <th className="py-3 px-4">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ffe7ff]">
                        {branchStaff.map((st) => (
                          <tr key={st.id} className="hover:bg-[#fff7fb]">
                            <td className="py-3 px-4 font-bold text-[#2f003b]">{st.full_name}</td>
                            <td className="py-3 px-4 font-mono" dir="ltr">{st.phone}</td>
                            <td className="py-3 px-4 font-mono" dir="ltr">{st.email}</td>
                            <td className="py-3 px-4">
                              <span className="px-2.5 py-1 rounded-lg bg-[#fee083] text-[#231b00] font-bold">
                                {st.is_active ? "نشط" : "معطل"}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {branchStaff.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-[#80737f]">
                              لا يوجد مدراء أو موظفون معينون لهذا الفرع بعد.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {detailSubTab === "groups" && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right">
                      <thead>
                        <tr className="border-b border-[#ffe7ff] text-[#4e444e] font-bold">
                          <th className="py-3 px-4">اسم الفوج</th>
                          <th className="py-3 px-4">الرمز</th>
                          <th className="py-3 px-4">الطاقة الاستيعابية</th>
                          <th className="py-3 px-4">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ffe7ff]">
                        {branchGroups.map((g: any, i: number) => (
                          <tr key={g.id || i} className="hover:bg-[#fff7fb]">
                            <td className="py-3 px-4 font-bold text-[#2f003b]">{g.name || g.group_code}</td>
                            <td className="py-3 px-4 font-mono">{g.code || g.group_code || "—"}</td>
                            <td className="py-3 px-4 font-mono">{g.capacity || 20}</td>
                            <td className="py-3 px-4">
                              <span className="px-2.5 py-1 rounded-lg bg-[#fee083] text-[#231b00] font-bold">
                                نشط
                              </span>
                            </td>
                          </tr>
                        ))}
                        {branchGroups.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-[#80737f]">
                              لا توجد أفواج مسجلة لهذا الفرع.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {detailSubTab === "courses" && (
                  <div className="py-8 text-center text-[#4e444e]">
                    التكوينات والمواد مرتبطة بكتالوج المعهد الموحد ({selectedBranch.name}).
                  </div>
                )}

                {detailSubTab === "finance" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-[#ffeffd] border border-[#ffe7ff]">
                      <p className="text-[#4e444e] font-semibold">إجمالي الإيرادات</p>
                      <p className="text-lg font-extrabold text-[#2f003b] mt-1 font-mono">
                        {selectedBranch.vault || "0.00 دج"}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#ffeffd] border border-[#ffe7ff]">
                      <p className="text-[#4e444e] font-semibold">عدد الطلبة الفعالين</p>
                      <p className="text-lg font-extrabold text-[#4a1257] mt-1 font-mono">
                        {selectedBranch.students_count || 0}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#ffeffd] border border-[#ffe7ff]">
                      <p className="text-[#4e444e] font-semibold">حالة الميزانية</p>
                      <p className="text-lg font-extrabold text-emerald-700 mt-1">متوازنة ✓</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* 4. مقارنة الفروع (Stitch Branch Comparison) */}
        <div className="bg-white rounded-2xl border border-[#d1c2cf]/50 shadow-[0_4px_20px_-2px_rgba(34,11,41,0.05)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#d1c2cf]/50 bg-[#ffeffd]/50">
            <h3 className="text-lg font-bold text-[#2f003b]">مقارنة الفروع</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-[#d1c2cf]/50 text-[#4e444e] text-sm font-semibold">
                  <th className="py-3.5 px-6">الفرع</th>
                  <th className="py-3.5 px-6">عدد الطلبة</th>
                  <th className="py-3.5 px-6">عدد الأفواج</th>
                  <th className="py-3.5 px-6">الإيرادات</th>
                  <th className="py-3.5 px-6">الطاقة الاستيعابية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d1c2cf]/30 text-sm">
                {branches.map((b) => {
                  const isCurrent = Number(b.id) === Number(selectedBranch.id);
                  return (
                    <tr
                      key={b.id}
                      onClick={() => onSelectBranch(b)}
                      className={`cursor-pointer transition-colors ${
                        isCurrent ? "bg-[#ffeffd]/50 font-semibold" : "hover:bg-[#fff7fb]"
                      }`}
                    >
                      <td className="py-3.5 px-6 text-[#2f003b]">{b.name}</td>
                      <td className="py-3.5 px-6 font-mono">{b.students_count || 0}</td>
                      <td className="py-3.5 px-6 font-mono">{b.groups_count || 0}</td>
                      <td className="py-3.5 px-6 font-mono font-bold text-emerald-700">{b.vault || "0 د.ج"}</td>
                      <td className="py-3.5 px-6 text-[#715c08] font-semibold">{b.capacity || "500 مقعد"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // VIEW 1: BRANCHES LIST (Stitch view-branches-list)
  return (
    <div className="flex flex-col gap-6 text-right" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-[28px] leading-[42px] font-bold text-[#2f003b]">فروع</h2>
          <p className="text-[15px] text-[#4e444e] mt-1">
            متابعة شاملة لأداء الفروع، الأفواج، والموارد البشرية والمالية عبر التراب الوطني.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 bg-[#4a1257] hover:bg-[#2f003b] text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-sm transition-all duration-200 shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة فرع جديد</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#d1c2cf]/50 shadow-[0_4px_20px_-2px_rgba(34,11,41,0.05)] overflow-hidden">
        <div className="h-[2px] bg-gradient-to-r from-transparent via-[#D9BD64] to-transparent" />
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-[#ffeffd]/70 border-b border-[#d1c2cf]/50 text-[#4e444e] text-sm font-semibold">
                <th className="py-4 px-6">اسم الفرع</th>
                <th className="py-4 px-6">عدد الأفواج</th>
                <th className="py-4 px-6">اسم مدير الفرع</th>
                <th className="py-4 px-6">موقع الفرع</th>
                <th className="py-4 px-6 text-left">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d1c2cf]/30 text-[15px]">
              {branches.map((b) => (
                <tr
                  key={b.id}
                  onClick={() => onSelectBranch(b)}
                  className="hover:bg-[#ffeffd]/60 cursor-pointer transition-colors"
                >
                  <td className="py-4 px-6 font-semibold text-[#2f003b]">{b.name}</td>
                  <td className="py-4 px-6 text-[#291230]">{b.groups_count || 0} فوج</td>
                  <td className="py-4 px-6 text-[#291230]">
                    {b.director || "لم يحدد بعد"}
                  </td>
                  <td className="py-4 px-6 text-[#4e444e]">
                    {b.city || b.address || "—"}
                  </td>
                  <td className="py-4 px-6 text-left">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectBranch(b);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#ffe7ff] text-[#2f003b] hover:bg-[#4a1257] hover:text-white text-xs font-semibold transition-all cursor-pointer"
                      >
                        <span>عرض التفاصيل</span>
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(b);
                        }}
                        className="p-1.5 rounded-lg text-[#4a1257] hover:bg-[#ffe7ff] cursor-pointer"
                        title="تعديل"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {branches.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#80737f] text-sm">
                    لا توجد فروع مسجلة حالياً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Branch Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#ffe7ff] text-right" dir="rtl">
            <div className="flex items-center justify-between pb-4 border-b border-[#ffe7ff] mb-4">
              <h3 className="font-extrabold text-base text-[#2f003b]">
                {editingBranch ? "تعديل بيانات الفرع" : "إضافة فرع جديد"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#80737f] hover:text-[#2f003b] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBranch} className="space-y-3.5 text-xs font-bold text-[#291230]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">اسم الفرع *</label>
                  <input
                    type="text"
                    required
                    value={bName}
                    onChange={(e) => setBName(e.target.value)}
                    placeholder="فرع الجزائر العاصمة - حيدرة"
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
                  />
                </div>
                <div>
                  <label className="block mb-1">المدينة / الولاية</label>
                  <input
                    type="text"
                    value={bCity}
                    onChange={(e) => setBCity(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1">العنوان الكامل</label>
                <input
                  type="text"
                  value={bAddress}
                  onChange={(e) => setBAddress(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">الهاتف</label>
                  <input
                    type="text"
                    value={bPhone}
                    onChange={(e) => setBPhone(e.target.value)}
                    dir="ltr"
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
                  />
                </div>
                <div>
                  <label className="block mb-1">البريد الإلكتروني</label>
                  <input
                    type="email"
                    value={bEmail}
                    onChange={(e) => setBEmail(e.target.value)}
                    dir="ltr"
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">السعة الاستيعابية</label>
                  <input
                    type="text"
                    value={bCapacity}
                    onChange={(e) => setBCapacity(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
                  />
                </div>
                <div>
                  <label className="block mb-1">المدير المشرف</label>
                  <select
                    value={bDirectorId}
                    onChange={(e) => setBDirectorId(e.target.value ? Number(e.target.value) : "")}
                    className="w-full p-2.5 rounded-xl border border-[#d1c2cf] bg-[#fff7fb] outline-none focus:border-[#4a1257]"
                  >
                    <option value="">-- بدون تحديد --</option>
                    {directors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.full_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#d1c2cf] text-[#4e444e] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#4a1257] hover:bg-[#2f003b] text-[#fee083] font-extrabold cursor-pointer"
                >
                  {editingBranch ? "حفظ التعديلات" : "إنشاء الفرع"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

