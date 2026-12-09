"use client";

import { cn } from "@/lib/utils";
import {
  FUEL_TYPES,
  VEHICLE_KINDS,
  valueOrDash,
  type FuelType,
  type VehicleTypeInput,
} from "@/lib/vehicle-types";

import { fieldInputClass as inputClass } from "@/lib/form-field-classes";
type Props = {
  value: VehicleTypeInput;
  mode: "view" | "edit" | "create";
  onChange?: (next: VehicleTypeInput) => void;
};


export default function VehicleTypeForm({ value, mode, onChange }: Props) {
  const editing = mode === "edit" || mode === "create";

  function set<K extends keyof VehicleTypeInput>(
    key: K,
    next: VehicleTypeInput[K]
  ) {
    onChange?.({ ...value, [key]: next });
  }

  if (!editing) {
    return (
      <dl className="max-w-2xl divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        {[
          ["Make", value.make],
          ["Kind", value.kind],
          ["AC", value.ac ? "Yes" : "No"],
          ["Fuel", value.fuel],
          ["Seats", value.seatingCapacity],
        ].map(([label, val]) => (
          <div
            key={String(label)}
            className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[11rem_minmax(0,1fr)]"
          >
            <dt className="text-xs font-medium text-stone-500">{label}</dt>
            <dd className="text-sm font-medium text-stone-900">
              {valueOrDash(val)}
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <div className="max-w-2xl space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-stone-500">Make</span>
        <input
          required
          className={inputClass}
          value={value.make}
          onChange={(e) => set("make", e.target.value)}
          placeholder="Innova Crysta"
        />
      </label>
      <div className="space-y-2">
        <p className="text-xs font-medium text-stone-500">Kind</p>
        <div className="flex flex-wrap gap-2">
          {VEHICLE_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => set("kind", kind)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold",
                value.kind === kind
                  ? "bg-teal-800 text-white"
                  : "border border-stone-200 bg-stone-50 text-stone-600"
              )}
            >
              {kind}
            </button>
          ))}
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-stone-800">
        <input
          type="checkbox"
          checked={value.ac}
          onChange={(e) => set("ac", e.target.checked)}
        />
        Air conditioned
      </label>
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-stone-500">Fuel</span>
        <select
          className={inputClass}
          value={value.fuel}
          onChange={(e) => set("fuel", e.target.value as FuelType)}
        >
          {FUEL_TYPES.map((fuel) => (
            <option key={fuel} value={fuel}>
              {fuel}
            </option>
          ))}
        </select>
      </label>
      <label className="block max-w-xs space-y-1.5">
        <span className="text-xs font-medium text-stone-500">Seats</span>
        <input
          type="number"
          min={0}
          step="1"
          className={inputClass}
          value={value.seatingCapacity}
          onChange={(e) =>
            set("seatingCapacity", Number(e.target.value) || 0)
          }
        />
      </label>
    </div>
  );
}
