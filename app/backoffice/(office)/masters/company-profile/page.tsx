"use client";

import { useEffect, useState } from "react";
import {
  Facebook,
  Instagram,
  Linkedin,
  MapPin,
  Pencil,
  Twitter,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api";
import { getStoredUser, isOwnerAccess } from "@/lib/auth";
import {
  DEFAULT_COMPANY_PROFILE,
  getCompanyProfile,
  saveCompanyProfile,
  type CompanyProfile,
} from "@/lib/company-profile";

type FieldGroup = {
  title: string;
  fields: { key: keyof CompanyProfile; label: string; multiline?: boolean }[];
};

const GROUPS: FieldGroup[] = [
  {
    title: "Identity",
    fields: [
      { key: "companyName", label: "Company name" },
      { key: "address", label: "Address", multiline: true },
    ],
  },
  {
    title: "Contact",
    fields: [
      { key: "telephones", label: "Tel / Mobile" },
      { key: "email", label: "Email" },
      { key: "website", label: "Website" },
    ],
  },
  {
    title: "Tax & compliance",
    fields: [
      { key: "gstin", label: "GSTIN" },
      { key: "pan", label: "PAN" },
      { key: "gstRate", label: "GST rate (%)" },
    ],
  },
  {
    title: "Banking",
    fields: [
      { key: "bankName", label: "Bank name" },
      { key: "branch", label: "Branch" },
      { key: "accountNumber", label: "Account number" },
      { key: "ifsc", label: "IFSC" },
      { key: "upiId", label: "UPI ID" },
    ],
  },
];

function valueOrDash(value: string | number) {
  const text = String(value ?? "").trim();
  return text ? text : "—";
}

export default function CompanyProfilePage() {
  const [profile, setProfile] = useState<CompanyProfile>(DEFAULT_COMPANY_PROFILE);
  const [draft, setDraft] = useState<CompanyProfile>(DEFAULT_COMPANY_PROFILE);
  const [editing, setEditing] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isOwner = isOwnerAccess(getStoredUser());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getCompanyProfile();
        if (!cancelled) {
          setProfile(data);
          setDraft(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load company profile."
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function openEdit() {
    setDraft(profile);
    setEditing(true);
  }

  function cancelEdit() {
    setDraft(profile);
    setEditing(false);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const saved = await saveCompanyProfile(draft);
      setProfile(saved);
      setDraft(saved);
      setEditing(false);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to save company profile."
      );
    } finally {
      setSaving(false);
    }
  }

  function updateField<K extends keyof CompanyProfile>(
    key: K,
    value: CompanyProfile[K]
  ) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="w-full">
      {error && !editing && (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800/70">
            Agency
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900 sm:text-[1.75rem]">
            Company profile
          </h1>
        </div>

        {isOwner && !editing && (
          <button
            type="button"
            onClick={openEdit}
            className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white transition hover:bg-teal-900"
          >
            <Pencil size={14} />
            Edit profile
          </button>
        )}
      </div>

      <div className="grid w-full gap-5 lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <aside className="h-fit overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="relative h-20 bg-gradient-to-br from-teal-900 via-teal-800 to-stone-800">
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.35), transparent 45%), radial-gradient(circle at 80% 0%, rgba(255,255,255,0.18), transparent 40%)",
              }}
            />
          </div>
          <div className="relative px-5 pb-5 pt-0">
            <div className="-mt-9 mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-white bg-stone-900 text-center shadow-md">
              <div className="leading-none text-white">
                <p className="text-[8px] font-medium tracking-[0.16em] text-stone-300">
                  ANAND
                </p>
                <p className="mt-0.5 text-xs font-semibold tracking-wide">
                  TRAVELS
                </p>
              </div>
            </div>
            <h2 className="text-sm font-semibold tracking-tight text-stone-900">
              {profile.companyName}
            </h2>
            <p className="mt-2 flex gap-2 text-xs leading-relaxed text-stone-500">
              <MapPin size={13} className="mt-0.5 shrink-0 text-teal-800" />
              <span>{profile.address}</span>
            </p>
            <div className="mt-4 flex gap-1.5 border-t border-stone-100 pt-4">
              {[
                { icon: Twitter, label: "Twitter" },
                { icon: Facebook, label: "Facebook" },
                { icon: Instagram, label: "Instagram" },
                { icon: Linkedin, label: "LinkedIn" },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  title={label}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-stone-500"
                >
                  <Icon size={13} />
                </span>
              ))}
            </div>
          </div>
        </aside>

        <section className="min-w-0 w-full">
          {!isOwner || !editing ? (
            <div className="w-full rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="divide-y divide-stone-200">
                {GROUPS.map((group) => (
                  <div key={group.title} className="py-5 first:pt-0 last:pb-0">
                    <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                      {group.title}
                    </h3>
                    <dl className="divide-y divide-stone-100">
                      {group.fields.map(({ key, label }) => (
                        <div
                          key={key}
                          className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-6"
                        >
                          <dt className="text-xs font-medium text-stone-500 sm:pt-0.5">
                            {label}
                          </dt>
                          <dd className="text-sm font-medium text-stone-900 break-words">
                            {valueOrDash(profile[key])}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <form
              onSubmit={saveEdit}
              className="w-full rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6"
            >
              {error && editing && (
                <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {error}
                </p>
              )}
              <div className="divide-y divide-stone-200">
                {GROUPS.map((group) => (
                  <div key={group.title} className="py-5 first:pt-0 last:pb-0">
                    <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                      {group.title}
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {group.fields.map(({ key, label, multiline }) => (
                        <label
                          key={key}
                          className={cn(
                            "block space-y-1.5",
                            multiline || key === "companyName"
                              ? "sm:col-span-2 xl:col-span-3"
                              : ""
                          )}
                        >
                          <span className="text-xs text-stone-500">{label}</span>
                          {multiline ? (
                            <textarea
                              value={draft[key]}
                              onChange={(e) => updateField(key, e.target.value)}
                              rows={3}
                              className="w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 py-3 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
                            />
                          ) : (
                            <input
                              type={
                                key === "email"
                                  ? "email"
                                  : key === "gstRate"
                                    ? "number"
                                    : "text"
                              }
                              step={key === "gstRate" ? "0.01" : undefined}
                              value={draft[key]}
                              onChange={(e) =>
                                updateField(
                                  key,
                                  (key === "gstRate"
                                    ? Number(e.target.value) || 0
                                    : e.target.value) as CompanyProfile[typeof key]
                                )
                              }
                              className="h-12 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
                            />
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-col-reverse gap-2 border-t border-stone-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="h-10 rounded-xl border border-stone-200 px-5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
