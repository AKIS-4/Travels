"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import LogSheetForm from "@/components/office/LogSheetForm";
import { ApiError } from "@/lib/api";
import { EMPTY_LOG_SHEET, createLogSheet } from "@/lib/billings";

export default function NewLogSheetPage() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_LOG_SHEET);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="w-full">
      <div className="mb-5">
        <Link
          href="/backoffice/billings/monthly-log"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
        >
          <ArrowLeft size={14} />
          Back to list
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          New log sheet
        </h1>
        {error && (
          <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
        )}
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!form.logSheetNo.trim()) return;
          setSaving(true);
          try {
            const created = await createLogSheet({
              ...form,
              logSheetNo: form.logSheetNo.trim(),
            });
            router.push(`/backoffice/billings/monthly-log/${created.id}`);
          } catch (err) {
            setError(
              err instanceof ApiError
                ? err.message
                : "Failed to create log sheet."
            );
            setSaving(false);
          }
        }}
        className="space-y-5"
      >
        <LogSheetForm mode="create" value={form} onChange={setForm} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link
            href="/backoffice/billings/monthly-log"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || !form.logSheetNo.trim()}
            className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : "Create log sheet"}
          </button>
        </div>
      </form>
    </div>
  );
}
