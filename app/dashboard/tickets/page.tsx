"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BusFront, Plus, Ticket, TrainFront } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";

type TicketRequest = {
  id: number;
  mode: string;
  from_city: string;
  to_city: string;
  journey_date: string;
  class_or_type: string;
  passengers: number;
  status: string;
  created_at: string;
};

function statusStyles(status: string) {
  if (status === "pending") return "bg-amber-50 text-amber-800 border-amber-200";
  if (status === "confirmed") return "bg-emerald-50 text-emerald-800 border-emerald-200";
  if (status === "cancelled" || status === "failed")
    return "bg-slate-100 text-slate-600 border-slate-200";
  return "bg-sky-50 text-sky-800 border-sky-200";
}

export default function DashboardTicketsPage() {
  const [requests, setRequests] = useState<TicketRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch<TicketRequest[]>("/api/v1/ticket-requests/me");
        if (!cancelled) setRequests(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Failed to load ticket requests.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 mb-2">
            Ticket requests
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Your bookings</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Track train and bus requests submitted to the desk.
          </p>
        </div>
        <Link
          href="/booking"
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 transition-colors"
        >
          <Plus size={16} />
          New ticket request
        </Link>
      </div>

      {loading && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 flex justify-center">
          <div className="w-8 h-8 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-5 py-4 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && requests.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-10 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Ticket size={26} />
          </span>
          <h2 className="text-lg font-bold text-slate-900">No ticket requests yet</h2>
          <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
            Submit a train or bus request and our desk will follow up on WhatsApp.
          </p>
          <Link
            href="/booking"
            className="mt-6 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 transition-colors"
          >
            <Plus size={16} />
            Request tickets
          </Link>
        </div>
      )}

      {!loading && !error && requests.length > 0 && (
        <ul className="space-y-4">
          {requests.map((req) => {
            const Icon = req.mode === "bus" ? BusFront : TrainFront;
            return (
              <li
                key={req.id}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 sm:p-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 capitalize">
                        <Icon size={16} className="text-emerald-700" />
                        {req.mode} · #{req.id}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyles(req.status)}`}
                      >
                        {req.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">
                      <span className="font-semibold text-slate-900">{req.from_city}</span>
                      <span className="text-slate-400"> → </span>
                      <span className="font-semibold text-slate-900">{req.to_city}</span>
                    </p>
                  </div>
                  <p className="text-xs text-slate-400 shrink-0">
                    Submitted {new Date(req.created_at).toLocaleString()}
                  </p>
                </div>

                <dl className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                  <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                    <dt className="text-xs text-slate-400 font-medium">Journey</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800">{req.journey_date}</dd>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                    <dt className="text-xs text-slate-400 font-medium">Class / type</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800">
                      {req.class_or_type || "—"}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                    <dt className="text-xs text-slate-400 font-medium">Passengers</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800">{req.passengers}</dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
