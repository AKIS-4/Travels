"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BusFront,
  CalendarDays,
  CheckCircle2,
  Hash,
  Mail,
  MapPin,
  Phone,
  Send,
  TrainFront,
  User,
  Users,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { cn } from "@/lib/utils";

type Mode = "train" | "bus";

type FormState = {
  mode: Mode;
  fromCity: string;
  toCity: string;
  journeyDate: string;
  classOrType: string;
  passengers: string;
  trainNumber: string;
  trainName: string;
  boardingAt: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  consent: boolean;
};

const modeTabs: { mode: Mode; label: string; icon: typeof TrainFront }[] = [
  { mode: "train", label: "Trains", icon: TrainFront },
  { mode: "bus", label: "Buses", icon: BusFront },
];

const trainClasses = [
  "1A",
  "2A",
  "3A",
  "CC",
  "SL",
  "2S",
  "3E",
  "EC",
  "EV",
  "Flexible",
];

function FieldIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400">
      {children}
    </span>
  );
}

function SectionHeading({
  step,
  title,
  subtitle,
}: {
  step: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] font-display text-sm font-semibold text-[var(--brand-deep)]">
        {step}
      </span>
      <div>
        <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
          {title}
        </h2>
        <p className="mt-1 text-sm text-stone-500">{subtitle}</p>
      </div>
    </div>
  );
}

