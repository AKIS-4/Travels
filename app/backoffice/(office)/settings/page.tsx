"use client";

import { useEffect, useMemo, useState } from "react";
import { Pencil, Save, X } from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import {
  getToken,
  normalizeAuthUser,
  setAuth,
  type AuthUser,
} from "@/lib/auth";
import { valueOrDash } from "@/lib/employees";
import { cn } from "@/lib/utils";

import { fieldInputClass as inputClass } from "@/lib/form-field-classes";
type Profile = {
  id: number;
  name: string;
  email: string;
  created_at: string;
  backoffice_level: "master" | "owner" | null;
  employee_id: number | null;
  employee_role: string | null;
  mobile: string;
  address: string;
  employer: string;
  license_number: string;
  license_exp_date: string;
  batch_no: string;
  aadhar_no: string;
  date_of_birth: string;
};

type EditableKey = "name" | "mobile" | "address" | "date_of_birth";

const EDITABLE: { key: EditableKey; label: string; type: "text" | "date" }[] = [
  { key: "name", label: "Name", type: "text" },
  { key: "mobile", label: "Mobile", type: "text" },
  { key: "address", label: "Address", type: "text" },
  { key: "date_of_birth", label: "Date of birth", type: "date" },
];


function formatJoined(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return valueOrDash(value);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function levelLabel(level: string | null) {
  if (level === "owner") return "Owner";
  if (level === "master") return "Master";
  return "—";
}

export default function BackofficeSettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [draft, setDraft] = useState<Pick<Profile, EditableKey> | null>(null);
  const [editing, setEditing] = useState<Partial<Record<EditableKey, boolean>>>(
    {}
  );
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function syncSession(next: Profile) {
    const token = getToken();
    if (!token) return;
    setAuth({
      access_token: token,
      token_type: "bearer",
      user: normalizeAuthUser(next as unknown as AuthUser),
    });
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<Profile>("/api/v1/auth/profile");
        if (cancelled) return;
        setProfile(data);
        setDraft({
          name: data.name,
          mobile: data.mobile,
          address: data.address,
          date_of_birth: data.date_of_birth,
        });
        syncSession(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load your profile."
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

  const dirty = useMemo(() => {
    if (!profile || !draft) return false;
    return (
      draft.name.trim() !== profile.name.trim() ||
      draft.mobile.trim() !== (profile.mobile || "").trim() ||
      draft.address.trim() !== (profile.address || "").trim() ||
      draft.date_of_birth !== (profile.date_of_birth || "")
    );
  }, [draft, profile]);

  function startEdit(key: EditableKey) {
    setEditing((prev) => ({ ...prev, [key]: true }));
  }

  function resetDraft() {
    if (!profile) return;
    setDraft({
      name: profile.name,
      mobile: profile.mobile,
      address: profile.address,
      date_of_birth: profile.date_of_birth,
    });
    setEditing({});
    setError(null);
  }

  async function save() {
    if (!draft || !draft.name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const data = await apiFetch<Profile>("/api/v1/auth/profile", {
        method: "PATCH",
        body: {
          name: draft.name.trim(),
          mobile: draft.mobile.trim(),
          address: draft.address.trim(),
          dateOfBirth: draft.date_of_birth,
        },
      });
      setProfile(data);
      setDraft({
        name: data.name,
        mobile: data.mobile,
        address: data.address,
        date_of_birth: data.date_of_birth,
      });
      setEditing({});
      syncSession(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  if (!profile || !draft) {
    return (
      <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
        {error || "Profile not found."}
      </p>
    );
  }

  const locked = [
    { label: "Email", value: profile.email },
    { label: "Level", value: levelLabel(profile.backoffice_level) },
    { label: "Role", value: profile.employee_role || "—" },
    { label: "Employee ID", value: profile.employee_id ? String(profile.employee_id) : "—" },
    { label: "Employer", value: valueOrDash(profile.employer) },
    { label: "License number", value: valueOrDash(profile.license_number) },
    { label: "License exp date", value: valueOrDash(profile.license_exp_date) },
    { label: "Batch no", value: valueOrDash(profile.batch_no) },
    { label: "Aadhar no", value: valueOrDash(profile.aadhar_no) },
    { label: "Member since", value: formatJoined(profile.created_at) },
  ];

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0f1f24] text-lg font-semibold text-teal-100">
            {profile.name.trim().slice(0, 1).toUpperCase() || "A"}
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800/70">
              Account
            </p>
            <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-stone-900">
              Settings
            </h1>
            <p className="mt-1 text-sm text-stone-500">{profile.email}</p>
          </div>
        </div>
        <span
          className={cn(
            "w-fit rounded-full px-3 py-1 text-xs font-semibold text-white",
            profile.backoffice_level === "owner"
              ? "bg-teal-800"
              : "bg-sky-700"
          )}
        >
          {levelLabel(profile.backoffice_level)}
        </span>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-4 sm:px-6">
          <h2 className="text-sm font-semibold text-stone-900">Your details</h2>
          <p className="mt-1 text-xs text-stone-500">
            Email and level stay fixed. Pencil marks what you can change.
          </p>
        </div>

        <dl className="divide-y divide-stone-100 px-5 sm:px-6">
          {EDITABLE.map((field) => {
            const open = Boolean(editing[field.key]);
            return (
              <div
                key={field.key}
                className="grid gap-2 py-4 sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4"
              >
                <dt className="text-xs font-medium text-stone-500">
                  {field.label}
                </dt>
                <dd>
                  {open ? (
                    <input
                      type={field.type}
                      className={inputClass}
                      value={draft[field.key]}
                      onChange={(e) =>
                        setDraft({ ...draft, [field.key]: e.target.value })
                      }
                      autoFocus
                    />
                  ) : (
                    <p className="text-sm font-medium text-stone-900">
                      {valueOrDash(draft[field.key])}
                    </p>
                  )}
                </dd>
                <button
                  type="button"
                  onClick={() => startEdit(field.key)}
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-lg border text-stone-500 hover:bg-stone-50",
                    open
                      ? "border-teal-800/30 text-teal-800"
                      : "border-stone-200"
                  )}
                  aria-label={`Edit ${field.label}`}
                >
                  <Pencil size={13} />
                </button>
              </div>
            );
          })}

          {locked.map((field) => (
            <div
              key={field.label}
              className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4"
            >
              <dt className="text-xs font-medium text-stone-500">{field.label}</dt>
              <dd className="text-sm font-medium text-stone-900">{field.value}</dd>
              <span className="hidden sm:block" />
            </div>
          ))}
        </dl>

        {dirty && (
          <div className="flex flex-col-reverse gap-2 border-t border-stone-200 bg-stone-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={resetDraft}
              disabled={saving}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 text-sm font-semibold text-stone-700"
            >
              <X size={14} />
              Discard
            </button>
            <button
              type="button"
              onClick={() => void save()}
              disabled={saving || !draft.name.trim()}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
            >
              <Save size={14} />
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
