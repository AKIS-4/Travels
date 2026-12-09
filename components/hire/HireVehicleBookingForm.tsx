"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Send } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { getToken } from "@/lib/auth";
import {
  FARE_EXCLUDED_LATER,
  FARE_INCLUDED,
  formatStartingFrom,
  isCoachKind,
  tripNeedsReturnDate,
  type HireFleetVehicle,
  type HireQuoteBreakdown,
  type HireTripSearch,
} from "@/lib/hire-fleet";
import { fieldInputClass } from "@/lib/form-field-classes";

type FormState = {
  pickup: string;
  destination: string;
  name: string;
  gender: "Male" | "Female" | "Others" | "";
  email: string;
  phone: string;
  remark: string;
  hasGst: boolean;
  gstNumber: string;
  agreePolicy: boolean;
  usePickupBilling: boolean;
  departureDate: string;
  departureTime: string;
  returnDate: string;
  passengers: string;
};

type Props = {
  vehicle: HireFleetVehicle;
  tripDefaults?: Partial<HireTripSearch>;
  quote?: HireQuoteBreakdown | null;
  quotedTotal?: number | null;
};

export default function HireVehicleBookingForm({
  vehicle,
  tripDefaults,
  quote,
  quotedTotal,
}: Props) {
  const router = useRouter();
  const tripType = tripDefaults?.tripType || "One way";
  const needsReturn = tripNeedsReturnDate(tripType);
  const total = quotedTotal ?? quote?.total ?? vehicle.startingFrom;

  const [form, setForm] = useState<FormState>({
    pickup: tripDefaults?.pickup || "",
    destination: tripDefaults?.destination || "",
    name: "",
    gender: "",
    email: "",
    phone: "",
    remark: "",
    hasGst: false,
    gstNumber: "",
    agreePolicy: true,
    usePickupBilling: true,
    departureDate: tripDefaults?.departureDate || "",
    departureTime: tripDefaults?.departureTime || "",
    returnDate: tripDefaults?.returnDate || "",
    passengers: String(
      isCoachKind(vehicle.kind)
        ? Math.max(vehicle.seats, 1)
        : Math.min(vehicle.seats, 2) || 1
    ),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedId, setSubmittedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const nextPath =
    isCoachKind(vehicle.kind)
      ? `/hire/group/${vehicle.id}`
      : `/hire/${vehicle.id}`;
  const today = useMemo(() => new Date().toISOString().split("T")[0], []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!form.pickup.trim()) next.pickup = "Enter pick-up address.";
    if (!form.destination.trim()) next.destination = "Enter drop-off address.";
    if (!form.departureDate) next.departureDate = "Select pickup date.";
    if (needsReturn && !form.returnDate)
      next.returnDate = "Select return date.";
    if (
      form.departureDate &&
      form.returnDate &&
      form.returnDate < form.departureDate
    ) {
      next.returnDate = "Return date must be on or after pickup date.";
    }
    const passengers = Number(form.passengers);
    if (
      !form.passengers ||
      !Number.isInteger(passengers) ||
      passengers < 1 ||
      passengers > vehicle.seats
    ) {
      next.passengers = `Enter passengers (1–${vehicle.seats}).`;
    }
    if (!form.departureTime) next.departureTime = "Select pickup time.";
    if (!form.name.trim()) next.name = "Enter your name.";
    if (!form.gender) next.gender = "Select gender.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = "Enter a valid email.";
    if (!/^\+?[0-9\s()-]{7,18}$/.test(form.phone.trim()))
      next.phone = "Enter a valid contact number.";
    if (!form.agreePolicy) next.agreePolicy = "Please accept the policy.";
    if (form.hasGst && form.gstNumber.trim().length < 5)
      next.gstNumber = "Enter GST number.";
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (!getToken()) {
      router.push(`/signin?next=${encodeURIComponent(nextPath)}`);
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiFetch<{ id: number }>("/api/v1/hire-requests", {
        method: "POST",
        body: {
          vehicle_type_id: vehicle.id,
          trip_type: tripType,
          passengers: Number(form.passengers) || 1,
          pickup: form.pickup.trim(),
          destination: form.destination.trim(),
          departure_date: form.departureDate,
          departure_time: form.departureTime,
          return_date: needsReturn && form.returnDate ? form.returnDate : null,
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          gender: form.gender,
          has_gst: form.hasGst,
          gst_number: form.hasGst ? form.gstNumber.trim() : "",
          use_pickup_billing: form.usePickupBilling,
          estimated_fare: total > 0 ? total : null,
          notes: form.remark.trim(),
        },
      });
      setSubmittedId(created.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.push(`/signin?next=${encodeURIComponent(nextPath)}`);
        return;
      }
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : "Could not submit your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = fieldInputClass;
  const labelClass = "mb-1.5 block text-sm font-semibold text-stone-700";

  if (submittedId !== null) {
    return (
      <div className="rounded-2xl border border-[var(--brand)]/20 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto text-[var(--brand)]" size={36} />
        <p className="mt-3 text-sm font-bold uppercase tracking-widest text-[var(--brand)]">
          Request #{submittedId}
        </p>
        <h3 className="mt-2 font-display text-2xl font-semibold text-[var(--ink)]">
          Booking request received
        </h3>
        <p className="mt-2 text-sm text-stone-600">
          Our desk has your request for {vehicle.name}. We’ll contact you on
          WhatsApp shortly.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/dashboard/requests"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-deep)]"
          >
            My requests
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-stone-100 pb-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--brand)]">
                Booking
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--ink)]">
                Trip Details
              </h2>
            </div>
            <p className="text-sm font-medium text-stone-500">
              {vehicle.name}
              <span className="mx-1.5 text-stone-300">·</span>
              {tripType}
            </p>
          </div>

          <div className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Pick-up Address</span>
                <input
                  value={form.pickup}
                  onChange={(e) => update("pickup", e.target.value)}
                  className={inputClass}
                />
                {errors.pickup && (
                  <p className="mt-1 text-xs text-red-600">{errors.pickup}</p>
                )}
              </label>

              <label className="block">
                <span className={labelClass}>Drop-off Address</span>
                <input
                  value={form.destination}
                  onChange={(e) => update("destination", e.target.value)}
                  className={inputClass}
                />
                {errors.destination && (
                  <p className="mt-1 text-xs text-red-600">{errors.destination}</p>
                )}
              </label>
            </div>

            <div
              className={`grid gap-5 sm:grid-cols-2 ${
                needsReturn ? "lg:grid-cols-4" : "lg:grid-cols-3"
              }`}
            >
              <label className="block">
                <span className={labelClass}>Pickup date</span>
                <input
                  type="date"
                  min={today}
                  value={form.departureDate}
                  onChange={(e) => update("departureDate", e.target.value)}
                  className={inputClass}
                  aria-invalid={Boolean(errors.departureDate)}
                />
                {errors.departureDate && (
                  <p className="mt-1 text-xs text-red-600">{errors.departureDate}</p>
                )}
              </label>
              {needsReturn && (
                <label className="block">
                  <span className={labelClass}>Return date</span>
                  <input
                    type="date"
                    min={form.departureDate || today}
                    value={form.returnDate}
                    onChange={(e) => update("returnDate", e.target.value)}
                    className={inputClass}
                    aria-invalid={Boolean(errors.returnDate)}
                  />
                  {errors.returnDate && (
                    <p className="mt-1 text-xs text-red-600">{errors.returnDate}</p>
                  )}
                </label>
              )}
              <label className="block">
                <span className={labelClass}>Pickup time</span>
                <input
                  type="time"
                  value={form.departureTime}
                  onChange={(e) => update("departureTime", e.target.value)}
                  className={inputClass}
                  aria-invalid={Boolean(errors.departureTime)}
                />
                {errors.departureTime && (
                  <p className="mt-1 text-xs text-red-600">{errors.departureTime}</p>
                )}
              </label>
              <label className="block">
                <span className={labelClass}>Passengers</span>
                <input
                  type="number"
                  min={1}
                  max={vehicle.seats}
                  value={form.passengers}
                  onChange={(e) => update("passengers", e.target.value)}
                  className={inputClass}
                  aria-invalid={Boolean(errors.passengers)}
                />
                {errors.passengers && (
                  <p className="mt-1 text-xs text-red-600">{errors.passengers}</p>
                )}
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Name</span>
                <input
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  className={inputClass}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                )}
              </label>

              <fieldset>
                <legend className={labelClass}>Gender</legend>
                <div className="flex h-12 flex-wrap items-center gap-4">
                  {(["Male", "Female", "Others"] as const).map((option) => (
                    <label
                      key={option}
                      className="inline-flex items-center gap-2 text-sm text-stone-700"
                    >
                      <input
                        type="radio"
                        name="gender"
                        checked={form.gender === option}
                        onChange={() => update("gender", option)}
                        className="h-4 w-4 accent-[var(--brand)]"
                      />
                      {option}
                    </label>
                  ))}
                </div>
                {errors.gender && (
                  <p className="mt-1 text-xs text-red-600">{errors.gender}</p>
                )}
              </fieldset>

              <label className="block">
                <span className={labelClass}>Email</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  className={inputClass}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                )}
              </label>

              <label className="block">
                <span className={labelClass}>Contact No</span>
                <div className="flex overflow-hidden rounded-xl border-2 border-stone-300 bg-[var(--paper)] focus-within:border-[var(--brand)] focus-within:bg-white focus-within:ring-2 focus-within:ring-[var(--brand)]/20">
                  <span className="inline-flex items-center border-r border-stone-300 bg-white/70 px-3 text-sm text-stone-700">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    className="h-12 min-w-0 flex-1 border-0 bg-transparent px-3 text-sm outline-none"
                    placeholder="Enter phone number"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                )}
              </label>
            </div>

            <label className="block">
              <span className={labelClass}>
                Remark{" "}
                <span className="font-normal text-stone-400">(optional)</span>
              </span>
              <input
                value={form.remark}
                onChange={(e) => update("remark", e.target.value)}
                className={inputClass}
              />
            </label>

            <div className="space-y-3 border-t border-stone-100 pt-5">
              <label className="flex items-start gap-2.5 text-sm text-stone-700">
                <input
                  type="checkbox"
                  checked={form.hasGst}
                  onChange={(e) => update("hasGst", e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--brand)]"
                />
                I have a GST number (optional)
              </label>
              {form.hasGst && (
                <input
                  value={form.gstNumber}
                  onChange={(e) => update("gstNumber", e.target.value)}
                  placeholder="GSTIN"
                  className={inputClass}
                />
              )}
              {errors.gstNumber && (
                <p className="text-xs text-red-600">{errors.gstNumber}</p>
              )}

              <label className="flex items-start gap-2.5 text-sm text-stone-700">
                <input
                  type="checkbox"
                  checked={form.usePickupBilling}
                  onChange={(e) => update("usePickupBilling", e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--brand)]"
                />
                Use pickup location as billing address
              </label>

              <label className="flex items-start gap-2.5 text-sm text-stone-700">
                <input
                  type="checkbox"
                  checked={form.agreePolicy}
                  onChange={(e) => update("agreePolicy", e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--brand)]"
                />
                <span>
                  By proceeding, I agree to Anand Travels Privacy Policy and
                  Terms of Service.
                </span>
              </label>
              {errors.agreePolicy && (
                <p className="text-xs text-red-600">{errors.agreePolicy}</p>
              )}
            </div>

            {submitError && (
              <p className="text-sm text-red-600">{submitError}</p>
            )}
          </div>
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
              Calculated now
            </p>
            <p className="mt-1 font-display text-3xl font-semibold text-[var(--ink)]">
              {total > 0 ? `₹ ${formatStartingFrom(total)}` : "On request"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-stone-500">
              Distance, duration and related fare only. Parking, extra km,
              waiting and permits are added later if they apply.
            </p>

            {(quote?.estimatedKm || quote?.durationText) && (
              <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg border border-stone-100 bg-stone-50 px-2.5 py-2">
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                    Distance
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[var(--ink)]">
                    ~{quote.estimatedKm} km
                  </dd>
                </div>
                <div className="rounded-lg border border-stone-100 bg-stone-50 px-2.5 py-2">
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                    Duration
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[var(--ink)]">
                    {quote.durationText || "—"}
                  </dd>
                </div>
              </dl>
            )}

            <div className="mt-4 rounded-xl border border-stone-100 bg-stone-50/80 p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                Fare breakup
              </p>
              {quote?.lineItems && quote.lineItems.length > 0 ? (
                <dl className="mt-2.5 space-y-2 text-sm">
                  {quote.lineItems.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-start justify-between gap-3"
                    >
                      <dt className="text-stone-600">{item.label}</dt>
                      <dd className="shrink-0 font-semibold text-[var(--ink)]">
                        ₹ {formatStartingFrom(item.amount)}
                      </dd>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-3 border-t border-stone-200 pt-2">
                    <dt className="font-semibold text-[var(--ink)]">
                      Calculated now
                    </dt>
                    <dd className="font-bold text-[var(--ink)]">
                      ₹ {formatStartingFrom(total)}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-2 text-sm text-stone-500">
                  Search a route first to see distance, duration and fare.
                </p>
              )}
            </div>

            <div className="mt-4 space-y-3 text-[11px] leading-relaxed">
              <div>
                <p className="font-semibold uppercase tracking-wide text-stone-500">
                  Included
                </p>
                <p className="mt-1 text-stone-600">{FARE_INCLUDED.join(" · ")}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wide text-stone-500">
                  Added later if they apply
                </p>
                <p className="mt-1 text-stone-600">
                  {FARE_EXCLUDED_LATER.join(" · ")}
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] text-sm font-bold text-white transition hover:bg-[var(--brand-deep)] disabled:opacity-60"
            >
              <Send size={16} />
              {submitting
                ? "Submitting…"
                : total > 0
                  ? `Submit request · ₹ ${formatStartingFrom(total)}`
                  : "Submit request"}
            </button>
            <p className="mt-2 text-center text-[11px] text-stone-500">
              No payment now — desk confirms the final fare on WhatsApp.
            </p>
          </div>
        </aside>
      </div>
    </form>
  );
}
