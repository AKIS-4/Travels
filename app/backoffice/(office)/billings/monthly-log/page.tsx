"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  deleteLogSheet,
  loadLogSheets,
  type LogSheet,
} from "@/lib/billings";

export default function MonthlyLogListPage() {
  const router = useRouter();
  const [items, setItems] = useState<LogSheet[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [pendingDelete, setPendingDelete] = useState<LogSheet | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await loadLogSheets();
        if (!cancelled) setItems(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load log sheets."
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
        item.logSheetNo.toLowerCase().includes(q) ||
        item.companyName.toLowerCase().includes(q) ||
        item.vehicleRegNo.toLowerCase().includes(q) ||
        item.driverName.toLowerCase().includes(q)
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
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800/70">
            Billings
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">
            Monthly billing / log sheet
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {filtered.length} of {items.length} sheets
          </p>
          {error && (
            <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
          )}
        </div>
        <Link
          href="/backoffice/billings/monthly-log/new"
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white"
        >
          <Plus size={16} />
          New log sheet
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
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search log sheets…"
              className="h-10 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] pl-9 pr-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
                <th className="border-r border-stone-200 px-4 py-3">Sheet no</th>
                <th className="border-r border-stone-200 px-4 py-3">Company</th>
                <th className="border-r border-stone-200 px-4 py-3">Vehicle</th>
                <th className="border-r border-stone-200 px-4 py-3">Driver</th>
                <th className="border-r border-stone-200 px-4 py-3">Period</th>
                <th className="border-r border-stone-200 px-4 py-3">Amount</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, index) => (
                <tr
                  key={item.id}
                  role="link"
                  tabIndex={0}
                  onClick={() =>
                    router.push(`/backoffice/billings/monthly-log/${item.id}`)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      router.push(
                        `/backoffice/billings/monthly-log/${item.id}`
                      );
                    }
                  }}
                  className={cn(
                    "cursor-pointer border-b border-stone-200/80 last:border-0 hover:bg-stone-50",
                    index % 2 === 1 && "bg-sky-50/40"
                  )}
                >
                  <td className="border-r border-stone-200/70 px-4 py-3 font-semibold">
                    {item.logSheetNo}
                  </td>
                  <td className="border-r border-stone-200/70 px-4 py-3">
                    {item.companyName}
                  </td>
                  <td className="border-r border-stone-200/70 px-4 py-3">
                    {item.vehicleRegNo || "—"}
                  </td>
                  <td className="border-r border-stone-200/70 px-4 py-3">
                    {item.driverName || "—"}
                  </td>
                  <td className="border-r border-stone-200/70 px-4 py-3">
                    {[item.startDate, item.endDate].filter(Boolean).join(" → ") ||
                      "—"}
                  </td>
                  <td className="border-r border-stone-200/70 px-4 py-3 font-semibold">
                    ₹ {item.totalAmount || "0"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPendingDelete(item);
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 px-2.5 text-xs font-semibold text-rose-700"
                    >
                      <Trash2 size={12} />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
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
            <h3 className="text-base font-semibold">Delete log sheet?</h3>
            <p className="mt-2 text-sm text-stone-600">
              Remove{" "}
              <span className="font-semibold">{pendingDelete.logSheetNo}</span>.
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
                    await deleteLogSheet(pendingDelete.id);
                    setItems(await loadLogSheets());
                    setPendingDelete(null);
                    setError(null);
                  } catch (err) {
                    setError(
                      err instanceof ApiError
                        ? err.message
                        : "Failed to delete log sheet."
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
