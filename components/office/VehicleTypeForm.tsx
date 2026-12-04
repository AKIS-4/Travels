"use client";

import { cn } from "@/lib/utils";
import {
  FUEL_TYPES,
  VEHICLE_KINDS,
  valueOrDash,
  type FuelType,
  type VehicleTypeInput,
} from "@/lib/vehicle-types";

type Props = {
  value: VehicleTypeInput;
  mode: "view" | "edit" | "create";
  onChange?: (next: VehicleTypeInput) => void;
};

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-900 outline-none transition focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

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
          ["Mileage (km/l)", value.mileage],
          ["Seats", value.seatingCapacity],
          ["Show on hire website", value.listOnHire ? "Yes" : "No"],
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
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">
            Mileage (km/l)
          </span>
          <input
            type="number"
            min={0}
            step="0.1"
            className={inputClass}
            value={value.mileage}
            onChange={(e) => set("mileage", Number(e.target.value) || 0)}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Seats</span>
          <input
            type="number"
            min={1}
            step="1"
            className={inputClass}
            value={value.seatingCapacity}
            onChange={(e) =>
              set("seatingCapacity", Number(e.target.value) || 0)
            }
          />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm text-stone-800">
        <input
          type="checkbox"
          checked={value.listOnHire}
          onChange={(e) => set("listOnHire", e.target.checked)}
        />
        Show on the public hire page
      </label>
    </div>
  );
}
