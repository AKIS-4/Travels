"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, MapPin, Plus } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";

type HireRequest = {
  id: number;
  vehicle_type_id: number | null;
  vehicle: string;
  vehicle_variant: string;
  trip_type: string;
  passengers: number;
  pickup: string;
  destination: string;
  departure_date: string;
  departure_time: string;
  return_date: string | null;
  status: string;
  created_at: string;
};

function statusStyles(status: string) {
  if (status === "pending") return "bg-amber-50 text-amber-800 border-amber-200";
  if (status === "confirmed") return "bg-emerald-50 text-emerald-800 border-emerald-200";
  if (status === "cancelled") return "bg-slate-100 text-slate-600 border-slate-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
}

export default function DashboardRequestsPage() {
  const [requests, setRequests] = useState<HireRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch<HireRequest[]>("/api/v1/hire-requests/me");
        if (!cancelled) setRequests(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Failed to load requests.");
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
            Hire requests
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Your requests</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Track vehicle hire quotes submitted from your account.
          </p>
        </div>
        <Link
          href="/hire"
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 transition-colors"
        >
          <Plus size={16} />
          New hire request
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
            <ClipboardList size={26} />
          </span>
          <h2 className="text-lg font-bold text-slate-900">No requests yet</h2>
          <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
            Submit a vehicle hire request and it will show here with a Pending status until our team quotes you.
          </p>
          <Link
            href="/hire"
            className="mt-6 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 transition-colors"
          >
            <Plus size={16} />
            Request a vehicle
          </Link>
        </div>
      )}

      {!loading && !error && requests.length > 0 && (
        <ul className="space-y-4">
          {requests.map((req) => (
            <li
              key={req.id}
              className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {req.vehicle} · {req.vehicle_variant}
                    </h2>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyles(req.status)}`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-slate-600">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-emerald-700" />
                    <p>
                      <span className="font-medium text-slate-800">{req.pickup}</span>
                      <span className="text-slate-400"> → </span>
                      <span className="font-medium text-slate-800">{req.destination}</span>
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 shrink-0">
                  Submitted {new Date(req.created_at).toLocaleString()}
                </p>
              </div>

              <dl className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                  <dt className="text-xs text-slate-400 font-medium">Trip</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">{req.trip_type}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                  <dt className="text-xs text-slate-400 font-medium">Passengers</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">{req.passengers}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                  <dt className="text-xs text-slate-400 font-medium">Departure</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">
                    {req.departure_date} · {req.departure_time}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                  <dt className="text-xs text-slate-400 font-medium">Return</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">
                    {req.return_date ?? "—"}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
