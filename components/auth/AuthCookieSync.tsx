"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getToken, syncAuthCookie } from "@/lib/auth";

/**
 * Keeps the session cookie aligned with localStorage so middleware can gate routes.
 * Recovers sessions created before the cookie existed.
 * If an already-authed user opens /signin or /signup, full-navigate home so middleware sees the cookie.
 */
export default function AuthCookieSync() {
  const pathname = usePathname();

  useEffect(() => {
    syncAuthCookie();
  }, [pathname]);

  useEffect(() => {
    function onAuthChange() {
      syncAuthCookie();
    }
    window.addEventListener("voya-auth-change", onAuthChange);
    return () => window.removeEventListener("voya-auth-change", onAuthChange);
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    if (pathname === "/signin" || pathname === "/signup") {
      // Full load — soft replace races middleware on first paint after login.
      window.location.replace("/");
    }
  }, [pathname]);

  return null;
}
