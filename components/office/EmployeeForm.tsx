"use client";

import { cn } from "@/lib/utils";
import {
  EMPLOYEE_ROLES,
  valueOrDash,
  type EmployeeInput,
  type EmployeeRole,
} from "@/lib/employees";

type Props = {
  value: EmployeeInput;
  mode: "view" | "edit" | "create";
  onChange?: (next: EmployeeInput) => void;
};

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

const VIEW_FIELDS: { key: keyof EmployeeInput; label: string }[] = [
  { key: "name", label: "Employee name" },
  { key: "role", label: "Role" },
  { key: "mobile", label: "Mobile" },
  { key: "address", label: "Address" },
  { key: "education", label: "Education" },
  { key: "employer", label: "Employer" },
  { key: "licenseNumber", label: "License number" },
  { key: "licenseExpDate", label: "License exp date" },
  { key: "batchNo", label: "Batch no" },
  { key: "aadharNo", label: "Aadhar no" },
  { key: "dateOfBirth", label: "Date of birth" },
];

export default function EmployeeForm({ value, mode, onChange }: Props) {
  const editing = mode === "edit" || mode === "create";

  function set<K extends keyof EmployeeInput>(key: K, next: EmployeeInput[K]) {
    onChange?.({ ...value, [key]: next });
  }

  if (!editing) {
    return (
      <dl className="max-w-3xl divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        {VIEW_FIELDS.map((field) => (
          <div
            key={field.key}
            className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4"
          >
            <dt className="text-xs font-medium text-stone-500">{field.label}</dt>
            <dd className="text-sm font-medium text-stone-900">
              {valueOrDash(value[field.key])}
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <div className="max-w-3xl space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-stone-500">Employee name</span>
        <input
          required
          className={inputClass}
          value={value.name}
          onChange={(e) => set("name", e.target.value)}
        />
      </label>

      <div className="space-y-2">
        <p className="text-xs font-medium text-stone-500">Role</p>
        <div className="flex flex-wrap gap-2">
          {EMPLOYEE_ROLES.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => set("role", role as EmployeeRole)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold",
                value.role === role
                  ? "bg-teal-800 text-white"
                  : "border border-stone-200 bg-stone-50 text-stone-600"
              )}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {(
          [
            ["mobile", "Mobile", "text"],
            ["address", "Address", "text"],
            ["education", "Education", "text"],
            ["employer", "Employer", "text"],
            ["licenseNumber", "License number", "text"],
            ["licenseExpDate", "License exp date", "date"],
            ["batchNo", "Batch no", "text"],
            ["aadharNo", "Aadhar no", "text"],
            ["dateOfBirth", "Date of birth", "date"],
          ] as const
        ).map(([key, label, type]) => (
          <label key={key} className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">{label}</span>
            <input
              type={type}
              className={inputClass}
              value={value[key]}
              onChange={(e) => set(key, e.target.value)}
              placeholder={label}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
