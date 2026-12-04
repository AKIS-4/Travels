"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Shield, UserRound } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";

type DeskUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
};

const ROLE_OPTIONS = [
  { value: "customer", label: "Customer" },
  { value: "staff", label: "Staff" },
  { value: "owner", label: "Owner" },
] as const;

const ROLE_LABEL: Record<string, string> = {
  customer: "Customer",
  staff: "Staff",
  owner: "Owner",
};

/** Owner-only: grant site login roles (users.staff / owner). */
export default function StaffLoginRolesPanel() {
  const [deskUsers, setDeskUsers] = useState<DeskUser[]>([]);
  const [emailQuery, setEmailQuery] = useState("");
  const [found, setFound] = useState<DeskUser | null>(null);
  const [nextRole, setNextRole] = useState("staff");
  const [loadingList, setLoadingList] = useState(true);
  const [lookingUp, setLookingUp] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const loadDesk = useCallback(async () => {
    setLoadingList(true);
    setError("");
    try {
      const data = await apiFetch<DeskUser[]>("/api/v1/staff/users");
      setDeskUsers(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load desk logins."
      );
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    void loadDesk();
  }, [loadDesk]);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setSuccess("");
    setError("");
    setFound(null);
    if (!emailQuery.trim()) {
      setError("Enter an email to look up.");
      return;
    }
    setLookingUp(true);
    try {
      const user = await apiFetch<DeskUser>(
        `/api/v1/staff/users/lookup?email=${encodeURIComponent(emailQuery.trim())}`
      );
      setFound(user);
      setNextRole(user.role === "customer" ? "staff" : user.role);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Lookup failed.");
    } finally {
      setLookingUp(false);
    }
  }

  async function confirmRoleChange() {
    if (!found) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const updated = await apiFetch<DeskUser>(
        `/api/v1/staff/users/${found.id}/role`,
        {
          method: "PATCH",
          body: { role: nextRole },
        }
      );
      setFound(updated);
      setSuccess(
        `${updated.name} is now ${ROLE_LABEL[updated.role] ?? updated.role}.`
      );
      setConfirmOpen(false);
      void loadDesk();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update role.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800/70">
          Site login access
        </p>
        <h2 className="mt-1 text-lg font-semibold text-stone-900">
          Backoffice logins
        </h2>
        <p className="mt-1 text-sm text-stone-500">
          Look up a registered account by email and set role to staff or owner
          so they can sign into backoffice.
        </p>
      </div>

      <form
        onSubmit={handleLookup}
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <label className="block min-w-0 flex-1 space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Email</span>
          <input
            type="email"
            value={emailQuery}
            onChange={(e) => setEmailQuery(e.target.value)}
            placeholder="user@example.com"
            className="h-10 w-full rounded-xl border border-stone-200 px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10"
          />
        </label>
        <button
          type="submit"
          disabled={lookingUp}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-60"
        >
          <Search size={15} />
          {lookingUp ? "Searching…" : "Look up"}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {success}
        </div>
      )}

      {found && (
        <div className="space-y-4 rounded-xl border border-stone-200 bg-stone-50/80 p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-stone-600 ring-1 ring-stone-200">
              {found.role === "owner" ? (
                <Shield size={17} />
              ) : (
                <UserRound size={17} />
              )}
            </span>
            <div>
              <p className="font-semibold text-stone-900">{found.name}</p>
              <p className="text-sm text-stone-500">{found.email}</p>
              <p className="mt-1 text-xs text-stone-400">
                Current role:{" "}
                <span className="font-semibold text-stone-700">
                  {ROLE_LABEL[found.role] ?? found.role}
                </span>
              </p>
            </div>
          </div>
          <label className="block max-w-xs space-y-1.5">
            <span className="text-xs font-medium text-stone-500">Set role to</span>
            <select
              value={nextRole}
              onChange={(e) => setNextRole(e.target.value)}
              className="h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none focus:border-teal-700/40"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={nextRole === found.role || saving}
            onClick={() => setConfirmOpen(true)}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-50"
          >
            Update role
          </button>
        </div>
      )}

      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
          Current staff / owner logins
        </h3>
        {loadingList ? (
          <div className="flex justify-center py-8">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
          </div>
        ) : deskUsers.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">
            No staff or owner accounts yet.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-100 overflow-hidden rounded-xl border border-stone-200">
            {deskUsers.map((person) => (
              <li
                key={person.id}
                className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-100 text-stone-600">
                    {person.role === "owner" ? (
                      <Shield size={16} />
                    ) : (
                      <UserRound size={16} />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-stone-900">
                      {person.name}
                    </p>
                    <p className="text-xs text-stone-500">{person.email}</p>
                  </div>
                </div>
                <span className="w-fit rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                  {ROLE_LABEL[person.role] ?? person.role}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {confirmOpen && found && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-black/45"
            aria-label="Close"
            disabled={saving}
            onClick={() => setConfirmOpen(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-5 shadow-xl">
            <h3 className="text-base font-bold text-stone-900">
              Confirm role change?
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Set <span className="font-semibold">{found.email}</span> from{" "}
              <span className="font-semibold">
                {ROLE_LABEL[found.role] ?? found.role}
              </span>{" "}
              to{" "}
              <span className="font-semibold">
                {ROLE_LABEL[nextRole] ?? nextRole}
              </span>
              .
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmOpen(false)}
                className="h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold text-stone-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void confirmRoleChange()}
                className="h-10 rounded-xl bg-teal-800 px-4 text-sm font-bold text-white disabled:opacity-60"
              >
                {saving ? "Saving…" : "Yes, update"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
