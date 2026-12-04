"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  createMultiDutyInvoice,
  loadMultiDutyRows,
  type MultiDutyRow,
} from "@/lib/billings";

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

export default function NewMultiDutyInvoicePage() {
  const router = useRouter();
  const [billNo, setBillNo] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [partyName, setPartyName] = useState("");
  const [client, setClient] = useState("");
  const [guest, setGuest] = useState("");
  const [duties, setDuties] = useState<MultiDutyRow[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedAmount = useMemo(
    () =>
      duties
        .filter((row) => selected.includes(row.id))
        .reduce((sum, row) => sum + (row.amount || 0), 0),
    [duties, selected]
  );

  async function searchDuties() {
    setLoading(true);
    setError(null);
    setSelected([]);
    try {
      const rows = await loadMultiDutyRows({
        client,
        guest,
        unbilledOnly: true,
      });
      setDuties(rows);
      setSearched(true);
      if (!partyName.trim() && client.trim()) setPartyName(client.trim());
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to search duties."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full space-y-5">
      <div>
        <Link
          href="/backoffice/billings/multi-duty"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
        >
          <ArrowLeft size={14} />
          Back to multi-duty
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          New multi-duty invoice
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Select unbilled duties and save one combined invoice.
        </p>
        {error && (
          <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
        )}
      </div>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
          Invoice
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">
              Bill no <span className="text-rose-600">*</span>
            </span>
            <input
              className={inputClass}
              value={billNo}
              onChange={(e) => setBillNo(e.target.value)}
              placeholder="Bill number"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">
              Invoice date
            </span>
            <input
              type="date"
              className={inputClass}
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">Party</span>
            <input
              className={inputClass}
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              placeholder="Client / party"
            />
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
          Find duties
        </h3>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <label className="block min-w-0 flex-1 space-y-1.5">
            <span className="text-xs font-medium text-stone-500">Client</span>
            <input
              className={inputClass}
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder="Filter by client"
            />
          </label>
          <label className="block min-w-0 flex-1 space-y-1.5">
            <span className="text-xs font-medium text-stone-500">Guest</span>
            <input
              className={inputClass}
              value={guest}
              onChange={(e) => setGuest(e.target.value)}
              placeholder="Filter by guest"
            />
          </label>
          <button
            type="button"
            disabled={loading}
            onClick={() => void searchDuties()}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white disabled:opacity-60"
          >
            <Search size={14} />
            {loading ? "Searching…" : "Search"}
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-stone-900">
            Unbilled duties · selected ₹ {selectedAmount.toFixed(2)}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-3 py-3 font-semibold">Select</th>
                <th className="px-3 py-3 font-semibold">Bk No</th>
                <th className="px-3 py-3 font-semibold">Client</th>
                <th className="px-3 py-3 font-semibold">Guest</th>
                <th className="px-3 py-3 font-semibold">Date</th>
                <th className="px-3 py-3 font-semibold">Trip</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {!searched ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-stone-500"
                  >
                    Search to load unbilled duties.
                  </td>
                </tr>
              ) : duties.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-stone-500"
                  >
                    No unbilled duties match.
                  </td>
                </tr>
              ) : (
                duties.map((row) => {
                  const checked = selected.includes(row.id);
                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        "border-t border-stone-100",
                        checked ? "bg-teal-50/50" : "hover:bg-stone-50/80"
                      )}
                    >
                      <td className="px-3 py-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelected((prev) =>
                              checked
                                ? prev.filter((id) => id !== row.id)
                                : [...prev, row.id]
                            )
                          }
                          className="h-4 w-4 rounded border-stone-300 text-teal-800"
                        />
                      </td>
                      <td className="px-3 py-2.5 font-medium">
                        {row.bookingNo || "—"}
                      </td>
                      <td className="px-3 py-2.5">{row.client || "—"}</td>
                      <td className="px-3 py-2.5">{row.guest || "—"}</td>
                      <td className="px-3 py-2.5">{row.dateTime || "—"}</td>
                      <td className="px-3 py-2.5">{row.trip || "—"}</td>
                      <td className="px-3 py-2.5">{row.status || "—"}</td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                        ₹ {(row.amount || 0).toFixed(2)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link
          href="/backoffice/billings/multi-duty"
          className="inline-flex h-11 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold"
        >
          Cancel
        </Link>
        <button
          type="button"
          disabled={saving || !billNo.trim() || selected.length === 0}
          onClick={async () => {
            setSaving(true);
            setError(null);
            try {
              const created = await createMultiDutyInvoice({
                billNo: billNo.trim(),
                invoiceDate,
                partyName: partyName.trim(),
                officeBookingIds: selected,
              });
              router.push(`/backoffice/billings/multi-duty/${created.id}`);
            } catch (err) {
              setError(
                err instanceof ApiError
                  ? err.message
                  : "Failed to create invoice."
              );
              setSaving(false);
            }
          }}
          className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Saving…" : "Create invoice"}
        </button>
      </div>
    </div>
  );
}
