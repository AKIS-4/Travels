"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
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
  const [items, setItems] = useState<RegisteredVehicle[]>([]);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [pendingDelete, setPendingDelete] =
    useState<RegisteredVehicle | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await loadRegisteredVehicles();
        if (!cancelled) setItems(data);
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
            {filtered.length} of {items.length} vehicles
          </p>
        </div>
        <Link
          href="/backoffice/vehicle-register/new"
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
        >
          <Plus size={16} />
          Add vehicle
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-200 p-4">
          <div className="relative max-w-sm">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search register…"
              className="h-10 w-full rounded-xl border border-stone-200 pl-9 pr-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10"
            />
          </div>
        </div>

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
                  Passing
                </th>
                <th className="border-r border-stone-200 px-3 py-3 text-center">
                  Permit
                </th>
                <th className="border-r border-stone-200 px-3 py-3 text-center">
                  Tax
                </th>
                <th className="border-r border-stone-200 px-3 py-3 text-center">
                  Service
                </th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={11}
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
                      router.push(`/backoffice/vehicle-register/${item.id}`)
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(`/backoffice/vehicle-register/${item.id}`);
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
                      <StatusDot label="Passing" dateValue={item.passingDueDate} />
                    </td>
                    <td className="border-r border-stone-200/70 px-3 py-3 text-center">
                      <StatusDot label="Permit" dateValue={item.permitDueDate} />
                    </td>
                    <td className="border-r border-stone-200/70 px-3 py-3 text-center">
                      <StatusDot label="Tax" dateValue={item.taxDueDate} />
                    </td>
                    <td className="border-r border-stone-200/70 px-3 py-3 text-center text-xs text-stone-500">
                      {item.servicingKms || "—"}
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
    </div>
  );
}
