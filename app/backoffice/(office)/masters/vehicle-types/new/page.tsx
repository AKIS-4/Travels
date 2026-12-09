"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import VehicleTypeForm from "@/components/office/VehicleTypeForm";
import { ApiError } from "@/lib/api";
import {
  EMPTY_VEHICLE_TYPE,
  createVehicleType,
  type VehicleTypeInput,
} from "@/lib/vehicle-types";

export default function NewVehicleTypePage() {
  const router = useRouter();
  const [form, setForm] = useState<VehicleTypeInput>(EMPTY_VEHICLE_TYPE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.make.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const created = await createVehicleType({
        ...form,
        make: form.make.trim(),
      });
      router.push(`/backoffice/masters/vehicle-types/${created.id}`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create vehicle type."
      );
      setSaving(false);
    }
  }

  return (
    <div className="w-full">
      <div className="mb-5">
        <Link
          href="/backoffice/masters/vehicles?tab=types"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
        >
          <ArrowLeft size={14} />
          Back to list
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          New vehicle type
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </p>
        )}
        <VehicleTypeForm mode="create" value={form} onChange={setForm} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link
            href="/backoffice/masters/vehicles?tab=types"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold text-stone-700"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || !form.make.trim()}
            className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Add new"}
          </button>
        </div>
      </form>
    </div>
  );
}
