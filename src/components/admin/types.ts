export type AdminTab =
  | "overview"
  | "branches"
  | "students"
  | "enrollments"
  | "subjects"
  | "pricing"
  | "finance"
  | "timetables"
  | "workers"
  | "approvals"
  | "cms"
  | "settings";

export function authHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface BranchItem {
  id: number;
  name: string;
  city?: string;
  address?: string;
  phone?: string;
  email?: string;
  image_url?: string;
  google_maps_url?: string;
  capacity?: string;
  director?: string;
  director_id?: number | null;
  vault?: string;
  students_count?: number;
  groups_count?: number;
  teachers_count?: number;
  agents_count?: number;
  is_active?: boolean;
  created_at?: string;
}

export interface DirectorPrivileges {
  can_manage_teacher_passwords: boolean;
  can_edit_create_groups: boolean;
  can_delete_groups: boolean;
  can_manage_vault: boolean;
  can_close_daily_ledger: boolean;
  can_grant_discounts: boolean;
  can_delete_students: boolean;
  can_refund_fees: boolean;
}

export interface DirectorAccount {
  id: number;
  full_name: string;
  username: string;
  email: string;
  phone: string;
  role?: string;
  branch_id: number | null;
  branch_name: string;
  is_active: boolean;
  last_login_at?: string;
  pay_type?: string;
  pay_amount?: number;
  privileges: DirectorPrivileges;
}

export interface PayParams {
  percentage: number;
  hourly_rate: number;
  session_rate: number;
  fixed_salary: number;
  per_student_rate: number;
}

export interface TeacherAccount {
  id: number;
  full_name: string;
  username?: string;
  email: string;
  phone: string;
  branch_id: number | null;
  branch_name?: string;
  specialties?: string;
  hourly_rate?: number;
  pay_type?: string;
  pay_mode?: string;
  pay_rate?: number;
  pay_params?: PayParams;
  is_active: boolean;
  force_password_change?: boolean;
}

export interface StudentRecord {
  id: number;
  full_name: string;
  student_code?: string;
  phone?: string;
  email?: string;
  branch_id?: number | null;
  branch_name?: string;
  program?: string;
  level?: string;
  status?: string;
  balance?: number;
  created_at?: string;
}

export interface ApprovalRequest {
  id: number;
  action_type: string;
  branch_name: string;
  requested_by: string;
  target_item: string;
  details?: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  reviewed_by?: string;
  review_note?: string;
}

export interface TransferRecord {
  id: number;
  reference?: string;
  branch_name?: string;
  sender_name?: string;
  sender_role?: string;
  receiver_name?: string;
  receiver_role?: string;
  amount: number;
  payment_method?: string;
  status: string;
  notes?: string;
  created_at: string;
}

export interface PublicOfferItem {
  id: number;
  title: string;
  language_code: string;
  level_badge?: string;
  price: number;
  duration?: string;
  schedule?: string;
  description?: string;
  image_url?: string;
  is_featured?: boolean;
  is_active?: boolean;
}

export interface FilterItem {
  id?: number;
  code: string;
  label: string;
}

export interface TestimonialItem {
  id: number;
  student_name: string;
  role_title: string;
  quote: string;
  rating: number;
  is_active?: boolean;
}

export interface AuditLogItem {
  id: number;
  user_id?: number | null;
  user_name?: string | null;
  action: string;
  entity: string;
  entity_id?: number | null;
  ip_address?: string | null;
  created_at: string;
}

export interface CentralOverview {
  total_students: number;
  new_inscriptions_today: number;
  total_revenue: number;
  today_revenue: number;
  total_teachers: number;
  total_agents: number;
  pending_preinscriptions: number;
  active_groups: number;
  total_debts: number;
  total_unpaid_count: number;
  total_transfers_count: number;
  total_transfers_amount: number;
}

