"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import {
  clearAuth,
  getStoredUser,
  getToken,
  hasBackofficeAccess,
  isOwnerAccess,
  normalizeAuthUser,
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
        current = normalizeAuthUser(me);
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

      if (!hasBackofficeAccess(current)) {
        router.replace("/dashboard/requests");
        return;
      }

      const ownerOnlyPrefixes = [
        "/backoffice/office-users",
        "/backoffice/masters",
        "/backoffice/billings",
        "/backoffice/finance",
        "/backoffice/mis",
      ];
      if (
        !isOwnerAccess(current) &&
        ownerOnlyPrefixes.some(
          (prefix) =>
            pathname === prefix || pathname.startsWith(`${prefix}/`)
        )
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
