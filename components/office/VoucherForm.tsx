"use client";

import { useEffect, useState } from "react";
import {
  ACCOUNT_OPTIONS,
  VOUCHER_STATUSES,
  formatInr,
  loadOpenInvoices,
  type FinancePaymentInput,
  type OpenInvoice,
} from "@/lib/finance";
import { loadLedgers } from "@/lib/ledgers";

type Props = {
  value: FinancePaymentInput;
  mode: "view" | "edit" | "create";
  onChange?: (next: FinancePaymentInput) => void;
};

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

export default function VoucherForm({ value, mode, onChange }: Props) {
  const editing = mode === "edit" || mode === "create";
  const [ledgers, setLedgers] = useState<{ id: number; label: string }[]>([]);
  const [openBills, setOpenBills] = useState<OpenInvoice[]>([]);

  useEffect(() => {
    if (!editing) return;
    let alive = true;
    loadLedgers()
      .then((rows) => {
        if (!alive) return;
        setLedgers(rows.map((row) => ({ id: row.id, label: row.ledgerName })));
      })
      .catch(() => {
        if (alive) setLedgers([]);
      });
    return () => {
      alive = false;
    };
  }, [editing]);

  useEffect(() => {
    if (!editing || value.kind !== "client_receipt") return;
    let alive = true;
    loadOpenInvoices({
      ledgerId: value.ledgerId,
      party: value.ledgerId ? undefined : value.party,
    })
      .then((rows) => {
        if (alive) setOpenBills(rows);
      })
      .catch(() => {
        if (alive) setOpenBills([]);
      });
    return () => {
      alive = false;
    };
  }, [editing, value.kind, value.ledgerId, value.party]);

  function set<K extends keyof FinancePaymentInput>(
    key: K,
    next: FinancePaymentInput[K]
  ) {
    onChange?.({ ...value, [key]: next });
  }

  if (!editing) {
    return (
      <dl className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Voucher no", value.voucherNo],
            ["Date", value.date],
            ["Party", value.party],
            ["Amount", `₹ ${formatInr(value.amount || 0)}`],
            ["Status", value.status],
            ["Mode", value.mode],
            ["Account", value.creditAccount],
            ["TDS", value.tds],
            ["Narration", value.narration],
          ].map(([label, val]) => (
            <div key={label} className="border-b border-stone-100 py-3">
              <dt className="text-xs font-medium text-stone-500">{label}</dt>
              <dd className="mt-1 text-sm font-medium text-stone-900">
                {String(val || "").trim() ? val : "—"}
              </dd>
            </div>
          ))}
        </div>
      </dl>
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">
            Voucher no
          </span>
          <input
            className={inputClass}
            value={value.voucherNo || ""}
            onChange={(e) => set("voucherNo", e.target.value)}
            placeholder="Auto if blank"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Date</span>
          <input
            type="date"
            className={inputClass}
            value={value.date}
            onChange={(e) => set("date", e.target.value)}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Status</span>
          <select
            className={inputClass}
            value={value.status}
            onChange={(e) => set("status", e.target.value)}
          >
            {VOUCHER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5 sm:col-span-2">
          <span className="text-xs font-medium text-stone-500">Party ledger</span>
          <select
            className={inputClass}
            value={value.ledgerId ?? ""}
            onChange={(e) => {
              const id = Number(e.target.value) || null;
              const ledger = ledgers.find((row) => row.id === id);
              onChange?.({
                ...value,
                ledgerId: id,
                party: ledger?.label || value.party,
              });
            }}
          >
            <option value="">Select ledger</option>
            {ledgers.map((row) => (
              <option key={row.id} value={row.id}>
                {row.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Amount</span>
          <input
            type="number"
            min={0}
            step="0.01"
            className={inputClass}
            value={Number.isFinite(value.amount) ? value.amount : 0}
            onChange={(e) => set("amount", Number(e.target.value) || 0)}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">
            Payment mode
          </span>
          <input
            className={inputClass}
            value={value.mode}
            onChange={(e) => set("mode", e.target.value)}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">
            Credit / debit account
          </span>
          <select
            className={inputClass}
            value={value.creditAccount}
            onChange={(e) => set("creditAccount", e.target.value)}
          >
            <option value="">Select account</option>
            {ACCOUNT_OPTIONS.map((account) => (
              <option key={account} value={account}>
                {account}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">TDS</span>
          <input
            type="number"
            min={0}
            step="0.01"
            className={inputClass}
            value={value.tds}
            onChange={(e) => set("tds", Number(e.target.value) || 0)}
          />
        </label>
        <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
          <span className="text-xs font-medium text-stone-500">Narration</span>
          <input
            className={inputClass}
            value={value.narration}
            onChange={(e) => set("narration", e.target.value)}
          />
        </label>
      </div>
      {value.kind === "client_receipt" && (
        <div className="mt-5 border-t border-stone-100 pt-4">
          <h3 className="text-sm font-semibold text-stone-900">
            Apply to unpaid bills
          </h3>
          <p className="mt-1 text-xs text-stone-500">
            Unpaid is the bill amount minus the amounts applied here. Cash plus
            TDS cannot be allocated past the bill balance.
          </p>
          {openBills.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">
              No open bills for this client.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {openBills.map((bill) => {
                const applied =
                  value.allocations.find((row) => row.printInvoiceId === bill.id)
                    ?.amount ?? 0;
                return (
                  <label
                    key={bill.id}
                    className="grid items-center gap-2 sm:grid-cols-[1fr_8rem_8rem]"
                  >
                    <span className="text-sm text-stone-800">
                      {bill.billNo} · balance ₹ {formatInr(bill.balance)}
                    </span>
                    <span className="text-xs text-stone-500">
                      Bill ₹ {formatInr(bill.totalAmount)}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      className={inputClass}
                      value={applied || ""}
                      onChange={(e) => {
                        const amount = Number(e.target.value) || 0;
                        const rest = value.allocations.filter(
                          (row) => row.printInvoiceId !== bill.id
                        );
                        set(
                          "allocations",
                          amount > 0
                            ? [
                                ...rest,
                                {
                                  printInvoiceId: bill.id,
                                  amount,
                                  billNo: bill.billNo,
                                },
                              ]
                            : rest
                        );
                      }}
                    />
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
