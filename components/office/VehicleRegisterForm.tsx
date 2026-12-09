"use client";

import { useEffect, useState } from "react";
import { loadVehicleTypes, type VehicleType } from "@/lib/vehicle-types";
import {
  valueOrDash,
  type VehicleFormState,
} from "@/lib/vehicle-register";

import { fieldInputClass as inputClass } from "@/lib/form-field-classes";
type Props = {
  value: VehicleFormState;
  mode: "view" | "edit" | "create";
  onChange?: (next: VehicleFormState) => void;
};


function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-sm font-semibold text-stone-900">{title}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function TextField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-stone-500">
        {label}
        {hint ? (
          <span className="ml-1 font-normal text-stone-400">({hint})</span>
        ) : null}
      </span>
      {children}
    </label>
  );
}

const DOC_FIELDS: {
  key: "engineNumber" | "chassisNumber" | "permitNumber";
  label: string;
  hint?: string;
  maxLength?: number;
}[] = [
  {
    key: "engineNumber",
    label: "Engine number",
    hint: "Last 5 digits",
    maxLength: 5,
  },
  {
    key: "chassisNumber",
    label: "Chassis number",
    hint: "Last 5 digits",
    maxLength: 5,
  },
  { key: "permitNumber", label: "Permit number" },
];

const DATE_FIELDS: {
  key:
    | "registrationDate"
    | "insuranceDueDate"
    | "pucDueDate"
    | "permitDueDate"
    | "passingDueDate"
    | "taxDueDate";
  label: string;
}[] = [
  { key: "registrationDate", label: "Registration date" },
  { key: "insuranceDueDate", label: "Insurance due date" },
  { key: "pucDueDate", label: "PUC due date" },
  { key: "permitDueDate", label: "Permit due date" },
  { key: "passingDueDate", label: "Fitness / passing due date" },
  { key: "taxDueDate", label: "Tax due date" },
];

export default function VehicleRegisterForm({ value, mode, onChange }: Props) {
  const editing = mode === "edit" || mode === "create";
  const [types, setTypes] = useState<VehicleType[]>([]);

  useEffect(() => {
    if (!editing) return;
    let cancelled = false;
    loadVehicleTypes()
      .then((rows) => {
        if (!cancelled) setTypes(rows);
      })
      .catch(() => {
        if (!cancelled) setTypes([]);
      });
    return () => {
      cancelled = true;
    };
  }, [editing]);

  if (!editing) {
    const rows = [
      { label: "Register number", value: value.regNumber },
      { label: "Owner", value: value.owner },
      { label: "Billing location", value: value.billingLocation },
      { label: "Vehicle type", value: value.vehicleType },
      ...DOC_FIELDS.map((field) => ({
        label: field.label,
        value: value[field.key],
      })),
      ...DATE_FIELDS.map((field) => ({
        label: field.label,
        value: value[field.key],
      })),
    ];

    return (
      <dl className="grid gap-x-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
        {rows.map((field) => (
          <div key={field.label} className="border-b border-stone-100 py-3">
            <dt className="text-xs font-medium text-stone-500">{field.label}</dt>
            <dd className="mt-1 text-sm font-medium text-stone-900">
              {valueOrDash(field.value)}
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <div className="space-y-4">
      <Section title="Vehicle">
        <TextField label="Register number">
          <input
            required
            className={inputClass}
            value={value.regNumber}
            onChange={(e) => onChange?.({ ...value, regNumber: e.target.value })}
            placeholder="MH12AB1234"
          />
        </TextField>
        <TextField label="Owner">
          <input
            className={inputClass}
            value={value.owner}
            onChange={(e) => onChange?.({ ...value, owner: e.target.value })}
            placeholder="Owner name"
          />
        </TextField>
        <TextField label="Billing location">
          <input
            className={inputClass}
            value={value.billingLocation}
            onChange={(e) =>
              onChange?.({ ...value, billingLocation: e.target.value })
            }
            placeholder="Client billing location"
          />
        </TextField>
      </Section>

      <Section title="Type">
        <TextField label="Vehicle type">
          <select
            required
            className={inputClass}
            value={value.vehicleTypeId ?? ""}
            onChange={(e) => {
              const id = e.target.value ? Number(e.target.value) : null;
              const type = types.find((row) => row.id === id);
              onChange?.({
                ...value,
                vehicleTypeId: id,
                vehicleType: type?.make ?? "",
              });
            }}
          >
            <option value="">Select vehicle type</option>
            {types.map((type) => (
              <option key={type.id} value={type.id}>
                {type.make} · {type.kind} · {type.seatingCapacity} seats ·{" "}
                {type.ac ? "AC" : "Non AC"}
              </option>
            ))}
          </select>
        </TextField>
      </Section>

      <Section title="Documents">
        {DOC_FIELDS.map((field) => (
          <TextField key={field.key} label={field.label} hint={field.hint}>
            <input
              inputMode={field.maxLength ? "numeric" : undefined}
              maxLength={field.maxLength}
              className={inputClass}
              value={value[field.key]}
              onChange={(e) => {
                const next = field.maxLength
                  ? e.target.value.replace(/\D/g, "").slice(0, field.maxLength)
                  : e.target.value;
                onChange?.({ ...value, [field.key]: next });
              }}
              placeholder={field.hint || field.label}
            />
          </TextField>
        ))}
      </Section>

      <Section title="Dates">
        {DATE_FIELDS.map((field) => (
          <TextField key={field.key} label={field.label}>
            <input
              type="date"
              className={inputClass}
              value={value[field.key]}
              onChange={(e) => onChange?.({ ...value, [field.key]: e.target.value })}
            />
          </TextField>
        ))}
      </Section>
    </div>
  );
}
