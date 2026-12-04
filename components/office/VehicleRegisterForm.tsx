"use client";

import { useEffect, useState } from "react";
import MasterFkSelect from "@/components/office/MasterFkSelect";
import { loadVehicleTypes } from "@/lib/vehicle-types";
import {
  valueOrDash,
  type RegisteredVehicleInput,
} from "@/lib/vehicle-register";

type Props = {
  value: RegisteredVehicleInput;
  mode: "view" | "edit" | "create";
  onChange?: (next: RegisteredVehicleInput) => void;
};

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

const TEXT_FIELDS: {
  key: keyof RegisteredVehicleInput;
  label: string;
  type?: string;
}[] = [
  { key: "regNumber", label: "Vehicle register number" },
  { key: "owner", label: "Owner" },
  { key: "billingLocation", label: "Billing location" },
  { key: "engineNumber", label: "Engine number" },
  { key: "chassisNumber", label: "Chassis number" },
  { key: "permitNumber", label: "Permit number" },
  { key: "rcOwner", label: "RC owner" },
  { key: "purchaseDate", label: "Purchase date", type: "date" },
  { key: "pucDueDate", label: "PUC due date", type: "date" },
  { key: "insuranceDueDate", label: "Insurance due date", type: "date" },
  { key: "passingDueDate", label: "Passing due date", type: "date" },
  { key: "taxDueDate", label: "Tax due date", type: "date" },
  { key: "permitDueDate", label: "Permit due date", type: "date" },
  { key: "servicingKms", label: "Servicing kms" },
];

export default function VehicleRegisterForm({ value, mode, onChange }: Props) {
  const editing = mode === "edit" || mode === "create";
  const [vehicleTypes, setVehicleTypes] = useState<
    { id: number; label: string }[]
  >([]);
  const [mastersLoading, setMastersLoading] = useState(false);

  useEffect(() => {
    if (!editing) return;
    let alive = true;
    (async () => {
      setMastersLoading(true);
      try {
        const types = await loadVehicleTypes();
        if (!alive) return;
        setVehicleTypes(types.map((row) => ({ id: row.id, label: row.make })));
      } catch {
        if (alive) setVehicleTypes([]);
      } finally {
        if (alive) setMastersLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [editing]);

  if (!editing) {
    return (
      <dl className="grid gap-x-8 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-6 sm:divide-y-0">
        {[
          { label: "Vehicle register number", value: value.regNumber },
          { label: "Owner", value: value.owner },
          { label: "Vehicle type", value: value.vehicleType },
          { label: "Billing location", value: value.billingLocation },
          ...TEXT_FIELDS.filter(
            (field) =>
              field.key !== "regNumber" &&
              field.key !== "owner" &&
              field.key !== "billingLocation"
          ).map((field) => ({
            label: field.label,
            value: String(value[field.key] ?? ""),
          })),
        ].map((field) => (
          <div
            key={field.label}
            className="grid gap-1 border-b border-stone-100 py-3 last:border-0 sm:border-0"
          >
            <dt className="text-xs font-medium text-stone-500">{field.label}</dt>
            <dd className="text-sm font-medium text-stone-900">
              {valueOrDash(field.value)}
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <div className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4 sm:p-6">
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-stone-500">
          Vehicle register number
        </span>
        <input
          required
          className={inputClass}
          value={value.regNumber}
          onChange={(e) => onChange?.({ ...value, regNumber: e.target.value })}
          placeholder="Vehicle register number"
        />
      </label>
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-stone-500">Owner</span>
        <input
          className={inputClass}
          value={value.owner}
          onChange={(e) => onChange?.({ ...value, owner: e.target.value })}
          placeholder="Owner"
        />
      </label>
      <MasterFkSelect
        label="Vehicle type"
        valueId={value.vehicleTypeId}
        valueLabel={value.vehicleType}
        options={vehicleTypes}
        loading={mastersLoading}
        emptyLabel="Select vehicle type"
        onChange={(id, label) =>
          onChange?.({
            ...value,
            vehicleTypeId: id,
            vehicleType: label,
          })
        }
      />
      {TEXT_FIELDS.filter(
        (field) => field.key !== "regNumber" && field.key !== "owner"
      ).map((field) => (
        <label key={field.key} className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">
            {field.label}
          </span>
          <input
            type={field.type || "text"}
            className={inputClass}
            value={String(value[field.key] ?? "")}
            onChange={(e) =>
              onChange?.({ ...value, [field.key]: e.target.value })
            }
            placeholder={
              field.key === "billingLocation"
                ? "Client billing location"
                : field.label
            }
          />
        </label>
      ))}
    </div>
  );
}
