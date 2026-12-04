"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import {
  clearAuth,
  getStoredUser,
  getToken,
  isOwnerRole,
  isStaffRole,
  setAuth,
  type AuthUser,
} from "@/lib/auth";

export default function BackofficeAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function gate() {
      const token = getToken();
      if (!token) {
        router.replace(`/signin?next=${encodeURIComponent(pathname)}`);
        return;
      }

      let current = getStoredUser();
      try {
        const me = await apiFetch<AuthUser>("/api/v1/auth/me");
        if (cancelled) return;
        current = { ...me, role: me.role || "customer" };
        setAuth({
          access_token: token,
          token_type: "bearer",
          user: current,
        });
      } catch {
        if (cancelled) return;
        clearAuth();
        router.replace(`/signin?next=${encodeURIComponent(pathname)}`);
        return;
      }

      if (!isStaffRole(current?.role)) {
        router.replace("/dashboard/requests");
        return;
      }

      if (
        pathname.startsWith("/backoffice/settings") &&
        !isOwnerRole(current?.role)
      ) {
        router.replace("/backoffice/dashboard");
        return;
      }

      setReady(true);
    }

    void gate();
    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (!ready) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
