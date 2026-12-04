"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import ExpenseForm from "@/components/office/ExpenseForm";
import { ApiError } from "@/lib/api";
import { EMPTY_EXPENSE, createExpense } from "@/lib/finance";

export default function NewExpensePage() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_EXPENSE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="w-full">
      <div className="mb-5">
        <Link
          href="/backoffice/finance/expenses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
        >
          <ArrowLeft size={14} />
          Back to list
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          New expense
        </h1>
        {error && (
          <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
        )}
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!form.expenseDate || !(Number(form.amount) > 0)) return;
          setSaving(true);
          try {
            const created = await createExpense(form);
            router.push(`/backoffice/finance/expenses/${created.id}`);
          } catch (err) {
            setError(
              err instanceof ApiError
                ? err.message
                : "Failed to create expense."
            );
            setSaving(false);
          }
        }}
        className="space-y-5"
      >
        <ExpenseForm mode="create" value={form} onChange={setForm} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link
            href="/backoffice/finance/expenses"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || !form.expenseDate || !(Number(form.amount) > 0)}
            className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : "Create expense"}
          </button>
        </div>
      </form>
    </div>
  );
}
