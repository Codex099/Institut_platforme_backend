"use client";

import { useState, useEffect, useCallback } from "react";
import { usePortalLanguage } from "@/lib/usePortalLanguage";

export interface BranchContextData {
  id: number;
  name: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  capacity: string;
  google_maps_url?: string;
  director_id?: number | null;
  director_name: string;
  director_username?: string;
  director_phone?: string;
}

export interface BranchContextStats {
  rooms_count: number;
  slots_count: number;
  teachers_count: number;
}

export interface BranchSimple {
  id: number;
  name: string;
  city: string;
  phone?: string;
  address?: string;
}

export function useBranchContext() {
  const { isEN } = usePortalLanguage();
  const [branchId, setBranchId] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("user_branch_id");
      if (saved && !isNaN(Number(saved))) return Number(saved);
    }
    return 1;
  });

  const [branch, setBranch] = useState<BranchContextData | null>(null);
  const [stats, setStats] = useState<BranchContextStats>({
    rooms_count: 0,
    slots_count: 0,
    teachers_count: 0,
  });
  const [allBranches, setAllBranches] = useState<BranchSimple[]>([]);
  const [loading, setLoading] = useState(true);

  // User details
  const [userName, setUserName] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("branch_director");
  const [userEmail, setUserEmail] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const name = localStorage.getItem("user_full_name");
      if (name) setUserName(name);
      const role = localStorage.getItem("user_role_raw");
      if (role) setUserRole(role);
      const email = localStorage.getItem("user_email");
      if (email) setUserEmail(email);
      const savedBid = localStorage.getItem("user_branch_id");
      if (savedBid && !isNaN(Number(savedBid))) setBranchId(Number(savedBid));
    }
  }, []);

  const fetchContext = useCallback(async (bid?: number) => {
    try {
      setLoading(true);
      const targetId = bid || branchId || 1;
      const email = typeof window !== "undefined" ? localStorage.getItem("user_email") || "" : "";
      const token = typeof window !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("access_token") : null;
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`/api/v1/branch-portal/context?branch_id=${targetId}&user_email=${encodeURIComponent(email)}`, { headers });
      if (res.ok) {
        const data = await res.json();
        if (data.branch) {
          setBranch(data.branch);
          // If director name is in DB, update userName if not custom
          if (data.branch.director_name && data.branch.director_name !== "لم يحدد بعد") {
            const currentStoredName = localStorage.getItem("user_full_name");
            if (!currentStoredName || currentStoredName === "مدير الفرع المشرف") {
              setUserName(data.branch.director_name);
              localStorage.setItem("user_full_name", data.branch.director_name);
            }
          }
        }
        if (data.stats) setStats(data.stats);
        if (data.all_branches) setAllBranches(data.all_branches);
      }
    } catch (e) {
      console.warn("Failed to load branch context:", e);
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    fetchContext(branchId);
  }, [branchId, fetchContext]);

  const switchBranch = (newId: number) => {
    setBranchId(newId);
    if (typeof window !== "undefined") {
      localStorage.setItem("user_branch_id", String(newId));
    }
    fetchContext(newId);
  };

  const isDirector = userRole === "branch_director" || userRole === "super_admin";
  const isSupervisor = userRole === "supervisor" || userRole === "branch_supervisor";

  const roleLabel = userRole === "super_admin"
    ? (isEN ? "General Manager" : "المدير العام (Big Boss)")
    : isSupervisor
    ? (isEN ? "Administrative Supervisor" : "المشرف الإداري")
    : (isEN ? "Certified Branch Director" : "مدير الفرع المعتمد");

  return {
    branch,
    stats,
    allBranches,
    branchId: branch?.id || branchId,
    switchBranch,
    loading,
    refreshContext: () => fetchContext(branchId),
    userName,
    userRole,
    isDirector,
    isSupervisor,
    roleLabel,
  };
}
