import { apiFetch } from "@/lib/api";

export type HireFleetVehicle = {
  id: number;
  slug: string;
  name: string;
  category: "Car" | "Bus";
  variant: string;
  tagline: string;
  seats: number;
  luggage: string;
  ac: boolean;
  transmission: string;
  startingFrom: number;
  /** Used for provisional outstation estimate until Maps API is wired */
  perKmRate: number;
  image: string;
  imageAlt: string;
  highlights: string[];
  included: string[];
  extras: { label: string; value: string }[];
  bestFor: string[];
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

const FLEET_BASE = "/api/v1/hire/fleet";

function normalizeVehicle(raw: HireFleetVehicle): HireFleetVehicle {
  const category = raw.category === "Bus" ? "Bus" : "Car";
  return {
    ...raw,
    category,
    highlights: raw.highlights ?? [],
    included: raw.included ?? [],
    extras: raw.extras ?? [],
    bestFor: raw.bestFor ?? [],
    image: raw.image || "",
    imageAlt: raw.imageAlt || raw.name,
  };
}

export async function loadHireFleet(): Promise<HireFleetVehicle[]> {
  const rows = await apiFetch<HireFleetVehicle[]>(FLEET_BASE, { auth: false });
  return rows.map(normalizeVehicle);
}

export async function getHireVehicle(
  slug: string
): Promise<HireFleetVehicle | null> {
  try {
    const row = await apiFetch<HireFleetVehicle>(
      `${FLEET_BASE}/${encodeURIComponent(slug)}`,
      { auth: false }
    );
    return normalizeVehicle(row);
  } catch {
    return null;
  }
}

export function formatStartingFrom(amount: number) {
  return amount.toLocaleString("en-IN");
}

/** Known corridor distances (km) until Google Routes is wired. */
const CORRIDOR_KM: Record<string, number> = {
  "pune|mumbai": 150,
  "mumbai|pune": 150,
  "pune|lonavala": 65,
  "lonavala|pune": 65,
  "pune|nashik": 210,
  "nashik|pune": 210,
  "mumbai|nashik": 170,
  "nashik|mumbai": 170,
  "pune|aurangabad": 230,
  "aurangabad|pune": 230,
  "mumbai|goa": 590,
  "goa|mumbai": 590,
  "pune|goa": 450,
  "goa|pune": 450,
  "pune airport|pune": 20,
  "mumbai airport|mumbai": 25,
};

function normalizePlace(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function corridorKey(a: string, b: string) {
  return `${normalizePlace(a)}|${normalizePlace(b)}`;
}

export function estimateRouteKm(pickup: string, destination: string) {
  const direct = CORRIDOR_KM[corridorKey(pickup, destination)];
  if (direct) return direct;

  // Stable provisional estimate from place strings (placeholder for Maps).
  const seed = `${normalizePlace(pickup)}>${normalizePlace(destination)}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return 40 + (hash % 420);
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
  const oneWayKm = route?.distanceKm ?? estimateRouteKm(trip.pickup, trip.destination);
  const isLocal =
    trip.tripType === "Local / hourly" || trip.tripType === "Airport transfer";
  const isRound = trip.tripType === "Round trip";
  const roundTripMultiplier = isRound ? 2 : 1;
  const billableKm = Math.round(oneWayKm * roundTripMultiplier * 10) / 10;

  const distanceFare = Math.round(billableKm * vehicle.perKmRate);
  const packageFloor = isLocal
    ? vehicle.startingFrom
    : Math.max(vehicle.startingFrom, distanceFare);
  const baseFare = packageFloor;

  const oneWayToll =
    route != null
      ? Math.round(route.tollInr)
      : Math.round(
          Math.min(
            4500,
            Math.max(80, oneWayKm * (vehicle.category === "Bus" ? 4.5 : 2.8))
          )
        );
  const tollEstimate = Math.round(oneWayToll * roundTripMultiplier);
  const nightCharge = isNightHours(trip.departureTime)
    ? vehicle.category === "Bus"
      ? 500
      : 300
    : 0;

  const tollLabel =
    route?.tollSource === "google_fastag"
      ? "Toll estimate (Google FASTag)"
      : route?.tollSource?.startsWith("fallback")
        ? "Toll estimate (incl. buffer)"
        : "Toll estimate (incl.)";

  const lineItems = [
    {
      label: isLocal
        ? "Package fare (driver + fuel estimate)"
        : `Distance fare (~${billableKm} km, fuel + vehicle)`,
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
