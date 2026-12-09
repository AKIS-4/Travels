"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import RateMasterForm from "@/components/office/RateMasterForm";
import { ApiError } from "@/lib/api";
import {
  EMPTY_RATE_PACKAGE,
  createRatePackage,
  type RatePackageInput,
} from "@/lib/rate-master";

export default function NewRatePackagePage() {
  const router = useRouter();
  const [form, setForm] = useState<RatePackageInput>(EMPTY_RATE_PACKAGE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.clientVendor.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const created = await createRatePackage({
        ...form,
        clientVendor: form.clientVendor.trim(),
      });
      router.push(`/backoffice/masters/rate-master/${created.id}`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create rate package."
      );
      setSaving(false);
    }
  }

  return (
    <div className="w-full">
      <div className="mb-5">
        <Link
          href="/backoffice/masters/rate-master"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
        >
          <ArrowLeft size={14} />
          Back to list
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          New package
        </h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </p>
        )}
        <RateMasterForm mode="create" value={form} onChange={setForm} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link
            href="/backoffice/masters/rate-master"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || !form.clientVendor.trim()}
            className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : "Add package"}
          </button>
        </div>
      </form>
    </div>
  );
}
