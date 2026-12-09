"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { ApiError } from "@/lib/api";
import { getStoredUser, isOwnerAccess } from "@/lib/auth";
import {
  grantBackofficeAccess,
  loadBackofficeAccess,
  loadBackofficeCandidates,
  updateBackofficeAccess,
  type BackofficeAccessRow,
  type BackofficeCandidate,
  type BackofficeEditLevel,
  type BackofficeLevel,
} from "@/lib/backoffice-access";


import { fieldInputClass as inputClass } from "@/lib/form-field-classes";
function levelLabel(level: BackofficeEditLevel) {
  if (level === "none") return "no access";
  return level;
}

export default function BackofficeAccessPage() {
  const router = useRouter();
  const [items, setItems] = useState<BackofficeAccessRow[]>([]);
  const [candidates, setCandidates] = useState<BackofficeCandidate[]>([]);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftLevel, setDraftLevel] = useState<BackofficeEditLevel>("master");
  const [pendingSave, setPendingSave] = useState<BackofficeAccessRow | null>(
    null
  );
  const [employeeId, setEmployeeId] = useState("");
  const [level, setLevel] = useState<BackofficeLevel>("master");

  const load = useCallback(async () => {
    const [access, staff] = await Promise.all([
      loadBackofficeAccess(),
      loadBackofficeCandidates(),
    ]);
    setItems(access);
    setCandidates(staff);
  }, []);

  useEffect(() => {
    const user = getStoredUser();
    if (!isOwnerAccess(user)) {
      router.replace("/backoffice/dashboard");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        await load();
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load backoffice access."
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.mobile.toLowerCase().includes(q)
    );
  }, [items, query]);

  function resetForm() {
    setEmployeeId("");
    setLevel("master");
    setAdding(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!employeeId) return;
    setSaving(true);
    setError(null);
    try {
      await grantBackofficeAccess({
        employeeId: Number(employeeId),
        backofficeLevel: level,
      });
      await load();
      resetForm();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to add access.");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(row: BackofficeAccessRow) {
    setEditingId(row.id);
    setDraftLevel(row.backofficeLevel);
    setPendingSave(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setPendingSave(null);
  }

  function requestSave(row: BackofficeAccessRow) {
    if (draftLevel === row.backofficeLevel) {
      setEditingId(null);
      return;
    }
    setPendingSave(row);
  }

  async function confirmSave() {
    if (!pendingSave) return;
    const row = pendingSave;
    const next = draftLevel;
    setUpdatingId(row.id);
    setError(null);
    try {
      await updateBackofficeAccess(row.id, next);
      await load();
      setEditingId(null);
      setPendingSave(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to change level.");
      setPendingSave(null);
    } finally {
      setUpdatingId(null);
    }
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
      {error && (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800/70">
            Owner
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">
            Backoffice access
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-stone-500">
            Change Master to Owner here. Owner can open every page. Master can
            open the public site and the backoffice.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
        >
          <Plus size={16} />
          Add entry
        </button>
      </div>

      {adding && (
        <form
          onSubmit={(e) => void submit(e)}
          className="mb-5 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:grid-cols-2"
        >
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">Staff employee</span>
            <select
              required
              className={inputClass}
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
            >
              <option value="">Select staff</option>
              {candidates.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                  {person.email ? ` · ${person.email}` : " · no email"}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">Level</span>
            <select
              className={inputClass}
              value={level}
              onChange={(e) => setLevel(e.target.value as BackofficeLevel)}
            >
              <option value="master">Master</option>
              <option value="owner">Owner</option>
            </select>
          </label>
          <div className="flex gap-2 sm:col-span-2 sm:justify-end">
            <button
              type="button"
              onClick={resetForm}
              className="h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !employeeId}
              className="h-10 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save entry"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-200 p-4">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search access…"
            className="h-12 w-full max-w-sm rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                <th className="px-4 py-3">Staff</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-16 text-center text-stone-500">
                    No backoffice access yet. Add a staff employee.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const editing = editingId === item.id;
                  return (
                  <tr key={item.id} className="border-b border-stone-100 last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-stone-900">{item.name}</p>
                      <p className="text-xs text-stone-500">{item.mobile || "—"}</p>
                    </td>
                    <td className="px-4 py-3 text-stone-700">{item.email || "—"}</td>
                    <td className="px-4 py-3">
                      {editing ? (
                        <select
                          className="h-9 rounded-lg border-2 border-stone-300 bg-[var(--paper)] px-2 text-sm capitalize text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
                          value={draftLevel}
                          disabled={updatingId === item.id}
                          onChange={(e) =>
                            setDraftLevel(e.target.value as BackofficeEditLevel)
                          }
                        >
                          <option value="master">Master</option>
                          <option value="owner">Owner</option>
                          <option value="none">No access</option>
                        </select>
                      ) : (
                        <span className="capitalize text-stone-800">
                          {item.backofficeLevel}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {editing ? (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={cancelEdit}
                            disabled={updatingId === item.id}
                            className="h-8 rounded-lg border border-stone-200 px-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => requestSave(item)}
                            disabled={updatingId === item.id}
                            className="h-8 rounded-lg bg-teal-800 px-2.5 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-stone-200 px-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                        >
                          <Pencil size={12} />
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pendingSave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-stone-900/40"
            aria-label="Close"
            onClick={() => setPendingSave(null)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-stone-900">
              {draftLevel === "none" ? "Remove access?" : "Change level?"}
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              {draftLevel === "none" ? (
                <>
                  Remove backoffice access for{" "}
                  <span className="font-semibold">{pendingSave.name}</span>.
                </>
              ) : (
                <>
                  Set{" "}
                  <span className="font-semibold">{pendingSave.name}</span> from{" "}
                  <span className="capitalize">
                    {pendingSave.backofficeLevel}
                  </span>{" "}
                  to <span className="capitalize">{levelLabel(draftLevel)}</span>
                  .
                </>
              )}
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingSave(null)}
                className="h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmSave()}
                disabled={updatingId === pendingSave.id}
                className="h-10 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white disabled:opacity-60"
              >
                {updatingId === pendingSave.id ? "Saving…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
