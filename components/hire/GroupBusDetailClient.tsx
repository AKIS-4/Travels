import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bus,
  CalendarDays,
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
import HireVehicleBookingForm from "@/components/hire/HireVehicleBookingForm";
import {
  FARE_EXCLUDED_LATER,
  FARE_INCLUDED,
  formatStartingFrom,
  type HireFleetVehicle,
  type HireQuoteBreakdown,
  type HireTripSearch,
} from "@/lib/hire-fleet";

type Props = {
  bus: HireFleetVehicle;
  tripDefaults?: Partial<HireTripSearch>;
  quote?: HireQuoteBreakdown | null;
  quotedTotal?: number | null;
  backHref?: string;
};

export default function GroupBusDetailClient({
  bus,
  tripDefaults,
  quote,
  quotedTotal,
  backHref = "/hire?mode=group",
}: Props) {
  const pickup = tripDefaults?.pickup?.trim() || "";
  const destination = tripDefaults?.destination?.trim() || "";
  const hasRoute = Boolean(pickup && destination);
  const total = quotedTotal ?? quote?.total ?? bus.startingFrom;

  return (
    <div className="w-full space-y-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to coaches
      </Link>

      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        <div className="grid lg:grid-cols-[minmax(200px,0.7fr)_minmax(0,1.3fr)]">
          <div className="flex min-h-[180px] items-center justify-center bg-slate-100 text-slate-400 lg:min-h-full">
            <Bus size={64} strokeWidth={1.25} />
          </div>

          <div className="p-4 sm:p-5 lg:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand)]">
              {bus.kind} · Group hire
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
              {bus.name}
            </h1>

            {hasRoute ? (
              <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-3">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-stone-800">
                  <MapPin size={14} className="text-[var(--brand)]" />
                  <span className="font-semibold">{pickup}</span>
                  <span className="text-stone-400">→</span>
                  <span className="font-semibold">{destination}</span>
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <InfoStat
                    icon={<Route size={14} />}
                    label="Distance"
                    value={
                      quote
                        ? `~${quote.estimatedKm} km`
                        : "—"
                    }
                  />
                  <InfoStat
                    icon={<Timer size={14} />}
                    label="Duration"
                    value={quote?.durationText || "—"}
                  />
                  <InfoStat
                    icon={<CalendarDays size={14} />}
                    label="Trip type"
                    value={tripDefaults?.tripType || "One way"}
                  />
                  <InfoStat
                    icon={<Clock3 size={14} />}
                    label="Pickup"
                    value={
                      [
                        tripDefaults?.departureDate || null,
                        tripDefaults?.departureTime || null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"
                    }
                  />
                </div>
                {tripDefaults?.returnDate ? (
                  <p className="mt-2 text-xs text-stone-500">
                    Return date: {tripDefaults.returnDate}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="mt-3 flex flex-wrap gap-2">
              <Chip icon={<Users size={13} />} label={`${bus.seats} seats`} />
              <Chip
                icon={<Snowflake size={13} />}
                label={bus.ac ? "AC" : "Non-AC"}
              />
              <Chip icon={<Fuel size={13} />} label={bus.fuel} />
            </div>

            <div className="mt-3 flex flex-wrap items-end justify-between gap-3 rounded-xl border border-[var(--brand)]/15 bg-[var(--brand-soft)]/70 px-3 py-2.5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--brand-deep)]/80">
                  {quotedTotal != null ? "Calculated now" : "Starting from"}
                </p>
                <p className="mt-0.5 text-2xl font-semibold text-[var(--ink)]">
                  {total > 0 ? `₹ ${formatStartingFrom(total)}` : "On request"}
                </p>
              </div>
              <p className="max-w-[220px] pb-0.5 text-right text-xs text-[var(--brand-deep)]/70">
                Distance, duration and toll. Other charges later.
              </p>
            </div>

            <div className="mt-4 grid gap-4 border-t border-stone-100 pt-3 sm:grid-cols-2">
              <div>
                <h2 className="text-sm font-bold text-[var(--ink)]">Included</h2>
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
        vehicle={bus}
        tripDefaults={{
          tripType: tripDefaults?.tripType || "One way",
          pickup,
          destination,
          departureDate: tripDefaults?.departureDate || "",
          departureTime: tripDefaults?.departureTime || "09:00",
          returnDate: tripDefaults?.returnDate || "",
        }}
        quote={quote}
        quotedTotal={quotedTotal}
      />
    </div>
  );
}

function Chip({ icon, label }: { icon: ReactNode; label: string }) {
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
