"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import {
  deleteExpense,
  loadExpenses,
  type Expense,
} from "@/lib/finance";

export default function ExpensesListPage() {
  const router = useRouter();
  const [items, setItems] = useState<Expense[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await loadExpenses();
        if (!cancelled) setItems(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load expenses."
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
    return items.filter((item) => {
      if (fromDate && item.expenseDate < fromDate) return false;
      if (toDate && item.expenseDate > toDate) return false;
      if (!q) return true;
      return (
        item.vendorName.toLowerCase().includes(q) ||
        item.expenseType.toLowerCase().includes(q) ||
        item.vehicleNo.toLowerCase().includes(q) ||
        item.driver.toLowerCase().includes(q) ||
        item.details.toLowerCase().includes(q)
      );
    });
  }, [fromDate, items, query, toDate]);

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
            Expenses
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {filtered.length} of {items.length} entries
          </p>
          {error && (
            <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
          )}
        </div>
        <Link
          href="/backoffice/finance/expenses/new"
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white"
        >
          <Plus size={15} />
          Add expense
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
                placeholder="Vendor, vehicle, driver, type…"
              />
            </div>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">From date</span>
            <input
              type="date"
              className={inputClass}
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">To date</span>
            <input
              type="date"
              className={inputClass}
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-stone-900">
            Expenses chart
          </h2>
        </div>
        {filtered.length === 0 ? (
          <p className="px-4 py-14 text-center text-sm text-stone-500">
            No expenses match this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Vendor</th>
                  <th className="px-3 py-2.5">Type</th>
                  <th className="px-3 py-2.5">Vehicle</th>
                  <th className="px-3 py-2.5">Driver</th>
                  <th className="px-3 py-2.5 text-right">Amount</th>
                  <th className="px-3 py-2.5">Details</th>
                  <th className="px-3 py-2.5 text-right"> </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() =>
                      router.push(`/backoffice/finance/expenses/${item.id}`)
                    }
                    className="cursor-pointer border-t border-stone-100 hover:bg-teal-50/50"
                  >
                    <td className="px-3 py-3 font-medium text-stone-900">
                      {item.expenseDate || "—"}
                    </td>
                    <td className="px-3 py-3">{item.vendorName || "—"}</td>
                    <td className="px-3 py-3">{item.expenseType || "—"}</td>
                    <td className="px-3 py-3">{item.vehicleNo || "—"}</td>
                    <td className="px-3 py-3">{item.driver || "—"}</td>
                    <td className="px-3 py-3 text-right font-semibold">
                      ₹ {item.amount || "0"}
                    </td>
                    <td className="max-w-[220px] truncate px-3 py-3 text-stone-600">
                      {item.details || "—"}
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
              Delete expense?
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Remove {pendingDelete.vendorName || "this entry"} · ₹{" "}
              {pendingDelete.amount || "0"}?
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
                    await deleteExpense(pendingDelete.id);
                    setItems(await loadExpenses());
                    setPendingDelete(null);
                    setError(null);
                  } catch (err) {
                    setError(
                      err instanceof ApiError
                        ? err.message
                        : "Failed to delete expense."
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