export default function BookingRequestForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode");
  const initialMode: Mode =
    modeParam === "buses" || modeParam === "bus" ? "bus" : "train";

  const [form, setForm] = useState<FormState>({
    mode: initialMode,
    fromCity: searchParams.get("from") ?? "",
    toCity: searchParams.get("to") ?? "",
    journeyDate: searchParams.get("date") ?? "",
    classOrType: "",
    passengers: "",
    trainNumber: "",
    trainName: "",
    boardingAt: "",
    name: "",
    phone: "",
    email: "",
    notes: "",
    consent: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedId, setSubmittedId] = useState<number | null>(null);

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

  function setMode(mode: Mode) {
    setForm((current) => ({
      ...current,
      mode,
      classOrType: "",
      trainNumber: mode === "train" ? current.trainNumber : "",
      trainName: mode === "train" ? current.trainName : "",
      boardingAt: current.boardingAt,
    }));
    const params = new URLSearchParams(searchParams.toString());
    params.set("mode", mode === "bus" ? "buses" : "trains");
    router.replace(`/booking?${params.toString()}`, { scroll: false });
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!form.fromCity.trim()) next.fromCity = "Enter origin city or station.";
    if (!form.toCity.trim()) next.toCity = "Enter destination.";
    if (!form.journeyDate) next.journeyDate = "Select journey date.";
    if (form.mode === "train" && !form.classOrType)
      next.classOrType = "Select a preferred class.";
    const passengers = Number(form.passengers);
    if (!form.passengers || !Number.isInteger(passengers) || passengers < 1)
      next.passengers = "Enter number of passengers.";
    if (form.mode === "bus" && !form.boardingAt.trim())
      next.boardingAt = "Enter the bus stand or boarding point.";
    if (!form.name.trim()) next.name = "Enter your full name.";
    if (!/^\+?[0-9\s()-]{7,18}$/.test(form.phone.trim()))
      next.phone = "Enter a valid phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = "Enter a valid email address.";
    if (!form.consent) next.consent = "Please agree before submitting.";
    return next;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }

    if (!getToken()) {
      router.push(`/signin?next=${encodeURIComponent("/booking")}`);
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiFetch<{ id: number }>("/api/v1/ticket-requests", {
        method: "POST",
        body: {
          mode: form.mode,
          from_city: form.fromCity.trim(),
          to_city: form.toCity.trim(),
          journey_date: form.journeyDate,
          class_or_type: form.mode === "train" ? form.classOrType : "MSRTC",
          passengers: Number(form.passengers) || 1,
          train_number: form.mode === "train" ? form.trainNumber.trim() : "",
          train_name: form.mode === "train" ? form.trainName.trim() : "",
          boarding_at: form.boardingAt.trim(),
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          notes: form.notes.trim(),
        },
      });
      setSubmittedId(created.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.push(`/signin?next=${encodeURIComponent("/booking")}`);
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

  const inputClass =
    "w-full h-12 rounded-xl border-2 border-stone-300 bg-[var(--paper)] pl-10 pr-3.5 text-sm text-[var(--ink)] placeholder:text-stone-400 outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20";
  const selectClass =
    "w-full h-12 rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20";
  const textareaClass =
    "w-full resize-y rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 py-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20";
  const labelClass = "mb-2 block text-sm font-semibold text-stone-700";

  if (submittedId !== null) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--paper)] px-4 pb-16 pt-16">
        <section className="w-full max-w-xl border border-stone-200 bg-white p-8 text-center shadow-sm sm:rounded-2xl sm:p-12">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--brand-soft)]">
            <CheckCircle2 className="text-[var(--brand)]" size={34} />
          </span>
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-[var(--brand)]">
            Request #{submittedId} · Pending
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)]">
            Thanks, {form.name.split(" ")[0]}.
          </h1>
          <p className="mt-3 leading-relaxed text-stone-600">
            Your {form.mode} request from {form.fromCity} to {form.toCity} on{" "}
            {form.journeyDate} is with our booking desk. We’ll contact you on
            WhatsApp shortly.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/dashboard/tickets"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--brand)] px-6 text-sm font-bold text-white transition-colors hover:bg-[var(--brand-deep)]"
            >
              Track in dashboard
            </Link>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmittedId(null);
              setForm((current) => ({
                ...current,
                fromCity: "",
                toCity: "",
                journeyDate: "",
                trainNumber: "",
                trainName: "",
                boardingAt: "",
                notes: "",
                consent: false,
              }));
            }}
            className="mt-4 text-sm font-semibold text-stone-500 hover:text-stone-800"
          >
            Submit another request
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--paper)] pt-16">
      <section className="bg-[var(--brand-deep)] px-4 pb-14 pt-8 text-center sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">
        <p className="mb-1.5 text-xs font-bold uppercase tracking-widest text-white/55">
          Ticket booking
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Book {form.mode === "train" ? "train" : "MSRTC bus"} tickets
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-white/65 sm:text-base">
          Request online — our desk confirms on WhatsApp and books officially.
        </p>
      </section>

      <div className="relative z-10 -mt-10 w-full px-4 sm:px-6 lg:-mt-12 lg:px-10">
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="Travel mode"
            className="flex w-fit gap-1 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-[0_8px_28px_rgba(28,25,23,0.12)]"
          >
            {modeTabs.map(({ mode, label, icon: Icon }) => {
              const active = form.mode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(mode)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition",
                    active
                      ? "bg-[var(--brand)] text-white shadow-sm"
                      : "text-stone-600 hover:bg-stone-50 hover:text-[var(--ink)]"
                  )}
                >
                  <Icon size={18} strokeWidth={1.85} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-5 w-full overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-[0_18px_50px_rgba(28,25,23,0.06)]"
        >
          <div className="space-y-8 p-5 sm:p-8 lg:p-10">
            <fieldset>
              <SectionHeading
                step="1"
                title="Journey details"
                subtitle={
                  form.mode === "train"
                    ? "Route, date, class and train preference."
                    : "MSRTC route, date, passengers and boarding point."
                }
              />
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fromCity" className={labelClass}>
                      From
                    </label>
                    <div className="relative">
                      <FieldIcon>
                        <MapPin size={17} />
                      </FieldIcon>
                      <input
                        id="fromCity"
                        value={form.fromCity}
                        onChange={(e) => update("fromCity", e.target.value)}
                        placeholder={
                          form.mode === "bus" ? "City or bus stand" : "City or station"
                        }
                        className={inputClass}
                        aria-invalid={Boolean(errors.fromCity)}
                      />
                    </div>
                    {errors.fromCity && (
                      <p className="mt-1.5 text-sm text-red-600">{errors.fromCity}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="toCity" className={labelClass}>
                      To
                    </label>
                    <div className="relative">
                      <FieldIcon>
                        <MapPin size={17} />
                      </FieldIcon>
                      <input
                        id="toCity"
                        value={form.toCity}
                        onChange={(e) => update("toCity", e.target.value)}
                        placeholder={
                          form.mode === "bus" ? "City or bus stand" : "City or station"
                        }
                        className={inputClass}
                        aria-invalid={Boolean(errors.toCity)}
                      />
                    </div>
                    {errors.toCity && (
                      <p className="mt-1.5 text-sm text-red-600">{errors.toCity}</p>
                    )}
                  </div>
                </div>

                <div
                  className={cn(
                    "grid grid-cols-1 gap-5",
                    form.mode === "train" ? "sm:grid-cols-3" : "sm:grid-cols-2"
                  )}
                >
                  <div>
                    <label htmlFor="journeyDate" className={labelClass}>
                      Journey date
                    </label>
                    <div className="relative">
                      <FieldIcon>
                        <CalendarDays size={17} />
                      </FieldIcon>
                      <input
                        id="journeyDate"
                        type="date"
                        min={today}
                        value={form.journeyDate}
                        onChange={(e) => update("journeyDate", e.target.value)}
                        className={inputClass}
                        aria-invalid={Boolean(errors.journeyDate)}
                      />
                    </div>
                    {errors.journeyDate && (
                      <p className="mt-1.5 text-sm text-red-600">{errors.journeyDate}</p>
                    )}
                  </div>

                  {form.mode === "train" && (
                    <div>
                      <label htmlFor="classOrType" className={labelClass}>
                        Preferred class
                      </label>
                      <select
                        id="classOrType"
                        value={form.classOrType}
                        onChange={(e) => update("classOrType", e.target.value)}
                        className={selectClass}
                        aria-invalid={Boolean(errors.classOrType)}
                      >
                        <option value="">Select class</option>
                        {trainClasses.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                      {errors.classOrType && (
                        <p className="mt-1.5 text-sm text-red-600">
                          {errors.classOrType}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label htmlFor="passengers" className={labelClass}>
                      Passengers
                    </label>
                    <div className="relative">
                      <FieldIcon>
                        <Users size={17} />
                      </FieldIcon>
                      <input
                        id="passengers"
                        type="number"
                        min={1}
                        max={20}
                        value={form.passengers}
                        onChange={(e) => update("passengers", e.target.value)}
                        placeholder="Enter count"
                        className={inputClass}
                        aria-invalid={Boolean(errors.passengers)}
                      />
                    </div>
                    {errors.passengers && (
                      <p className="mt-1.5 text-sm text-red-600">{errors.passengers}</p>
                    )}
                  </div>

                  {form.mode === "bus" && (
                    <div>
                      <label htmlFor="boardingAt" className={labelClass}>
                        Boarding at
                      </label>
                      <div className="relative">
                        <FieldIcon>
                          <MapPin size={17} />
                        </FieldIcon>
                        <input
                          id="boardingAt"
                          value={form.boardingAt}
                          onChange={(e) => update("boardingAt", e.target.value)}
                          placeholder="Bus stand or boarding point"
                          className={inputClass}
                          aria-required
                          aria-invalid={Boolean(errors.boardingAt)}
                        />
                      </div>
                      {errors.boardingAt && (
                        <p className="mt-1.5 text-sm text-red-600">{errors.boardingAt}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {form.mode === "train" && (
                <div className="mt-6 rounded-2xl border-2 border-[var(--brand)]/20 bg-[var(--brand-soft)]/50 p-5 sm:p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--brand)] text-white">
                      <TrainFront size={18} />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[var(--brand-deep)]">
                        Train preference
                      </h3>
                      <p className="text-xs text-stone-500">
                        Optional — helps our desk check the right service faster.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div>
                      <label htmlFor="trainNumber" className={labelClass}>
                        Train number{" "}
                        <span className="font-normal text-stone-400">(optional)</span>
                      </label>
                      <div className="relative">
                        <FieldIcon>
                          <Hash size={17} />
                        </FieldIcon>
                        <input
                          id="trainNumber"
                          value={form.trainNumber}
                          onChange={(e) => update("trainNumber", e.target.value)}
                          placeholder="e.g. 12124"
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="trainName" className={labelClass}>
                        Train name{" "}
                        <span className="font-normal text-stone-400">(optional)</span>
                      </label>
                      <div className="relative">
                        <FieldIcon>
                          <TrainFront size={17} />
                        </FieldIcon>
                        <input
                          id="trainName"
                          value={form.trainName}
                          onChange={(e) => update("trainName", e.target.value)}
                          placeholder="e.g. Deccan Queen"
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="boardingAt" className={labelClass}>
                        Boarding at{" "}
                        <span className="font-normal text-stone-400">(optional)</span>
                      </label>
                      <div className="relative">
                        <FieldIcon>
                          <MapPin size={17} />
                        </FieldIcon>
                        <input
                          id="boardingAt"
                          value={form.boardingAt}
                          onChange={(e) => update("boardingAt", e.target.value)}
                          placeholder="Station name or code"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </fieldset>

            <fieldset>
              <SectionHeading
                step="2"
                title="Your contact details"
                subtitle="We’ll use these to confirm options on WhatsApp."
              />
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div>
                    <label htmlFor="name" className={labelClass}>
                      Full name
                    </label>
                    <div className="relative">
                      <FieldIcon>
                        <User size={17} />
                      </FieldIcon>
                      <input
                        id="name"
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        className={inputClass}
                        aria-invalid={Boolean(errors.name)}
                      />
                    </div>
                    {errors.name && (
                      <p className="mt-1.5 text-sm text-red-600">{errors.name}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="phone" className={labelClass}>
                      Phone / WhatsApp
                    </label>
                    <div className="relative">
                      <FieldIcon>
                        <Phone size={17} />
                      </FieldIcon>
                      <input
                        id="phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => update("phone", e.target.value)}
                        placeholder="Enter phone number"
                        className={inputClass}
                        aria-invalid={Boolean(errors.phone)}
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1.5 text-sm text-red-600">{errors.phone}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="email" className={labelClass}>
                      Email
                    </label>
                    <div className="relative">
                      <FieldIcon>
                        <Mail size={17} />
                      </FieldIcon>
                      <input
                        id="email"
                        type="email"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        className={inputClass}
                        aria-invalid={Boolean(errors.email)}
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1.5 text-sm text-red-600">{errors.email}</p>
                    )}
                  </div>
                </div>
                <div>
                  <label htmlFor="notes" className={labelClass}>
                    Notes{" "}
                    <span className="font-normal text-stone-400">(optional)</span>
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => update("notes", e.target.value)}
                    placeholder={
                      form.mode === "train"
                        ? "Berth preference, senior citizen, quota, or anything else we should know."
                        : "Preferred departure time, seat preference, or anything else we should know."
                    }
                    className={textareaClass}
                  />
                </div>

                <div className="pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-3">
                    <input
                      id="consent"
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => update("consent", e.target.checked)}
                      className="h-4 w-4 shrink-0 rounded border-stone-300 accent-[var(--brand)]"
                    />
                    <span className="whitespace-nowrap text-sm text-stone-600">
                      I agree to be contacted by phone or WhatsApp about this ticket
                      request. Submitting does not confirm a ticket or charge me.
                    </span>
                  </label>
                  {errors.consent && (
                    <p className="mt-2 text-sm text-red-600">{errors.consent}</p>
                  )}
                  {submitError && (
                    <p className="mt-3 text-sm text-red-600">{submitError}</p>
                  )}
                  <div className="mt-4 flex justify-center">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-12 min-w-[240px] items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-8 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[var(--brand-deep)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Send size={17} />
                      {submitting ? "Submitting…" : "Submit booking request"}
                    </button>
                  </div>
                </div>
              </div>
            </fieldset>
          </div>
        </form>
      </div>

      <div className="h-10" aria-hidden />
    </main>
  );
}
