"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Route,
  Send,
  Snowflake,
  User,
  Users,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import {
  estimateGroupBusFare,
  formatInr,
  type GroupBus,
} from "@/lib/group-buses";
import { cn } from "@/lib/utils";

type Props = { bus: GroupBus };

type RouteEstimateResponse = {
  distance_km: number;
  duration_text: string;
  toll_inr: number;
};

function todayIso() {
  return new Date().toISOString().split("T")[0];
}

/**
 * Whole-bus charter detail: info, distance estimate, enquiry form.
 * Form submit is UI preview only (no hire-request API yet).
 */
export default function GroupBusDetailClient({ bus }: Props) {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [tripType, setTripType] = useState<"One way" | "Round trip">("One way");
  const [departureDate, setDepartureDate] = useState(todayIso());
  const [departureTime, setDepartureTime] = useState("09:00");
  const [returnDate, setReturnDate] = useState("");
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [durationText, setDurationText] = useState("");
  const [estimating, setEstimating] = useState(false);
  const [estimateError, setEstimateError] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewDone, setPreviewDone] = useState(false);

  const roundTrip = tripType === "Round trip";
  const quote = useMemo(() => {
    if (distanceKm == null || distanceKm <= 0) return null;
    return estimateGroupBusFare(bus, distanceKm, roundTrip);
  }, [bus, distanceKm, roundTrip]);

  const inputClass =
    "h-11 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20";
  const labelClass = "mb-1.5 block text-sm font-semibold text-stone-700";

  async function runEstimate(e?: FormEvent) {
    e?.preventDefault();
    setEstimateError("");
    if (!pickup.trim() || !destination.trim()) {
      setEstimateError("Enter pickup and drop to estimate.");
      return;
    }
    setEstimating(true);
    try {
      const data = await apiFetch<RouteEstimateResponse>(
        "/api/v1/hire-quotes/route-estimate",
        {
          method: "POST",
          auth: false,
          body: {
            pickup: pickup.trim(),
            destination: destination.trim(),
          },
        }
      );
      setDistanceKm(data.distance_km);
      setDurationText(data.duration_text || "");
    } catch (err) {
      setEstimateError(
        err instanceof ApiError
          ? err.message
          : "Could not estimate route. Enter km manually below."
      );
    } finally {
      setEstimating(false);
    }
  }

  function submitPreview(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!pickup.trim()) next.pickup = "Enter pickup.";
    if (!destination.trim()) next.destination = "Enter destination.";
    if (!departureDate) next.departureDate = "Select date.";
    if (roundTrip && !returnDate) next.returnDate = "Select return date.";
    if (!name.trim()) next.name = "Enter name.";
    if (!/^\+?[0-9\s()-]{7,18}$/.test(phone.trim()))
      next.phone = "Enter a valid phone.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = "Enter a valid email.";
    if (!consent) next.consent = "Please agree to continue.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setPreviewDone(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (previewDone) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-center sm:px-6">
        <Link
          href="/hire?mode=group"
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to group buses
        </Link>
        <section className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm sm:p-12">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--brand-soft)]">
            <CheckCircle2 className="text-[var(--brand)]" size={34} />
          </span>
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-[var(--brand)]">
            UI preview
          </p>
          <h1 className="font-display text-2xl font-semibold text-[var(--ink)]">
            Group hire form ready
          </h1>
          <p className="mt-3 text-stone-600">
            Not sent to the desk yet. After reviews we will save requests and
            notify staff.
          </p>
          <button
            type="button"
            onClick={() => setPreviewDone(false)}
            className="mt-8 inline-flex h-11 items-center justify-center rounded-xl bg-[var(--brand)] px-6 text-sm font-bold text-white hover:bg-[var(--brand-deep)]"
          >
            Edit again
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <Link
        href="/hire?mode=group"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to group buses
      </Link>

      <section className="overflow-hidden rounded-2xl border-2 border-slate-300 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.1)]">
        <div className="grid lg:grid-cols-[1fr_1.1fr]">
          <div className="border-b border-slate-100 bg-slate-50 p-6 lg:border-b-0 lg:border-r lg:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-semibold text-slate-900">
                {bus.name}
              </h1>
              {bus.ac && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                  <Snowflake size={12} />
                  AC
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-slate-500">{bus.tagline}</p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                <Users size={12} />
                {bus.seats} seats
              </span>
              <span className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                {bus.luggage}
              </span>
              <span className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                ₹ {formatInr(bus.perKmRate)} / km
              </span>
            </div>

            <div className="mt-6">
              <h2 className="text-sm font-bold text-slate-800">Highlights</h2>
              <ul className="mt-2 space-y-1.5">
                {bus.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-center gap-2 text-sm text-slate-600"
                  >
                    <Check size={14} className="text-teal-700" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              <h2 className="text-sm font-bold text-slate-800">Included</h2>
              <ul className="mt-2 space-y-1.5">
                {bus.included.map((h) => (
                  <li
                    key={h}
                    className="flex items-center gap-2 text-sm text-slate-600"
                  >
                    <Check size={14} className="text-teal-700" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              <h2 className="text-sm font-bold text-slate-800">Best for</h2>
              <p className="mt-1 text-sm text-slate-600">
                {bus.bestFor.join(" · ")}
              </p>
            </div>
          </div>

          <div className="p-6 lg:p-8">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Route size={18} className="text-teal-800" />
              Fare estimate
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Distance × ₹{formatInr(bus.perKmRate)}/km, floored at ₹
              {formatInr(bus.minFare)} one way. Indicative only.
            </p>

            <form onSubmit={runEstimate} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className={labelClass}>Pickup</span>
                  <div className="relative">
                    <MapPin
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value)}
                      placeholder="From"
                      className={cn(inputClass, "pl-9")}
                    />
                  </div>
                  {errors.pickup && (
                    <p className="mt-1 text-xs text-red-600">{errors.pickup}</p>
                  )}
                </label>
                <label className="block">
                  <span className={labelClass}>Drop</span>
                  <div className="relative">
                    <MapPin
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="To"
                      className={cn(inputClass, "pl-9")}
                    />
                  </div>
                  {errors.destination && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.destination}
                    </p>
                  )}
                </label>
              </div>

              <div className="flex flex-wrap gap-2">
                {(["One way", "Round trip"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTripType(t)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                      tripType === t
                        ? "bg-[var(--brand)] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <button
                  type="submit"
                  disabled={estimating}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {estimating ? "Estimating…" : "Estimate from route"}
                </button>
                <label className="block flex-1">
                  <span className={labelClass}>Or enter km</span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={distanceKm ?? ""}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setDistanceKm(Number.isFinite(v) && v > 0 ? v : null);
                    }}
                    placeholder="Distance km"
                    className={inputClass}
                  />
                </label>
              </div>
              {estimateError && (
                <p className="text-sm text-red-600">{estimateError}</p>
              )}
            </form>

            {quote && (
              <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/80 px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-800/70">
                  Estimated hire
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">
                  ₹ {formatInr(quote.total)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {quote.distanceKm} km
                  {durationText ? ` · ${durationText}` : ""} ·{" "}
                  {roundTrip ? "round trip" : "one way"} · min ₹
                  {formatInr(bus.minFare)} / way
                </p>
              </div>
            )}

            <form onSubmit={submitPreview} className="mt-8 space-y-4 border-t border-slate-100 pt-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Enquiry details
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className={labelClass}>Date</span>
                  <div className="relative">
                    <CalendarDays
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="date"
                      min={todayIso()}
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className={cn(inputClass, "pl-9")}
                    />
                  </div>
                </label>
                <label className="block">
                  <span className={labelClass}>Time</span>
                  <div className="relative">
                    <Clock3
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="time"
                      value={departureTime}
                      onChange={(e) => setDepartureTime(e.target.value)}
                      className={cn(inputClass, "pl-9")}
                    />
                  </div>
                </label>
                {roundTrip && (
                  <label className="block sm:col-span-2 sm:max-w-xs">
                    <span className={labelClass}>Return date</span>
                    <input
                      type="date"
                      min={departureDate || todayIso()}
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className={inputClass}
                    />
                    {errors.returnDate && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.returnDate}
                      </p>
                    )}
                  </label>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block sm:col-span-1">
                  <span className={labelClass}>Name</span>
                  <div className="relative">
                    <User
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={cn(inputClass, "pl-9")}
                    />
                  </div>
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                  )}
                </label>
                <label className="block">
                  <span className={labelClass}>Phone</span>
                  <div className="relative">
                    <Phone
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={cn(inputClass, "pl-9")}
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                  )}
                </label>
                <label className="block">
                  <span className={labelClass}>Email</span>
                  <div className="relative">
                    <Mail
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={cn(inputClass, "pl-9")}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                  )}
                </label>
              </div>

              <label className="block">
                <span className={labelClass}>
                  Notes <span className="font-normal text-stone-400">(optional)</span>
                </span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Stops, night halt, permits…"
                  className="w-full resize-y rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3 py-2.5 text-sm outline-none focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
                />
              </label>

              <label className="inline-flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand)]"
                />
                <span className="text-sm text-stone-600">
                  I agree to be contacted about this whole-bus hire. Preview
                  only — not a confirmed booking.
                </span>
              </label>
              {errors.consent && (
                <p className="text-sm text-red-600">{errors.consent}</p>
              )}

              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] text-sm font-bold text-white hover:bg-[var(--brand-deep)] sm:w-auto sm:min-w-[240px] sm:px-8"
              >
                <Send size={17} />
                Preview enquiry
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
