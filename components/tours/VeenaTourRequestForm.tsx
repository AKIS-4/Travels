"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  User,
  Users,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { getToken } from "@/lib/auth";
import {
  FieldIcon,
  SectionHeading,
  ServiceConsentSubmit,
  ServiceFormShell,
  ServicePageHero,
  ServiceSuccessCard,
  serviceInputClass,
  serviceLabelClass,
  serviceSelectClass,
  serviceTextareaClass,
} from "@/components/ui/service-request-ui";

type FormState = {
  destination: string;
  departureCity: string;
  preferredDate: string;
  numberOfDays: string;
  tripType: string;
  travelers: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  consent: boolean;
};

const tripTypes = [
  "Leisure / Family",
  "Honeymoon",
  "Group / Friends",
  "Business / Corporate",
  "Pilgrimage",
  "Any / Flexible",
];

export default function VeenaTourRequestForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    destination: "",
    departureCity: "",
    preferredDate: "",
    numberOfDays: "",
    tripType: "",
    travelers: "",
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
    setForm((c) => ({ ...c, [key]: value }));
    setErrors((c) => {
      if (!c[key]) return c;
      const next = { ...c };
      delete next[key];
      return next;
    });
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!form.destination.trim()) next.destination = "Enter where you want to go.";
    if (!form.tripType) next.tripType = "Select a trip type.";
    if (!form.preferredDate) next.preferredDate = "Select a preferred start date.";
    const days = Number(form.numberOfDays);
    if (
      !form.numberOfDays ||
      !Number.isInteger(days) ||
      days < 1
    ) {
      next.numberOfDays = "Enter number of days (1 or more).";
    }
    if (!form.travelers || Number(form.travelers) < 1)
      next.travelers = "Enter number of travelers.";
    if (!form.name.trim()) next.name = "Enter your full name.";
    if (!/^\+?[0-9\s()-]{7,18}$/.test(form.phone.trim()))
      next.phone = "Enter a valid phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = "Enter a valid email.";
    if (!form.consent) next.consent = "Please agree before submitting.";
    return next;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError("");
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }
    if (!getToken()) {
      router.push(`/signin?next=${encodeURIComponent("/tours")}`);
      return;
    }
    setSubmitting(true);
    try {
      const created = await apiFetch<{ id: number }>("/api/v1/tour-requests", {
        method: "POST",
        body: {
          destination: form.destination.trim(),
          departure_city: form.departureCity.trim(),
          preferred_date: form.preferredDate || null,
          number_of_days: Number(form.numberOfDays),
          trip_type: form.tripType,
          travelers: Number(form.travelers) || 1,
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
        router.push(`/signin?next=${encodeURIComponent("/tours")}`);
        return;
      }
      setSubmitError(
        err instanceof ApiError ? err.message : "Could not submit. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId !== null) {
    return (
      <ServiceSuccessCard
        requestId={submittedId}
        title={`Thanks, ${form.name.split(" ")[0]}.`}
        message={`Your Veena World enquiry for ${form.destination} is with our desk. We’ll contact you on WhatsApp shortly.`}
        actionHref="/dashboard/tours"
        actionLabel="Track in dashboard"
        onAgain={() => {
          setSubmittedId(null);
          setForm({
            destination: "",
            departureCity: "",
            preferredDate: "",
            numberOfDays: "",
            tripType: "",
            travelers: "",
            name: "",
            phone: "",
            email: "",
            notes: "",
            consent: false,
          });
        }}
        againLabel="Submit another enquiry"
      />
    );
  }

  return (
    <main className="min-h-screen bg-[var(--paper)] pt-16">
      <ServicePageHero
        compact
        eyebrow="Veena World Tours"
        title="Veena World Tours Enquiry"
        subtitle="Share your destination, start date and trip length — our desk checks Veena World options and follows up on WhatsApp."
      />

      <div className="w-full px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <ServiceFormShell onSubmit={handleSubmit} className="mt-0">
          <fieldset>
            <SectionHeading
              step="1"
              title="Trip details"
              subtitle="Destination, start date, number of days and travelers."
            />
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="destination" className={serviceLabelClass}>
                    Where do you want to go?
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <MapPin size={17} />
                    </FieldIcon>
                    <input
                      id="destination"
                      value={form.destination}
                      onChange={(e) => update("destination", e.target.value)}
                      placeholder="Kashmir, Kerala, Europe…"
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.destination)}
                    />
                  </div>
                  {errors.destination && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.destination}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="departureCity" className={serviceLabelClass}>
                    Travelling from{" "}
                    <span className="font-normal text-stone-400">(optional)</span>
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <MapPin size={17} />
                    </FieldIcon>
                    <input
                      id="departureCity"
                      value={form.departureCity}
                      onChange={(e) => update("departureCity", e.target.value)}
                      placeholder="Pune, Mumbai…"
                      className={serviceInputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="tripType" className={serviceLabelClass}>
                    Trip type
                  </label>
                  <select
                    id="tripType"
                    value={form.tripType}
                    onChange={(e) => update("tripType", e.target.value)}
                    className={serviceSelectClass}
                    aria-invalid={Boolean(errors.tripType)}
                  >
                    <option value="">Select type</option>
                    {tripTypes.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  {errors.tripType && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.tripType}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="preferredDate" className={serviceLabelClass}>
                    Start date
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <CalendarDays size={17} />
                    </FieldIcon>
                    <input
                      id="preferredDate"
                      type="date"
                      min={today}
                      value={form.preferredDate}
                      onChange={(e) => update("preferredDate", e.target.value)}
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.preferredDate)}
                    />
                  </div>
                  {errors.preferredDate && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.preferredDate}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="numberOfDays" className={serviceLabelClass}>
                    Number of days
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <CalendarDays size={17} />
                    </FieldIcon>
                    <input
                      id="numberOfDays"
                      type="number"
                      min={1}
                      max={365}
                      step={1}
                      value={form.numberOfDays}
                      onChange={(e) => update("numberOfDays", e.target.value)}
                      placeholder="e.g. 5"
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.numberOfDays)}
                    />
                  </div>
                  {errors.numberOfDays && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.numberOfDays}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="travelers" className={serviceLabelClass}>
                    Travelers
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <Users size={17} />
                    </FieldIcon>
                    <input
                      id="travelers"
                      type="number"
                      min={1}
                      max={50}
                      value={form.travelers}
                      onChange={(e) => update("travelers", e.target.value)}
                      placeholder="Enter count"
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.travelers)}
                    />
                  </div>
                  {errors.travelers && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.travelers}</p>
                  )}
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset>
            <SectionHeading
              step="2"
              title="Your contact details"
              subtitle="We’ll confirm packages on WhatsApp."
            />
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label htmlFor="name" className={serviceLabelClass}>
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
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.name)}
                    />
                  </div>
                  {errors.name && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.name}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="phone" className={serviceLabelClass}>
                    Phone / WhatsApp
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <Phone size={17} />
                    </FieldIcon>
                    <input
                      id="phone"
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value)}
                      placeholder="Enter phone number"
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.phone)}
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.phone}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="email" className={serviceLabelClass}>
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
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.email)}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>
              </div>
              <div>
                <label htmlFor="notes" className={serviceLabelClass}>
                  Notes{" "}
                  <span className="font-normal text-stone-400">(optional)</span>
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  placeholder="Budget, hotel preference, kids ages, special requests…"
                  className={serviceTextareaClass}
                />
              </div>

              <ServiceConsentSubmit
                consentChecked={form.consent}
                onConsentChange={(checked) => update("consent", checked)}
                consentLabel="I agree to be contacted about this Veena World tour enquiry. Submitting does not confirm a booking."
                consentError={errors.consent}
                submitError={submitError}
                submitting={submitting}
                submitLabel="Submit tour enquiry"
              />
            </div>
          </fieldset>
        </ServiceFormShell>
      </div>

      <div className="h-10" aria-hidden />
    </main>
  );
}
