"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import OfficeUserForm from "@/components/office/OfficeUserForm";
import { ApiError } from "@/lib/api";
import {
  getOfficeUserById,
  updateOfficeUser,
  type OfficeUser,
  type OfficeUserInput,
} from "@/lib/office-users";

export default function OfficeUserDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);
  const [item, setItem] = useState<OfficeUser | null>(null);
  const [draft, setDraft] = useState<OfficeUserInput | null>(null);
  const [editing, setEditing] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!Number.isFinite(id)) {
        setReady(true);
        return;
      }
      try {
        const found = await getOfficeUserById(id);
        if (cancelled) return;
        setItem(found ?? null);
        if (found) {
          const { id: _id, hasPassword: _hp, ...input } = found;
          setDraft({ ...input, password: "" });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load user."
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  if (!item || !draft) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
        <p className="text-sm font-medium">User not found.</p>
        {error && (
          <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
        )}
        <button
          type="button"
          onClick={() => router.push("/backoffice/office-users")}
          className="mt-4 text-sm font-semibold text-teal-800"
        >
          Back to list
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/backoffice/office-users"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
          >
            <ArrowLeft size={14} />
            Back to staff logins
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
            {item.userName}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {item.role} · {item.category || "No category"}
            {item.billingLocation ? ` · ${item.billingLocation}` : ""}
          </p>
          {error && (
            <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
          )}
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white"
          >
            <Pencil size={14} />
            Edit mode
          </button>
        )}
      </div>

      {editing ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!draft.userName.trim()) return;
            setSaving(true);
            try {
              const updated = await updateOfficeUser(item.id, {
                ...draft,
                userName: draft.userName.trim(),
              });
              if (updated) {
                setItem(updated);
                const { id: _id, hasPassword: _hp, ...input } = updated;
                setDraft({ ...input, password: "" });
                setEditing(false);
                setError(null);
              }
            } catch (err) {
              setError(
                err instanceof ApiError ? err.message : "Failed to save user."
              );
            } finally {
              setSaving(false);
            }
          }}
          className="space-y-5"
        >
          <OfficeUserForm mode="edit" value={draft} onChange={setDraft} />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                const { id: _id, hasPassword: _hp, ...input } = item;
                setDraft({ ...input, password: "" });
                setEditing(false);
              }}
              className="h-11 rounded-xl border border-stone-200 px-5 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !draft.userName.trim()}
              className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      ) : (
        <OfficeUserForm mode="view" value={draft} />
      )}
    </div>
  );
}
