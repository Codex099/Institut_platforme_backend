/**
 * Dar El Fassaha - Unified API Client
 * Connects the Next.js Frontend with the FastAPI Backend (/api/v1)
 */

export interface ApiBranch {
  id: number;
  name: string;
  code?: string;
  address?: string;
  city?: string;
  phone?: string;
  email?: string;
  is_active: boolean;
}

export interface ApiCourse {
  id: number;
  branch_id: number;
  type: string;
  name_ar: string;
  name_en: string;
  subject?: string;
  description_ar?: string;
  description_en?: string;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ApiGroupAvailability {
  group_id: number;
  group_name: string;
  total_capacity: number;
  confirmed_enrollments: number;
  active_reservations: number;
  available_spots: number;
  is_full: boolean;
}

export interface ApiOtpResponse {
  code: string;
  message: string;
  email: string;
  is_verified: boolean;
  dev_code?: string;
}

export interface ApiPreregistrationPayload {
  branch_id: number;
  group_id: number;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  birth_date?: string;
  gender?: string;
  address?: string;
  parent_full_name?: string;
  parent_phone?: string;
  parent_relationship?: string;
}

export interface ApiEnrollmentResponse {
  id: number;
  reference: string;
  student_id: number;
  group_id: number;
  branch_id: number;
  source: string;
  status: string;
  reserved_until?: string;
  total_fee: number;
  discount_amount: number;
  created_at: string;
  updated_at: string;
}

export interface ApiContactMessage {
  name: string;
  email?: string;
  phone?: string;
  subject?: string;
  message: string;
  branch_id?: number;
}

const API_BASE = "/api/v1/public";

export const apiClient = {
  /**
   * Fetch active branches
   */
  async getBranches(): Promise<ApiBranch[]> {
    try {
      const res = await fetch(`${API_BASE}/branches`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch branches");
      return await res.json();
    } catch (err) {
      console.warn("Using branch fallback:", err);
      return [];
    }
  },

  /**
   * Fetch published courses
   */
  async getCourses(branchId?: number): Promise<ApiCourse[]> {
    try {
      const url = branchId ? `${API_BASE}/courses?branch_id=${branchId}` : `${API_BASE}/courses`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch courses");
      return await res.json();
    } catch (err) {
      console.warn("Using courses fallback:", err);
      return [];
    }
  },

  /**
   * Fetch available groups with live capacity
   */
  async getGroups(branchId?: number, levelId?: number): Promise<ApiGroupAvailability[]> {
    try {
      const params = new URLSearchParams();
      if (branchId) params.append("branch_id", branchId.toString());
      if (levelId) params.append("level_id", levelId.toString());
      const res = await fetch(`${API_BASE}/groups?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch groups");
      return await res.json();
    } catch (err) {
      console.warn("Using groups fallback:", err);
      return [];
    }
  },

  /**
   * Send 6-digit confirmation OTP to email
   */
  async sendOtp(email: string, purpose: string = "preregistration"): Promise<ApiOtpResponse> {
    const res = await fetch(`${API_BASE}/otp/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.toLowerCase().trim(), purpose }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.details || data.message || "فشل إرسال رمز التحقق.");
    }
    return data;
  },

  /**
   * Verify email OTP
   */
  async verifyOtp(email: string, otpCode: string, purpose: string = "preregistration"): Promise<ApiOtpResponse> {
    const res = await fetch(`${API_BASE}/otp/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.toLowerCase().trim(),
        otp_code: otpCode.trim(),
        purpose,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.details || data.message || "رمز التحقق غير صحيح أو منتهي الصلاحية.");
    }
    return data;
  },

  /**
   * Submit provisional pre-registration & group seat reservation
   */
  async submitPreregistration(payload: ApiPreregistrationPayload): Promise<ApiEnrollmentResponse> {
    const res = await fetch(`${API_BASE}/preregistrations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.details || data.message || "فشل تأكيد التسجيل الأولي.");
    }
    return data;
  },

  /**
   * Submit quick consultation / contact message
   */
  async submitContact(data: ApiContactMessage): Promise<{ id: number; message: string }> {
    const res = await fetch(`${API_BASE}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const resData = await res.json();
    if (!res.ok) {
      throw new Error(resData.details || resData.message || "فشل إرسال الاستشارة.");
    }
    return resData;
  },

  /**
   * Track enrollment by reference code
   */
  async trackEnrollment(reference: string): Promise<ApiEnrollmentResponse> {
    const res = await fetch(`${API_BASE}/preregistrations/${encodeURIComponent(reference.trim())}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.details || data.message || "لم يتم العثور على ملف التسجيل.");
    }
    return data;
  },
};
