"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  deleteVehicleType,
  loadVehicleTypes,
  type VehicleType,
} from "@/lib/vehicle-types";
import {
  deleteRegisteredVehicle,
  dueStatus,
  dueStatusTone,
  loadRegisteredVehicles,
  type RegisteredVehicle,
} from "@/lib/vehicle-register";

function StatusDot({
  label,
  dateValue,
}: {
  label: string;
  dateValue: string;
}) {
  const status = dueStatus(dateValue);
  return (
    <span
      title={`${label}: ${dateValue || "not set"} (${status})`}
      className={cn("inline-block h-2.5 w-2.5 rounded-full", dueStatusTone(status))}
    />
  );
}

export default function VehicleRegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "types" ? "types" : "vehicles";
  const [items, setItems] = useState<RegisteredVehicle[]>([]);
  const [types, setTypes] = useState<VehicleType[]>([]);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [pendingDelete, setPendingDelete] =
    useState<RegisteredVehicle | null>(null);
  const [pendingTypeDelete, setPendingTypeDelete] = useState<VehicleType | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  function setTab(next: "vehicles" | "types") {
    router.replace(
      next === "types"
        ? "/backoffice/masters/vehicles?tab=types"
        : "/backoffice/masters/vehicles"
    );
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [data, typeRows] = await Promise.all([
          loadRegisteredVehicles(),
          loadVehicleTypes(),
        ]);
        if (!cancelled) {
          setItems(data);
          setTypes(typeRows);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load vehicles."
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.regNumber.toLowerCase().includes(q) ||
        item.vehicleType.toLowerCase().includes(q) ||
        item.owner.toLowerCase().includes(q) ||
        item.billingLocation.toLowerCase().includes(q)
    );
  }, [items, query]);

  const filteredTypes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return types;
    return types.filter(
      (item) =>
        item.make.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q) ||
        item.fuel.toLowerCase().includes(q) ||
        String(item.seatingCapacity).includes(q)
    );
  }, [types, query]);

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="w-full">
      {error && (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800/70">
            Masters
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">
            Vehicles
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {tab === "types"
              ? `${filteredTypes.length} of ${types.length} types`
              : `${filtered.length} of ${items.length} vehicles`}
          </p>
        </div>
        <Link
          href={
            tab === "types"
              ? "/backoffice/masters/vehicle-types/new"
              : "/backoffice/masters/vehicles/new"
          }
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
        >
          <Plus size={16} />
          {tab === "types" ? "Add type" : "Add vehicle"}
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-stone-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative min-w-0 flex-1 sm:max-w-sm">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tab === "types" ? "Search types…" : "Search register…"}
              className="h-10 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] pl-9 pr-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
            />
          </div>
          <div className="inline-flex h-10 w-fit rounded-xl border border-stone-200 bg-stone-50 p-1 sm:ml-auto">
            <button
              type="button"
              onClick={() => setTab("vehicles")}
              className={cn(
                "rounded-lg px-3 text-sm font-semibold",
                tab === "vehicles"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-500"
              )}
            >
              Vehicles
            </button>
            <button
              type="button"
              onClick={() => setTab("types")}
              className={cn(
                "rounded-lg px-3 text-sm font-semibold",
                tab === "types"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-500"
              )}
            >
              Types
            </button>
          </div>
        </div>

        {tab === "vehicles" && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
                <th className="border-r border-stone-200 px-3 py-3">Reg no</th>
                <th className="border-r border-stone-200 px-3 py-3">Make</th>
                <th className="border-r border-stone-200 px-3 py-3">Owner</th>
                <th className="border-r border-stone-200 px-3 py-3">Location</th>
                <th className="border-r border-stone-200 px-3 py-3 text-center">
                  Insurance
                </th>
                <th className="border-r border-stone-200 px-3 py-3 text-center">
                  PUC
                </th>
                <th className="border-r border-stone-200 px-3 py-3 text-center">
                  Fitness
                </th>
                <th className="border-r border-stone-200 px-3 py-3 text-center">
                  Permit
                </th>
                <th className="border-r border-stone-200 px-3 py-3 text-center">
                  Tax
                </th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-16 text-center text-stone-500"
                  >
                    No vehicles match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((item, index) => (
                  <tr
                    key={item.id}
                    role="link"
                    tabIndex={0}
                    onClick={() =>
                      router.push(`/backoffice/masters/vehicles/${item.id}`)
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(`/backoffice/masters/vehicles/${item.id}`);
                      }
                    }}
                    className={cn(
                      "cursor-pointer border-b border-stone-200/80 last:border-b-0 hover:bg-stone-50",
                      index % 2 === 1 && "bg-sky-50/40"
                    )}
                  >
                    <td className="border-r border-stone-200/70 px-3 py-3 font-semibold text-stone-900">
                      {item.regNumber}
                    </td>
                    <td className="border-r border-stone-200/70 px-3 py-3 text-stone-700">
                      {item.vehicleType}
                    </td>
                    <td className="border-r border-stone-200/70 px-3 py-3 text-stone-700">
                      {item.owner}
                    </td>
                    <td className="border-r border-stone-200/70 px-3 py-3 text-stone-700">
                      {item.billingLocation}
                    </td>
                    <td className="border-r border-stone-200/70 px-3 py-3 text-center">
                      <StatusDot label="Insurance" dateValue={item.insuranceDueDate} />
                    </td>
                    <td className="border-r border-stone-200/70 px-3 py-3 text-center">
                      <StatusDot label="PUC" dateValue={item.pucDueDate} />
                    </td>
                    <td className="border-r border-stone-200/70 px-3 py-3 text-center">
                      <StatusDot label="Fitness" dateValue={item.passingDueDate} />
                    </td>
                    <td className="border-r border-stone-200/70 px-3 py-3 text-center">
                      <StatusDot label="Permit" dateValue={item.permitDueDate} />
                    </td>
                    <td className="border-r border-stone-200/70 px-3 py-3 text-center">
                      <StatusDot label="Tax" dateValue={item.taxDueDate} />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPendingDelete(item);
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 size={12} />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        )}

        {tab === "types" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
                  <th className="border-r border-stone-200 px-4 py-3">Make</th>
                  <th className="border-r border-stone-200 px-4 py-3">Kind</th>
                  <th className="border-r border-stone-200 px-4 py-3">A/C</th>
                  <th className="border-r border-stone-200 px-4 py-3">Fuel</th>
                  <th className="border-r border-stone-200 px-4 py-3">Seats</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTypes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-16 text-center text-stone-500">
                      No vehicle types match your search.
                    </td>
                  </tr>
                ) : (
                  filteredTypes.map((item, index) => (
                    <tr
                      key={item.id}
                      role="link"
                      tabIndex={0}
                      onClick={() =>
                        router.push(`/backoffice/masters/vehicle-types/${item.id}`)
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          router.push(`/backoffice/masters/vehicle-types/${item.id}`);
                        }
                      }}
                      className={cn(
                        "cursor-pointer border-b border-stone-200/80 last:border-b-0 hover:bg-stone-50",
                        index % 2 === 1 && "bg-sky-50/40"
                      )}
                    >
                      <td className="border-r border-stone-200/70 px-4 py-3 font-semibold text-stone-900">
                        {item.make}
                      </td>
                      <td className="border-r border-stone-200/70 px-4 py-3 text-stone-700">
                        {item.kind}
                      </td>
                      <td className="border-r border-stone-200/70 px-4 py-3 text-stone-700">
                        {item.ac ? "AC" : "Non AC"}
                      </td>
                      <td className="border-r border-stone-200/70 px-4 py-3 text-stone-700">
                        {item.fuel}
                      </td>
                      <td className="border-r border-stone-200/70 px-4 py-3 text-stone-700">
                        {item.seatingCapacity}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPendingTypeDelete(item);
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 size={12} />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-stone-900/40"
            aria-label="Close"
            onClick={() => setPendingDelete(null)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold">Delete vehicle?</h3>
            <p className="mt-2 text-sm text-stone-600">
              Remove{" "}
              <span className="font-semibold">{pendingDelete.regNumber}</span>.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await deleteRegisteredVehicle(pendingDelete.id);
                    setItems(await loadRegisteredVehicles());
                    setPendingDelete(null);
                    setError(null);
                  } catch (err) {
                    setError(
                      err instanceof ApiError
                        ? err.message
                        : "Failed to delete vehicle."
                    );
                  }
                }}
                className="h-10 rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingTypeDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-stone-900/40"
            aria-label="Close"
            onClick={() => setPendingTypeDelete(null)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold">Delete vehicle type?</h3>
            <p className="mt-2 text-sm text-stone-600">
              Remove{" "}
              <span className="font-semibold">{pendingTypeDelete.make}</span>.
              Coaches already using it keep their saved type name.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingTypeDelete(null)}
                className="h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await deleteVehicleType(pendingTypeDelete.id);
                    setTypes(await loadVehicleTypes());
                    setPendingTypeDelete(null);
                    setError(null);
                  } catch (err) {
                    setError(
                      err instanceof ApiError
                        ? err.message
                        : "Failed to delete vehicle type."
                    );
                  }
                }}
                className="h-10 rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
