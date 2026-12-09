import { apiFetch } from "@/lib/api";
import { CAB_KINDS, COACH_KINDS, isCoachKind } from "@/lib/vehicle-types";

export { CAB_KINDS, COACH_KINDS, isCoachKind };

export const CAB_FLEET_KINDS = CAB_KINDS.join(",");
export const COACH_FLEET_KINDS = COACH_KINDS.join(",");

export type HireFleetVehicle = {
  id: number;
  name: string;
  kind: string;
  seats: number;
  ac: boolean;
  fuel: string;
  startingFrom: number;
  perKmRate: number;
};

export type HireTripSearch = {
  tripType: string;
  pickup: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  returnDate: string;
};

export type HireRouteMetrics = {
  distanceKm: number;
  tollInr: number;
  tollSource?: string;
  durationText?: string;
  provider?: string;
};

export type HireQuoteBreakdown = {
  estimatedKm: number;
  baseFare: number;
  tollEstimate: number;
  nightCharge: number;
  roundTripMultiplier: number;
  total: number;
  lineItems: { label: string; amount: number }[];
  tollSource?: string;
  durationText?: string;
  provider?: string;
};

export const FARE_INCLUDED = [
  "Driver",
  "Fuel in the distance fare",
];

export const FARE_EXCLUDED_LATER = [
  "Parking",
  "Waiting / extra hours",
  "Extra km beyond this estimate",
  "State permits / border tax",
  "Driver night halt",
];

const FLEET_BASE = "/api/v1/hire/fleet";

export function tripNeedsReturnDate(tripType: string) {
  return tripType === "Round trip" || tripType === "Outstation";
}

export type HireFleetQuery = {
  kinds?: string;
  from?: string;
  to?: string;
};

function fleetQuery(opts?: HireFleetQuery) {
  const params = new URLSearchParams();
  if (opts?.kinds) params.set("kinds", opts.kinds);
  if (opts?.from) params.set("from", opts.from);
  if (opts?.to) params.set("to", opts.to);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function hireDateWindow(trip: {
  tripType: string;
  departureDate: string;
  returnDate: string;
}) {
  const from = trip.departureDate;
  const to =
    tripNeedsReturnDate(trip.tripType) && trip.returnDate
      ? trip.returnDate
      : trip.departureDate;
  return { from, to };
}

export async function loadHireFleet(
  opts?: HireFleetQuery
): Promise<HireFleetVehicle[]> {
  return apiFetch<HireFleetVehicle[]>(`${FLEET_BASE}${fleetQuery(opts)}`, {
    auth: false,
  });
}

export async function getHireVehicle(
  vehicleTypeId: number,
  opts?: HireFleetQuery
): Promise<HireFleetVehicle | null> {
  if (!Number.isInteger(vehicleTypeId) || vehicleTypeId < 1) return null;
  try {
    return await apiFetch<HireFleetVehicle>(
      `${FLEET_BASE}/${vehicleTypeId}${fleetQuery(opts)}`,
      { auth: false }
    );
  } catch {
    return null;
  }
}

export function formatStartingFrom(amount: number) {
  return amount.toLocaleString("en-IN");
}

function isNightHours(time: string) {
  if (!time) return false;
  const [hh] = time.split(":").map(Number);
  if (!Number.isFinite(hh)) return false;
  return hh >= 22 || hh < 6;
}

export function estimateHireQuote(
  vehicle: HireFleetVehicle,
  trip: HireTripSearch,
  route?: HireRouteMetrics | null
): HireQuoteBreakdown {
  const oneWayKm = route?.distanceKm ?? 0;
  const isLocal =
    trip.tripType === "Local / hourly" || trip.tripType === "Airport transfer";
  const isRound = tripNeedsReturnDate(trip.tripType);
  const roundTripMultiplier = isRound ? 2 : 1;
  const billableKm = Math.round(oneWayKm * roundTripMultiplier * 10) / 10;

  const distanceFare = Math.round(billableKm * vehicle.perKmRate);
  const baseFare = isLocal
    ? vehicle.startingFrom
    : Math.max(vehicle.startingFrom, distanceFare);

  const oneWayToll = route != null ? Math.round(route.tollInr) : 0;
  const tollEstimate = Math.round(oneWayToll * roundTripMultiplier);
  const nightCharge = isNightHours(trip.departureTime) ? 300 : 0;

  const tollLabel =
    route?.tollSource === "google_fastag"
      ? "Toll estimate (Google FASTag)"
      : route?.tollSource?.startsWith("fallback")
        ? "Toll estimate (buffer)"
        : "Toll estimate";

  const lineItems = [
    {
      label: isLocal
        ? "Package fare (driver + fuel)"
        : `Distance fare (~${billableKm} km)`,
      amount: baseFare,
    },
    { label: tollLabel, amount: tollEstimate },
  ];
  if (nightCharge > 0) {
    lineItems.push({ label: "Night charge (10 PM – 6 AM)", amount: nightCharge });
  }

  const total = lineItems.reduce((sum, item) => sum + item.amount, 0);

  return {
    estimatedKm: billableKm,
    baseFare,
    tollEstimate,
    nightCharge,
    roundTripMultiplier,
    total,
    lineItems,
    tollSource: route?.tollSource,
    durationText: route?.durationText,
    provider: route?.provider,
  };
}
