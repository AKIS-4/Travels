"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import BookingForm from "@/components/office/BookingForm";
import { ApiError } from "@/lib/api";
import {
  EMPTY_ON_CALL_BOOKING,
  createOnCallBooking,
  validateOnCallBooking,
  type OnCallBookingInput,
} from "@/lib/on-call-bookings";

export default function NewOnCallBookingPage() {
  const router = useRouter();
  const [form, setForm] = useState<OnCallBookingInput>(EMPTY_ON_CALL_BOOKING);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const message = validateOnCallBooking(form);
    if (message) {
      setError(message);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const created = await createOnCallBooking({
        ...form,
        bookingNo: form.bookingNo.trim(),
      });
      router.push(`/backoffice/bookings/on-call/${created.id}`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create booking."
      );
      setSaving(false);
    }
  }

  return (
    <div className="w-full">
      <div className="mb-5">
        <Link
          href="/backoffice/bookings/on-call"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
        >
          <ArrowLeft size={14} />
          Back to on call
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          New booking
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </p>
        )}
        <BookingForm mode="create" value={form} onChange={setForm} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link
            href="/backoffice/bookings/on-call"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold text-stone-700"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Add booking"}
          </button>
        </div>
      </form>
    </div>
  );
}
