"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Search,
  Snowflake,
  Users,
} from "lucide-react";
import {
  DAILY_BUSES,
  filterDailyBuses,
  formatInr,
  type DailyBusService,
} from "@/lib/daily-buses";

function todayIso() {
  return new Date().toISOString().split("T")[0];
}

function buildBrowseQuery(from: string, to: string, date: string, searched: boolean) {
  const params = new URLSearchParams({ mode: "daily" });
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  if (date) params.set("date", date);
  if (searched) params.set("searched", "1");
  return params.toString();
}

function buildDetailHref(
  bus: DailyBusService,
  from: string,
  to: string,
  date: string
) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  if (date) params.set("date", date);
  const qs = params.toString();
  return qs ? `/hire/daily/${bus.slug}?${qs}` : `/hire/daily/${bus.slug}`;
}

/** Cab-style search strip + daily bus listing (UI preview). */
export default function DailyBusBrowseClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const restoredRef = useRef(false);

  const [from, setFrom] = useState(searchParams.get("from") || "");
  const [to, setTo] = useState(searchParams.get("to") || "");
  const [date, setDate] = useState(searchParams.get("date") || todayIso());
  const [searched, setSearched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const results = useMemo(
    () => (searched ? filterDailyBuses(from, to) : []),
    [searched, from, to]
  );

  const syncUrl = useCallback(
    (f: string, t: string, d: string, didSearch: boolean) => {
      const qs = buildBrowseQuery(f.trim(), t.trim(), d, didSearch);
      router.replace(`/hire?${qs}`, { scroll: false });
    },
    [router]
  );

  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    if (searchParams.get("searched") === "1") {
      setSearched(true);
    }
  }, [searchParams]);

  const inputClass =
    "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15";

  function runSearch(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!from.trim()) next.from = "Enter from city / stand";
    if (!to.trim()) next.to = "Enter destination";
    if (!date) next.date = "Select date";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSearched(true);
    syncUrl(from, to, date, true);
  }

  return (
    <div className="w-full">
      <section className="mx-auto w-full">
        <form
          onSubmit={runSearch}
          className="overflow-hidden rounded-2xl border-2 border-slate-300 bg-white shadow-[0_16px_48px_rgba(15,23,42,0.16)] ring-1 ring-black/5"
        >
          <div className="border-b border-slate-200 bg-slate-100/90 px-4 py-2.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Daily private buses · Anand Travels
            </p>
          </div>

          <div className="flex flex-col gap-3 bg-white px-3 pb-3.5 pt-3 lg:flex-row lg:items-end lg:gap-3.5 lg:px-5 lg:pb-4 lg:pt-3.5">
            <label className="block min-w-0 flex-1">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                From
              </span>
              <div className="relative">
                <MapPin
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  placeholder="City or bus stand"
                  className={`${inputClass} pl-9`}
                />
              </div>
              {errors.from && (
                <p className="mt-1 text-xs text-red-600">{errors.from}</p>
              )}
            </label>

            <label className="block min-w-0 flex-1">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                To
              </span>
              <div className="relative">
                <MapPin
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="City or bus stand"
                  className={`${inputClass} pl-9`}
                />
              </div>
              {errors.to && (
                <p className="mt-1 text-xs text-red-600">{errors.to}</p>
              )}
            </label>

            <label className="block w-full shrink-0 lg:w-[11rem]">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Date
              </span>
              <div className="relative">
                <CalendarDays
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="date"
                  min={todayIso()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`${inputClass} pl-9`}
                />
              </div>
              {errors.date && (
                <p className="mt-1 text-xs text-red-600">{errors.date}</p>
              )}
            </label>

            <div className="w-full shrink-0 lg:w-[11rem]">
              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                <Search size={15} />
                Explore buses
              </button>
            </div>
          </div>
        </form>
      </section>

      <section className="py-8 lg:py-10">
        {!searched ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-16 text-center">
            <p className="text-base font-semibold text-slate-800">
              Enter your route to see daily buses
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Private company buses on fixed routes — like a city/intercity
              ticket board. {DAILY_BUSES.length} services in this preview.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-5">
              <h2 className="text-xl font-semibold text-slate-900">
                Available daily buses
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {from.trim()} → {to.trim()}
                {date ? ` · ${date}` : ""} · {results.length} option
                {results.length === 1 ? "" : "s"}
              </p>
            </div>

            <div className="space-y-4">
              {results.map((bus) => (
                <Link
                  key={bus.slug}
                  href={buildDetailHref(bus, from.trim(), to.trim(), date)}
                  className="group grid overflow-hidden rounded-2xl border-2 border-slate-300 bg-white shadow-[0_12px_36px_rgba(15,23,42,0.1)] transition hover:border-teal-700/40 hover:shadow-md sm:grid-cols-[minmax(0,1fr)_180px]"
                >
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-slate-900">
                        {bus.name}
                      </h3>
                      {bus.ac && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          <Snowflake size={11} />
                          AC
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{bus.service}</p>

                    <div className="mt-4 flex flex-wrap items-end gap-6">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Depart
                        </p>
                        <p className="mt-0.5 text-base font-semibold text-slate-900">
                          {bus.departureTime}
                        </p>
                      </div>
                      <div className="pb-1 text-xs text-slate-400">
                        {bus.duration}
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Arrive
                        </p>
                        <p className="mt-0.5 text-base font-semibold text-slate-900">
                          {bus.arrivalTime}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        <MapPin size={12} />
                        {bus.boarding}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        <Clock3 size={12} />
                        {bus.dropping}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        <Users size={12} />
                        {bus.seatsLeft} seats left
                      </span>
                    </div>

                    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                      {bus.amenities.slice(0, 3).map((item) => (
                        <li
                          key={item}
                          className="inline-flex items-center gap-1 text-xs text-slate-600"
                        >
                          <Check size={12} className="text-teal-700" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col justify-between border-t border-slate-100 bg-slate-50/90 p-4 sm:border-l sm:border-t-0 sm:p-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        From
                      </p>
                      <p className="mt-1 text-2xl font-semibold text-slate-900">
                        ₹ {formatInr(bus.price)}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        per seat · enquiry
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-800 group-hover:gap-1.5">
                      View & book
                      <ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
