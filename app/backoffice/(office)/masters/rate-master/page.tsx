"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  deleteRatePackage,
  loadRatePackages,
  type RatePackage,
} from "@/lib/rate-master";

export default function RateMasterPage() {
  const router = useRouter();
  const [items, setItems] = useState<RatePackage[]>([]);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<RatePackage | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await loadRatePackages();
        if (!cancelled) setItems(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load rate packages."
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
        item.clientVendor.toLowerCase().includes(q) ||
        item.vehicleType.toLowerCase().includes(q) ||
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
            Client rates
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {filtered.length} of {items.length} packages
          </p>
        </div>
        <Link
          href="/backoffice/masters/rate-master/new"
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
        >
          <Plus size={16} />
          Add package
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
              placeholder="Search rate packages…"
              className="h-10 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] pl-9 pr-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
                <th className="border-r border-stone-200 px-4 py-3">
                  Client / Vendor
                </th>
                <th className="border-r border-stone-200 px-4 py-3">
                  Vehicle type
                </th>
                <th className="border-r border-stone-200 px-4 py-3">Location</th>
                <th className="border-r border-stone-200 px-4 py-3">Contract</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-16 text-center text-stone-500">
                    No rate packages match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((item, index) => (
                  <tr
                    key={item.id}
                    role="link"
                    tabIndex={0}
                    onClick={() =>
                      router.push(`/backoffice/masters/rate-master/${item.id}`)
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(`/backoffice/masters/rate-master/${item.id}`);
                      }
                    }}
                    className={cn(
                      "cursor-pointer border-b border-stone-200/80 last:border-b-0 hover:bg-stone-50",
                      index % 2 === 1 && "bg-sky-50/40"
                    )}
                  >
                    <td className="border-r border-stone-200/70 px-4 py-3 font-semibold text-stone-900">
                      {item.clientVendor}
                    </td>
                    <td className="border-r border-stone-200/70 px-4 py-3 text-stone-700">
                      {item.vehicleType || "—"}
                    </td>
                    <td className="border-r border-stone-200/70 px-4 py-3 text-stone-700">
                      {item.billingLocation || "—"}
                    </td>
                    <td className="border-r border-stone-200/70 px-4 py-3 text-stone-700">
                      {[item.contractStartDate, item.contractEndDate]
                        .filter(Boolean)
                        .join(" → ") || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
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
            <h3 className="text-base font-semibold">Delete rate package?</h3>
            <p className="mt-2 text-sm text-stone-600">
              Remove{" "}
              <span className="font-semibold">{pendingDelete.clientVendor}</span>.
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
                    await deleteRatePackage(pendingDelete.id);
                    setItems(await loadRatePackages());
                    setPendingDelete(null);
                    setError(null);
                  } catch (err) {
                    setError(
                      err instanceof ApiError
                        ? err.message
                        : "Failed to delete rate package."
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
