"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface PortalAuthGuardProps {
  allowedRoles: string[];
  children: React.ReactNode;
}

function getHomePathForRole(role: string): string {
  switch (role) {
    case "super_admin":
      return "/admin";
    case "branch_director":
    case "director":
    case "supervisor":
    case "branch_supervisor":
      return "/branch";
    case "agent":
    case "administrative_agent":
    case "receptionist":
      return "/agent";
    case "teacher":
      return "/teacher";
    case "student":
      return "/student";
    default:
      return "/login";
  }
}

export function PortalAuthGuard({ allowedRoles, children }: PortalAuthGuardProps) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function verifySession() {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token") || localStorage.getItem("access_token")
          : null;

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const res = await fetch("/api/v1/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (!res.ok) {
          localStorage.removeItem("token");
          localStorage.removeItem("access_token");
          router.replace("/login");
          return;
        }

        const me = await res.json();
        if (!me || me.is_active === false || !allowedRoles.includes(me.role)) {
          const target = me?.role ? getHomePathForRole(me.role) : "/login";
          router.replace(target === window.location.pathname ? "/login" : target);
          return;
        }

        if (!cancelled) {
          setAuthorized(true);
        }
      } catch {
        router.replace("/login");
      }
    }

    verifySession();
    return () => {
      cancelled = true;
    };
  }, [allowedRoles, router]);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#fff7fb] flex items-center justify-center text-[#2f003b] font-bold">
        جاري التحقق من الجلسة...
      </div>
    );
  }

  return <>{children}</>;
}
