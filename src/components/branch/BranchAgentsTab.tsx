"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  Users, 
  UserPlus, 
  Search, 
  Edit3, 
  Trash2, 
  Lock, 
  CheckCircle2, 
  AlertCircle, 
  Receipt, 
  ArrowRightLeft, 
  Clock, 
  Calendar, 
  DollarSign, 
  Key, 
  Download, 
  RefreshCw,
  Phone,
  Mail,
  ShieldCheck,
  Building2,
  X
} from "lucide-react";
import { downloadCSV } from "@/lib/exportExcel";
import { useBranchContext } from "@/lib/useBranchContext";
import { getAuthHeaders } from "@/lib/security";

interface AgentItem {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  is_active: boolean;
  branch_id: number;
  role: string;
  role_label: string;
  operations_count: number;
  total_collected: number;
  created_at: string;
}

interface OperationItem {
  id: number;
  receiptNumber?: string;
  referenceNum?: string;
  studentName?: string;
  courseTitle?: string;
  cashierName?: string;
  senderName?: string;
  receiverName?: string;
  amount?: number;
  handoverAmount?: number;
  paymentMethod?: string;
  type?: string;
  status?: string;
  motif?: string;
  notes?: string;
  createdAt?: string;
}

export const BranchAgentsTab: React.FC = () => {
  const { branchId, branch } = useBranchContext();
  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [operations, setOperations] = useState<{
    transactions: OperationItem[];
    fundTransfers: OperationItem[];
    preRegistrations: any[];
  }>({ transactions: [], fundTransfers: [], preRegistrations: [] });

  const [isLoading, setIsLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<"agents_list" | "operations_log" | "handover_log">("agents_list");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAgentFilter, setSelectedAgentFilter] = useState<string>("ALL");

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAgent, setEditingAgent] = useState<AgentItem | null>(null);

  // Form State
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchAgentsAndOps = useCallback(async () => {
    try {
      setIsLoading(true);
      const [agentsRes, opsRes] = await Promise.all([
        fetch(`/api/v1/branch-portal/agents?branch_id=${branchId || 1}`, { headers: getAuthHeaders() }),
        fetch(`/api/v1/branch-portal/agent-operations?branch_id=${branchId || 1}`, { headers: getAuthHeaders() })
      ]);

      if (agentsRes.ok) {
        const data = await agentsRes.json();
        setAgents(Array.isArray(data) ? data : []);
      }
      if (opsRes.ok) {
        const opsData = await opsRes.json();
        setOperations(opsData || { transactions: [], fundTransfers: [], preRegistrations: [] });
      }
    } catch (err) {
      console.error("Error fetching branch agents:", err);
    } finally {
      setIsLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    fetchAgentsAndOps();
  }, [fetchAgentsAndOps]);

  // Handle Add Agent
  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formName.trim() || !formEmail.trim() || !formPassword.trim()) {
      setFormError("يرجى ملء جميع الحقول الإلزامية (الاسم، البريد، كلمة المرور)");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/v1/branch-portal/agents", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          branch_id: branchId || 1,
          full_name: formName.trim(),
          email: formEmail.trim().toLowerCase(),
          password: formPassword.trim(),
          phone: formPhone.trim(),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "فشل إنشاء حساب العون الإداري");
      }

      setShowAddModal(false);
      setFormName("");
      setFormEmail("");
      setFormPassword("");
      setFormPhone("");
      await fetchAgentsAndOps();
    } catch (err: any) {
      setFormError(err.message || "حدث خطأ أثناء إنشاء الحساب");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Edit Agent
  const handleUpdateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAgent) return;
    setFormError(null);

    try {
      setIsSubmitting(true);
      const payload: any = {
        full_name: formName.trim(),
        email: formEmail.trim().toLowerCase(),
        phone: formPhone.trim(),
      };
      if (formPassword.trim()) {
        payload.password = formPassword.trim();
      }

      const res = await fetch(`/api/v1/branch-portal/agents/${editingAgent.id}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "فشل تعديل بيانات العون");
      }

      setShowEditModal(false);
      setEditingAgent(null);
      await fetchAgentsAndOps();
    } catch (err: any) {
      setFormError(err.message || "حدث خطأ أثناء تعديل البيانات");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle Active Status
  const handleToggleStatus = async (agent: AgentItem) => {
    const actionLabel = agent.is_active ? "تعليق / تجميد" : "تفعيل";
    if (!confirm(`هل أنت متأكد من ${actionLabel} حساب العون "${agent.full_name}"؟`)) return;

    try {
      const res = await fetch(`/api/v1/branch-portal/agents/${agent.id}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ is_active: !agent.is_active }),
      });
      if (res.ok) {
        await fetchAgentsAndOps();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Delete
  const handleDeleteAgent = async (agent: AgentItem) => {
    if (!confirm(`تحذير: هل أنت متأكد من حذف حساب العون "${agent.full_name}" نهائياً؟`)) return;

    try {
      const res = await fetch(`/api/v1/branch-portal/agents/${agent.id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        await fetchAgentsAndOps();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Open Edit Modal
  const openEdit = (agent: AgentItem) => {
    setEditingAgent(agent);
    setFormName(agent.full_name);
    setFormEmail(agent.email);
    setFormPhone(agent.phone || "");
    setFormPassword("");
    setFormError(null);
    setShowEditModal(true);
  };

  // Export CSV
  const handleExportAgents = () => {
    const headers = ["معرف العون", "الاسم الكامل", "البريد الإلكتروني", "الهاتف", "الحالة", "عدد العمليات", "إجمالي التحصيل (دج)", "الفرع"];
    const rows = agents.map(a => [
      a.id,
      a.full_name,
      a.email,
      a.phone,
      a.is_active ? "نشط" : "معلق",
      a.operations_count,
      a.total_collected,
      branch?.name || "فرع الشلف"
    ]);
    downloadCSV("أعوان_الاستقبال_بالفرع", headers, rows);
  };

  const handleExportOperations = () => {
    const headers = ["رقم الوصل", "اسم الطالب", "الدورة", "أمين الصندوق (العون)", "المبلغ (دج)", "طريقة الدفع", "التاريخ"];
    const rows = operations.transactions.map(t => [
      t.receiptNumber,
      t.studentName,
      t.courseTitle,
      t.cashierName,
      t.amount,
      t.paymentMethod,
      t.createdAt
    ]);
    downloadCSV("سجل_عمليات_أعوان_الاستقبال", headers, rows);
  };

  // Filtered lists
  const filteredAgents = agents.filter(a => {
    return searchTerm === "" || 
      a.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.phone.includes(searchTerm);
  });

  const filteredTransactions = operations.transactions.filter(t => {
    const matchSearch = searchTerm === "" ||
      (t.studentName && t.studentName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.receiptNumber && t.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.cashierName && t.cashierName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchAgent = selectedAgentFilter === "ALL" || (t.cashierName && t.cashierName.includes(selectedAgentFilter));
    return matchSearch && matchAgent;
  });

  const totalCollectedByBranchAgents = operations.transactions.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  const totalOperationsCount = operations.transactions.length;

  return (
    <div className="space-y-6">
      
      {/* 1. ترويسة الصفحة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-purple-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-purple-100 text-[#2D0C4E]">
              {branch?.name || "فرع الشلف - الشطية"}
            </span>
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              أعوان خاصين بالفرع ومربوطين بالداتابايز
            </span>
          </div>
          <h2 className="text-xl font-black text-[#2D0C4E]">
            إدارة أعوان الاستقبال ومتابعة تفاصيل عملياتهم (Agents Administratifs)
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            إضافة وتعديل حسابات أعوان الفرع، مراقبة مقبوضاتهم، متابعة محاضر تسليم العهدة، وفحص كافة الحركات المسجلة.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setFormName("");
              setFormEmail("");
              setFormPassword("");
              setFormPhone("");
              setFormError(null);
              setShowAddModal(true);
            }}
            className="px-4 py-2.5 rounded-2xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] text-xs font-black shadow-md flex items-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <UserPlus className="w-4 h-4 text-[#F6CF57]" />
            <span>إضافة عون إداري للفرع +</span>
          </button>
        </div>
      </div>

      {/* 2. بطاقات مؤشرات أعوان الفرع */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-purple-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">عدد أعوان الفرع</span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#2D0C4E] mt-2 font-mono">
            {agents.length} <span className="text-xs font-bold text-gray-500">عون معتمد</span>
          </div>
          <p className="text-[11px] font-bold text-emerald-600 mt-1">
            {agents.filter(a => a.is_active).length} حساب نشط
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-purple-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">إجمالي عمليات المقبوضات</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#2D0C4E] mt-2 font-mono">
            {totalOperationsCount} <span className="text-xs font-bold text-gray-500">حركة قبض</span>
          </div>
          <p className="text-[11px] font-bold text-purple-700 mt-1">
            صادرة عن شباك الاستقبال
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-purple-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">إجمالي المبالغ المحصلة</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2 font-mono">
            {totalCollectedByBranchAgents.toLocaleString("ar-DZ")} <span className="text-xs font-bold text-gray-500">دج</span>
          </div>
          <p className="text-[11px] font-bold text-gray-500 mt-1">
            إجمالي مداخيل الأعوان
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-purple-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">محاضر تسليم العهدة</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-blue-700 mt-2 font-mono">
            {operations.fundTransfers.length} <span className="text-xs font-bold text-gray-500">محضر تسليم</span>
          </div>
          <p className="text-[11px] font-bold text-blue-600 mt-1">
            مبينة ومسجلة للمدير
          </p>
        </div>
      </div>

      {/* 3. تبويبات التحكم والمراقبة */}
      <div className="flex items-center gap-2 border-b border-purple-100 pb-2">
        <button
          onClick={() => setActiveSubTab("agents_list")}
          className={`px-4 py-2 rounded-2xl text-xs font-black transition-all cursor-pointer ${
            activeSubTab === "agents_list"
              ? "bg-[#2D0C4E] text-[#F6CF57] shadow-sm"
              : "bg-white text-gray-600 hover:bg-purple-50"
          }`}
        >
          أعوان الفرع المعتمدين ({agents.length})
        </button>

        <button
          onClick={() => setActiveSubTab("operations_log")}
          className={`px-4 py-2 rounded-2xl text-xs font-black transition-all cursor-pointer ${
            activeSubTab === "operations_log"
              ? "bg-[#2D0C4E] text-[#F6CF57] shadow-sm"
              : "bg-white text-gray-600 hover:bg-purple-50"
          }`}
        >
          تفاصيل عمليات ومقبوضات الأعوان ({operations.transactions.length})
        </button>

        <button
          onClick={() => setActiveSubTab("handover_log")}
          className={`px-4 py-2 rounded-2xl text-xs font-black transition-all cursor-pointer ${
            activeSubTab === "handover_log"
              ? "bg-[#2D0C4E] text-[#F6CF57] shadow-sm"
              : "bg-white text-gray-600 hover:bg-purple-50"
          }`}
        >
          محاضر تسليم العهدة النقدية للمدير ({operations.fundTransfers.length})
        </button>
      </div>

      {/* 4. محتوى التبويب الأول: قائمة أعوان الفرع */}
      {activeSubTab === "agents_list" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-purple-100 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="بحث باسم العون، البريد، أو الهاتف..."
                className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white"
              />
            </div>

            <button
              onClick={handleExportAgents}
              className="px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-gray-500" />
              <span>تصدير قائمة الأعوان Excel</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-purple-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-[#FAF5FC] text-[#2D0C4E] font-black border-b border-purple-100">
                  <tr>
                    <th className="p-4">اسم العون الإداري</th>
                    <th className="p-4">البريد الإلكتروني</th>
                    <th className="p-4">رقم الهاتف</th>
                    <th className="p-4">حركات القبض</th>
                    <th className="p-4">إجمالي التحصيل</th>
                    <th className="p-4">الحالة والصلاحية</th>
                    <th className="p-4 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredAgents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-400 font-bold">
                        لا يوجد أعوان مسجلين بهذا الفرع حالياً. انقر على &quot;إضافة عون إداري للفرع +&quot; لإنشاء حساب جديد.
                      </td>
                    </tr>
                  ) : (
                    filteredAgents.map((agent) => (
                      <tr key={agent.id} className="hover:bg-purple-50/40 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#2D0C4E] flex items-center justify-center font-black text-sm">
                              {agent.full_name.slice(0, 1).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-black text-gray-900">{agent.full_name}</div>
                              <div className="text-[10px] text-purple-700 font-bold">{agent.role_label}</div>
                            </div>
                          </div>
                        </td>

                        <td className="p-4 font-mono text-gray-600">
                          {agent.email}
                        </td>

                        <td className="p-4 font-mono text-gray-600">
                          {agent.phone || "-"}
                        </td>

                        <td className="p-4 font-bold text-gray-800">
                          {agent.operations_count} حركة
                        </td>

                        <td className="p-4 font-black text-emerald-700 font-mono">
                          {agent.total_collected.toLocaleString("ar-DZ")} دج
                        </td>

                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${
                            agent.is_active 
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}>
                            {agent.is_active ? "حساب نشط ومصرح" : "حساب معلق"}
                          </span>
                        </td>

                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openEdit(agent)}
                              className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 cursor-pointer transition-colors"
                              title="تعديل معلومات العون أو كلمة المرور"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleToggleStatus(agent)}
                              className={`p-2 rounded-xl cursor-pointer transition-colors ${
                                agent.is_active 
                                  ? "bg-amber-50 hover:bg-amber-100 text-amber-700" 
                                  : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                              }`}
                              title={agent.is_active ? "تجميد الحساب" : "إعادة التفعيل"}
                            >
                              <Lock className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleDeleteAgent(agent)}
                              className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer transition-colors"
                              title="حذف الحساب نهائياً"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. محتوى التبويب الثاني: تفاصيل عمليات ومقبوضات الأعوان */}
      {activeSubTab === "operations_log" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-purple-100 shadow-xs">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="بحث برقم الوصل، اسم الطالب، أو العون..."
                  className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white"
                />
              </div>

              <select
                value={selectedAgentFilter}
                onChange={(e) => setSelectedAgentFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 focus:bg-white font-bold text-gray-700"
              >
                <option value="ALL">جميع الأعوان</option>
                {agents.map(a => (
                  <option key={a.id} value={a.full_name}>{a.full_name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleExportOperations}
              className="px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-gray-500" />
              <span>تصدير العمليات Excel</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-purple-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-[#FAF5FC] text-[#2D0C4E] font-black border-b border-purple-100">
                  <tr>
                    <th className="p-4">رقم الوصل</th>
                    <th className="p-4">اسم الطالب</th>
                    <th className="p-4">الدورة / البيان</th>
                    <th className="p-4">العون الإداري (أمين الصندوق)</th>
                    <th className="p-4">المبلغ المقبوض</th>
                    <th className="p-4">طريقة الدفع</th>
                    <th className="p-4">التوقيت والتاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-400 font-bold">
                        لا توجد حركات قبض مسجلة مطابقة لبحثك.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-purple-50/40 transition-colors">
                        <td className="p-4 font-mono font-black text-purple-900">
                          {tx.receiptNumber}
                        </td>
                        <td className="p-4 font-black text-gray-900">
                          {tx.studentName}
                        </td>
                        <td className="p-4 text-gray-700 font-medium">
                          {tx.courseTitle}
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-[#2D0C4E] bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                            {tx.cashierName || "عون الاستقبال"}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-black text-emerald-700 text-sm">
                          {Number(tx.amount).toLocaleString("ar-DZ")} دج
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-100 text-gray-700">
                            {tx.paymentMethod === "cash" ? "نقداً (كاش)" : (tx.paymentMethod === "edahabia" ? "بطاقة ذهبية" : "CCP")}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-gray-500 text-[11px]">
                          {tx.createdAt ? tx.createdAt.slice(0, 16).replace("T", " ") : "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 6. محتوى التبويب الثالث: محاضر تسليم العهدة النقدية للمدير */}
      {activeSubTab === "handover_log" && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-purple-100 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-purple-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-[#2D0C4E]">محاضر تسليم العهدة النقدية من الأعوان لمدير الفرع</h3>
                <p className="text-xs text-gray-500 mt-0.5">مطابقة واستلام المبالغ النقدية اليومية المحصلة بشباك الاستقبال وإبراء ذمة العون.</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                إجمالي المحاضر: {operations.fundTransfers.length}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-[#FAF5FC] text-[#2D0C4E] font-black border-b border-purple-100">
                  <tr>
                    <th className="p-4">الرقم المرجعي</th>
                    <th className="p-4">المسلّم (العون الإداري)</th>
                    <th className="p-4">المستلم (مدير الفرع)</th>
                    <th className="p-4">مبلغ العهدة</th>
                    <th className="p-4">البيان والغرض</th>
                    <th className="p-4">حالة المحضر</th>
                    <th className="p-4">التاريخ والتوقيت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {operations.fundTransfers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-400 font-bold">
                        لا توجد محاضر تسليم عهدة مسجلة بعد في هذا الفرع.
                      </td>
                    </tr>
                  ) : (
                    operations.fundTransfers.map((item) => (
                      <tr key={item.id} className="hover:bg-purple-50/40 transition-colors">
                        <td className="p-4 font-mono font-black text-purple-900">
                          {item.referenceNum}
                        </td>
                        <td className="p-4 font-black text-gray-900">
                          {item.senderName}
                        </td>
                        <td className="p-4 font-bold text-[#2D0C4E]">
                          {item.receiverName}
                        </td>
                        <td className="p-4 font-mono font-black text-emerald-700 text-sm">
                          {Number(item.handoverAmount || 0).toLocaleString("ar-DZ")} دج
                        </td>
                        <td className="p-4 text-gray-600 max-w-xs truncate">
                          {item.motif || "تسليم عهدة دورية"}
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                            item.status === "confirmed"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : (item.status === "pending"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-rose-50 text-rose-700 border-rose-200")
                          }`}>
                            {item.status === "confirmed" ? "تم الاستلام والتأكيد" : (item.status === "pending" ? "قيد التأكيد" : item.status)}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-gray-500 text-[11px]">
                          {item.createdAt ? item.createdAt.slice(0, 16).replace("T", " ") : "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 7. Modal: إضافة عون إداري جديد للفرع */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-purple-100 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-[#2D0C4E] p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F6CF57] text-[#2D0C4E] flex items-center justify-center font-black">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black">إضافة عون إداري جديد لفرع {branch?.name}</h3>
                  <p className="text-[11px] text-purple-200">إنشاء حساب رسمي بصلاحيات شباك الاستقبال والقبض</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAgent} className="p-6 space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block font-black text-gray-700 mb-1">الاسم الكامل للعون الإداري *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="مثال: سفيان بن عمار"
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white text-xs"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">البريد الإلكتروني (لتسجيل الدخول) *</label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="agent.chlef@fasaha.dz"
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white font-mono text-xs"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">كلمة المرور الابتدائية *</label>
                <input
                  type="password"
                  required
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="كلمة مرور الدخول للمنصة"
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white text-xs"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">رقم الهاتف للتواصل</label>
                <input
                  type="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="05 / 06 / 07..."
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 bg-gray-50 focus:bg-white font-mono text-xs"
                />
              </div>

              <div className="p-3 bg-purple-50 rounded-xl border border-purple-100 text-[11px] text-purple-900 font-bold space-y-1">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                  <span>الصلاحيات التلقائية الممنوحة للعون:</span>
                </div>
                <p className="text-gray-600 text-[10px]">
                  تسجيل الطلبة الجدد • متابعة الحجوزات 48h • شباك القبض وإصدار وصولات A4 • متابعة الديون • إعداد محضر تسليم العهدة للمدير.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <UserPlus className="w-4 h-4 text-[#F6CF57]" />
                  <span>{isSubmitting ? "جارٍ الحفظ..." : "تأكيد إضافة العون"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8. Modal: تعديل بيانات العون الإداري */}
      {showEditModal && editingAgent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-purple-100 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-[#2D0C4E] p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F6CF57] text-[#2D0C4E] flex items-center justify-center font-black">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black">تعديل بيانات العون ({editingAgent.full_name})</h3>
                  <p className="text-[11px] text-purple-200">تحديث البريد، الهاتف، أو إعادة تعيين كلمة المرور</p>
                </div>
              </div>
              <button 
                onClick={() => setShowEditModal(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateAgent} className="p-6 space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block font-black text-gray-700 mb-1">الاسم الكامل *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 text-xs"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">البريد الإلكتروني *</label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">كلمة المرور الجديدة (اتركها فارغة إذا لم ترغب بالتغيير)</label>
                <input
                  type="password"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="أدخل كلمة مرور جديدة للتعديل..."
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 text-xs"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">رقم الهاتف</label>
                <input
                  type="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-600 font-mono text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-[#F6CF57] font-black shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
                  <span>{isSubmitting ? "جارٍ الحفظ..." : "حفظ التعديلات"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
