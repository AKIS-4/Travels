"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getToken, syncAuthCookie } from "@/lib/auth";

/**
 * Keeps the session cookie aligned with localStorage so middleware can gate routes.
 * Also recovers sessions created before the cookie existed.
 */
export default function AuthCookieSync() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    syncAuthCookie();
    const token = getToken();
    if (!token) return;

    if (pathname === "/signin" || pathname === "/signup") {
      const next = searchParams.get("next");
      router.replace(next && next.startsWith("/") ? next : "/");
    }
  }, [pathname, router, searchParams]);

  return null;
}
