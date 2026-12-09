"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import VehicleRegisterForm from "@/components/office/VehicleRegisterForm";
import { ApiError } from "@/lib/api";
import {
  EMPTY_REGISTERED_VEHICLE,
  createRegisteredVehicle,
  isLastFiveDigits,
  type VehicleFormState,
} from "@/lib/vehicle-register";

export default function NewRegisteredVehiclePage() {
  const router = useRouter();
  const [form, setForm] = useState<VehicleFormState>(EMPTY_REGISTERED_VEHICLE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.regNumber.trim() || !form.vehicleTypeId) return;
    if (
      !isLastFiveDigits(form.engineNumber) ||
      !isLastFiveDigits(form.chassisNumber)
    ) {
      setError("Engine and chassis numbers must be the last 5 digits only.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const created = await createRegisteredVehicle({
        ...form,
        regNumber: form.regNumber.trim().toUpperCase(),
      });
      router.push(`/backoffice/masters/vehicles/${created.id}`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create vehicle."
      );
      setSaving(false);
    }
  }

  return (
    <div className="w-full">
      <div className="mb-5">
        <Link
          href="/backoffice/masters/vehicles"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
        >
          <ArrowLeft size={14} />
          Back to list
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          New vehicle
        </h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </p>
        )}
        <VehicleRegisterForm mode="create" value={form} onChange={setForm} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link
            href="/backoffice/masters/vehicles"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || !form.regNumber.trim() || !form.vehicleTypeId}
            className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : "Add vehicle"}
          </button>
        </div>
      </form>
    </div>
  );
}
