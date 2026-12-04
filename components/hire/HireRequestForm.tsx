"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bus,
  CalendarDays,
  Car,
  Clock3,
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
  ServiceModeTabs,
  ServicePageHero,
  ServiceSuccessCard,
  serviceInputClass,
  serviceLabelClass,
  serviceSelectClass,
  serviceTextareaClass,
} from "@/components/ui/service-request-ui";

type FormState = {
  vehicle: "Car" | "Bus";
  vehicleVariant: string;
  tripType: string;
  passengers: string;
  pickup: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  returnDate: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  consent: boolean;
};

const vehicleTabs = [
  { value: "Car" as const, label: "Cars", icon: Car },
  { value: "Bus" as const, label: "Buses", icon: Bus },
];

const vehicleVariants = {
  Car: ["Sedan", "SUV / MUV", "Premium SUV"],
  Bus: ["Mini Bus · 8–20 seats", "Coach · 21–35 seats", "Large Coach · 36–50 seats"],
};

export default function HireRequestForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    vehicle: "Car",
    vehicleVariant: "",
    tripType: "",
    passengers: "",
    pickup: "",
    destination: "",
    departureDate: "",
    departureTime: "",
    returnDate: "",
    name: "",
    phone: "",
    email: "",
    notes: "",
    consent: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedId, setSubmittedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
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

  function setVehicle(vehicle: "Car" | "Bus") {
    setForm((current) => ({
      ...current,
      vehicle,
      vehicleVariant: "",
    }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!form.vehicleVariant) next.vehicleVariant = "Select a vehicle type.";
    if (!form.tripType) next.tripType = "Select a trip type.";
    if (!form.passengers || Number(form.passengers) < 1)
      next.passengers = "Enter number of passengers.";
    if (!form.pickup.trim()) next.pickup = "Enter the pickup location.";
    if (!form.destination.trim()) next.destination = "Enter the destination.";
    if (!form.departureDate) next.departureDate = "Select a departure date.";
    if (!form.departureTime) next.departureTime = "Select a pickup time.";
    if (form.tripType === "Round trip" && !form.returnDate)
      next.returnDate = "Select a return date.";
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
      router.push(`/signin?next=${encodeURIComponent("/hire")}`);
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiFetch<{ id: number }>("/api/v1/hire-requests", {
        method: "POST",
        body: {
          vehicle: form.vehicle,
          vehicle_variant: form.vehicleVariant,
          trip_type: form.tripType,
          passengers: Number(form.passengers) || 1,
          pickup: form.pickup.trim(),
          destination: form.destination.trim(),
          departure_date: form.departureDate,
          departure_time: form.departureTime,
          return_date:
            form.tripType === "Round trip" && form.returnDate
              ? form.returnDate
              : null,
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
        router.push(`/signin?next=${encodeURIComponent("/hire")}`);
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

  if (submittedId !== null) {
    return (
      <ServiceSuccessCard
        requestId={submittedId}
        title={`Thank you, ${form.name.split(" ")[0]}.`}
        message={`Your ${form.vehicleVariant.toLowerCase()} request from ${form.pickup} to ${form.destination} is with our hire desk. We’ll contact you on WhatsApp shortly.`}
        actionHref="/dashboard/requests"
        actionLabel="View my requests"
      />
    );
  }

  return (
    <main className="min-h-screen bg-[var(--paper)] pt-16">
      <ServicePageHero
        eyebrow="Private vehicle hire"
        title={`Hire ${form.vehicle === "Car" ? "a car" : "a bus"}`}
        subtitle="Airport transfers, local travel, outstation journeys and group trips — request online, confirm on WhatsApp."
      />

      <div className="relative z-10 -mt-10 w-full px-4 sm:px-6 lg:-mt-12 lg:px-10">
        <ServiceModeTabs
          tabs={vehicleTabs}
          value={form.vehicle}
          onChange={setVehicle}
          ariaLabel="Vehicle type"
        />

        <ServiceFormShell onSubmit={handleSubmit}>
          <fieldset>
            <SectionHeading
              step="1"
              title="Trip details"
              subtitle="Route, timing and the vehicle you need."
            />
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="pickup" className={serviceLabelClass}>
                    Pickup location
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <MapPin size={17} />
                    </FieldIcon>
                    <input
                      id="pickup"
                      value={form.pickup}
                      onChange={(e) => update("pickup", e.target.value)}
                      placeholder="Area, landmark or address"
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.pickup)}
                    />
                  </div>
                  {errors.pickup && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.pickup}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="destination" className={serviceLabelClass}>
                    Destination
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <MapPin size={17} />
                    </FieldIcon>
                    <input
                      id="destination"
                      value={form.destination}
                      onChange={(e) => update("destination", e.target.value)}
                      placeholder="City, venue or address"
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.destination)}
                    />
                  </div>
                  {errors.destination && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.destination}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label htmlFor="vehicleVariant" className={serviceLabelClass}>
                    {form.vehicle} type
                  </label>
                  <select
                    id="vehicleVariant"
                    value={form.vehicleVariant}
                    onChange={(e) => update("vehicleVariant", e.target.value)}
                    className={serviceSelectClass}
                    aria-invalid={Boolean(errors.vehicleVariant)}
                  >
                    <option value="">Select type</option>
                    {vehicleVariants[form.vehicle].map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                  {errors.vehicleVariant && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.vehicleVariant}</p>
                  )}
                </div>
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
                    <option value="">Select trip type</option>
                    <option>One way</option>
                    <option>Round trip</option>
                    <option>Local / hourly</option>
                    <option>Multi-city</option>
                  </select>
                  {errors.tripType && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.tripType}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="passengers" className={serviceLabelClass}>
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
                      max={100}
                      value={form.passengers}
                      onChange={(e) => update("passengers", e.target.value)}
                      placeholder="Enter count"
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.passengers)}
                    />
                  </div>
                  {errors.passengers && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.passengers}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label htmlFor="departureDate" className={serviceLabelClass}>
                    Departure date
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <CalendarDays size={17} />
                    </FieldIcon>
                    <input
                      id="departureDate"
                      type="date"
                      min={today}
                      value={form.departureDate}
                      onChange={(e) => update("departureDate", e.target.value)}
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.departureDate)}
                    />
                  </div>
                  {errors.departureDate && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.departureDate}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="departureTime" className={serviceLabelClass}>
                    Pickup time
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <Clock3 size={17} />
                    </FieldIcon>
                    <input
                      id="departureTime"
                      type="time"
                      value={form.departureTime}
                      onChange={(e) => update("departureTime", e.target.value)}
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.departureTime)}
                    />
                  </div>
                  {errors.departureTime && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.departureTime}</p>
                  )}
                </div>
                {form.tripType === "Round trip" && (
                  <div>
                    <label htmlFor="returnDate" className={serviceLabelClass}>
                      Return date
                    </label>
                    <div className="relative">
                      <FieldIcon>
                        <CalendarDays size={17} />
                      </FieldIcon>
                      <input
                        id="returnDate"
                        type="date"
                        min={form.departureDate || today}
                        value={form.returnDate}
                        onChange={(e) => update("returnDate", e.target.value)}
                        className={serviceInputClass}
                        aria-invalid={Boolean(errors.returnDate)}
                      />
                    </div>
                    {errors.returnDate && (
                      <p className="mt-1.5 text-sm text-red-600">{errors.returnDate}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </fieldset>

          <fieldset>
            <SectionHeading
              step="2"
              title="Your contact details"
              subtitle="We’ll use these to share your quote on WhatsApp."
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
                      type="tel"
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
                  placeholder="Luggage, child seat, stops or vehicle preferences"
                  className={serviceTextareaClass}
                />
              </div>

              <ServiceConsentSubmit
                consentChecked={form.consent}
                onConsentChange={(checked) => update("consent", checked)}
                consentLabel="I agree to be contacted about this hire request. Submitting does not confirm a booking or charge me."
                consentError={errors.consent}
                submitError={submitError}
                submitting={submitting}
                submitLabel="Request a quote"
              />
            </div>
          </fieldset>
        </ServiceFormShell>
      </div>

      <div className="h-10" aria-hidden />
    </main>
  );
}
