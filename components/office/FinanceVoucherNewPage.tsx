"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import VoucherForm from "@/components/office/VoucherForm";
import { ApiError } from "@/lib/api";
import {
  createVoucher,
  emptyVoucherInput,
  type FinancePaymentInput,
} from "@/lib/finance";

type Props = {
  kind: "vendor_payment" | "client_receipt";
  title: string;
  basePath: string;
};

export default function FinanceVoucherNewPage({
  kind,
  title,
  basePath,
}: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FinancePaymentInput>(emptyVoucherInput(kind));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="w-full">
      <div className="mb-5">
        <Link
          href={basePath}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
        >
          <ArrowLeft size={14} />
          Back to list
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          {title}
        </h1>
        {error && (
          <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
        )}
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!form.party.trim()) return;
          setSaving(true);
          try {
            const created = await createVoucher(form);
            router.push(`${basePath}/${created.id}`);
          } catch (err) {
            setError(
              err instanceof ApiError
                ? err.message
                : "Failed to create entry."
            );
            setSaving(false);
          }
        }}
        className="space-y-5"
      >
        <VoucherForm mode="create" value={form} onChange={setForm} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link
            href={basePath}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || !form.party.trim()}
            className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}
