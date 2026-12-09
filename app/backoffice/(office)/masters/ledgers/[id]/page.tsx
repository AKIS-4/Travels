"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import LedgerForm from "@/components/office/LedgerForm";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api";
import {
  getLedgerById,
  ledgerTypeTone,
  updateLedger,
  type Ledger,
  type LedgerInput,
} from "@/lib/ledgers";

export default function LedgerDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const ledgerId = Number(params.id);

  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [draft, setDraft] = useState<LedgerInput | null>(null);
  const [editing, setEditing] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!Number.isFinite(ledgerId)) {
      setReady(true);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const found = await getLedgerById(ledgerId);
        if (cancelled) return;
        setLedger(found ?? null);
        if (found) {
          const { id: _id, ...input } = found;
          setDraft(input);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load ledger."
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ledgerId]);

  function startEdit() {
    if (!ledger) return;
    const { id: _id, ...input } = ledger;
    setDraft(input);
    setEditing(true);
  }

  function cancelEdit() {
    if (!ledger) return;
    const { id: _id, ...input } = ledger;
    setDraft(input);
    setEditing(false);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft || !ledger || !draft.ledgerName.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updateLedger(ledger.id, {
        ...draft,
        ledgerName: draft.ledgerName.trim(),
      });
      if (updated) {
        setLedger(updated);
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

  if (!ledger || !draft) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-medium text-stone-800">Ledger not found.</p>
        <button
          type="button"
          onClick={() => router.push("/backoffice/masters/ledgers")}
          className="mt-4 text-sm font-semibold text-teal-800 hover:text-teal-900"
        >
          Back to ledger list
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/backoffice/masters/ledgers"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 transition hover:text-stone-800"
          >
            <ArrowLeft size={14} />
            Back to list
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-stone-900">
              {ledger.ledgerName}
            </h1>
            <span
              className={cn(
                "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
                ledgerTypeTone(ledger.type)
              )}
            >
              {ledger.type}
            </span>
          </div>
        </div>

        {!editing ? (
          <button
            type="button"
            onClick={startEdit}
            className="inline-flex h-9 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white transition hover:bg-teal-900"
          >
            <Pencil size={14} />
            Edit mode
          </button>
        ) : null}
      </div>

      {editing ? (
        <form onSubmit={saveEdit} className="flex min-h-0 flex-col gap-3">
          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
              {error}
            </p>
          )}
          <LedgerForm mode="edit" value={draft} onChange={setDraft} />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={cancelEdit}
              className="h-10 rounded-xl border border-stone-200 px-5 text-sm font-semibold text-stone-700 hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !draft.ledgerName.trim()}
              className="h-10 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white transition hover:bg-teal-900 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      ) : (
        <LedgerForm mode="view" value={draft} />
      )}
    </div>
  );
}
