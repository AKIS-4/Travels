/** Static Anand Travels daily private-bus services (UI preview). */

export type DailyBusService = {
  slug: string;
  name: string;
  service: string;
  fromCity: string;
  toCity: string;
  boarding: string;
  dropping: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  seatsLeft: number;
  price: number;
  ac: boolean;
  amenities: string[];
};

export const DAILY_BUSES: DailyBusService[] = [
  {
    slug: "pune-shirdi-morning",
    name: "Anand Express · Shirdi",
    service: "AC Seater (2+2)",
    fromCity: "Pune",
    toCity: "Shirdi",
    boarding: "Swargate, Pune",
    dropping: "Shirdi bus stand",
    departureTime: "06:30 AM",
    arrivalTime: "11:00 AM",
    duration: "4h 30m",
    seatsLeft: 18,
    price: 450,
    ac: true,
    amenities: ["AC", "Water bottle", "Charging point"],
  },
  {
    slug: "pune-shirdi-evening",
    name: "Anand Express · Shirdi Night",
    service: "AC Seater (2+2)",
    fromCity: "Pune",
    toCity: "Shirdi",
    boarding: "Katraj, Pune",
    dropping: "Shirdi temple gate",
    departureTime: "10:00 PM",
    arrivalTime: "02:15 AM",
    duration: "4h 15m",
    seatsLeft: 12,
    price: 499,
    ac: true,
    amenities: ["AC", "Blanket", "CCTV"],
  },
  {
    slug: "pune-nashik-day",
    name: "Anand Link · Nashik",
    service: "AC Semi-sleeper",
    fromCity: "Pune",
    toCity: "Nashik",
    boarding: "Wakad, Pune",
    dropping: "CBS Nashik",
    departureTime: "07:15 AM",
    arrivalTime: "11:45 AM",
    duration: "4h 30m",
    seatsLeft: 22,
    price: 520,
    ac: true,
    amenities: ["AC", "Reclining seats", "Reading light"],
  },
  {
    slug: "pune-kolhapur",
    name: "Anand Link · Kolhapur",
    service: "AC Seater",
    fromCity: "Pune",
    toCity: "Kolhapur",
    boarding: "Swargate, Pune",
    dropping: "Kolhapur ST stand",
    departureTime: "08:00 AM",
    arrivalTime: "01:30 PM",
    duration: "5h 30m",
    seatsLeft: 15,
    price: 580,
    ac: true,
    amenities: ["AC", "Water bottle", "Live tracking"],
  },
  {
    slug: "pune-mumbai-ac",
    name: "Anand Metro · Mumbai",
    service: "AC Seater (2+2)",
    fromCity: "Pune",
    toCity: "Mumbai",
    boarding: "Baner, Pune",
    dropping: "Dadar TT",
    departureTime: "06:00 AM",
    arrivalTime: "09:45 AM",
    duration: "3h 45m",
    seatsLeft: 9,
    price: 399,
    ac: true,
    amenities: ["AC", "Charging point", "GPS"],
  },
  {
    slug: "pune-mahabaleshwar",
    name: "Anand Hills · Mahabaleshwar",
    service: "AC Seater",
    fromCity: "Pune",
    toCity: "Mahabaleshwar",
    boarding: "Swargate, Pune",
    dropping: "Mahabaleshwar bus stand",
    departureTime: "07:30 AM",
    arrivalTime: "11:00 AM",
    duration: "3h 30m",
    seatsLeft: 14,
    price: 420,
    ac: true,
    amenities: ["AC", "Scenic stop", "Water bottle"],
  },
];

export function getDailyBus(slug: string): DailyBusService | undefined {
  return DAILY_BUSES.find((b) => b.slug === slug);
}

export function formatInr(amount: number): string {
  return amount.toLocaleString("en-IN");
}

export function filterDailyBuses(
  from: string,
  to: string
): DailyBusService[] {
  const f = from.trim().toLowerCase();
  const t = to.trim().toLowerCase();
  if (!f && !t) return DAILY_BUSES;
  const matched = DAILY_BUSES.filter((b) => {
    const fromOk =
      !f ||
      b.fromCity.toLowerCase().includes(f) ||
      b.boarding.toLowerCase().includes(f);
    const toOk =
      !t ||
      b.toCity.toLowerCase().includes(t) ||
      b.dropping.toLowerCase().includes(t);
    return fromOk && toOk;
  });
  return matched.length ? matched : DAILY_BUSES;
}
