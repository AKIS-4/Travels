"use client";

import { useEffect, useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import MasterFkSelect from "@/components/office/MasterFkSelect";
import { ApiError } from "@/lib/api";
import { loadLedgers } from "@/lib/ledgers";
import {
  createBookingPayment,
  deleteBookingPayment,
  loadBookingPayments,
  updateBookingPayment,
  type BookingPayment,
  type BookingPaymentKind,
} from "@/lib/on-call-bookings";

type Props = {
  bookingId: number;
};

const inputClass =
  "h-9 w-full rounded-lg border border-stone-200 bg-white px-2.5 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

const cellInputClass =
  "h-8 w-full rounded-md border border-stone-200 bg-white px-2 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

const btnClass =
  "inline-flex h-9 items-center justify-center rounded-lg bg-teal-800 px-3 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-50";

export default function BookingPaymentsPanel({ bookingId }: Props) {
  const [items, setItems] = useState<BookingPayment[]>([]);
  const [ledgers, setLedgers] = useState<{ id: number; label: string }[]>([]);
  const [ledgersLoading, setLedgersLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [ledgerId, setLedgerId] = useState<number | null>(null);
  const [ledgerName, setLedgerName] = useState("");
  const [creditDebitTo, setCreditDebitTo] = useState("");
  const [received, setReceived] = useState("");
  const [paid, setPaid] = useState("");
  const [editLedgerId, setEditLedgerId] = useState<number | null>(null);
  const [editLedgerName, setEditLedgerName] = useState("");
  const [editCreditDebitTo, setEditCreditDebitTo] = useState("");
  const [editReceived, setEditReceived] = useState("");
  const [editPaid, setEditPaid] = useState("");
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const data = await loadBookingPayments(bookingId);
    setItems(data);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [payments, ledgerRows] = await Promise.all([
          loadBookingPayments(bookingId),
          loadLedgers(),
        ]);
        if (cancelled) return;
        setItems(payments);
        setLedgers(
          ledgerRows.map((row) => ({ id: row.id, label: row.ledgerName }))
        );
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Failed to load payments."
          );
        }
      } finally {
        if (!cancelled) {
          setLedgersLoading(false);
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  function clearAddForm() {
    setLedgerId(null);
    setLedgerName("");
    setCreditDebitTo("");
    setReceived("");
    setPaid("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditLedgerId(null);
    setEditLedgerName("");
    setEditCreditDebitTo("");
    setEditReceived("");
    setEditPaid("");
  }

  function startEdit(row: BookingPayment) {
    setEditingId(row.id);
    setEditLedgerId(row.ledgerId);
    setEditLedgerName(row.ledgerName);
    setEditCreditDebitTo(row.creditDebitTo);
    setEditReceived(row.kind === "advance" ? String(row.amount) : "");
    setEditPaid(row.kind === "driver_pay" ? String(row.amount) : "");
  }

  async function addPayment(kind: BookingPaymentKind) {
    if (!ledgerName.trim()) {
      setError("Select a ledger.");
      return;
    }
    const amount = kind === "advance" ? received.trim() : paid.trim();
    if (!amount) {
      setError(
        kind === "advance"
          ? "Enter received amount."
          : "Enter paid amount."
      );
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await createBookingPayment(bookingId, {
        kind,
        ledgerId,
        ledgerName: ledgerName.trim(),
        creditDebitTo: creditDebitTo.trim(),
        amount: Number(amount) || 0,
      });
      await refresh();
      clearAddForm();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to save payment."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveEdit(row: BookingPayment) {
    if (!editLedgerName.trim()) {
      setError("Select a ledger.");
      return;
    }
    const amount =
      row.kind === "advance" ? editReceived.trim() : editPaid.trim();
    if (!amount) {
      setError(
        row.kind === "advance"
          ? "Enter received amount."
          : "Enter paid amount."
      );
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await updateBookingPayment(bookingId, row.id, {
        kind: row.kind,
        ledgerId: editLedgerId,
        ledgerName: editLedgerName.trim(),
        creditDebitTo: editCreditDebitTo.trim(),
        amount: Number(amount) || 0,
      });
      await refresh();
      cancelEdit();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to update payment."
      );
    } finally {
      setSaving(false);
    }
  }

  async function removePayment(id: number) {
    setSaving(true);
    setError(null);
    try {
      await deleteBookingPayment(bookingId, id);
      if (editingId === id) cancelEdit();
      await refresh();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to delete payment."
      );
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white px-4 py-8 text-center text-sm text-stone-500 shadow-sm">
        Loading payments…
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
        Payments
      </h3>

      <div className="mt-3 flex flex-col gap-2 lg:flex-row lg:items-end">
        <MasterFkSelect
          label="Ledger"
          valueId={ledgerId}
          valueLabel={ledgerName}
          options={ledgers}
          loading={ledgersLoading}
          emptyLabel="Select ledger"
          className="min-w-0 flex-1 [&_select]:h-9 [&_select]:rounded-lg"
          onChange={(id, label) => {
            setLedgerId(id);
            setLedgerName(label);
          }}
        />
        <label className="block min-w-0 flex-1 space-y-1">
          <span className="text-xs font-medium text-stone-500">
            Credit / Debit to
          </span>
          <input
            className={inputClass}
            value={creditDebitTo}
            onChange={(e) => setCreditDebitTo(e.target.value)}
            placeholder="Credit / Debit to"
          />
        </label>
        <label className="block min-w-[7rem] space-y-1 lg:w-28">
          <span className="text-xs font-medium text-stone-500">Received</span>
          <input
            className={inputClass}
            value={received}
            onChange={(e) => setReceived(e.target.value)}
            placeholder="0.00"
          />
        </label>
        <label className="block min-w-[7rem] space-y-1 lg:w-28">
          <span className="text-xs font-medium text-stone-500">Paid</span>
          <input
            className={inputClass}
            value={paid}
            onChange={(e) => setPaid(e.target.value)}
            placeholder="0.00"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void addPayment("advance")}
            className={btnClass}
          >
            Add advance
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void addPayment("driver_pay")}
            className={btnClass}
          >
            Add driver pay
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </p>
      )}

      <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-stone-100 text-xs uppercase tracking-wide text-stone-600">
            <tr>
              <th className="px-3 py-2.5 font-semibold">Sr No</th>
              <th className="px-3 py-2.5 font-semibold">Ledger</th>
              <th className="px-3 py-2.5 font-semibold">Credit / Debit to</th>
              <th className="px-3 py-2.5 text-right font-semibold">Received</th>
              <th className="px-3 py-2.5 text-right font-semibold">Paid</th>
              <th className="px-3 py-2.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-8 text-center text-sm text-stone-500"
                >
                  No payments yet.
                </td>
              </tr>
            ) : (
              items.map((row, index) => {
                const isEditing = editingId === row.id;
                return (
                  <tr
                    key={row.id}
                    className={`border-t border-stone-100 ${
                      isEditing ? "bg-teal-50/70" : "hover:bg-stone-50/80"
                    }`}
                  >
                    <td className="px-3 py-2.5 text-stone-600">{index + 1}</td>
                    {isEditing ? (
                      <>
                        <td className="px-3 py-2">
                          <MasterFkSelect
                            label=""
                            valueId={editLedgerId}
                            valueLabel={editLedgerName}
                            options={ledgers}
                            loading={ledgersLoading}
                            emptyLabel="Select ledger"
                            className="[&_select]:h-8 [&_select]:rounded-md [&_span]:hidden"
                            onChange={(id, label) => {
                              setEditLedgerId(id);
                              setEditLedgerName(label);
                            }}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            className={cellInputClass}
                            value={editCreditDebitTo}
                            onChange={(e) =>
                              setEditCreditDebitTo(e.target.value)
                            }
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            className={`${cellInputClass} text-right`}
                            value={editReceived}
                            onChange={(e) => setEditReceived(e.target.value)}
                            disabled={row.kind !== "advance"}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            className={`${cellInputClass} text-right`}
                            value={editPaid}
                            onChange={(e) => setEditPaid(e.target.value)}
                            disabled={row.kind !== "driver_pay"}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void saveEdit(row)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-teal-700/30 bg-teal-50 text-teal-800 hover:bg-teal-100 disabled:opacity-50"
                              title="Save"
                            >
                              <Check size={14} />
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={cancelEdit}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-500 hover:bg-stone-100 disabled:opacity-50"
                              title="Cancel"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-3 py-2.5 font-medium text-stone-800">
                          {row.ledgerName || "—"}
                        </td>
                        <td className="px-3 py-2.5 text-stone-700">
                          {row.creditDebitTo || "—"}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-stone-800">
                          {row.kind === "advance" ? row.amount || "0" : "0"}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-stone-800">
                          {row.kind === "driver_pay" ? row.amount || "0" : "0"}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => startEdit(row)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:border-teal-700/30 hover:bg-teal-50 hover:text-teal-800"
                              title="Edit"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void removePayment(row.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
