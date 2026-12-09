"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import VehicleRegisterForm from "@/components/office/VehicleRegisterForm";
import { ApiError } from "@/lib/api";
import {
  getRegisteredVehicleById,
  isLastFiveDigits,
  toVehicleForm,
  updateRegisteredVehicle,
  type RegisteredVehicle,
  type VehicleFormState,
} from "@/lib/vehicle-register";

export default function RegisteredVehicleDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);
  const [item, setItem] = useState<RegisteredVehicle | null>(null);
  const [draft, setDraft] = useState<VehicleFormState | null>(null);
  const [editing, setEditing] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const found = Number.isFinite(id)
          ? await getRegisteredVehicleById(id)
          : undefined;
        if (cancelled) return;
        setItem(found ?? null);
        if (found) setDraft(toVehicleForm(found));
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load vehicle."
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
        <p className="text-sm font-medium">Vehicle not found.</p>
        <button
          type="button"
          onClick={() => router.push("/backoffice/masters/vehicles")}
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
            href="/backoffice/masters/vehicles"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
          >
            <ArrowLeft size={14} />
            Back to list
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
            {item.regNumber}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {item.vehicleType || "No type"} · {item.owner} ·{" "}
            {item.billingLocation}
          </p>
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
            if (!draft.regNumber.trim() || !draft.vehicleTypeId) return;
            if (
              !isLastFiveDigits(draft.engineNumber) ||
              !isLastFiveDigits(draft.chassisNumber)
            ) {
              setError(
                "Engine and chassis numbers must be the last 5 digits only."
              );
              return;
            }
            setSaving(true);
            setError(null);
            try {
              const updated = await updateRegisteredVehicle(item.id, {
                ...draft,
                regNumber: draft.regNumber.trim().toUpperCase(),
              });
              if (updated) {
                setItem(updated);
                setDraft(toVehicleForm(updated));
                setEditing(false);
              }
            } catch (err) {
              setError(
                err instanceof ApiError ? err.message : "Failed to save changes."
              );
            } finally {
              setSaving(false);
            }
          }}
          className="space-y-5"
        >
          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </p>
          )}
          <VehicleRegisterForm mode="edit" value={draft} onChange={setDraft} />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                setDraft(toVehicleForm(item));
                setEditing(false);
              }}
              className="h-11 rounded-xl border border-stone-200 px-5 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !draft.regNumber.trim() || !draft.vehicleTypeId}
              className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      ) : (
        <VehicleRegisterForm mode="view" value={draft} />
      )}
    </div>
  );
}
