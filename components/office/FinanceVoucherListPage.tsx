"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  VOUCHER_STATUSES,
  deleteVoucher,
  formatInr,
  loadVouchers,
  type FinancePayment,
} from "@/lib/finance";

type Props = {
  kind: "vendor_payment" | "client_receipt";
  title: string;
  basePath: string;
  addLabel: string;
};

export default function FinanceVoucherListPage({
  kind,
  title,
  basePath,
  addLabel,
}: Props) {
  const router = useRouter();
  const [items, setItems] = useState<FinancePayment[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [pendingDelete, setPendingDelete] = useState<FinancePayment | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await loadVouchers({ kind });
        if (!cancelled) setItems(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : `Failed to load ${title.toLowerCase()}.`
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [kind, title]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (status && item.status !== status) return false;
      if (fromDate && item.date && item.date < fromDate) return false;
      if (toDate && item.date && item.date > toDate) return false;
      if (!q) return true;
      return (
        item.voucherNo.toLowerCase().includes(q) ||
        item.party.toLowerCase().includes(q) ||
        item.mode.toLowerCase().includes(q) ||
        item.narration.toLowerCase().includes(q) ||
        (item.status || "").toLowerCase().includes(q)
      );
    });
  }, [fromDate, items, query, status, toDate]);

  const inputClass =
    "h-10 w-full rounded-xl border border-stone-200 px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800/70">
            Finance
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">
            {title}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {filtered.length} of {items.length} entries
          </p>
          {error && (
            <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
          )}
        </div>
        <Link
          href={`${basePath}/new`}
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white"
        >
          <Plus size={15} />
          {addLabel}
        </Link>
      </div>

      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 lg:grid-cols-4">
          <label className="block space-y-1.5 lg:col-span-2">
            <span className="text-xs font-medium text-stone-500">Search</span>
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <input
                className={`${inputClass} pl-9`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Voucher no, party, mode…"
              />
            </div>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">Status</span>
            <select
              className={inputClass}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              {VOUCHER_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-stone-500">From</span>
              <input
                type="date"
                className={inputClass}
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-stone-500">To</span>
              <input
                type="date"
                className={inputClass}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </label>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <p className="px-4 py-14 text-center text-sm text-stone-500">
            No entries match this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-3 py-2.5">Voucher</th>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Party</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Mode</th>
                  <th className="px-3 py-2.5 text-right">Amount</th>
                  <th className="px-3 py-2.5">Narration</th>
                  <th className="px-3 py-2.5 text-right"> </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, index) => (
                  <tr
                    key={item.id}
                    onClick={() => router.push(`${basePath}/${item.id}`)}
                    className={cn(
                      "cursor-pointer border-t border-stone-100 hover:bg-teal-50/50",
                      index % 2 === 1 && "bg-stone-50/50"
                    )}
                  >
                    <td className="px-3 py-3 font-medium text-stone-900">
                      {item.voucherNo}
                    </td>
                    <td className="px-3 py-3">{item.date || "—"}</td>
                    <td className="px-3 py-3">{item.party || "—"}</td>
                    <td className="px-3 py-3">
                      <span className="inline-flex rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
                        {item.status || "Posted"}
                      </span>
                    </td>
                    <td className="px-3 py-3">{item.mode || "—"}</td>
                    <td className="px-3 py-3 text-right font-semibold">
                      ₹ {formatInr(item.amount)}
                    </td>
                    <td className="max-w-[220px] truncate px-3 py-3 text-stone-600">
                      {item.narration || "—"}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPendingDelete(item);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-stone-900">
              Delete entry?
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Remove {pendingDelete.voucherNo} · ₹{" "}
              {formatInr(pendingDelete.amount)}?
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
                    await deleteVoucher(pendingDelete.id);
                    setItems(await loadVouchers({ kind }));
                    setPendingDelete(null);
                    setError(null);
                  } catch (err) {
                    setError(
                      err instanceof ApiError
                        ? err.message
                        : "Failed to delete entry."
                    );
                  }
                }}
                className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white"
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
