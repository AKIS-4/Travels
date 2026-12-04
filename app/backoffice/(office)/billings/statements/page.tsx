"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { ApiError } from "@/lib/api";
import { formatInr, runMisReport, type MisReport } from "@/lib/finance";

const KIND_MAP: Record<string, string> = {
  "Total outstandings": "total_outstandings",
  "Outstanding statement": "outstanding",
  "Bill statement": "bill",
};

export default function StatementsPage() {
  const [client, setClient] = useState("");
  const [statementNo, setStatementNo] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<MisReport | null>(null);

  async function runReport(label: string) {
    const kind = KIND_MAP[label] || "outstanding";
    setLoading(true);
    setError(null);
    try {
      const data = await runMisReport({
        kind,
        party: client,
        fromDate,
        toDate,
      });
      const filtered = statementNo.trim()
        ? {
            ...data,
            rows: data.rows.filter((row) =>
              String(row.billNo ?? "")
                .toLowerCase()
                .includes(statementNo.trim().toLowerCase())
            ),
          }
        : data;
      if (statementNo.trim()) {
        filtered.rowCount = filtered.rows.length;
        filtered.totalAmount = filtered.rows.reduce(
          (sum, row) => sum + Number(row.balance ?? row.amount ?? 0),
          0
        );
      }
      setReport(filtered);
      setMessage(
        `${filtered.title} ready for ${client || "all clients"}${
          statementNo ? ` · #${statementNo}` : ""
        } · ${filtered.rowCount} rows · ₹ ${formatInr(filtered.totalAmount)}`
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to run statement."
      );
      setReport(null);
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "h-10 w-full rounded-xl border border-stone-200 px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

  return (
    <div className="w-full space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800/70">
          Billings
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">
          Statements
        </h1>
        {error && (
          <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
        )}
      </div>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-sm font-semibold text-stone-900">Sales statements</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">Client</span>
            <input
              className={inputClass}
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder="Ledger name"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">
              Statement no
            </span>
            <input
              className={inputClass}
              value={statementNo}
              onChange={(e) => setStatementNo(e.target.value)}
              placeholder="Statement no"
            />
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

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {[
            "Total outstandings",
            "Outstanding statement",
            "Bill statement",
          ].map((label) => (
            <button
              key={label}
              type="button"
              disabled={loading}
              onClick={() => void runReport(label)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
            >
              <Printer size={15} />
              {label}
            </button>
          ))}
        </div>

        {message && (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {message}
          </p>
        )}
      </section>

      {report && (
        <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-stone-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-sm font-semibold text-stone-900">
              {report.title}
            </h3>
            <p className="text-sm font-semibold text-teal-900">
              {report.rowCount} rows · ₹ {formatInr(report.totalAmount)}
            </p>
          </div>
          {report.rows.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-stone-500">
              No rows for these filters.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                  <tr>
                    {Object.keys(report.rows[0]).map((key) => (
                      <th key={key} className="px-3 py-2.5 whitespace-nowrap">
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.rows.map((row, index) => (
                    <tr key={index} className="border-t border-stone-100">
                      {Object.values(row).map((value, i) => (
                        <td key={i} className="px-3 py-2.5">
                          {typeof value === "number"
                            ? formatInr(value)
                            : String(value ?? "—")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
