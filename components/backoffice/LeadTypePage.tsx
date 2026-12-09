"use client";

import { useCallback, useEffect, useState } from "react";
import LeadFilters from "@/components/backoffice/LeadFilters";
import LeadsTable from "@/components/backoffice/LeadsTable";
import { apiFetch, ApiError } from "@/lib/api";
import {
  LEAD_TYPE_LABEL,
  buildLeadsQuery,
  type BackofficeLead,
  type LeadType,
} from "@/lib/backoffice";

type LeadTypePageProps = {
  type: LeadType;
  description: string;
  title?: string;
  eyebrow?: string;
};

export default function LeadTypePage({
  type,
  description,
  title,
  eyebrow = "Enquiries",
}: LeadTypePageProps) {
  const [leads, setLeads] = useState<BackofficeLead[]>([]);
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<BackofficeLead[]>(
        buildLeadsQuery({ type, status, q })
      );
      setLeads(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load leads.");
    } finally {
      setLoading(false);
    }
  }, [type, status, q]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, q ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [load, q]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          {title ?? `${LEAD_TYPE_LABEL[type]} leads`}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-500">{description}</p>
      </div>

      <LeadFilters
        type={type}
        status={status}
        q={q}
        showTypeFilter={false}
        onStatusChange={setStatus}
        onQueryChange={setQ}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
        </div>
      ) : (
        <LeadsTable leads={leads} showType={false} />
      )}
    </div>
  );
}
