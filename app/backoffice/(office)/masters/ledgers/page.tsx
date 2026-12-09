"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  LEDGER_TYPES,
  deleteLedger,
  ledgerRowTone,
  ledgerTypeTone,
  loadLedgers,
  type Ledger,
  type LedgerType,
} from "@/lib/ledgers";

export default function LedgersPage() {
  const router = useRouter();
  const [ledgers, setLedgers] = useState<Ledger[]>([]);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<"all" | LedgerType>("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [pendingDelete, setPendingDelete] = useState<Ledger | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await loadLedgers();
        if (!cancelled) setLedgers(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load ledgers."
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

  const locations = useMemo(
    () =>
      Array.from(
        new Set(
          ledgers
            .map((l) => l.billingLocation.trim())
            .filter(Boolean)
        )
      ).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" })),
    [ledgers]
  );

  const typeOptions = useMemo(
    () =>
      [...LEDGER_TYPES].sort((a, b) =>
        a.localeCompare(b, undefined, { sensitivity: "base" })
      ),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ledgers
      .filter((ledger) => {
        if (typeFilter !== "all" && ledger.type !== typeFilter) return false;
        if (
          locationFilter !== "all" &&
          ledger.billingLocation !== locationFilter
        ) {
          return false;
        }
        if (!q) return true;
        return (
          ledger.ledgerName.toLowerCase().includes(q) ||
          ledger.billingLocation.toLowerCase().includes(q) ||
          ledger.type.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        a.ledgerName.localeCompare(b.ledgerName, undefined, {
          sensitivity: "base",
        })
      );
  }, [ledgers, locationFilter, query, typeFilter]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await deleteLedger(pendingDelete.id);
      setLedgers(await loadLedgers());
      setPendingDelete(null);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to delete ledger."
      );
    }
  }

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
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900 sm:text-[1.75rem]">
            Ledgers
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {filtered.length} of {ledgers.length} ledgers
          </p>
        </div>

        <Link
          href="/backoffice/masters/ledgers/new"
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white transition hover:bg-teal-900"
        >
          <Plus size={16} />
          Add ledger
        </Link>
      </div>

      <div className="w-full overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-stone-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="relative min-w-0 flex-1 sm:max-w-sm">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ledgers…"
              className="h-10 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] pl-9 pr-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="h-10 rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
            >
              <option value="all">All locations</option>
              {locations.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as "all" | LedgerType)
              }
              className="h-10 rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
            >
              <option value="all">All types</option>
              {typeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
                <th className="border-r border-stone-200 px-4 py-3 font-semibold">
                  Location
                </th>
                <th className="border-r border-stone-200 px-4 py-3 font-semibold">
                  Ledger name
                </th>
                <th className="border-r border-stone-200 px-4 py-3 font-semibold">
                  Type
                </th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-16 text-center text-sm text-stone-500"
                  >
                    No ledgers match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((ledger) => (
                  <tr
                    key={ledger.id}
                    role="link"
                    tabIndex={0}
                    onClick={() => router.push(`/backoffice/masters/ledgers/${ledger.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(`/backoffice/masters/ledgers/${ledger.id}`);
                      }
                    }}
                    className={cn(
                      "cursor-pointer border-b border-stone-200/80 transition-colors last:border-b-0",
                      ledgerRowTone(ledger.type)
                    )}
                  >
                    <td className="border-r border-stone-200/70 px-4 py-3 font-medium text-stone-700">
                      {ledger.billingLocation}
                    </td>
                    <td className="border-r border-stone-200/70 px-4 py-3 font-semibold text-stone-900">
                      {ledger.ledgerName}
                    </td>
                    <td className="border-r border-stone-200/70 px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
                          ledgerTypeTone(ledger.type)
                        )}
                      >
                        {ledger.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPendingDelete(ledger);
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                        >
                          <Trash2 size={12} />
                          Delete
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-stone-900/40"
            aria-label="Close"
            onClick={() => setPendingDelete(null)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-stone-900">
              Delete ledger?
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Remove{" "}
              <span className="font-semibold text-stone-900">
                {pendingDelete.ledgerName}
              </span>{" "}
              from the list.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold text-stone-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="h-10 rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800"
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
