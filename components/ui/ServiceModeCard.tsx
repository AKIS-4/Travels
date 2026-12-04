"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type ServiceModeCardProps = {
  label: string;
  detail: string;
  icon: LucideIcon;
  active: boolean;
  onClick: () => void;
};

export default function ServiceModeCard({
  label,
  detail,
  icon: Icon,
  active,
  onClick,
}: ServiceModeCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "w-full rounded-xl border px-3 py-3.5 text-left transition",
        active
          ? "border-[var(--brand)] bg-[var(--brand-soft)] ring-1 ring-[var(--brand)]"
          : "border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50"
      )}
    >
      <span
        className={cn(
          "mb-2.5 flex h-11 w-11 items-center justify-center rounded-lg",
          active
            ? "bg-[var(--brand)] text-white"
            : "bg-stone-100 text-stone-600"
        )}
        aria-hidden
      >
        <Icon size={22} strokeWidth={1.75} />
      </span>
      <span className="block text-sm font-bold text-slate-900">{label}</span>
      <span className="mt-0.5 block text-[11px] leading-snug text-slate-500">
        {detail}
      </span>
    </button>
  );
}
