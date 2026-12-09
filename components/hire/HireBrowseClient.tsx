"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bus,
  CalendarDays,
  Car,
  Clock3,
  Fuel,
  MapPin,
  Search,
  Snowflake,
  Users,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import {
  CAB_FLEET_KINDS,
  COACH_FLEET_KINDS,
  estimateHireQuote,
  formatStartingFrom,
  hireDateWindow,
  loadHireFleet,
  tripNeedsReturnDate,
  type HireFleetVehicle,
  type HireRouteMetrics,
  type HireTripSearch,
} from "@/lib/hire-fleet";

export type HireBrowseVariant = "cabs" | "group";

const TRIP_TYPES = ["One way", "Round trip", "Outstation"] as const;

function allowedTripType(raw: string | null) {
  const value = (raw || "One way").trim();
  return (TRIP_TYPES as readonly string[]).includes(value) ? value : "One way";
}

const VARIANT = {
  cabs: {
    kinds: CAB_FLEET_KINDS,
    mode: "cabs",
    detailPrefix: "/hire",
    noun: "cab",
    nouns: "cabs",
    searchCta: "Explore cabs",
    fleetError: "Could not load rental vehicles.",
    idleTitle: "Enter your trip to see vehicle prices",
    emptyTitle: "No cabs available for these dates",
    emptyHint:
      "A type shows only if it has a registered plate that is free on these dates. Add cars under Vehicles, or try other dates.",
    resultsTitle: "Available cabs",
    selectLabel: "Select cab",
    Icon: Car,
  },
  group: {
    kinds: COACH_FLEET_KINDS,
    mode: "group",
    detailPrefix: "/hire/group",
    noun: "coach",
    nouns: "coaches",
    searchCta: "Explore coaches",
    fleetError: "Could not load coaches.",
    idleTitle: "Enter your trip to see coach prices",
    emptyTitle: "No coaches available for these dates",
    emptyHint:
      "A coach shows only if it has a registered plate that is free on these dates. Add a Bus or Mini bus type under Vehicles, or try other dates.",
    resultsTitle: "Available coaches",
    selectLabel: "Select coach",
    Icon: Bus,
  },
} as const;

type RouteEstimateResponse = {
  pickup: string;
  destination: string;
  distance_meters: number;
  distance_km: number;
  duration_seconds: number;
  duration_text: string;
  toll_inr: number;
  tolls_present: boolean;
  toll_source: string;
  provider: string;
};

function todayIso() {
  return new Date().toISOString().split("T")[0];
}

function buildDetailHref(
  vehicleTypeId: number,
  trip: HireTripSearch,
  quoteTotal: number,
  route: HireRouteMetrics | null,
  detailPrefix: string
) {
  const params = new URLSearchParams({
    pickup: trip.pickup,
    destination: trip.destination,
    tripType: trip.tripType,
    departureDate: trip.departureDate,
    departureTime: trip.departureTime,
    returnDate: trip.returnDate,
    quote: String(quoteTotal),
  });
  if (route) {
    params.set("km", String(route.distanceKm));
    params.set("toll", String(route.tollInr));
    if (route.tollSource) params.set("tollSource", route.tollSource);
    if (route.durationText) params.set("duration", route.durationText);
  }
  return `${detailPrefix}/${vehicleTypeId}?${params.toString()}`;
}

function buildBrowseQuery(
  trip: HireTripSearch,
  route: HireRouteMetrics | null,
  mode: string
) {
  const params = new URLSearchParams({
    mode,
    pickup: trip.pickup,
    destination: trip.destination,
    tripType: trip.tripType,
    departureDate: trip.departureDate,
    departureTime: trip.departureTime,
  });
  if (trip.returnDate) params.set("returnDate", trip.returnDate);
  if (route) {
    params.set("km", String(route.distanceKm));
    params.set("toll", String(route.tollInr));
    if (route.tollSource) params.set("tollSource", route.tollSource);
    if (route.durationText) params.set("duration", route.durationText);
    params.set("searched", "1");
  }
  return params.toString();
}

