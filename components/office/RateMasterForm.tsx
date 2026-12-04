"use client";

import { useEffect, useState } from "react";
import MasterFkSelect from "@/components/office/MasterFkSelect";
import { loadLedgers } from "@/lib/ledgers";
import { loadPackageTypes } from "@/lib/package-types";
import {
  EMPTY_RATE_LINE,
  valueOrDash,
  type RatePackageInput,
  type RatePackageLine,
} from "@/lib/rate-master";
import { loadVehicleTypes } from "@/lib/vehicle-types";

type Props = {
  value: RatePackageInput;
  mode: "view" | "edit" | "create";
  onChange?: (next: RatePackageInput) => void;
};

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

const cellClass =
  "h-9 w-full rounded-lg border border-stone-200 bg-white px-2 text-sm outline-none focus:border-teal-700/40";

export default function RateMasterForm({ value, mode, onChange }: Props) {
  const editing = mode === "edit" || mode === "create";
  const [ledgers, setLedgers] = useState<
    { id: number; label: string; location: string }[]
  >([]);
  const [vehicleTypes, setVehicleTypes] = useState<
    { id: number; label: string }[]
  >([]);
  const [packages, setPackages] = useState<{ id: number; label: string }[]>(
    []
  );
  const [mastersLoading, setMastersLoading] = useState(false);

  useEffect(() => {
    if (!editing) return;
    let alive = true;
    (async () => {
      setMastersLoading(true);
      try {
        const [ledgerRows, types, packageRows] = await Promise.all([
          loadLedgers(),
          loadVehicleTypes(),
          loadPackageTypes(),
        ]);
        if (!alive) return;
        setLedgers(
          ledgerRows
            .filter((row) => row.type === "Debtors" || row.type === "Creditors")
            .map((row) => ({
              id: row.id,
              label: row.ledgerName,
              location: row.billingLocation,
            }))
        );
        setVehicleTypes(types.map((row) => ({ id: row.id, label: row.make })));
        setPackages(
          packageRows.map((row) => ({
            id: row.id,
            label: `${row.category} · ${row.name}`,
          }))
        );
      } catch {
        if (!alive) return;
        setLedgers([]);
        setVehicleTypes([]);
        setPackages([]);
      } finally {
        if (alive) setMastersLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [editing]);

  function set<K extends keyof RatePackageInput>(
    key: K,
    next: RatePackageInput[K]
  ) {
    onChange?.({ ...value, [key]: next });
  }

  function updateLine(index: number, patch: Partial<RatePackageLine>) {
    const lines = value.lines.map((line, i) =>
      i === index ? { ...line, ...patch } : line
    );
    set("lines", lines);
  }

  if (!editing) {
    return (
      <div className="space-y-4">
        <dl className="grid gap-x-8 gap-y-0 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:grid-cols-2 sm:divide-y-0 sm:p-6">
          {[
            ["Client", value.clientVendor],
            ["Ledger", value.ledgerId ? "Linked" : "None"],
            ["Vehicle type", value.vehicleType],
            ["Billing location", value.billingLocation],
            ["Contract start", value.contractStartDate],
            ["Contract end", value.contractEndDate],
          ].map(([label, val]) => (
            <div key={label} className="border-b border-stone-100 py-3 sm:border-0">
              <dt className="text-xs font-medium text-stone-500">{label}</dt>
              <dd className="mt-1 text-sm font-medium text-stone-900">
                {valueOrDash(val)}
              </dd>
            </div>
          ))}
        </dl>
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                {[
                  "Package",
                  "Base",
                  "Extra km",
                  "Extra hr",
                  "Night halt",
                  "Driver allowance",
                  "Min km",
                ].map((label) => (
                  <th key={label} className="px-3 py-2">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {value.lines.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-stone-500">
                    No package prices on this card.
                  </td>
                </tr>
              ) : (
                value.lines.map((line, index) => (
                  <tr key={line.id ?? index} className="border-t border-stone-100">
                    <td className="px-3 py-2">{line.packageName || "—"}</td>
                    <td className="px-3 py-2">{line.baseRate}</td>
                    <td className="px-3 py-2">{line.extraKmRate}</td>
                    <td className="px-3 py-2">{line.extraHrRate}</td>
                    <td className="px-3 py-2">{line.nightHalt}</td>
                    <td className="px-3 py-2">{line.driverAllowance}</td>
                    <td className="px-3 py-2">{line.minKm}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3 sm:p-6">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Client name</span>
          <input
            className={inputClass}
            value={value.clientVendor}
            onChange={(e) => set("clientVendor", e.target.value)}
            placeholder="Cash regular or company name"
            required
          />
        </label>
        <MasterFkSelect
          label="Ledger (optional)"
          valueId={value.ledgerId}
          valueLabel=""
          options={ledgers}
          loading={mastersLoading}
          emptyLabel="No ledger — pays cash"
          onChange={(id) => {
            if (id == null) {
              onChange?.({ ...value, ledgerId: null });
              return;
            }
            const ledger = ledgers.find((row) => row.id === id);
            onChange?.({
              ...value,
              ledgerId: id,
              clientVendor: ledger?.label || value.clientVendor,
              billingLocation: value.billingLocation.trim()
                ? value.billingLocation
                : ledger?.location || "",
            });
          }}
        />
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
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">
            Billing location
          </span>
          <input
            className={inputClass}
            value={value.billingLocation}
            onChange={(e) => set("billingLocation", e.target.value)}
            placeholder="Copied from the client ledger"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">
            Contract start date
          </span>
          <input
            type="date"
            className={inputClass}
            value={value.contractStartDate}
            onChange={(e) => set("contractStartDate", e.target.value)}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">
            Contract end date
          </span>
          <input
            type="date"
            className={inputClass}
            value={value.contractEndDate}
            onChange={(e) => set("contractEndDate", e.target.value)}
          />
        </label>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-stone-900">
            Rental package prices
          </h3>
          <button
            type="button"
            onClick={() => set("lines", [...value.lines, { ...EMPTY_RATE_LINE }])}
            className="rounded-lg bg-teal-800 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Add package
          </button>
        </div>
        <p className="mb-3 text-xs text-stone-500">
          These are the agreed hire packages for this client and vehicle. They
          are not On Call duties.
        </p>
        <div className="space-y-3">
          {value.lines.map((line, index) => (
            <div
              key={index}
              className="grid gap-2 rounded-xl border border-stone-100 p-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              <label className="block space-y-1 sm:col-span-2">
                <span className="text-xs text-stone-500">Package</span>
                <select
                  className={cellClass}
                  value={line.packageTypeId ?? ""}
                  onChange={(e) => {
                    const id = Number(e.target.value) || null;
                    const found = packages.find((row) => row.id === id);
                    updateLine(index, {
                      packageTypeId: id,
                      packageName: found?.label || "",
                    });
                  }}
                >
                  <option value="">Select package</option>
                  {packages.map((row) => (
                    <option key={row.id} value={row.id}>
                      {row.label}
                    </option>
                  ))}
                </select>
              </label>
              {(
                [
                  ["baseRate", "Base rate"],
                  ["extraKmRate", "Extra km"],
                  ["extraHrRate", "Extra hour"],
                  ["nightHalt", "Night halt"],
                  ["driverAllowance", "Driver allowance"],
                  ["minKm", "Min km / day"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block space-y-1">
                  <span className="text-xs text-stone-500">{label}</span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className={cellClass}
                    value={line[key]}
                    onChange={(e) =>
                      updateLine(index, { [key]: Number(e.target.value) || 0 })
                    }
                  />
                </label>
              ))}
              <button
                type="button"
                onClick={() =>
                  set(
                    "lines",
                    value.lines.filter((_, i) => i !== index)
                  )
                }
                className="h-9 self-end text-xs font-semibold text-rose-700"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
