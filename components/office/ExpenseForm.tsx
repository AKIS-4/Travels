"use client";

import { useEffect, useState } from "react";
import MasterFkSelect from "@/components/office/MasterFkSelect";
import {
  ACCOUNT_OPTIONS,
  EXPENSE_TYPES,
  type Expense,
} from "@/lib/finance";
import { loadOnCallBookings } from "@/lib/on-call-bookings";

type Input = Omit<Expense, "id">;

type Props = {
  value: Input;
  mode: "view" | "edit" | "create";
  onChange?: (next: Input) => void;
};

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

const TEXT_FIELDS: {
  key: keyof Input;
  label: string;
  type?: string;
}[] = [
  { key: "expenseDate", label: "Expense date", type: "date" },
  { key: "vendorName", label: "Vendor / supplier / exp. name" },
  { key: "expenseType", label: "Expense type" },
  { key: "debitTo", label: "Debit to" },
  { key: "vehicleNo", label: "Vehicle no" },
  { key: "driver", label: "Driver" },
  { key: "partyBillRef", label: "Party bill ref. / fuel receipt no." },
  { key: "dutySlipRef", label: "Duty slip ref." },
  { key: "reading", label: "Reading", type: "number" },
  { key: "fuelLtr", label: "Fuel ltr", type: "number" },
  { key: "amount", label: "Amount", type: "number" },
  { key: "details", label: "Details" },
];

function bookingLabel(row: {
  id: number;
  bookingNo: string;
  dsNo: string;
  client: string;
  guest: string;
}) {
  const no = row.bookingNo || row.dsNo || `#${row.id}`;
  const who = row.client || row.guest || "No client";
  return `${no} · ${who}`;
}

export default function ExpenseForm({ value, mode, onChange }: Props) {
  const editing = mode === "edit" || mode === "create";
  const [bookingOptions, setBookingOptions] = useState<
    { id: number; label: string; vehicleNo: string; driver: string; ref: string }[]
  >([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setBookingsLoading(true);
      try {
        const rows = await loadOnCallBookings();
        if (cancelled) return;
        setBookingOptions(
          rows.map((row) => ({
            id: row.id,
            label: bookingLabel(row),
            vehicleNo: row.vehNo,
            driver: row.driver,
            ref: row.bookingNo || row.dsNo || String(row.id),
          }))
        );
      } catch {
        if (!cancelled) setBookingOptions([]);
      } finally {
        if (!cancelled) setBookingsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const linkedLabel =
    bookingOptions.find((opt) => opt.id === value.officeBookingId)?.label ||
    (value.officeBookingId != null
      ? value.dutySlipRef || `Booking #${value.officeBookingId}`
      : "");

  if (!editing) {
    return (
      <dl className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="border-b border-stone-100 py-3">
            <dt className="text-xs font-medium text-stone-500">
              Linked booking / duty
            </dt>
            <dd className="mt-1 text-sm font-medium text-stone-900">
              {linkedLabel || value.dutySlipRef || "—"}
            </dd>
          </div>
          {TEXT_FIELDS.map((field) => (
            <div key={field.key} className="border-b border-stone-100 py-3">
              <dt className="text-xs font-medium text-stone-500">
                {field.label}
              </dt>
              <dd className="mt-1 text-sm font-medium text-stone-900">
                {String(value[field.key] ?? "").trim()
                  ? String(value[field.key])
                  : "—"}
              </dd>
            </div>
          ))}
        </div>
      </dl>
    );
  }

  function set<K extends keyof Input>(key: K, next: Input[K]) {
    onChange?.({ ...value, [key]: next });
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-sm font-semibold text-stone-900">
        {mode === "create" ? "New expense entry" : "Edit expense"}
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MasterFkSelect
          label="Linked booking / duty"
          valueId={value.officeBookingId ?? null}
          valueLabel={linkedLabel}
          options={bookingOptions}
          loading={bookingsLoading}
          emptyLabel="Optional — select duty"
          className="sm:col-span-2"
          onChange={(id, label) => {
            const opt = bookingOptions.find((row) => row.id === id);
            onChange?.({
              ...value,
              officeBookingId: id,
              dutySlipRef: opt?.ref || value.dutySlipRef,
              vehicleNo: opt?.vehicleNo || value.vehicleNo,
              driver: opt?.driver || value.driver,
            });
            void label;
          }}
        />
        {TEXT_FIELDS.map((field) => {
          if (field.key === "expenseType") {
            return (
              <label key={field.key} className="block space-y-1.5">
                <span className="text-xs font-medium text-stone-500">
                  {field.label}
                </span>
                <select
                  className={inputClass}
                  value={value.expenseType}
                  onChange={(e) => set("expenseType", e.target.value)}
                >
                  <option value="">Choose…</option>
                  {EXPENSE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>
            );
          }
          if (field.key === "debitTo") {
            return (
              <label key={field.key} className="block space-y-1.5">
                <span className="text-xs font-medium text-stone-500">
                  {field.label}
                </span>
                <select
                  className={inputClass}
                  value={value.debitTo}
                  onChange={(e) => set("debitTo", e.target.value)}
                >
                  <option value="">Choose…</option>
                  {ACCOUNT_OPTIONS.map((account) => (
                    <option key={account} value={account}>
                      {account}
                    </option>
                  ))}
                </select>
              </label>
            );
          }
          return (
            <label key={field.key} className="block space-y-1.5">
              <span className="text-xs font-medium text-stone-500">
                {field.label}
              </span>
              <input
                type={field.type || "text"}
                step={field.type === "number" ? "0.01" : undefined}
                className={inputClass}
                value={String(value[field.key] ?? "")}
                onChange={(e) =>
                  set(
                    field.key,
                    (field.type === "number"
                      ? Number(e.target.value) || 0
                      : e.target.value) as Input[typeof field.key]
                  )
                }
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}
