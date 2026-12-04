"use client";

import { cn } from "@/lib/utils";
import {
  PACKAGE_CATEGORIES,
  valueOrDash,
  type PackageCategory,
  type PackageTypeInput,
} from "@/lib/package-types";

type Props = {
  value: PackageTypeInput;
  mode: "view" | "edit" | "create";
  onChange?: (next: PackageTypeInput) => void;
};

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-900 outline-none transition focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

export default function PackageTypeForm({ value, mode, onChange }: Props) {
  const editing = mode === "edit" || mode === "create";

  function set<K extends keyof PackageTypeInput>(
    key: K,
    next: PackageTypeInput[K]
  ) {
    onChange?.({ ...value, [key]: next });
  }

  if (!editing) {
    return (
      <dl className="max-w-2xl divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        {[
          { label: "Type", value: value.category },
          { label: "Package name", value: value.name },
          { label: "Max KMS", value: value.maxKms },
          { label: "Max HRS", value: value.maxHrs },
        ].map((row) => (
          <div
            key={row.label}
            className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-4"
          >
            <dt className="text-xs font-medium text-stone-500">{row.label}</dt>
            <dd className="text-sm font-medium text-stone-900 break-words">
              {valueOrDash(row.value)}
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <div className="max-w-2xl space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="space-y-2">
        <p className="text-xs font-medium text-stone-500">Type</p>
        <div className="flex flex-wrap gap-2">
          {PACKAGE_CATEGORIES.map((category) => {
            const active = value.category === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => set("category", category as PackageCategory)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  active
                    ? "bg-teal-800 text-white"
                    : "border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                )}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-stone-500">Package name</span>
        <input
          required
          className={inputClass}
          value={value.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Package name"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Max KMS</span>
          <input
            type="number"
            min={0}
            step="0.01"
            className={inputClass}
            value={value.maxKms}
            onChange={(e) => set("maxKms", Number(e.target.value) || 0)}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Max HRS</span>
          <input
            type="number"
            min={0}
            step="0.01"
            className={inputClass}
            value={value.maxHrs}
            onChange={(e) => set("maxHrs", Number(e.target.value) || 0)}
          />
        </label>
      </div>
    </div>
  );
}
