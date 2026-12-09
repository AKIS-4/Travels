"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import PackageTypeForm from "@/components/office/PackageTypeForm";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api";
import {
  getPackageTypeById,
  packageCategoryTone,
  updatePackageType,
  type PackageType,
  type PackageTypeInput,
} from "@/lib/package-types";

export default function PackageTypeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);

  const [item, setItem] = useState<PackageType | null>(null);
  const [draft, setDraft] = useState<PackageTypeInput | null>(null);
  const [editing, setEditing] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const found = Number.isFinite(id)
          ? await getPackageTypeById(id)
          : undefined;
        if (cancelled) return;
        setItem(found ?? null);
        if (found) {
          const { id: _id, ...input } = found;
          setDraft(input);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load package type."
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

  function startEdit() {
    if (!item) return;
    const { id: _id, ...input } = item;
    setDraft(input);
    setEditing(true);
  }

  function cancelEdit() {
    if (!item) return;
    const { id: _id, ...input } = item;
    setDraft(input);
    setEditing(false);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft || !item || !draft.name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updatePackageType(item.id, {
        ...draft,
        name: draft.name.trim(),
      });
      if (updated) {
        setItem(updated);
        const { id: _id, ...input } = updated;
        setDraft(input);
        setEditing(false);
      }
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to save changes."
      );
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

  if (!item || !draft) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-medium text-stone-800">
          Package type not found.
        </p>
        <button
          type="button"
          onClick={() => router.push("/backoffice/masters/package-types")}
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
            href="/backoffice/masters/package-types"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
          >
            <ArrowLeft size={14} />
            Back to list
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
              {item.name}
            </h1>
            <span
              className={cn(
                "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
                packageCategoryTone(item.category)
              )}
            >
              {item.category}
            </span>
          </div>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={startEdit}
            className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
          >
            <Pencil size={14} />
            Edit mode
          </button>
        )}
      </div>

      {editing ? (
        <form onSubmit={saveEdit} className="space-y-5">
          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </p>
          )}
          <PackageTypeForm mode="edit" value={draft} onChange={setDraft} />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={cancelEdit}
              className="h-11 rounded-xl border border-stone-200 px-5 text-sm font-semibold text-stone-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !draft.name.trim()}
              className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      ) : (
        <PackageTypeForm mode="view" value={draft} />
      )}
    </div>
  );
}
