import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Car,
  Check,
  Clock3,
  Fuel,
  MapPin,
  Route,
  Snowflake,
  Timer,
  Users,
  X,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import HireVehicleBookingForm from "@/components/hire/HireVehicleBookingForm";
import {
  FARE_EXCLUDED_LATER,
  FARE_INCLUDED,
  estimateHireQuote,
  formatStartingFrom,
  getHireVehicle,
  hireDateWindow,
  isCoachKind,
} from "@/lib/hire-fleet";

export const dynamic = "force-dynamic";

type Props = {
  params: { slug: string };
  searchParams?: Record<string, string | string[] | undefined>;
};

function vehicleTypeIdFromParam(value: string): number | null {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) return null;
  return id;
}

function first(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] || "";
  return value || "";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = vehicleTypeIdFromParam(params.slug);
  const vehicle = id ? await getHireVehicle(id) : null;
  if (!vehicle || isCoachKind(vehicle.kind))
    return { title: "Vehicle not found — Anand Travels" };
  return {
    title: `${vehicle.name} · Cab hire — Anand Travels`,
    description: `${vehicle.kind} · ${vehicle.seats} seater · chauffeur driven`,
  };
}

export default async function HireVehiclePage({ params, searchParams }: Props) {
  const tripDefaults = {
    tripType: first(searchParams?.tripType) || "One way",
    pickup: first(searchParams?.pickup),
    destination: first(searchParams?.destination),
    departureDate: first(searchParams?.departureDate),
    departureTime: first(searchParams?.departureTime),
    returnDate: first(searchParams?.returnDate),
  };
  const dates = tripDefaults.departureDate
    ? hireDateWindow(tripDefaults)
    : undefined;
  const id = vehicleTypeIdFromParam(params.slug);
  const vehicle = id ? await getHireVehicle(id, dates) : null;
  if (!vehicle || isCoachKind(vehicle.kind)) notFound();

  const hasRoute = Boolean(tripDefaults.pickup && tripDefaults.destination);
  const kmFromQuery = Number(first(searchParams?.km));
  const tollFromQuery = Number(first(searchParams?.toll));
  const routeMetrics =
    Number.isFinite(kmFromQuery) && kmFromQuery > 0
      ? {
          distanceKm: kmFromQuery,
          tollInr:
            Number.isFinite(tollFromQuery) && tollFromQuery >= 0
              ? tollFromQuery
              : 0,
          tollSource: first(searchParams?.tollSource) || undefined,
          durationText: first(searchParams?.duration) || undefined,
          provider: "google_routes",
        }
      : null;
  const quote = hasRoute
    ? estimateHireQuote(vehicle, tripDefaults, routeMetrics)
    : null;
  const quotedFromQuery = Number(first(searchParams?.quote));
  const quotedTotal =
    quote?.total ??
    (Number.isFinite(quotedFromQuery) && quotedFromQuery > 0
      ? quotedFromQuery
      : null);

  const backParams = new URLSearchParams();
  if (tripDefaults.pickup) backParams.set("pickup", tripDefaults.pickup);
  if (tripDefaults.destination)
    backParams.set("destination", tripDefaults.destination);
  if (tripDefaults.tripType) backParams.set("tripType", tripDefaults.tripType);
  if (tripDefaults.departureDate)
    backParams.set("departureDate", tripDefaults.departureDate);
  if (tripDefaults.departureTime)
    backParams.set("departureTime", tripDefaults.departureTime);
  if (tripDefaults.returnDate)
    backParams.set("returnDate", tripDefaults.returnDate);
  if (routeMetrics) {
    backParams.set("km", String(routeMetrics.distanceKm));
    backParams.set("toll", String(routeMetrics.tollInr));
    if (routeMetrics.tollSource)
      backParams.set("tollSource", routeMetrics.tollSource);
    if (routeMetrics.durationText)
      backParams.set("duration", routeMetrics.durationText);
    backParams.set("searched", "1");
  } else if (hasRoute) {
    const km = first(searchParams?.km);
    const toll = first(searchParams?.toll);
    if (km) backParams.set("km", km);
    if (toll) backParams.set("toll", toll);
    const tollSource = first(searchParams?.tollSource);
    const duration = first(searchParams?.duration);
    if (tollSource) backParams.set("tollSource", tollSource);
    if (duration) backParams.set("duration", duration);
    if (km) backParams.set("searched", "1");
  }
  const backHref = backParams.toString()
    ? `/hire?${backParams.toString()}`
    : "/hire";

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--paper)] pt-16">
        <div className="w-full space-y-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to cabs
          </Link>

          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
            <div className="grid lg:grid-cols-[minmax(200px,0.7fr)_minmax(0,1.3fr)]">
              <div className="flex min-h-[180px] items-center justify-center bg-slate-100 text-slate-400 lg:min-h-full">
                <Car size={64} strokeWidth={1.25} />
              </div>

              <div className="p-4 sm:p-5 lg:p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand)]">
                  {vehicle.kind} · Chauffeur driven
                </p>
                <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
                  {vehicle.name}
                </h1>

                {hasRoute && (
                  <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-3">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-stone-800">
                      <MapPin size={14} className="text-[var(--brand)]" />
                      <span className="font-semibold">{tripDefaults.pickup}</span>
                      <span className="text-stone-400">→</span>
                      <span className="font-semibold">
                        {tripDefaults.destination}
                      </span>
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <InfoStat
                        icon={<Route size={14} />}
                        label="Distance"
                        value={
                          quote
                            ? `~${quote.estimatedKm} km`
                            : routeMetrics
                              ? `~${routeMetrics.distanceKm} km`
                              : "—"
                        }
                      />
                      <InfoStat
                        icon={<Timer size={14} />}
                        label="Duration"
                        value={
                          quote?.durationText ||
                          routeMetrics?.durationText ||
                          "—"
                        }
                      />
                      <InfoStat
                        icon={<CalendarDays size={14} />}
                        label="Trip type"
                        value={tripDefaults.tripType}
                      />
                      <InfoStat
                        icon={<Clock3 size={14} />}
                        label="Pickup"
                        value={
                          [
                            tripDefaults.departureDate || null,
                            tripDefaults.departureTime || null,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "—"
                        }
                      />
                    </div>
                    {tripDefaults.returnDate ? (
                      <p className="mt-2 text-xs text-stone-500">
                        Return date: {tripDefaults.returnDate}
                      </p>
                    ) : null}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <Chip
                    icon={<Users size={13} />}
                    label={`${vehicle.seats} seats`}
                  />
                  <Chip
                    icon={<Snowflake size={13} />}
                    label={vehicle.ac ? "AC" : "Non-AC"}
                  />
                  <Chip icon={<Fuel size={13} />} label={vehicle.fuel} />
                </div>

                <div className="mt-3 flex flex-wrap items-end justify-between gap-3 rounded-xl border border-[var(--brand)]/15 bg-[var(--brand-soft)]/70 px-3 py-2.5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--brand-deep)]/80">
                      {quotedTotal != null
                        ? "Calculated now"
                        : "Starting from"}
                    </p>
                    <p className="mt-0.5 text-2xl font-semibold text-[var(--ink)]">
                      {(quotedTotal != null
                        ? quotedTotal
                        : vehicle.startingFrom) > 0
                        ? `₹ ${formatStartingFrom(
                            quotedTotal != null
                              ? quotedTotal
                              : vehicle.startingFrom
                          )}`
                        : "On request"}
                    </p>
                  </div>
                  <p className="max-w-[220px] pb-0.5 text-right text-xs text-[var(--brand-deep)]/70">
                    Distance, duration and toll. Other charges later.
                  </p>
                </div>

                <div className="mt-4 grid gap-4 border-t border-stone-100 pt-3 sm:grid-cols-2">
                  <div>
                    <h2 className="text-sm font-bold text-[var(--ink)]">
                      Included
                    </h2>
                    <ul className="mt-2 space-y-1.5">
                      {FARE_INCLUDED.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs text-stone-700 sm:text-sm"
                        >
                          <Check
                            size={14}
                            className="mt-0.5 shrink-0 text-[var(--brand)]"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[var(--ink)]">
                      Excluded · added later
                    </h2>
                    <ul className="mt-2 space-y-1.5">
                      {FARE_EXCLUDED_LATER.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs text-stone-600 sm:text-sm"
                        >
                          <X
                            size={14}
                            className="mt-0.5 shrink-0 text-stone-400"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <HireVehicleBookingForm
            vehicle={vehicle}
            tripDefaults={tripDefaults}
            quote={quote}
            quotedTotal={quotedTotal}
          />
        </div>
      </main>
    </>
  );
}

function Chip({
  icon,
  label,
}: {
  icon: ReactNode;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700">
      {icon}
      {label}
    </span>
  );
}

function InfoStat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-stone-200/80 bg-white px-2.5 py-2">
      <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-stone-400">
        {icon}
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-[var(--ink)]">{value}</p>
    </div>
  );
}
