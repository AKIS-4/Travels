"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IndianRupee, Mail, Phone, User } from "lucide-react";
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

const currencies = ["INR", "USD", "EUR", "GBP", "AED", "AUD", "CAD", "SGD", "JPY"];

type FormState = {
  fromCurrency: string;
  toCurrency: string;
  amount: string;
  purpose: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  consent: boolean;
};

export default function ForexRequestForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    fromCurrency: "",
    toCurrency: "",
    amount: "",
    purpose: "",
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
    if (!form.fromCurrency) next.fromCurrency = "Select from currency.";
    if (!form.toCurrency) next.toCurrency = "Select to currency.";
    if (form.fromCurrency && form.toCurrency && form.fromCurrency === form.toCurrency)
      next.toCurrency = "Choose a different currency pair.";
    if (!form.amount || Number(form.amount) <= 0) next.amount = "Enter a valid amount.";
    if (!form.purpose) next.purpose = "Select a purpose.";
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
      router.push(`/signin?next=${encodeURIComponent("/forex")}`);
      return;
    }
    setSubmitting(true);
    try {
      const created = await apiFetch<{ id: number }>("/api/v1/forex-requests", {
        method: "POST",
        body: {
          from_currency: form.fromCurrency,
          to_currency: form.toCurrency,
          amount: Number(form.amount),
          purpose: form.purpose,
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
        router.push(`/signin?next=${encodeURIComponent("/forex")}`);
        return;
      }
      setSubmitError(err instanceof ApiError ? err.message : "Submit failed.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId !== null) {
    return (
      <ServiceSuccessCard
        requestId={submittedId}
        title="Enquiry received"
        message="Our desk will share the applicable exchange rate and contact you on WhatsApp shortly."
        actionHref="/dashboard/forex"
        actionLabel="Track in dashboard"
        onAgain={() => {
          setSubmittedId(null);
          setForm({
            fromCurrency: "",
            toCurrency: "",
            amount: "",
            purpose: "",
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
        compact
        eyebrow="Currency exchange"
        title="Forex enquiry"
        subtitle="Request foreign currency for travel. Final rate is confirmed by our office — this does not lock a rate or charge you."
      />

      <div className="w-full px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <ServiceFormShell onSubmit={handleSubmit} className="mt-0">
          <fieldset>
            <SectionHeading
              step="1"
              title="Exchange details"
              subtitle="Currency pair, amount and purpose."
            />
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={serviceLabelClass} htmlFor="fromCurrency">
                    From currency
                  </label>
                  <select
                    id="fromCurrency"
                    value={form.fromCurrency}
                    onChange={(e) => update("fromCurrency", e.target.value)}
                    className={serviceSelectClass}
                    aria-invalid={Boolean(errors.fromCurrency)}
                  >
                    <option value="">Select</option>
                    {currencies.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  {errors.fromCurrency && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.fromCurrency}</p>
                  )}
                </div>
                <div>
                  <label className={serviceLabelClass} htmlFor="toCurrency">
                    To currency
                  </label>
                  <select
                    id="toCurrency"
                    value={form.toCurrency}
                    onChange={(e) => update("toCurrency", e.target.value)}
                    className={serviceSelectClass}
                    aria-invalid={Boolean(errors.toCurrency)}
                  >
                    <option value="">Select</option>
                    {currencies.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  {errors.toCurrency && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.toCurrency}</p>
                  )}
                </div>
                <div>
                  <label className={serviceLabelClass} htmlFor="amount">
                    Amount{form.fromCurrency ? ` (${form.fromCurrency})` : ""}
                  </label>
                  <div className="relative">
                    <FieldIcon>
                      <IndianRupee size={17} />
                    </FieldIcon>
                    <input
                      id="amount"
                      type="number"
                      min="1"
                      step="0.01"
                      value={form.amount}
                      onChange={(e) => update("amount", e.target.value)}
                      placeholder="Enter amount"
                      className={serviceInputClass}
                      aria-invalid={Boolean(errors.amount)}
                    />
                  </div>
                  {errors.amount && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.amount}</p>
                  )}
                </div>
                <div>
                  <label className={serviceLabelClass} htmlFor="purpose">
                    Purpose
                  </label>
                  <select
                    id="purpose"
                    value={form.purpose}
                    onChange={(e) => update("purpose", e.target.value)}
                    className={serviceSelectClass}
                    aria-invalid={Boolean(errors.purpose)}
                  >
                    <option value="">Select purpose</option>
                    <option>Travel</option>
                    <option>Education</option>
                    <option>Medical</option>
                    <option>Business</option>
                    <option>Other</option>
                  </select>
                  {errors.purpose && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.purpose}</p>
                  )}
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset>
            <SectionHeading
              step="2"
              title="Your contact details"
              subtitle="We’ll confirm the rate on WhatsApp."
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
                  placeholder="Branch preference, pickup notes, etc."
                />
              </div>

              <ServiceConsentSubmit
                consentChecked={form.consent}
                onConsentChange={(checked) => update("consent", checked)}
                consentLabel="I agree to be contacted about this forex enquiry. Submitting does not confirm a rate or charge me."
                consentError={errors.consent}
                submitError={submitError}
                submitting={submitting}
                submitLabel="Submit forex enquiry"
              />
            </div>
          </fieldset>
        </ServiceFormShell>
      </div>

      <div className="h-10" aria-hidden />
    </main>
  );
}