export default function HireBrowseClient({
  embedded = false,
  variant = "cabs",
}: {
  /** When true, parent owns page padding / hero overlap — no second -mt strip. */
  embedded?: boolean;
  variant?: HireBrowseVariant;
}) {
  const copy = VARIANT[variant];
  const router = useRouter();
  const searchParams = useSearchParams();
  const restoredRef = useRef(false);

  const initialTripType = allowedTripType(searchParams.get("tripType"));
  const [tripType, setTripType] = useState(initialTripType);
  const [pickup, setPickup] = useState(searchParams.get("pickup") || "");
  const [destination, setDestination] = useState(
    searchParams.get("destination") || ""
  );
  const [departureDate, setDepartureDate] = useState(
    searchParams.get("departureDate") || todayIso()
  );
  const [departureTime, setDepartureTime] = useState(
    searchParams.get("departureTime") || "09:00"
  );
  const [returnDate, setReturnDate] = useState(
    searchParams.get("returnDate") || ""
  );
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [routeError, setRouteError] = useState("");
  const [route, setRoute] = useState<HireRouteMetrics | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [fleet, setFleet] = useState<HireFleetVehicle[]>([]);
  const [fleetError, setFleetError] = useState("");
  const [fleetLoading, setFleetLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      setFleetLoading(true);
      setFleetError("");
      try {
        const window = searched
          ? hireDateWindow({ tripType, departureDate, returnDate })
          : undefined;
        const rows = await loadHireFleet({
          kinds: copy.kinds,
          ...(window ?? {}),
        });
        if (alive) setFleet(rows);
      } catch (err) {
        if (alive) {
          setFleet([]);
          setFleetError(
            err instanceof ApiError ? err.message : copy.fleetError
          );
        }
      } finally {
        if (alive) setFleetLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [copy.fleetError, copy.kinds, searched, tripType, departureDate, returnDate]);

  const trip: HireTripSearch = useMemo(
    () => ({
      tripType,
      pickup: pickup.trim(),
      destination: destination.trim(),
      departureDate,
      departureTime,
      returnDate,
    }),
    [departureDate, departureTime, destination, pickup, returnDate, tripType]
  );

  const results = useMemo(() => {
    if (!searched || !route) return [];
    return fleet
      .map((vehicle) => ({
        vehicle,
        quote: estimateHireQuote(vehicle, trip, route),
      }))
      .sort((a, b) => a.quote.total - b.quote.total);
  }, [fleet, route, searched, trip]);

  const syncBrowseUrl = useCallback(
    (nextTrip: HireTripSearch, nextRoute: HireRouteMetrics | null) => {
      const qs = buildBrowseQuery(nextTrip, nextRoute, copy.mode);
      router.replace(qs ? `/hire?${qs}` : `/hire?mode=${copy.mode}`, {
        scroll: false,
      });
    },
    [copy.mode, router]
  );

  const fetchRoute = useCallback(
    async (nextTrip: HireTripSearch) => {
      setLoading(true);
      setFleetLoading(true);
      setRouteError("");
      setSearched(false);
      setRoute(null);

      try {
        const data = await apiFetch<RouteEstimateResponse>(
          "/api/v1/hire-quotes/route-estimate",
          {
            method: "POST",
            auth: false,
            body: {
              pickup: nextTrip.pickup,
              destination: nextTrip.destination,
            },
          }
        );
        const nextRoute: HireRouteMetrics = {
          distanceKm: data.distance_km,
          tollInr: data.toll_inr,
          tollSource: data.toll_source,
          durationText: data.duration_text,
          provider: data.provider,
        };
        setRoute(nextRoute);
        setSearched(true);
        syncBrowseUrl(nextTrip, nextRoute);
      } catch (err) {
        setRouteError(
          err instanceof ApiError
            ? err.message
            : "Could not estimate this route. Try again."
        );
      } finally {
        setLoading(false);
      }
    },
    [syncBrowseUrl]
  );

  useEffect(() => {
    if (restoredRef.current) return;
    const from = searchParams.get("pickup")?.trim() || "";
    const to = searchParams.get("destination")?.trim() || "";
    if (!from || !to) {
      restoredRef.current = true;
      return;
    }

    restoredRef.current = true;
    const km = Number(searchParams.get("km"));
    const toll = Number(searchParams.get("toll"));
    const hasRoute = Number.isFinite(km) && km > 0;

    if (hasRoute) {
      setRoute({
        distanceKm: km,
        tollInr: Number.isFinite(toll) && toll >= 0 ? toll : 0,
        tollSource: searchParams.get("tollSource") || undefined,
        durationText: searchParams.get("duration") || undefined,
        provider: "google_routes",
      });
      setSearched(true);
      return;
    }

    void fetchRoute({
      tripType: allowedTripType(searchParams.get("tripType")),
      pickup: from,
      destination: to,
      departureDate: searchParams.get("departureDate") || todayIso(),
      departureTime: searchParams.get("departureTime") || "09:00",
      returnDate: searchParams.get("returnDate") || "",
    });
  }, [fetchRoute, searchParams]);

  const inputClass =
    "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15";

  async function runSearch(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!trip.pickup) next.pickup = "Enter pickup";
    if (!trip.destination) next.destination = "Enter destination";
    if (!trip.departureDate) next.departureDate = "Select pickup date";
    if (!trip.departureTime) next.departureTime = "Select pickup time";
    if (tripNeedsReturnDate(trip.tripType) && !trip.returnDate)
      next.returnDate = "Select return date";
    setErrors(next);
    if (Object.keys(next).length) return;
    await fetchRoute(trip);
  }

  return (
    <div className={embedded ? "w-full" : "w-full px-4 sm:px-6 lg:px-10"}>
      <section
        className={
          embedded
            ? "mx-auto w-full"
            : "relative z-10 mx-auto -mt-10 w-full max-w-6xl lg:-mt-12"
        }
      >
        <form
          onSubmit={runSearch}
          className="overflow-hidden rounded-2xl border-2 border-slate-300 bg-white shadow-[0_16px_48px_rgba(15,23,42,0.16)] ring-1 ring-black/5"
        >
          <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-100/90 px-2 pt-1.5 sm:px-4">
            {TRIP_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setTripType(type);
                  if (!tripNeedsReturnDate(type)) setReturnDate("");
                }}
                className={`shrink-0 rounded-t-lg px-3 py-2 text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
                  tripType === type
                    ? "bg-white text-emerald-800 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 bg-white px-3 pb-3.5 pt-3 lg:flex-row lg:items-end lg:gap-3.5 lg:px-5 lg:pb-4 lg:pt-3.5">
            <label className="block min-w-0 flex-1">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Pickup
              </span>
              <div className="relative">
                <MapPin
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  placeholder="Pickup city / area"
                  className={`${inputClass} pl-9`}
                />
              </div>
              {errors.pickup && (
                <p className="mt-1 text-xs text-red-600">{errors.pickup}</p>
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
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Drop city / area"
                  className={`${inputClass} pl-9`}
                />
              </div>
              {errors.destination && (
                <p className="mt-1 text-xs text-red-600">{errors.destination}</p>
              )}
            </label>

            <label className="block w-full shrink-0 lg:w-[9.5rem]">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Pickup date
              </span>
              <div className="relative">
                <CalendarDays
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="date"
                  min={todayIso()}
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className={`${inputClass} pl-9`}
                />
              </div>
              {errors.departureDate && (
                <p className="mt-1 text-xs text-red-600">{errors.departureDate}</p>
              )}
            </label>

            <label className="block w-full shrink-0 lg:w-[8.5rem]">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Pickup time
              </span>
              <div className="relative">
                <Clock3
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className={`${inputClass} pl-9`}
                />
              </div>
              {errors.departureTime && (
                <p className="mt-1 text-xs text-red-600">{errors.departureTime}</p>
              )}
            </label>

            {tripNeedsReturnDate(tripType) && (
              <label className="block w-full shrink-0 lg:w-[9.5rem]">
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Return date
                </span>
                <input
                  type="date"
                  min={departureDate || todayIso()}
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className={inputClass}
                />
                {errors.returnDate && (
                  <p className="mt-1 text-xs text-red-600">{errors.returnDate}</p>
                )}
              </label>
            )}

            <div className="w-full shrink-0 lg:w-[10.5rem]">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60"
              >
                <Search size={15} />
                {loading ? "Calculating…" : copy.searchCta}
              </button>
            </div>
          </div>
        </form>
      </section>

      <section className="py-8 lg:py-10">
        {(routeError || fleetError) && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {routeError || fleetError}
          </div>
        )}

        {fleetLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
            <p className="mt-4 text-sm font-medium text-slate-700">
              Loading fleet…
            </p>
          </div>
        ) : loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
            <p className="mt-4 text-sm font-medium text-slate-700">
              Getting distance and toll estimate…
            </p>
          </div>
        ) : !searched ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-16 text-center">
            <p className="text-base font-semibold text-slate-800">
              {copy.idleTitle}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              We’ll estimate distance and duration, then show fares for{" "}
              {fleet.length} {fleet.length === 1 ? copy.noun : copy.nouns} in
              the fleet.
            </p>
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-16 text-center">
            <p className="text-base font-semibold text-slate-800">
              {copy.emptyTitle}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {copy.emptyHint}
            </p>
          </div>
        ) : (
          <>
            <div className="mb-5">
              <h2 className="text-xl font-semibold text-slate-900">
                {copy.resultsTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {trip.pickup} → {trip.destination}
                {route
                  ? ` · ${route.distanceKm} km · ${route.durationText || "—"}`
                  : ""}{" "}
                · {results.length} options · toll via{" "}
                {route?.tollSource === "google_fastag"
                  ? "Google FASTag"
                  : "estimate buffer"}
              </p>
            </div>

            <div className="space-y-4">
              {results.map(({ vehicle, quote }) => (
                <Link
                  key={vehicle.id}
                  href={buildDetailHref(
                    vehicle.id,
                    trip,
                    quote.total,
                    route,
                    copy.detailPrefix
                  )}
                  className="group grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-teal-700/30 hover:shadow-md sm:grid-cols-[140px_minmax(0,1fr)_200px]"
                >
                  <div className="flex aspect-[16/10] items-center justify-center bg-slate-100 text-slate-400 sm:aspect-auto sm:min-h-[140px]">
                    <copy.Icon size={36} strokeWidth={1.5} />
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-slate-900">
                        {vehicle.name}
                      </h3>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {vehicle.kind}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        <Users size={12} />
                        {vehicle.seats} seats
                      </span>
                      {vehicle.ac ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                          <Snowflake size={12} />
                          AC
                        </span>
                      ) : (
                        <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                          Non-AC
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        <Fuel size={12} />
                        {vehicle.fuel}
                      </span>
                    </div>
                    {route ? (
                      <p className="mt-3 text-xs text-slate-500">
                        ~{quote.estimatedKm} km
                        {quote.durationText ? ` · ${quote.durationText}` : ""}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col justify-between border-t border-slate-100 bg-slate-50/80 p-4 sm:border-l sm:border-t-0 sm:p-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        Calculated now
                      </p>
                      <p className="mt-1 text-2xl font-semibold text-slate-900">
                        {quote.total > 0
                          ? `₹ ${formatStartingFrom(quote.total)}`
                          : "On request"}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                        Distance, duration and toll only. Other charges later.
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-800 group-hover:gap-1.5">
                      {copy.selectLabel}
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
