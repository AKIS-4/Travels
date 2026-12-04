"use client";

import { valueOrDash, type LogSheet } from "@/lib/billings";

type Input = Omit<LogSheet, "id">;

type Props = {
  value: Input;
  mode: "view" | "edit" | "create";
  onChange?: (next: Input) => void;
};

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

const FIELD_GROUPS: {
  title: string;
  fields: { key: keyof Input; label: string; type?: string }[];
}[] = [
  {
    title: "Sheet",
    fields: [
      { key: "logSheetNo", label: "Log sheet no" },
      { key: "startDate", label: "Start date", type: "date" },
      { key: "endDate", label: "End date", type: "date" },
      { key: "companyName", label: "Company name" },
    ],
  },
  {
    title: "Assignment",
    fields: [
      { key: "bookedBy", label: "Booked by" },
      { key: "userName", label: "User name" },
      { key: "vehicleType", label: "Vehicle type" },
      { key: "packageName", label: "Package name" },
      { key: "driverName", label: "Driver name" },
      { key: "vehicleRegNo", label: "Vehicle reg. no" },
      { key: "serviceAddress", label: "Service address" },
    ],
  },
  {
    title: "Charges",
    fields: [
      { key: "totalKms", label: "Total kms", type: "number" },
      { key: "maxPackageKm", label: "Max package km", type: "number" },
      { key: "extraBillingKms", label: "Extra billing kms", type: "number" },
      { key: "totalHrs", label: "Total hrs", type: "number" },
      { key: "maxPackageHr", label: "Max package hr", type: "number" },
      { key: "fixCharges", label: "Fix charges", type: "number" },
      { key: "extraCharges", label: "Extra charges", type: "number" },
      { key: "exKmCharges", label: "Ex. km charges", type: "number" },
      { key: "exHrCharges", label: "Ex. hr charges", type: "number" },
      { key: "totalDA", label: "Total D.A.", type: "number" },
      { key: "totalNH", label: "Total N.H.", type: "number" },
      { key: "totalToll", label: "Total toll", type: "number" },
      { key: "fuelSurcharge", label: "Fuel surcharge", type: "number" },
      { key: "totalAmount", label: "Total log sheet amount", type: "number" },
    ],
  },
];

export default function LogSheetForm({ value, mode, onChange }: Props) {
  const editing = mode === "edit" || mode === "create";

  if (!editing) {
    return (
      <div className="space-y-4">
        {FIELD_GROUPS.map((group) => (
          <dl
            key={group.title}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
              {group.title}
            </h3>
            <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {group.fields.map((field) => (
                <div key={field.key} className="border-b border-stone-100 py-3">
                  <dt className="text-xs font-medium text-stone-500">
                    {field.label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-stone-900">
                    {valueOrDash(value[field.key])}
                  </dd>
                </div>
              ))}
            </div>
          </dl>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {FIELD_GROUPS.map((group) => (
        <div
          key={group.title}
          className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            {group.title}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.fields.map((field) => (
              <label
                key={field.key}
                className={
                  field.key === "serviceAddress" || field.key === "companyName"
                    ? "block space-y-1.5 sm:col-span-2 lg:col-span-3"
                    : "block space-y-1.5"
                }
              >
                <span className="text-xs font-medium text-stone-500">
                  {field.label}
                </span>
                <input
                  type={field.type || "text"}
                  required={field.key === "logSheetNo"}
                  className={inputClass}
                  step={field.type === "number" ? "0.01" : undefined}
                  value={value[field.key] ?? ""}
                  onChange={(e) =>
                    onChange?.({
                      ...value,
                      [field.key]:
                        field.type === "number"
                          ? Number(e.target.value) || 0
                          : e.target.value,
                    })
                  }
                />
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
