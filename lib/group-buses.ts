/** Static fleet for group / whole-bus hire (UI preview — not live inventory). */

export type GroupBus = {
  slug: string;
  name: string;
  tagline: string;
  seats: number;
  ac: boolean;
  luggage: string;
  /** ₹ per km for outstation charter estimate */
  perKmRate: number;
  /** Minimum one-way hire */
  minFare: number;
  driverIncluded: boolean;
  highlights: string[];
  included: string[];
  bestFor: string[];
};

export const GROUP_BUSES: GroupBus[] = [
  {
    slug: "mini-coach-20",
    name: "Mini Coach · 20 seater",
    tagline: "Compact AC coach for small groups and temple runs.",
    seats: 20,
    ac: true,
    luggage: "Soft bags + 8 large",
    perKmRate: 38,
    minFare: 4500,
    driverIncluded: true,
    highlights: ["AC", "Push-back seats", "Music system"],
    included: ["Driver", "Fuel (as quoted)", "Basic permit"],
    bestFor: ["Family groups", "Local day trips", "Airport batches"],
  },
  {
    slug: "standard-coach-35",
    name: "Standard Coach · 35 seater",
    tagline: "Most booked for office outings and college trips.",
    seats: 35,
    ac: true,
    luggage: "Under-seat + rear hold",
    perKmRate: 48,
    minFare: 7500,
    driverIncluded: true,
    highlights: ["AC", "Reclining seats", "Charging points"],
    included: ["Driver + cleaner", "Fuel (as quoted)", "Toll buffer on request"],
    bestFor: ["Office outings", "College trips", "Wedding guest shuttle"],
  },
  {
    slug: "large-coach-45",
    name: "Large Coach · 45 seater",
    tagline: "Full-size coach for big groups and long outstation.",
    seats: 45,
    ac: true,
    luggage: "Large rear boot",
    perKmRate: 58,
    minFare: 11000,
    driverIncluded: true,
    highlights: ["AC", "Wide aisle", "Reading lights"],
    included: ["Driver + cleaner", "Fuel (as quoted)", "Night halt on request"],
    bestFor: ["Large groups", "Multi-day tours", "Corporate events"],
  },
  {
    slug: "sleeper-coach-32",
    name: "Sleeper Coach · 32 berth",
    tagline: "Overnight charter for Goa, Shirdi and long hauls.",
    seats: 32,
    ac: true,
    luggage: "Berth + under-berth",
    perKmRate: 62,
    minFare: 14000,
    driverIncluded: true,
    highlights: ["AC sleeper", "Blankets", "Charging points"],
    included: ["Driver + cleaner", "Fuel (as quoted)", "Night allowance"],
    bestFor: ["Overnight trips", "Pilgrimage", "Interstate charter"],
  },
];

export function getGroupBus(slug: string): GroupBus | undefined {
  return GROUP_BUSES.find((b) => b.slug === slug);
}

export function formatInr(amount: number): string {
  return Math.round(amount).toLocaleString("en-IN");
}

export function estimateGroupBusFare(
  bus: GroupBus,
  distanceKm: number,
  roundTrip: boolean
): { base: number; total: number; distanceKm: number } {
  const km = Math.max(0, distanceKm);
  const oneWay = Math.max(bus.minFare, Math.round(km * bus.perKmRate));
  const total = roundTrip ? oneWay * 2 : oneWay;
  return { base: oneWay, total, distanceKm: km };
}
