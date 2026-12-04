"use client";

import { cn } from "@/lib/utils";
import {
  USER_ACCESS_OPTIONS,
  USER_CATEGORIES,
  USER_ROLES,
  valueOrDash,
  type OfficeUserInput,
  type UserAccessKey,
  type UserCategory,
  type UserRoleLevel,
} from "@/lib/office-users";

type Props = {
  value: OfficeUserInput;
  mode: "view" | "edit" | "create";
  onChange?: (next: OfficeUserInput) => void;
  confirmPassword?: string;
  onConfirmPasswordChange?: (value: string) => void;
};

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

export default function OfficeUserForm({
  value,
  mode,
  onChange,
  confirmPassword = "",
  onConfirmPasswordChange,
}: Props) {
  const editing = mode === "edit" || mode === "create";

  function set<K extends keyof OfficeUserInput>(key: K, next: OfficeUserInput[K]) {
    onChange?.({ ...value, [key]: next });
  }

  function toggleAccess(key: UserAccessKey) {
    set("access", { ...value.access, [key]: !value.access[key] });
  }

  if (!editing) {
    const accessLabels = USER_ACCESS_OPTIONS.filter((opt) => value.access[opt.key])
      .map((opt) => opt.label)
      .join(", ");
    return (
      <div className="grid gap-5 lg:grid-cols-2">
        <dl className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          {[
            ["User name", value.userName],
            ["User role", value.role],
            ["Billing location", value.billingLocation],
            ["Mobile", value.mobile],
            ["Category", value.category],
            ["Connected account", value.connectedAccount],
          ].map(([label, val]) => (
            <div
              key={label}
              className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4"
            >
              <dt className="text-xs font-medium text-stone-500">{label}</dt>
              <dd className="text-sm font-medium text-stone-900">
                {valueOrDash(val)}
              </dd>
            </div>
          ))}
        </dl>
        <dl className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            User access
          </dt>
          <dd className="mt-3 text-sm font-medium text-stone-900">
            {accessLabels || "—"}
          </dd>
        </dl>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">User name</span>
          <input
            required
            className={inputClass}
            value={value.userName}
            onChange={(e) => set("userName", e.target.value)}
          />
        </label>

        <div className="space-y-2">
          <p className="text-xs font-medium text-stone-500">User role</p>
          <div className="flex flex-wrap gap-2">
            {USER_ROLES.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => set("role", role as UserRoleLevel)}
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

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">
            Billing location
          </span>
          <input
            className={inputClass}
            value={value.billingLocation}
            onChange={(e) => set("billingLocation", e.target.value)}
            placeholder="Locations"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Mobile</span>
          <input
            className={inputClass}
            value={value.mobile}
            onChange={(e) => set("mobile", e.target.value)}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Set password</span>
          <input
            type="password"
            className={inputClass}
            value={value.password}
            onChange={(e) => set("password", e.target.value)}
          />
        </label>
        {mode === "create" && (
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">
              Confirm password
            </span>
            <input
              type="password"
              className={inputClass}
              value={confirmPassword}
              onChange={(e) => onConfirmPasswordChange?.(e.target.value)}
            />
          </label>
        )}
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Category</span>
          <select
            className={inputClass}
            value={value.category}
            onChange={(e) => set("category", e.target.value as UserCategory | "")}
          >
            <option value="">Choose…</option>
            {USER_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">
            Connected account
          </span>
          <input
            className={inputClass}
            value={value.connectedAccount}
            onChange={(e) => set("connectedAccount", e.target.value)}
          />
        </label>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
          User access
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {USER_ACCESS_OPTIONS.map((opt) => (
            <label
              key={opt.key}
              className="flex items-center gap-2 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-700"
            >
              <input
                type="checkbox"
                checked={value.access[opt.key]}
                onChange={() => toggleAccess(opt.key)}
                className="h-4 w-4 rounded border-stone-300 text-teal-800 focus:ring-teal-800"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
