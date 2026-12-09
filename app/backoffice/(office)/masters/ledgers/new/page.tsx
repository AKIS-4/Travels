"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import LedgerForm from "@/components/office/LedgerForm";
import { ApiError } from "@/lib/api";
import {
  EMPTY_LEDGER_INPUT,
  createLedger,
  type LedgerInput,
} from "@/lib/ledgers";

export default function NewLedgerPage() {
  const router = useRouter();
  const [form, setForm] = useState<LedgerInput>(EMPTY_LEDGER_INPUT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.ledgerName.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const created = await createLedger({
        ...form,
        ledgerName: form.ledgerName.trim(),
      });
      router.push(`/backoffice/masters/ledgers/${created.id}`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create ledger."
      );
      setSaving(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div>
        <Link
          href="/backoffice/masters/ledgers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 transition hover:text-stone-800"
        >
          <ArrowLeft size={14} />
          Back to list
        </Link>
        <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-stone-900">
          New ledger
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="flex min-h-0 flex-col gap-3">
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
            {error}
          </p>
        )}
        <LedgerForm mode="create" value={form} onChange={setForm} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link
            href="/backoffice/masters/ledgers"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold text-stone-700 hover:bg-white"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || !form.ledgerName.trim()}
            className="h-10 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white transition hover:bg-teal-900 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Add new ledger"}
          </button>
        </div>
      </form>
    </div>
  );
}
