"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  deleteMultiDutyInvoice,
  loadMultiDutyInvoices,
  type MultiDutyInvoice,
} from "@/lib/billings";

export default function MultiDutyListPage() {
  const router = useRouter();
  const [items, setItems] = useState<MultiDutyInvoice[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [pendingDelete, setPendingDelete] = useState<MultiDutyInvoice | null>(
    null
  );

  async function refresh() {
    setItems(await loadMultiDutyInvoices());
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await loadMultiDutyInvoices();
        if (!cancelled) setItems(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Failed to load multi-duty invoices."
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
        item.billNo.toLowerCase().includes(q) ||
        item.partyName.toLowerCase().includes(q)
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
            Multi-duty
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {filtered.length} of {items.length} invoices
          </p>
          {error && (
            <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
          )}
        </div>
        <Link
          href="/backoffice/billings/multi-duty/new"
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
        >
          <Plus size={16} />
          New multi-duty invoice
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
              placeholder="Search bill no or party…"
              className="h-10 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] pl-9 pr-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Bill no</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Party</th>
                <th className="px-4 py-3 font-semibold text-right">Duties</th>
                <th className="px-4 py-3 font-semibold text-right">Amount</th>
                <th className="px-4 py-3 font-semibold text-right"> </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-stone-500"
                  >
                    No multi-duty invoices yet.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() =>
                      router.push(`/backoffice/billings/multi-duty/${row.id}`)
                    }
                    className={cn(
                      "cursor-pointer border-t border-stone-200 text-stone-800 hover:bg-stone-50"
                    )}
                  >
                    <td className="px-4 py-3 font-medium">{row.billNo}</td>
                    <td className="px-4 py-3">{row.invoiceDate || "—"}</td>
                    <td className="px-4 py-3">{row.partyName || "—"}</td>
                    <td className="px-4 py-3 text-right">{row.dutyCount}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      ₹ {row.totalAmount || "0"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPendingDelete(row);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-5 shadow-lg">
            <h3 className="text-lg font-semibold text-stone-900">
              Delete invoice?
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Remove <span className="font-semibold">{pendingDelete.billNo}</span>{" "}
              and unlink its duties.
            </p>
            <div className="mt-5 flex justify-end gap-2">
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
                    await deleteMultiDutyInvoice(pendingDelete.id);
                    setPendingDelete(null);
                    await refresh();
                    setError(null);
                  } catch (err) {
                    setError(
                      err instanceof ApiError
                        ? err.message
                        : "Failed to delete invoice."
                    );
                    setPendingDelete(null);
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
