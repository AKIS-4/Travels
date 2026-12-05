"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Send,
  Snowflake,
  User,
  Users,
} from "lucide-react";
import { formatInr, type DailyBusService } from "@/lib/daily-buses";
import { cn } from "@/lib/utils";

type Props = {
  bus: DailyBusService;
  from?: string;
  to?: string;
  date?: string;
};

export default function DailyBusDetailClient({ bus, from, to, date }: Props) {
  const backHref = useMemo(() => {
    const params = new URLSearchParams({ mode: "daily", searched: "1" });
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (date) params.set("date", date);
    return `/hire?${params.toString()}`;
  }, [from, to, date]);

  const [passengers, setPassengers] = useState("1");
  const [boardingAt, setBoardingAt] = useState(bus.boarding);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewDone, setPreviewDone] = useState(false);

  const count = Number(passengers) || 0;
  const total = count > 0 ? count * bus.price : 0;

  const inputClass =
    "h-11 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3 text-sm outline-none transition placeholder:text-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20";
  const labelClass = "mb-1.5 block text-sm font-semibold text-stone-700";

  function submitPreview(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    const n = Number(passengers);
    if (!Number.isInteger(n) || n < 1 || n > 20)
      next.passengers = "Enter passengers (1–20).";
    if (!boardingAt.trim()) next.boardingAt = "Enter boarding point.";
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
          href={backHref}
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to daily buses
        </Link>
        <section className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm sm:p-12">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--brand-soft)]">
            <CheckCircle2 className="text-[var(--brand)]" size={34} />
          </span>
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-[var(--brand)]">
            UI preview
          </p>
          <h1 className="font-display text-2xl font-semibold text-[var(--ink)]">
            Daily ticket form ready
          </h1>
          <p className="mt-3 text-stone-600">
            Not sent yet. After reviews we will wire seats, payment and desk
            alerts.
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
        href={backHref}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to daily buses
      </Link>

      <section className="overflow-hidden rounded-2xl border-2 border-slate-300 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.1)]">
        <div className="grid lg:grid-cols-[1fr_1.05fr]">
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
            <p className="mt-2 text-sm text-slate-500">{bus.service}</p>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Depart
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {bus.departureTime}
                </p>
                <p className="mt-1 text-xs text-slate-500">{bus.boarding}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Arrive
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {bus.arrivalTime}
                </p>
                <p className="mt-1 text-xs text-slate-500">{bus.dropping}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                <Clock3 size={12} />
                {bus.duration}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                <Users size={12} />
                {bus.seatsLeft} seats left
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                <MapPin size={12} />
                {bus.fromCity} → {bus.toCity}
              </span>
            </div>

            <ul className="mt-5 space-y-1.5">
              {bus.amenities.map((a) => (
                <li
                  key={a}
                  className="flex items-center gap-2 text-sm text-slate-600"
                >
                  <Check size={14} className="text-teal-700" />
                  {a}
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50/80 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-800/70">
                Fare / seat
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                ₹ {formatInr(bus.price)}
              </p>
            </div>
          </div>

          <form onSubmit={submitPreview} className="space-y-4 p-6 lg:p-8">
            <h2 className="text-lg font-semibold text-slate-900">
              Ticket enquiry
            </h2>
            <p className="text-sm text-slate-500">
              {date ? `Travel date ${date} · ` : ""}
              UI preview — not booked until we wire the desk.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Passengers</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={passengers}
                  onChange={(e) => setPassengers(e.target.value)}
                  className={inputClass}
                />
                {errors.passengers && (
                  <p className="mt-1 text-xs text-red-600">{errors.passengers}</p>
                )}
              </label>
              <label className="block">
                <span className={labelClass}>Boarding at</span>
                <input
                  value={boardingAt}
                  onChange={(e) => setBoardingAt(e.target.value)}
                  className={inputClass}
                />
                {errors.boardingAt && (
                  <p className="mt-1 text-xs text-red-600">{errors.boardingAt}</p>
                )}
              </label>
            </div>

            {count > 0 && (
              <p className="text-sm font-medium text-slate-700">
                Estimate: ₹ {formatInr(total)}{" "}
                <span className="font-normal text-slate-500">
                  ({count} × ₹ {formatInr(bus.price)})
                </span>
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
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
                Notes{" "}
                <span className="font-normal text-stone-400">(optional)</span>
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Seat preference, ladies seat…"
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
                I agree to be contacted about this daily bus ticket. Preview
                only.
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
      </section>
    </div>
  );
}
