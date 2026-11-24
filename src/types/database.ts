// =======================================================================
// SYSTEM DATA TYPES & DATABASE MODELS
// Conçu pour être simple, clair et facile à manipuler par le développeur Back-End.
// =======================================================================

export type UserRole =
  | 'SUPER_ADMIN'      // 1. Directeur Général (Accès total sur tous les centres)
  | 'BRANCH_DIRECTOR'  // 2. Directeur de Branche (Gestion de son centre)
  | 'ADMIN_AGENT'      // 3. Agent Administratif (Inscriptions, caisse, reçus)
  | 'TEACHER'          // 4. Enseignant (Présences, notes, groupes)
  | 'STUDENT'          // 5. Étudiant (Emploi du temps, absences, notes, paiements)
  | 'PARENT'           // 6. Parent (Suivi de ses enfants)
  | 'VISITOR';         // 7. Visiteur Public

export type RegistrationStatus =
  | 'PENDING_PAYMENT'  // En attente de paiement (place réservée provisoirement)
  | 'CONFIRMED'        // Inscrit définitivement après paiement
  | 'CANCELLED'        // Annulée
  | 'EXPIRED';         // Expirée (délai dépassé, place libérée)

export type PaymentMethod = 'CASH' | 'CCP_BARIDIMOB' | 'BANK_TRANSFER' | 'CHECK';

export type FundTransferStatus = 'PENDING' | 'CONFIRMED' | 'DISPUTED' | 'CANCELLED';

// 1. Branche / Centre de formation
export interface Branch {
  id: string;
  name: string;             // ex: فرع الجزائر العاصمة
  name_fr: string;          // ex: Alger Centre - Sidi Yahia
  city: string;             // Alger, Oran, Constantine
  address: string;
  phone: string;
  email: string;
  opening_hours: string;
  is_active: boolean;
  director_id?: string;
  image_url: string;
}

// 2. Cours / Formation
export interface Course {
  id: string;
  category: 'LANGUAGE' | 'TUTORING';
  title: string;            // ex: الإنجليزية الأكاديمية والمهنية
  title_fr?: string;        // ex: Anglais Académique & Professionnel
  language_code: string;    // EN, FR, DE, ES, IT, TR
  levels: string;           // ex: C2 - B1
  certifications: string;   // ex: IELTS 7.5+ / TOEFL
  duration_hours: number;   // ex: 120
  price_da: number;         // ex: 38000 (en Dinar Algérien)
  description: string;
  features: string[];
  color_tag: string;
}

// 3. Groupe d'étude (Classe)
export interface Group {
  id: string;
  branch_id: string;
  course_id: string;
  name: string;             // ex: Gr 01 - Samedi/Mardi Soir
  teacher_id: string;
  room_number: string;
  max_capacity: number;     // ex: 16 places
  current_enrolled: number; // Inscrits confirmés
  pending_reserved: number; // Réservations provisoires
  schedule_days: string;    // ex: السبت والثلاثاء
  schedule_time: string;    // ex: 17:00 - 19:30
  start_date: string;
  is_active: boolean;
}

// 4. Utilisateur du système
export interface User {
  id: string;
  role: UserRole;
  branch_id?: string;       // Null si Super Admin
  full_name: string;
  email: string;
  phone: string;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

// 5. Inscription / Préinscription d'un étudiant
export interface Registration {
  id: string;
  reference_code: string;   // ex: REG-2025-0849
  branch_id: string;
  course_id: string;
  group_id: string;
  student_name: string;
  student_email: string;
  student_phone: string;
  birth_date?: string;
  is_minor: boolean;
  parent_name?: string;
  parent_phone?: string;
  status: RegistrationStatus;
  amount_da: number;
  paid_da: number;
  remaining_da: number;
  reservation_expires_at: string; // ISO Date (place réservée pour 48h)
  created_at: string;
  document_uploaded?: boolean;
}

// 6. Paiement & Reçu financier
export interface Payment {
  id: string;
  receipt_number: string;   // ex: REC-2025-0012
  registration_id: string;
  student_name: string;
  branch_id: string;
  agent_id: string;
  amount_da: number;
  payment_method: PaymentMethod;
  notes?: string;
  created_at: string;
}

// 7. Remise de fonds (Transfert d'argent physique)
export interface FundTransfer {
  id: string;
  reference_code: string;   // ex: REM-2025-0043
  branch_id: string;
  from_user_id: string;     // Agent ou Directeur de branche
  from_user_name: string;
  to_user_id: string;       // Directeur de branche ou Directeur Général
  to_user_name: string;
  amount_da: number;
  reason: string;           // ex: Remise caisse hebdomadaire
  status: FundTransferStatus;
  created_at: string;
  confirmed_at?: string;
}

// 8. Présence (Séance & QR Code)
export interface AttendanceRecord {
  id: string;
  session_id: string;
  group_id: string;
  student_id: string;
  student_name: string;
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'JUSTIFIED';
  scan_type: 'MANUAL' | 'STUDENT_BADGE_QR' | 'SESSION_QR';
  scanned_at?: string;
}
