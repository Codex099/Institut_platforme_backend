"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Building2,
  Globe,
  Clock,
} from "lucide-react";

interface StudentCoursesTabProps {
  userData: any;
  registrations: any[];
  enrollments: any[];
  studentCode: string;
  branchName: string;
}

export const StudentCoursesTab: React.FC<StudentCoursesTabProps> = ({
  userData,
  registrations,
  enrollments,
  studentCode,
  branchName,
}) => {
  // Flatten items from registrations & enrollments
  const courseRows: {
    id: string;
    groupCode: string;
    formation: string;
    level: string;
    teacher: string;
    room: string;
    schedule: string;
    status: string;
  }[] = [];

  registrations.forEach((reg) => {
    (reg.items || []).forEach((it: any, idx: number) => {
      courseRows.push({
        id: `reg-${reg.registration_id}-${idx}`,
        groupCode: it.group_code || "—",
        formation: it.formation_name_ar || it.formation_name_fr || "تكوين لغات",
        level: it.level_name || it.mode || "معتمد",
        teacher: it.teacher_name || "طاقم المعهد",
        room: it.room_name || reg.branch?.name || branchName,
        schedule: it.schedule_ar || "حسب الجدول الأسبوعي",
        status: reg.registration_status === "approved" ? "نشط" : reg.registration_status || "قيد التأكيد",
      });
    });
  });

  enrollments.forEach((en, idx) => {
    const code = en.group_code || `GRP-${en.group_id || idx + 1}`;
    if (!courseRows.some((r) => r.groupCode === code)) {
      courseRows.push({
        id: `enr-${en.id || idx}`,
        groupCode: code,
        formation: en.course_name || en.group_name || `تكوين #${en.group_id || idx + 1}`,
        level: en.level_name || "معتمد",
        teacher: en.teacher_name || "أستاذ الفوج",
        room: en.room_name || branchName,
        schedule: en.schedule || "الأسبوعي",
        status: en.status === "active" ? "نشط" : en.status || "نشط",
      });
    }
  });

  const initials =
    (userData?.full_name || "طالب")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w: string) => w.charAt(0))
      .join(".") || "ط";

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* 1. Student Identity Header Card (from Stitch screenshot) */}
      <div className="bg-white rounded-3xl p-6 border border-[#ffe7ff] shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-[#2f003b] text-[#fee083] flex items-center justify-center font-extrabold text-2xl shadow-md shrink-0">
            {initials}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2f003b]">
                {userData?.full_name || "الطالب"}
              </h1>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#fee083] text-[#231b00] text-xs font-bold">
                نشط
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#ffe7ff] text-[#4a1257] font-mono text-xs font-bold" dir="ltr">
                {studentCode}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-[#4e444e]">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#4a1257]" />
                <span className="font-mono" dir="ltr">{userData?.phone || "—"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#4a1257]" />
                <span className="font-mono" dir="ltr">{userData?.email || "—"}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#4a1257]" />
                <span>{branchName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-[#4a1257]" />
                <span>الأفواج النشطة: <strong className="text-[#2f003b]">{courseRows.length}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Groups & Courses Table (from Stitch screenshot) */}
      <div className="bg-white rounded-3xl border border-[#ffe7ff] shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#ffe7ff] bg-[#ffeffd]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-5 h-5 text-[#4a1257]" />
            <h2 className="text-base sm:text-lg font-extrabold text-[#2f003b]">
              الأفواج والتكوينات المسجل بها ({courseRows.length})
            </h2>
          </div>
          <span className="text-xs font-bold text-[#715c08]">
            مزامنة حية مع جدول الحصص
          </span>
        </div>

        {courseRows.length === 0 ? (
          <div className="p-10 text-center space-y-4">
            <GraduationCap className="w-10 h-10 text-[#80737f] mx-auto" />
            <p className="text-sm font-bold text-[#4e444e]">
              لا توجد أفواج أو تكوينات مسجلة في حسابك حالياً.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register?mode=presentiel"
                className="px-5 py-2.5 rounded-xl bg-[#fee083] text-[#231b00] font-extrabold text-xs inline-flex items-center gap-2"
              >
                <Building2 className="w-4 h-4" />
                <span>التسجيل الحضوري</span>
              </Link>
              <Link
                href="/register?mode=online"
                className="px-5 py-2.5 rounded-xl bg-[#4a1257] text-white font-extrabold text-xs inline-flex items-center gap-2"
              >
                <Globe className="w-4 h-4 text-[#fee083]" />
                <span>التسجيل أونلاين</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#ffeffd] text-[#2f003b] font-bold border-b border-[#ffe7ff]">
                <tr>
                  <th className="py-3.5 px-5">اسم الفوج</th>
                  <th className="py-3.5 px-4">التكوين</th>
                  <th className="py-3.5 px-4">المستوى</th>
                  <th className="py-3.5 px-4">الأستاذ</th>
                  <th className="py-3.5 px-4">القاعة / الفرع</th>
                  <th className="py-3.5 px-4">التوقيت</th>
                  <th className="py-3.5 px-5 text-center">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ffe7ff]">
                {courseRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#fff7fb] transition-colors">
                    <td className="py-4 px-5 font-mono font-extrabold text-[#2f003b]" dir="ltr">
                      {row.groupCode}
                    </td>
                    <td className="py-4 px-4 font-bold text-[#2f003b]">{row.formation}</td>
                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 rounded-lg bg-[#ffe7ff] text-[#4a1257] font-bold">
                        {row.level}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-semibold text-[#4e444e]">{row.teacher}</td>
                    <td className="py-4 px-4 text-[#4e444e]">{row.room}</td>
                    <td className="py-4 px-4 text-[#2f003b] font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#715c08]" />
                        {row.schedule}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-center">
                      <span className="px-3 py-1 rounded-lg bg-[#fee083] text-[#231b00] font-bold">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

