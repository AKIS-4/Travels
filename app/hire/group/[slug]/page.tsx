import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import GroupBusDetailClient from "@/components/hire/GroupBusDetailClient";
import {
  estimateHireQuote,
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
  const bus = id ? await getHireVehicle(id) : null;
  if (!bus || !isCoachKind(bus.kind))
    return { title: "Coach not found — Anand Travels" };
  return {
    title: `${bus.name} · Group hire — Anand Travels`,
    description: `${bus.seats} seater coach · chauffeur driven`,
  };
}

export default async function GroupBusDetailPage({
  params,
  searchParams,
}: Props) {
  const rawTripType = first(searchParams?.tripType) || "One way";
  const tripDefaults = {
    tripType:
      rawTripType === "Round trip" || rawTripType === "Outstation"
        ? rawTripType
        : "One way",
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
  const bus = id ? await getHireVehicle(id, dates) : null;
  if (!bus || !isCoachKind(bus.kind)) notFound();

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
    ? estimateHireQuote(bus, tripDefaults, routeMetrics)
    : null;
  const quotedFromQuery = Number(first(searchParams?.quote));
  const quotedTotal =
    quote?.total ??
    (Number.isFinite(quotedFromQuery) && quotedFromQuery > 0
      ? quotedFromQuery
      : null);

  const backParams = new URLSearchParams({ mode: "group" });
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
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--paper)] pt-16">
        <GroupBusDetailClient
          bus={bus}
          tripDefaults={tripDefaults}
          quote={quote}
          quotedTotal={quotedTotal}
          backHref={`/hire?${backParams.toString()}`}
        />
      </main>
    </>
  );
}
