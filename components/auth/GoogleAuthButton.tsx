"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { setAuth, type AuthResponse } from "@/lib/auth";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (
            parent: HTMLElement,
            config: Record<string, unknown>
          ) => void;
        };
      };
    };
  }
}

function postAuthPath(next: string | null): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return "/";
}

type Props = {
  label?: string;
};

export default function GoogleAuthButton({ label = "Continue with Google" }: Props) {
  const searchParams = useSearchParams();
  const hostRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const clientId = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "").trim();

  useEffect(() => {
    if (!clientId || !hostRef.current) return;
    let cancelled = false;

    async function onCredential(response: { credential?: string }) {
      const idToken = response.credential;
      if (!idToken) {
        setError("Google sign-in returned no credential.");
        return;
      }
      setError("");
      try {
        const data = await apiFetch<AuthResponse>("/api/v1/auth/google", {
          method: "POST",
          auth: false,
          body: { idToken },
        });
        setAuth(data);
        window.location.assign(postAuthPath(searchParams.get("next")));
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : "Google sign-in failed. Please try again."
        );
      }
    }

    function mountButton() {
      if (cancelled || !hostRef.current || !window.google?.accounts?.id) return;
      hostRef.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: onCredential,
        ux_mode: "popup",
      });
      window.google.accounts.id.renderButton(hostRef.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "pill",
        width: hostRef.current.offsetWidth || 320,
      });
      setReady(true);
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-google-gis="1"]'
    );
    if (existing && window.google?.accounts?.id) {
      mountButton();
      return () => {
        cancelled = true;
      };
    }

    const script = existing || document.createElement("script");
    if (!existing) {
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.dataset.googleGis = "1";
      document.head.appendChild(script);
    }
    script.addEventListener("load", mountButton);
    if (window.google?.accounts?.id) mountButton();

    return () => {
      cancelled = true;
      script.removeEventListener("load", mountButton);
    };
  }, [clientId, searchParams]);

  if (!clientId) {
    return (
      <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
        Google Sign-In needs{" "}
        <code className="font-semibold">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in
        the frontend env and matching{" "}
        <code className="font-semibold">GOOGLE_CLIENT_ID</code> on the API.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {!ready ? (
        <button
          type="button"
          disabled
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-500"
        >
          {label}…
        </button>
      ) : null}
      <div ref={hostRef} className="flex w-full justify-center [&>div]:w-full" />
      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
