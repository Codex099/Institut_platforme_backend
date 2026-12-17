// =======================================================================
// SÉCURITÉ ET PROTOCOLES DE PROTECTION DES DONNÉES
// Protocoles simples, efficaces et robustes pour sécuriser l'application
// =======================================================================

import { UserRole } from "@/types/database";

/**
 * 1. Nettoyage et assainissement des entrées utilisateur (Anti-XSS)
 * Élimine les balises scripts et caractères dangereux.
 */
export function sanitizeInput(input: string | undefined | null): string {
  if (!input) return "";
  return input
    .trim()
    .replace(/[<>]/g, "") // Supprime les balises HTML < et >
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, ""); // Supprime les handlers inline type onload=, onclick=
}

/**
 * 2. Validation stricte du numéro de téléphone Algérien
 * Formats acceptés : 05xxxxxxxx, 06xxxxxxxx, 07xxxxxxxx, ou avec indicatif +213 / 00213
 */
export function isValidAlgerianPhone(phone: string): boolean {
  if (!phone) return false;
  // Nettoyage des espaces, tirets et points
  const cleanPhone = phone.replace(/[\s\-\.]/g, "");
  // Format national : 05/06/07 suivi de 8 chiffres (10 chiffres au total)
  // Format international : (+213|00213)(5|6|7) suivi de 8 chiffres
  const algerianPhoneRegex = /^(?:(?:\+|00)213|0)[567]\d{8}$/;
  return algerianPhoneRegex.test(cleanPhone);
}

/**
 * 3. Validation de l'adresse email
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
}

/**
 * 4. Prévention du surbooking (Vérification de capacité des groupes)
 */
export function canReserveSeat(maxCapacity: number, currentEnrolled: number, pendingReserved: number): boolean {
  const totalOccupied = currentEnrolled + pendingReserved;
  return totalOccupied < maxCapacity;
}

/**
 * 5. Matrice des Rôles et Permissions (RBAC)
 */
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  SUPER_ADMIN: [
    "view_all_branches",
    "manage_branches",
    "manage_users",
    "view_global_finance",
    "confirm_director_transfers",
    "export_reports",
    "audit_logs"
  ],
  BRANCH_DIRECTOR: [
    "view_own_branch",
    "manage_branch_courses",
    "manage_branch_teachers",
    "manage_branch_agents",
    "view_branch_finance",
    "confirm_agent_transfers",
    "initiate_director_transfer",
    "export_branch_reports"
  ],
  ADMIN_AGENT: [
    "register_students",
    "validate_pre_registrations",
    "record_payments",
    "generate_receipts",
    "initiate_branch_transfer",
    "view_unpaid_students"
  ],
  TEACHER: [
    "view_assigned_groups",
    "view_group_roster",
    "mark_attendance",
    "enter_grades",
    "share_pedagogical_docs"
  ],
  STUDENT: [
    "view_my_courses",
    "view_my_timetable",
    "view_my_attendance",
    "view_my_grades",
    "view_my_payments",
    "show_student_qr",
    "download_certificates"
  ],
  PARENT: [
    "view_children_progress",
    "view_children_attendance",
    "view_children_grades",
    "view_children_payments"
  ],
  VISITOR: [
    "view_public_website",
    "take_placement_test",
    "submit_pre_registration"
  ]
};

export function hasPermission(role: UserRole, permission: string): boolean {
  const permissions = ROLE_PERMISSIONS[role] || [];
  return permissions.includes(permission) || role === "SUPER_ADMIN";
}

export function getAuthHeaders(includeJson = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers["Content-Type"] = "application/json";
  }
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }
  return headers;
}
