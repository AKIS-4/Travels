"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Map, Plus } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { deskStatusLabel, deskStatusStyle } from "@/lib/backoffice";

type TourRequest = {
  id: number;
  destination: string;
  departure_city: string;
  preferred_date: string | null;
  number_of_days: number;
  trip_type: string;
  travelers: number;
  status: string;
  created_at: string;
};

export default function DashboardToursPage() {
  const [items, setItems] = useState<TourRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await apiFetch<TourRequest[]>("/api/v1/tour-requests/me");
        if (!cancelled) setItems(data);
      } catch (err) {
        if (!cancelled)
          setError(err instanceof ApiError ? err.message : "Failed to load.");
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
            Veena World
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Tour enquiries</h1>
        </div>
        <Link
          href="/tours"
          className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-emerald-700 text-white text-sm font-bold"
        >
          <Plus size={16} /> New enquiry
        </Link>
      </div>

      {loading && (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-5 py-4 text-sm">
          {error}
        </div>
      )}
      {!loading && !error && items.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <Map className="mx-auto text-slate-400 mb-3" size={28} />
          <p className="font-bold text-slate-900">No tour enquiries yet</p>
          <Link href="/tours" className="mt-4 inline-block text-sm font-semibold text-emerald-700">
            Submit one
          </Link>
        </div>
      )}
      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold text-slate-900">
                  #{item.id} · {item.destination}
                </p>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${deskStatusStyle(item.status)}`}
                >
                  {deskStatusLabel(item.status)}
                </span>
              </div>
              <p className="text-sm text-slate-500">
                {item.departure_city ? `${item.departure_city} → ` : ""}
                {item.trip_type} · {item.travelers} travelers
                {item.preferred_date ? ` · ${item.preferred_date}` : ""}
                {` · ${item.number_of_days} days`}
              </p>
            </div>
            <p className="text-xs text-slate-400">
              {new Date(item.created_at).toLocaleString()}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
