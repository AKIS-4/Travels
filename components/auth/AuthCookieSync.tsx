"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getToken, syncAuthCookie } from "@/lib/auth";

/**
 * Keeps the session cookie aligned with localStorage so middleware can gate routes.
 * Also recovers sessions created before the cookie existed.
 */
export default function AuthCookieSync() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    syncAuthCookie();
    const token = getToken();
    if (!token) return;

    if (pathname === "/signin" || pathname === "/signup") {
      router.replace("/");
    }
  }, [pathname, router]);

  return null;
}
