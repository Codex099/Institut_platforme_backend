/**
 * Detailed datasets for the Branch Director Portal:
 * - Cash Movements & Shift Closings
 * - Permissions & Security Matrix
 * - Weekly Timetable & Room Allocation
 * (Clean Zero Launch State: Ready for fresh real-time user entries)
 */

export interface CashTransaction {
  id: string;
  receiptNumber: string;
  time: string;
  date?: string;
  type: "new_enrollment" | "installment" | "full_payment" | "refund";
  typeLabel: string;
  studentName: string;
  courseTitle: string;
  cashierName: string;
  amount: number;
  paymentMethod: "cash" | "baridimob" | "check";
  paymentMethodLabel: string;
  status: "verified" | "pending";
  notes?: string;
}

export interface UserPermissionRow {
  id: string;
  name: string;
  email: string;
  role: string;
  roleBadge: string;
  avatarLetter: string;
  canManageStudents: boolean;
  canEditAttendance: boolean;
  canManageCash: boolean;
  canManageGroups: boolean;
  canManagePayroll: boolean;
  accountStatus: "active" | "suspended";
}

export interface TimetableSlot {
  id: string;
  day: "samedi" | "dimanche" | "lundi" | "mardi" | "mercredi" | "jeudi";
  groupCode: string;
  subjectName: string;
  subjectCategory: "english" | "french" | "german" | "spanish" | "tutoring";
  teacherName: string;
  roomName: string;
  timeRange: string;
  enrolledStudents: number;
  maxCapacity: number;
  levelBadge: string;
  durationHours: number;
}

// 1. Initial Transactions: Clean Zero Launch
export const INITIAL_CASH_TRANSACTIONS: CashTransaction[] = [];

// 2. Initial Users & Permissions
export const INITIAL_USER_PERMISSIONS: UserPermissionRow[] = [];

// 3. Initial Timetable Slots: Clean Zero Launch
export const INITIAL_TIMETABLE_SLOTS: TimetableSlot[] = [];
