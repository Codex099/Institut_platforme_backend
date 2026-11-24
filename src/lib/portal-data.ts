/**
 * Data structures and realistic initial datasets matching the 5 screenshots
 * for the Teacher Portal and Branch Administrative Supervision Portal.
 */

export interface StudentAttendance {
  id: string;
  studentNumber: string;
  name: string;
  avatarLetter: string;
  phone: string;
  status: "present" | "late" | "absent";
  lateReason?: string;
  absentReason?: string;
  note?: string;
  overallRate: number; // e.g. 95%
  attendedCount: number; // e.g. 19
  totalSessions: number; // e.g. 20
  regularityStatus: "regular" | "excused" | "risk";
}

export interface SessionSchedule {
  id: string;
  title: string;
  level: string;
  timeRange: string;
  room: string;
  enrolledCount: number;
  maxCapacity: number;
  status: "completed" | "active" | "upcoming";
  attendanceRate?: number;
}

export interface TeacherPayrollItem {
  month: string;
  year: number;
  certifiedHours: number;
  netAmount: number;
  method: string;
  status: "paid" | "processing" | "pending";
  slipUrl?: string;
}

export interface GroupBreakdown {
  id: string;
  name: string;
  level: string;
  room: string;
  schedule: string;
  completedHours: number;
  hourlyRate: number;
  totalAmount: number;
}

export interface BranchRoomStatus {
  id: number;
  roomName: string;
  roomAlias: string;
  subject: string;
  teacherName: string;
  schedule: string;
  enrolledStudents: number;
  capacity: number;
  status: "active" | "vacant" | "maintenance";
  remainingMinutes?: number;
  tagColor?: string;
}

export interface UrgentDecision {
  id: string;
  type: "session_reschedule" | "open_group" | "teacher_payment";
  title: string;
  badge: string;
  description: string;
  details?: string;
  amount?: number;
  status: "pending" | "approved" | "rejected";
}

// Initial clean zero datasets (brand new institution launch)
export const INITIAL_STUDENTS: StudentAttendance[] = [];

export const TEACHER_TODAY_SESSIONS: SessionSchedule[] = [];

export const TEACHER_ANNOUNCEMENTS: Array<{
  id: string;
  title: string;
  badge: string;
  text: string;
  time: string;
}> = [];

export const TEACHER_GROUPS_BREAKDOWN: GroupBreakdown[] = [];

export const TEACHER_PAYROLL_HISTORY: TeacherPayrollItem[] = [];

// Initial datasets matching Screenshot 4 (Branch Director Portal) - Clean Zero Launch
export const BRANCH_ROOMS_STATUS: BranchRoomStatus[] = [
  {
    id: 1,
    roomName: "قاعة 1",
    roomAlias: "ابن خلدون",
    subject: "شاغرة ومجهزة",
    teacherName: "جاهزة للاستخدام",
    schedule: "لا توجد حصة جارية حالياً",
    enrolledStudents: 0,
    capacity: 20,
    status: "vacant",
    tagColor: "bg-emerald-100 text-emerald-800",
  },
  {
    id: 2,
    roomName: "قاعة 2",
    roomAlias: "المتنبي",
    subject: "شاغرة ومجهزة",
    teacherName: "جاهزة للاستخدام",
    schedule: "لا توجد حصة جارية حالياً",
    enrolledStudents: 0,
    capacity: 20,
    status: "vacant",
    tagColor: "bg-emerald-100 text-emerald-800",
  },
  {
    id: 3,
    roomName: "قاعة 3",
    roomAlias: "الفارابي",
    subject: "شاغرة ومجهزة",
    teacherName: "جاهزة للاستخدام",
    schedule: "لا توجد حصة جارية حالياً",
    enrolledStudents: 0,
    capacity: 20,
    status: "vacant",
    tagColor: "bg-emerald-100 text-emerald-800",
  },
  {
    id: 4,
    roomName: "قاعة 4",
    roomAlias: "الخوارزمي",
    subject: "شاغرة ومجهزة",
    teacherName: "جاهزة للاستخدام",
    schedule: "لا توجد حصة جارية حالياً",
    enrolledStudents: 0,
    capacity: 20,
    status: "vacant",
    tagColor: "bg-emerald-100 text-emerald-800",
  },
];

export const BRANCH_URGENT_DECISIONS: UrgentDecision[] = [];
