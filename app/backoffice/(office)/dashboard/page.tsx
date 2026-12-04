"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ClipboardList,
  Clock3,
  IndianRupee,
  Map,
  Package,
  Ticket,
} from "lucide-react";
import LeadFilters from "@/components/backoffice/LeadFilters";
import LeadsTable from "@/components/backoffice/LeadsTable";
import { apiFetch, ApiError } from "@/lib/api";
import {
  buildLeadsQuery,
  type BackofficeLead,
  type LeadStats,
  type LeadType,
} from "@/lib/backoffice";

export default function BackofficeDashboardPage() {
  const [leads, setLeads] = useState<BackofficeLead[]>([]);
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [type, setType] = useState<LeadType | "all">("all");
  const [status, setStatus] = useState("pending");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    try {
      const data = await apiFetch<LeadStats>("/api/v1/staff/leads/stats");
      setStats(data);
    } catch {
      // secondary
    }
  }, []);

  const loadLeads = useCallback(async () => {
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
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadLeads();
    }, q ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [loadLeads, q]);

  const cards = [
    {
      label: "Pending",
      value: stats?.pending ?? "—",
      hint: "Needs desk action",
      icon: Clock3,
      tone: "text-amber-700 bg-amber-50",
    },
    {
      label: "Tickets",
      value: stats?.ticket ?? "—",
      hint: "Train & bus",
      icon: Ticket,
      tone: "text-slate-700 bg-slate-100",
    },
    {
      label: "Rentals",
      value: stats?.rental ?? "—",
      hint: "Cars & coaches",
      icon: ClipboardList,
      tone: "text-teal-700 bg-teal-50",
    },
    {
      label: "Veena Tours",
      value: stats?.tour ?? "—",
      hint: "Package enquiries",
      icon: Map,
      tone: "text-indigo-700 bg-indigo-50",
    },
    {
      label: "Forex",
      value: stats?.forex ?? "—",
      hint: "Currency enquiry",
      icon: IndianRupee,
      tone: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "Import/Export",
      value: stats?.import_export ?? "—",
      hint: "Cargo leads",
      icon: Package,
      tone: "text-orange-700 bg-orange-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
          Inbox
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          Lead dashboard
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
          Open a lead for full details. Edit status and notes on the detail page.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-6">
        {cards.map(({ label, value, hint, icon: Icon, tone }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{hint}</p>
              </div>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${tone}`}
              >
                <Icon size={17} />
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <LeadFilters
          type={type}
          status={status}
          q={q}
          onTypeChange={setType}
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
          <LeadsTable leads={leads} />
        )}
      </div>
    </div>
  );
}
