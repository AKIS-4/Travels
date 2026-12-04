"use client";

import {
  LEAD_STATUS_LABEL,
  LEAD_STATUS_OPTIONS,
  LEAD_TYPE_LABEL,
  type LeadType,
} from "@/lib/backoffice";

type LeadFiltersProps = {
  type: LeadType | "all";
  status: string;
  q: string;
  showTypeFilter?: boolean;
  onTypeChange?: (value: LeadType | "all") => void;
  onStatusChange: (value: string) => void;
  onQueryChange: (value: string) => void;
};

export default function LeadFilters({
  type,
  status,
  q,
  showTypeFilter = true,
  onTypeChange,
  onStatusChange,
  onQueryChange,
}: LeadFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
      <input
        type="search"
        value={q}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Search name, phone, ref…"
        className="h-10 w-full sm:max-w-xs rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
      />
      {showTypeFilter && onTypeChange && (
        <select
          value={type}
          onChange={(e) => onTypeChange(e.target.value as LeadType | "all")}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-600"
        >
          <option value="all">All types</option>
          {(Object.keys(LEAD_TYPE_LABEL) as LeadType[]).map((t) => (
            <option key={t} value={t}>
              {LEAD_TYPE_LABEL[t]}
            </option>
          ))}
        </select>
      )}
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-600"
      >
        <option value="all">All statuses</option>
        {LEAD_STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>
            {LEAD_STATUS_LABEL[s]}
          </option>
        ))}
      </select>
    </div>
  );
}
