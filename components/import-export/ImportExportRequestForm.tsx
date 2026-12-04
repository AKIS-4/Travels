"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  CalendarDays,
  Mail,
  MapPin,
  Package,
  Phone,
  Truck,
  User,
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
  serviceTextareaClass,
} from "@/components/ui/service-request-ui";

type Direction = "export" | "import" | "domestic";

type FormState = {
  direction: Direction;
  fromCity: string;
  toCity: string;
  goodsType: string;
  approxWeight: string;
  preferredDate: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  consent: boolean;
};

const directionTabs = [
  { value: "export" as const, label: "Export", icon: ArrowUpFromLine },
  { value: "import" as const, label: "Import", icon: ArrowDownToLine },
  { value: "domestic" as const, label: "Domestic", icon: Truck },
];

export default function ImportExportRequestForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    direction: "export",
    fromCity: "",
    toCity: "",
    goodsType: "",
    approxWeight: "",
    preferredDate: "",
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
    if (!form.fromCity.trim()) next.fromCity = "Enter origin city.";
    if (!form.toCity.trim()) next.toCity = "Enter destination city.";
    if (!form.goodsType.trim()) next.goodsType = "Describe the goods.";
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
      router.push(`/signin?next=${encodeURIComponent("/import-export")}`);
      return;
    }
    setSubmitting(true);
    try {
      const created = await apiFetch<{ id: number }>(
        "/api/v1/import-export-requests",
        {
          method: "POST",
          body: {
            direction: form.direction,
            from_city: form.fromCity.trim(),
            to_city: form.toCity.trim(),
            goods_type: form.goodsType.trim(),
            approx_weight: form.approxWeight.trim(),
            preferred_date: form.preferredDate || null,
            name: form.name.trim(),
            phone: form.phone.trim(),
            email: form.email.trim(),
            notes: form.notes.trim(),
          },
        }
      );
      setSubmittedId(created.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.push(`/signin?next=${encodeURIComponent("/import-export")}`);
        return;
      }
      setSubmitError(err instanceof ApiError ? err.message : "Submit failed.");
    } finally {
      setSubmitting(false);
    }
  }

  const directionTitle =
    form.direction === "export"
      ? "export"
      : form.direction === "import"
        ? "import"
        : "domestic cargo";

  if (submittedId !== null) {
    return (
      <ServiceSuccessCard
        requestId={submittedId}
        title="Enquiry received"
        message="Our logistics desk will review the route and contact you on WhatsApp shortly."
        actionHref="/dashboard/import-export"
        actionLabel="Track in dashboard"
        onAgain={() => {
          setSubmittedId(null);
          setForm({
            direction: form.direction,
            fromCity: "",
            toCity: "",
            goodsType: "",
            approxWeight: "",
            preferredDate: "",
            name: "",
            phone: "",
            email: "",
            notes: "",
            consent: false,
          });
        }}
      />
    );
  }

  return (
    <main className="min-h-screen bg-[var(--paper)] pt-16">
      <ServicePageHero
        eyebrow="Cargo & logistics"
        title={`${directionTitle.charAt(0).toUpperCase()}${directionTitle.slice(1)} enquiry`}
        subtitle="Tell us the route and goods. Our office will quote and coordinate — this is a request, not an instant booking."
      />

      <div className="relative z-10 -mt-10 w-full px-4 sm:px-6 lg:-mt-12 lg:px-10">
        <ServiceModeTabs
          tabs={directionTabs}
          value={form.direction}
          onChange={(direction) => update("direction", direction)}
          ariaLabel="Shipment direction"
        />

        <ServiceFormShell onSubmit={handleSubmit}>
          <fieldset>
            <SectionHeading
              step="1"
              title="Shipment details"
              subtitle="Route, goods and preferred timing."
            />
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={serviceLabelClass} htmlFor="fromCity">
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
                      placeholder="Origin city"
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.fromCity)}
                    />
                  </div>
                  {errors.fromCity && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.fromCity}</p>
                  )}
                </div>
                <div>
                  <label className={serviceLabelClass} htmlFor="toCity">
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
                      placeholder="Destination city"
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.toCity)}
                    />
                  </div>
                  {errors.toCity && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.toCity}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className={serviceLabelClass} htmlFor="goodsType">
                    Goods type
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <Package size={17} />
                    </FieldIcon>
                    <input
                      id="goodsType"
                      value={form.goodsType}
                      onChange={(e) => update("goodsType", e.target.value)}
                      placeholder="Electronics, textiles, documents…"
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.goodsType)}
                    />
                  </div>
                  {errors.goodsType && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.goodsType}</p>
                  )}
                </div>
                <div>
                  <label className={serviceLabelClass} htmlFor="approxWeight">
                    Weight / volume{" "}
                    <span className="font-normal text-stone-400">(optional)</span>
                  </label>
                  <input
                    id="approxWeight"
                    value={form.approxWeight}
                    onChange={(e) => update("approxWeight", e.target.value)}
                    placeholder="e.g. 200 kg"
                    className={`${serviceInputClass} pl-3.5`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label className={serviceLabelClass} htmlFor="preferredDate">
                    Preferred date{" "}
                    <span className="font-normal text-stone-400">(optional)</span>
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
                    />
                  </div>
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset>
            <SectionHeading
              step="2"
              title="Your contact details"
              subtitle="We’ll follow up with options on WhatsApp."
            />
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label className={serviceLabelClass} htmlFor="name">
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
                  <label className={serviceLabelClass} htmlFor="phone">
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
                  <label className={serviceLabelClass} htmlFor="email">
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
                <label className={serviceLabelClass} htmlFor="notes">
                  Notes{" "}
                  <span className="font-normal text-stone-400">(optional)</span>
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  className={serviceTextareaClass}
                  placeholder="Packaging, pickup address, urgency, etc."
                />
              </div>

              <ServiceConsentSubmit
                consentChecked={form.consent}
                onConsentChange={(checked) => update("consent", checked)}
                consentLabel="I agree to be contacted about this import/export enquiry. Submitting does not confirm a booking or charge me."
                consentError={errors.consent}
                submitError={submitError}
                submitting={submitting}
                submitLabel="Submit enquiry"
              />
            </div>
          </fieldset>
        </ServiceFormShell>
      </div>

      <div className="h-10" aria-hidden />
    </main>
  );
}
