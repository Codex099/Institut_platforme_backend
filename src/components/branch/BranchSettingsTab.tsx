"use client";

import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  Users, 
  UserCheck, 
  Lock, 
  KeyRound, 
  Save, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Shield, 
  Sliders, 
  Check, 
  MessageSquare, 
  Receipt,
  Building2,
  Phone,
  Mail,
  MapPin,
  Globe,
  RefreshCw,
  Info
} from "lucide-react";
import { INITIAL_USER_PERMISSIONS, UserPermissionRow } from "@/lib/branch-portal-data";
import { useBranchContext } from "@/lib/useBranchContext";

export const BranchSettingsTab: React.FC = () => {
  const { 
    branch, 
    branchId, 
    userName, 
    userRole, 
    isDirector, 
    isSupervisor, 
    roleLabel, 
    refreshContext 
  } = useBranchContext();

  const [subTab, setSubTab] = useState<"general_and_branch" | "rbac">("general_and_branch");
  const [users, setUsers] = useState<UserPermissionRow[]>(INITIAL_USER_PERMISSIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [showToast, setShowToast] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // General Language State
  const [lang, setLang] = useState<"ar" | "en">("ar");

  useEffect(() => {
    const saved = localStorage.getItem("branch_dashboard_lang");
    if (saved === "ar" || saved === "en") setLang(saved);

    const onLangChange = () => {
      const l = localStorage.getItem("branch_dashboard_lang");
      if (l === "ar" || l === "en") setLang(l);
    };
    window.addEventListener("branch_lang_changed", onLangChange);
    return () => window.removeEventListener("branch_lang_changed", onLangChange);
  }, []);

  const isEN = lang === "en";

  const handleLangSelect = (newLang: "ar" | "en") => {
    setLang(newLang);
    localStorage.setItem("branch_dashboard_lang", newLang);
    window.dispatchEvent(new Event("branch_lang_changed"));
    triggerToast(newLang === "en" ? "Dashboard language switched to English! 🌐" : "تم ضبط لغة لوحة التحكم إلى العربية بنجاح! 🌐");
  };

  // Branch Info State
  const [branchName, setBranchName] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [branchPhone, setBranchPhone] = useState("");
  const [branchEmail, setBranchEmail] = useState("");
  const [capacity, setCapacity] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");

  // Director Account Credentials
  const [directorName, setDirectorName] = useState("");
  const [directorUser, setDirectorUser] = useState("");
  const [directorPhone, setDirectorPhone] = useState("");
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  // Operational Settings
  const [workingHours, setWorkingHours] = useState("السبت - الخميس: 08:30 إلى 19:30");
  const [emergencyPhone, setEmergencyPhone] = useState("027 77 12 34");
  const [defaultRoomCap, setDefaultRoomCap] = useState("16 مقعد");
  const [autoSmsTemplate, setAutoSmsTemplate] = useState(
    "مرحباً بك في معهد الفصاحة الدولي! تم تأكيد تسجيلك رسمياً في الفوج المطلوب. يرجى التوجه للاستقبال يوم الافتتاح مصحوباً ببطاقة الهوية والوصل."
  );
  const [receiptFooter, setReceiptFooter] = useState(
    "معهد الفصاحة الدولي للغات والترجمة - وصل دفع رسمي معتمد. الرسوم غير قابلة للاسترجاع بعد انطلاق الدورة. يرجى الاحتفاظ بالوصل طوال فترة التدريب."
  );

  // Sync state when branch context loads or updates
  useEffect(() => {
    if (branch) {
      setBranchName(branch.name || "");
      setCity(branch.city || "");
      setAddress(branch.address || "");
      setBranchPhone(branch.phone || "");
      setBranchEmail(branch.email || "");
      setCapacity(branch.capacity || "350 مقعد");
      setGoogleMapsUrl(branch.google_maps_url || "");
      setDirectorName(branch.director_name || userName || "");
      setDirectorUser(branch.director_username || "");
      setDirectorPhone(branch.director_phone || "");

      const bAny = branch as any;
      if (bAny.working_hours) setWorkingHours(bAny.working_hours);
      if (bAny.emergency_phone) setEmergencyPhone(bAny.emergency_phone);
      if (bAny.default_room_cap) setDefaultRoomCap(bAny.default_room_cap);
      if (bAny.auto_sms_template) setAutoSmsTemplate(bAny.auto_sms_template);
      if (bAny.receipt_footer) setReceiptFooter(bAny.receipt_footer);
    }
  }, [branch, userName]);

  // Load live team members from DB for RBAC matrix
  useEffect(() => {
    if (branchId) {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token") || localStorage.getItem("access_token")
          : null;
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      fetch(`/api/v1/branch-portal/team?branch_id=${branchId}`, { headers })
        .then((res) => {
          if (!res.ok) throw new Error();
          return res.json();
        })
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setUsers(data);
          }
        })
        .catch(() => {});
    }
  }, [branchId]);

  const togglePermission = (
    userId: string, 
    permField: "canManageStudents" | "canEditAttendance" | "canManageCash" | "canManageGroups" | "canManagePayroll"
  ) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, [permField]: !u[permField] } : u))
    );
  };

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 4000);
  };

  const handleSaveAll = async () => {
    if (newPass) {
      if (newPass.length < 5) {
        alert(isEN ? "New password must be at least 5 characters!" : "كلمة المرور الجديدة يجب أن تتكون من 5 أحرف أو أرقام على الأقل!");
        return;
      }
      if (newPass !== confirmPass) {
        alert(isEN ? "New password and confirmation do not match!" : "كلمة المرور الجديدة وتأكيدها غير متطابقين!");
        return;
      }
    }

    setIsSaving(true);
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token") || localStorage.getItem("access_token")
          : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch("/api/v1/branch-portal/settings", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          branch_id: branchId,
          branch_name: branchName,
          city: city,
          address: address,
          phone: branchPhone,
          email: branchEmail,
          capacity: capacity,
          google_maps_url: googleMapsUrl,
          director_name: directorName,
          director_username: directorUser,
          director_phone: directorPhone,
          director_password: newPass ? newPass : undefined,
          working_hours: workingHours,
          emergency_phone: emergencyPhone,
          default_room_cap: defaultRoomCap,
          auto_sms_template: autoSmsTemplate,
          receipt_footer: receiptFooter,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "فشل حفظ إعدادات الفرع");
      }

      const resData = await res.json();
      triggerToast(
        resData.message || 
        (isEN ? "Branch settings successfully saved to database! ✅" : "تم حفظ جميع إعدادات الفرع في قاعدة البيانات بنجاح! ✅")
      );

      // If director name changed, sync localStorage so topbar updates instantly
      if (directorName) {
        localStorage.setItem("user_full_name", directorName);
        window.dispatchEvent(new Event("storage"));
      }

      refreshContext();
      setCurrentPass("");
      setNewPass("");
      setConfirmPass("");
    } catch (err: any) {
      alert(err.message || (isEN ? "Error saving settings" : "حدث خطأ أثناء حفظ الإعدادات"));
    } finally {
      setIsSaving(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch = 
      u.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase().trim());
    if (!matchesSearch) return false;
    if (roleFilter === "ALL") return true;
    if (roleFilter === "admin") return u.role.includes("مدير") || u.role.includes("مشرف") || u.role.includes("إدارة");
    if (roleFilter === "teacher") return u.role.includes("أستاذ") || u.role.includes("كادر");
    if (roleFilter === "cashier") return u.role.includes("صندوق") || u.role.includes("مالية");
    return true;
  });

  return (
    <div className={`space-y-6 ${isEN ? "text-left" : "text-right"}`} dir={isEN ? "ltr" : "rtl"}>
      
      {/* Toast notification */}
      {showToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-5 h-5 text-[#F6CF57]" />
          <span>{showToast}</span>
        </div>
      )}

      {/* Top Banner & SubTab Navigation */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black flex items-center gap-1.5 border border-purple-200">
              <Shield className="w-3.5 h-3.5 text-[#8957BD]" />
              <span>{isEN ? `Branch Administration: ${branch?.name || "Center Branch"}` : `إدارة: ${branch?.name || "فرع المعهد"}`}</span>
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              isDirector ? "bg-emerald-100 text-emerald-900 border border-emerald-200" : "bg-amber-100 text-amber-900 border border-amber-200"
            }`}>
              {isDirector 
                ? (isEN ? "Full Director Authority (Director)" : "صلاحيات المدير الكاملة (مدير الفرع المعتمد)")
                : (isEN ? "Administrative Supervisor (Restricted)" : "المشرف الإداري (صلاحيات متابعة وتشغيل)")}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            {isEN ? "Account, Branch & RBAC Settings" : "إعدادات الحساب، الفرع وصلاحيات فريق العمل"}
          </h2>
          <p className="text-xs sm:text-sm text-[#705886] font-medium mt-1">
            {isEN 
              ? "Manage director login credentials, dashboard language, branch schedule, and live SQLite database synchronization."
              : "التحكم في بيانات الدخول، لغة الداشبورد، توقيت واستقبال الفرع، وضبط مصفوفة صلاحيات الأساتذة والصندوق في قاعدة البيانات."}
          </p>
        </div>

        {/* Sub-tab Pills */}
        <div className="flex items-center gap-2 bg-[#FAF5FC] p-1.5 rounded-2xl border border-purple-100 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setSubTab("general_and_branch")}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              subTab === "general_and_branch"
                ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs"
                : "text-gray-600 hover:text-[#2D0C4E]"
            }`}
          >
            {isEN ? "Account & Branch Settings" : "إعدادات الحساب والفرع (عامة وخاصة)"}
          </button>
          <button
            type="button"
            onClick={() => setSubTab("rbac")}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              subTab === "rbac"
                ? "bg-[#2D0C4E] text-[#F6CF57] shadow-xs"
                : "text-gray-600 hover:text-[#2D0C4E]"
            }`}
          >
            {isEN ? "Staff Permissions Matrix (RBAC)" : "مصفوفة صلاحيات الفريق (RBAC)"}
          </button>
        </div>
      </div>

      {/* Role Explanation Notice for Supervisor vs Director */}
      {isSupervisor && !isDirector && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-900 text-xs">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block text-sm mb-1">
              {isEN ? "Supervisor Access Level Active" : "تنبيه مستوى صلاحيات المشرف الإداري:"}
            </span>
            <span>
              {isEN 
                ? "As an administrative supervisor, you have operational access (attendance, student admissions desk, session monitoring). Sovereign branch settings and master password modifications are reserved for the accredited Branch Director."
                : "بصفتك مشرفاً إدارياً، تقتصر صلاحياتك على المهام التشغيلية اليومية وشباك القبول. التعديلات السيادية الكبرى وحذف القاعات الأساسية محفوظة للمدير التنفيذي للفرع."}
            </span>
          </div>
        </div>
      )}

      {/* SUBTAB 1: GENERAL & BRANCH-SPECIFIC SETTINGS */}
      {subTab === "general_and_branch" && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 w-full">
          
          {/* Section 1: General Settings (عامة) */}
          <div className="bg-white rounded-3xl p-7 sm:p-9 border border-purple-100 shadow-sm space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-purple-100">
              <Sliders className="w-5 h-5 text-purple-700" />
              <div>
                <h3 className="font-black text-[#2D0C4E] text-base">
                  {isEN ? "General Settings & Director Account" : "الإعدادات العامة والحساب الشخصي للمدير"}
                </h3>
                <p className="text-[11px] text-gray-500">
                  {isEN ? "Dashboard language, credentials, and password" : "لغة لوحة التحكم، بيانات الدخول وكلمة المرور في قاعدة البيانات"}
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* اللغة */}
              <div>
                <label className="block font-black text-gray-700 mb-1">
                  {isEN ? "Dashboard UI Language:" : "لغة لوحة التحكم والداشبورد:"}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleLangSelect("ar")}
                    className={`py-2 px-3 rounded-xl border text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 transition-all ${
                      lang === "ar"
                        ? "bg-[#2D0C4E] text-[#F6CF57] border-[#2D0C4E] shadow-xs"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    <span>العربية (الافتراضية)</span>
                    {lang === "ar" && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLangSelect("en")}
                    className={`py-2 px-3 rounded-xl border text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 transition-all ${
                      lang === "en"
                        ? "bg-[#2D0C4E] text-[#F6CF57] border-[#2D0C4E] shadow-xs"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    <span>English</span>
                    {lang === "en" && <Check className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* الاسم الكامل */}
              <div>
                <label className="block font-black text-gray-700 mb-1">
                  {isEN ? "Director Full Name (Database):" : "الاسم الكامل لمدير الفرع (قاعدة البيانات):"}
                </label>
                <input
                  type="text"
                  value={directorName}
                  onChange={(e) => setDirectorName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-800 outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              {/* اسم المستخدم */}
              <div>
                <label className="block font-black text-gray-700 mb-1">
                  {isEN ? "Login Username / Email Prefix:" : "اسم المستخدم للدخول (Username / Email):"}
                </label>
                <input
                  type="text"
                  value={directorUser}
                  onChange={(e) => setDirectorUser(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold text-gray-800 outline-none focus:border-purple-600 focus:bg-white text-left"
                  dir="ltr"
                />
              </div>

              {/* الهاتف */}
              <div>
                <label className="block font-black text-gray-700 mb-1">
                  {isEN ? "Director Phone Number:" : "رقم الهاتف الشخصي للمدير:"}
                </label>
                <input
                  type="text"
                  value={directorPhone}
                  onChange={(e) => setDirectorPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold text-gray-800 outline-none focus:border-purple-600 focus:bg-white text-left"
                  dir="ltr"
                />
              </div>

              {/* تغيير كلمة السر */}
              <div className="pt-3 border-t border-purple-50 space-y-3">
                <span className="block font-black text-[#2D0C4E] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-purple-600" />
                  <span>{isEN ? "Change Director Account Password:" : "تغيير كلمة المرور الخاصة بحساب مدير الفرع:"}</span>
                </span>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">
                    {isEN ? "Current Password (Optional verification):" : "كلمة المرور الحالية:"}
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={currentPass}
                    onChange={(e) => setCurrentPass(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono outline-none text-left"
                    dir="ltr"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">
                      {isEN ? "New Password:" : "كلمة المرور الجديدة:"}
                    </label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono outline-none text-left"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">
                      {isEN ? "Confirm New Password:" : "تأكيد كلمة المرور الجديدة:"}
                    </label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPass}
                      onChange={(e) => setConfirmPass(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono outline-none text-left"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Section 2: Branch Dedicated Settings (خاصة بفرع المعهد) */}
          <div className="bg-white rounded-3xl p-7 sm:p-9 border border-purple-100 shadow-sm space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-purple-100">
              <Building2 className="w-5 h-5 text-purple-700" />
              <div>
                <h3 className="font-black text-[#2D0C4E] text-base">
                  {isEN ? "Branch Details & Operational Settings" : "إعدادات الفرع والتشغيل وشباك القبول"}
                </h3>
                <p className="text-[11px] text-gray-500">
                  {isEN ? "Branch name, location, contact, and SMS templates" : "اسم الفرع المعتمد، العنوان، ساعات العمل، وقوالب رسائل الطلبة"}
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* اسم الفرع والمدينة */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Branch Name (Official):" : "اسم الفرع المعتمد:"}
                  </label>
                  <input
                    type="text"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-800 outline-none focus:border-purple-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "City / Province:" : "المدينة / الولاية:"}
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-800 outline-none focus:border-purple-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* العنوان التفصيلي */}
              <div>
                <label className="block font-black text-gray-700 mb-1">
                  {isEN ? "Official Branch Address:" : "العنوان الرسمي للفرع:"}
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-800 outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              {/* ساعات الدوام */}
              <div>
                <label className="block font-black text-gray-700 mb-1">
                  {isEN ? "Branch Working & Reception Hours:" : "ساعات دوام واستقبال الفرع:"}
                </label>
                <input
                  type="text"
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-800 outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              {/* الهاتف والبريد الإلكتروني للفرع */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Branch Reception Phone:" : "هاتف استقبال الفرع:"}
                  </label>
                  <input
                    type="text"
                    value={branchPhone}
                    onChange={(e) => setBranchPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold text-gray-800 outline-none text-left"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Emergency / Student Inquiries Hotline:" : "خط الطوارئ واستفسارات الطلبة:"}
                  </label>
                  <input
                    type="text"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold text-gray-800 outline-none text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* سعة القاعات الافتراضية ورابط جوجل مابس */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Default Classroom Capacity:" : "السعة الافتراضية للقاعات:"}
                  </label>
                  <input
                    type="text"
                    value={defaultRoomCap}
                    onChange={(e) => setDefaultRoomCap(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-black text-gray-700 mb-1">
                    {isEN ? "Google Maps Location Link:" : "رابط موقع الفرع على Google Maps:"}
                  </label>
                  <input
                    type="text"
                    value={googleMapsUrl}
                    onChange={(e) => setGoogleMapsUrl(e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono text-[11px] text-gray-800 outline-none text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* قالب SMS التلقائي */}
              <div>
                <label className="block font-black text-gray-700 mb-1 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-purple-700" />
                  <span>{isEN ? "Automatic SMS Template for Admissions:" : "قالب الرسالة القصيرة التلقائية (SMS) لشباك القبول:"}</span>
                </label>
                <textarea
                  rows={2}
                  value={autoSmsTemplate}
                  onChange={(e) => setAutoSmsTemplate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-medium text-gray-800 outline-none leading-relaxed text-xs"
                />
              </div>

              {/* تذييل وصل الصندوق */}
              <div>
                <label className="block font-black text-gray-700 mb-1 flex items-center gap-1.5">
                  <Receipt className="w-3.5 h-3.5 text-purple-700" />
                  <span>{isEN ? "Receipt Legal Footer Note:" : "تذييل وصل الصندوق والملاحظات القانونية:"}</span>
                </label>
                <textarea
                  rows={2}
                  value={receiptFooter}
                  onChange={(e) => setReceiptFooter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-medium text-gray-800 outline-none leading-relaxed text-xs"
                />
              </div>

              {/* زر الحفظ في قاعدة البيانات */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveAll}
                  disabled={isSaving}
                  className="w-full py-3.5 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] disabled:opacity-60 text-[#F6CF57] font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isEN ? "Save All Settings to Database" : "حفظ جميع إعدادات الفرع والحساب في قاعدة البيانات"}</span>
                </button>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* SUBTAB 2: RBAC PERMISSIONS MATRIX */}
      {subTab === "rbac" && (
        <div className="space-y-6">
          
          {/* Top 4 Security KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-500 font-bold block mb-1">
                  {isEN ? "Total Branch Staff" : "إجمالي طاقم الفرع"}
                </span>
                <span className="text-2xl font-black text-[#2D0C4E] font-mono">{users.length}</span>
                <span className="text-[10px] text-purple-700 font-bold block mt-1">
                  {isEN ? "Registered in database" : "مسجلون في قاعدة البيانات"}
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#2D0C4E] flex items-center justify-center">
                <Users className="w-6 h-6 text-[#8957BD]" />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-500 font-bold block mb-1">
                  {isEN ? "Active Roles" : "الأدوار المفعلة"}
                </span>
                <span className="text-2xl font-black text-[#2D0C4E] font-mono">03 أدوار</span>
                <span className="text-[10px] text-gray-500 font-bold block mt-1">
                  {isEN ? "Director • Supervisor • Teachers" : "مدير • مشرف • أساتذة"}
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-900 flex items-center justify-center">
                <KeyRound className="w-6 h-6 text-[#D97706]" />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-500 font-bold block mb-1">
                  {isEN ? "Current Branch" : "الفرع المعتمد"}
                </span>
                <span className="text-sm font-black text-emerald-700 truncate max-w-[130px] block">
                  {branch?.name || "فرع المعهد"}
                </span>
                <span className="text-[10px] text-emerald-600 font-bold block mt-1">
                  {isEN ? "Isolated scope" : "عزل بيانات صارم"}
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-900 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6 text-emerald-600" />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-500 font-bold block mb-1">
                  {isEN ? "Security Status" : "حالة التوثيق والأمان"}
                </span>
                <span className="text-2xl font-black text-[#2D0C4E] font-mono">100%</span>
                <span className="text-[10px] text-purple-700 font-bold block mt-1">
                  {isEN ? "Role-based isolation" : "تشفير وحماية العمليات"}
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#2D0C4E] flex items-center justify-center">
                <Lock className="w-6 h-6 text-[#2D0C4E]" />
              </div>
            </div>
          </div>

          {/* Filtering Bar */}
          <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-bold">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-gray-500">{isEN ? "Filter by role:" : "تصفية حسب الدور:"}</span>
              <button
                type="button"
                onClick={() => setRoleFilter("ALL")}
                className={`px-3.5 py-1.5 rounded-xl cursor-pointer ${
                  roleFilter === "ALL" ? "bg-[#2D0C4E] text-white" : "bg-purple-50 text-purple-900"
                }`}
              >
                {isEN ? "All" : "الكل"}
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter("admin")}
                className={`px-3.5 py-1.5 rounded-xl cursor-pointer ${
                  roleFilter === "admin" ? "bg-[#2D0C4E] text-white" : "bg-purple-50 text-purple-900"
                }`}
              >
                {isEN ? "Management & Supervisors" : "المشرفون والإدارة"}
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter("teacher")}
                className={`px-3.5 py-1.5 rounded-xl cursor-pointer ${
                  roleFilter === "teacher" ? "bg-[#2D0C4E] text-white" : "bg-purple-50 text-purple-900"
                }`}
              >
                {isEN ? "Teachers & Instructors" : "الأساتذة والمدرسون"}
              </button>
            </div>

            <div className="relative w-full md:w-72">
              <Search className={`w-4 h-4 text-gray-400 absolute top-1/2 -translate-y-1/2 ${isEN ? "left-3" : "right-3"}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEN ? "Search by name or email..." : "ابحث بالاسم أو البريد..."}
                className={`w-full py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-[#2D0C4E] ${
                  isEN ? "pl-9 pr-3 text-left" : "pl-3 pr-9 text-right"
                }`}
              />
            </div>
          </div>

          {/* Permissions Matrix Table */}
          <div className="bg-white rounded-3xl border border-purple-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#FAF5FC] text-[#553B6E] font-black border-b border-purple-100">
                  <tr>
                    <th className="py-3.5 px-4">{isEN ? "Staff Member / Email" : "المستخدم / البريد والصفة"}</th>
                    <th className="py-3.5 px-4 text-center">{isEN ? "Role" : "الدور الوظيفي"}</th>
                    <th className="py-3.5 px-4 text-center">{isEN ? "Student Admissions" : "تسجيل وحذف الطلبة"}</th>
                    <th className="py-3.5 px-4 text-center">{isEN ? "Attendance Edit" : "تعديل الحضور والغياب"}</th>
                    <th className="py-3.5 px-4 text-center">{isEN ? "Cash Register" : "قبض الأموال والصندوق"}</th>
                    <th className="py-3.5 px-4 text-center">{isEN ? "Rooms & Groups" : "الإشراف على القاعات"}</th>
                    <th className="py-3.5 px-4 text-center">{isEN ? "Payroll" : "التعديل على الأجور"}</th>
                    <th className="py-3.5 px-4 text-center">{isEN ? "Status" : "حالة الحساب"}</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-purple-50">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-purple-50/30 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#2D0C4E] flex items-center justify-center font-black text-xs shrink-0">
                            {u.avatarLetter || u.name?.charAt(0) || "م"}
                          </div>
                          <div>
                            <span className="font-black text-[#2D0C4E] block text-xs sm:text-sm">
                              {u.name}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono" dir="ltr">
                              {u.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-purple-100 text-[#2D0C4E]">
                          {u.roleBadge || u.role}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={u.canManageStudents}
                          onChange={() => togglePermission(u.id, "canManageStudents")}
                          className="w-4 h-4 text-[#2D0C4E] rounded cursor-pointer"
                        />
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={u.canEditAttendance}
                          onChange={() => togglePermission(u.id, "canEditAttendance")}
                          className="w-4 h-4 text-[#2D0C4E] rounded cursor-pointer"
                        />
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={u.canManageCash}
                          onChange={() => togglePermission(u.id, "canManageCash")}
                          className="w-4 h-4 text-[#2D0C4E] rounded cursor-pointer"
                        />
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={u.canManageGroups}
                          onChange={() => togglePermission(u.id, "canManageGroups")}
                          className="w-4 h-4 text-[#2D0C4E] rounded cursor-pointer"
                        />
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={u.canManagePayroll}
                          onChange={() => togglePermission(u.id, "canManagePayroll")}
                          className="w-4 h-4 text-[#2D0C4E] rounded cursor-pointer"
                        />
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                          {isEN ? "Active" : "مفعل ونشط"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
