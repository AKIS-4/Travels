"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ApiError } from "@/lib/api";
import {
  deleteMultiDutyInvoice,
  getMultiDutyInvoiceById,
  type MultiDutyInvoice,
} from "@/lib/billings";
import { formatDutyWhen } from "@/lib/on-call-bookings";

export default function MultiDutyInvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);
  const [item, setItem] = useState<MultiDutyInvoice | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!Number.isFinite(id)) {
        setReady(true);
        return;
      }
      try {
        const found = await getMultiDutyInvoiceById(id);
        if (!cancelled) setItem(found ?? null);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Failed to load multi-duty invoice."
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
        <p className="text-sm font-medium">Multi-duty invoice not found.</p>
        {error && (
          <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
        )}
        <button
          type="button"
          onClick={() => router.push("/backoffice/billings/multi-duty")}
          className="mt-4 text-sm font-semibold text-teal-800"
        >
          Back to list
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/backoffice/billings/multi-duty"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
          >
            <ArrowLeft size={14} />
            Back to multi-duty
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
            {item.billNo}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {item.partyName || "No party"} · {item.invoiceDate || "No date"} ·{" "}
            {item.dutyCount} duties · ₹ {item.totalAmount || "0"}
          </p>
          {error && (
            <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setPendingDelete(true)}
          className="h-10 rounded-xl border border-rose-200 px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50"
        >
          Delete
        </button>
      </div>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
          Invoice
        </h3>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-stone-500">Bill no</dt>
            <dd className="mt-1 text-sm font-medium text-stone-900">
              {item.billNo}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-500">Invoice date</dt>
            <dd className="mt-1 text-sm font-medium text-stone-900">
              {item.invoiceDate || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-500">Party</dt>
            <dd className="mt-1 text-sm font-medium text-stone-900">
              {item.partyName || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-500">Total</dt>
            <dd className="mt-1 text-sm font-semibold text-stone-900">
              ₹ {item.totalAmount || "0"}
            </dd>
          </div>
        </dl>
      </section>

      <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-stone-900">
            Linked duties
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Bk No</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Trip</th>
                <th className="px-4 py-3 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {item.lines.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-stone-500"
                  >
                    No duties linked.
                  </td>
                </tr>
              ) : (
                item.lines.map((line) => (
                  <tr
                    key={line.officeBookingId}
                    className="border-t border-stone-100"
                  >
                    <td className="px-4 py-3 font-medium">
                      {line.bookingNo || "—"}
                    </td>
                    <td className="px-4 py-3">{line.client || "—"}</td>
                    <td className="px-4 py-3">
                      {formatDutyWhen(line.dutyDate, line.reportingTime) || "—"}
                    </td>
                    <td className="px-4 py-3">{line.trip || "—"}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      ₹ {line.amount || "0"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-5 shadow-lg">
            <h3 className="text-lg font-semibold text-stone-900">
              Delete invoice?
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              This unlinks the duties so they can be billed again.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(false)}
                className="h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await deleteMultiDutyInvoice(item.id);
                    router.push("/backoffice/billings/multi-duty");
                  } catch (err) {
                    setError(
                      err instanceof ApiError
                        ? err.message
                        : "Failed to delete invoice."
                    );
                    setPendingDelete(false);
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
