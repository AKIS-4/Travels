"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import EnquiryDetailLayout from "@/components/backoffice/EnquiryDetailLayout";
import EnquiryFollowUpPanel from "@/components/backoffice/EnquiryFollowUpPanel";
import StatusBadge from "@/components/backoffice/StatusBadge";
import BookingForm from "@/components/office/BookingForm";
import { apiFetch, ApiError } from "@/lib/api";
import {
  HIRE_ENQUIRY_STATUS_OPTIONS,
  LEAD_STATUS_LABEL,
  type BackofficeLeadDetail,
} from "@/lib/backoffice";
import { tripNeedsReturnDate } from "@/lib/hire-fleet";
import {
  EMPTY_ON_CALL_BOOKING,
  validateOnCallBooking,
  type OnCallBookingInput,
} from "@/lib/on-call-bookings";
import { customerWhatsAppUrl } from "@/lib/whatsapp";

type HireKind = "rental" | "group";

const COPY: Record<
  HireKind,
  {
    listHref: string;
    listLabel: string;
    noun: string;
    booker: string;
  }
> = {
  rental: {
    listHref: "/backoffice/bookings/cabs",
    listLabel: "cab enquiries",
    noun: "Cab enquiry",
    booker: "Website cab",
  },
  group: {
    listHref: "/backoffice/bookings/group",
    listLabel: "group enquiries",
    noun: "Group enquiry",
    booker: "Website group",
  },
};

function bookingFromLead(
  lead: BackofficeLeadDetail,
  booker: string
): OnCallBookingInput {
  const rental = lead.rental;
  const tripType = rental?.trip_type || "";
  return {
    ...EMPTY_ON_CALL_BOOKING,
    client: lead.customer,
    guestPhone: lead.phone,
    guestEmail: lead.email,
    reporting: rental?.pickup || "",
    dropAddress: rental?.destination || "",
    trip: tripType,
    vehicleTypeId: rental?.vehicle_type_id ?? null,
    vehiclePackage: rental?.vehicle_label || "",
    dutyDate: rental?.departure_date || "",
    reportingTime: rental?.departure_time || "",
    closingDate: rental?.return_date || rental?.departure_date || "",
    chart: tripNeedsReturnDate(tripType) ? "return" : "duty",
    amount: Number(rental?.estimated_fare) || 0,
    remarks: rental?.notes || "",
    booker,
    reference: lead.ref,
    status: "Booked",
  };
}

export default function HireEnquiryDetailPage({ kind }: { kind: HireKind }) {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);
  const copy = COPY[kind];

  const [lead, setLead] = useState<BackofficeLeadDetail | null>(null);
  const [status, setStatus] = useState("pending");
  const [staffNotes, setStaffNotes] = useState("");
  const [booking, setBooking] = useState<OnCallBookingInput>(EMPTY_ON_CALL_BOOKING);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activityRefresh, setActivityRefresh] = useState(0);

  const load = useCallback(async () => {
    if (!Number.isFinite(id)) {
      setError("Invalid enquiry.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<BackofficeLeadDetail>(
        `/api/v1/staff/leads/${kind}/${id}`
      );
      setLead(data);
      setStatus(data.status);
      setStaffNotes(data.staff_notes || "");
      setBooking(bookingFromLead(data, copy.booker));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load enquiry.");
      setLead(null);
    } finally {
      setLoading(false);
    }
  }, [id, kind, copy.booker]);

  useEffect(() => {
    void load();
  }, [load]);

  const alreadyBooked = Boolean(lead?.office_booking_id);
  const showBookingForm = status === "booked" && !alreadyBooked;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!lead) return;
    setSaving(true);
    setError("");
    try {
      if (showBookingForm) {
        const message = validateOnCallBooking(booking);
        if (message) {
          setError(message);
          setSaving(false);
          return;
        }
        await apiFetch(`/api/v1/staff/leads/${kind}/${lead.id}/book`, {
          method: "POST",
          body: { ...booking, status: "Booked", staff_notes: staffNotes },
        });
        router.push("/backoffice/bookings/on-call");
        return;
      }
      const updated = await apiFetch<BackofficeLeadDetail>(
        `/api/v1/staff/leads/${kind}/${lead.id}`,
        {
          method: "PATCH",
          body: { status, staff_notes: staffNotes },
        }
      );
      if (status === "cancelled") {
        router.push("/backoffice/bookings/on-call");
        return;
      }
      setLead(updated);
      setStatus(updated.status);
      setStaffNotes(updated.staff_notes || "");
      setActivityRefresh((n) => n + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
        <p className="text-sm font-medium">{error || `${copy.noun} not found.`}</p>
        <Link
          href={copy.listHref}
          className="mt-4 inline-block text-sm font-semibold text-teal-800"
        >
          Back to {copy.listLabel}
        </Link>
      </div>
    );
  }

  const wa = customerWhatsAppUrl(
    lead.phone,
    [`${copy.noun} ${lead.ref}`, lead.customer, lead.summary].join("\n")
  );

  return (
    <EnquiryDetailLayout
      header={
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              href={copy.listHref}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-stone-800"
            >
              <ArrowLeft size={15} />
              Back to {copy.listLabel}
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold text-stone-900">
                {lead.ref} · {lead.customer}
              </h1>
              <StatusBadge status={lead.status} />
            </div>
            <p className="mt-1 text-sm text-stone-500">
              {copy.noun} · {new Date(lead.created_at).toLocaleString("en-IN")}
              {alreadyBooked && lead.office_booking_id ? (
                <>
                  {" · "}
                  <Link
                    href={`/backoffice/bookings/on-call/${lead.office_booking_id}`}
                    className="font-semibold text-teal-800"
                  >
                    Open duty
                  </Link>
                </>
              ) : null}
            </p>
          </div>
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 text-sm font-bold text-white hover:bg-[#1ebe5d]"
            >
              <MessageCircle size={16} /> WhatsApp
            </a>
          ) : null}
        </div>
      }
      sidebar={
        <EnquiryFollowUpPanel
          enquiryType={kind}
          enquiryId={lead.id}
          refreshKey={activityRefresh}
        />
      }
    >
      <form onSubmit={handleSave} className="space-y-5">
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </p>
        )}

        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            Request details
          </h2>
          <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-3">
            <div className="min-w-0">
              <dt className="text-xs text-stone-500">Name</dt>
              <dd className="mt-0.5 break-words text-sm font-medium text-stone-900">
                {lead.customer}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-stone-500">Phone</dt>
              <dd className="mt-0.5 break-words text-sm font-medium text-stone-900">
                {lead.phone}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-stone-500">Email</dt>
              <dd className="mt-0.5 break-words text-sm font-medium text-stone-900">
                {lead.email || "—"}
              </dd>
            </div>
            {Object.entries(lead.details || {}).map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-stone-500">{label}</dt>
                <dd className="mt-0.5 break-words text-sm font-medium text-stone-900">
                  {value === null || value === undefined || value === ""
                    ? "—"
                    : String(value)}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            Desk update
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-stone-500">Status</span>
              <select
                value={status}
                onChange={(e) => {
                  const next = e.target.value;
                  setStatus(next);
                  if (next === "booked" && !alreadyBooked) {
                    setBooking(bookingFromLead({ ...lead, status: next }, copy.booker));
                  }
                }}
                className="h-12 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
              >
                {!HIRE_ENQUIRY_STATUS_OPTIONS.includes(
                  status as (typeof HIRE_ENQUIRY_STATUS_OPTIONS)[number]
                ) && (
                  <option value={status}>
                    {LEAD_STATUS_LABEL[status] ?? status}
                  </option>
                )}
                {HIRE_ENQUIRY_STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {LEAD_STATUS_LABEL[option]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs font-medium text-stone-500">Staff notes</span>
              <textarea
                rows={4}
                value={staffNotes}
                onChange={(e) => setStaffNotes(e.target.value)}
                placeholder="Internal notes for the desk…"
                className="w-full resize-none rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 py-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving
              ? "Saving…"
              : showBookingForm
                ? "Save to on call"
                : status === "cancelled"
                  ? "Cancel enquiry"
                  : "Save enquiry"}
          </button>
        </section>

        {showBookingForm && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-stone-900">On-call booking</h2>
            <p className="text-sm text-stone-500">
              Customer, trip, dates and vehicle type come from this enquiry.
              Assign a registered plate, driver and rates, then save to On Call.
            </p>
            <BookingForm
              mode="create"
              fromEnquiry
              value={booking}
              onChange={setBooking}
              showStatus={false}
              vehicleFamily={kind === "group" ? "coach" : "cab"}
            />
          </div>
        )}
      </form>
    </EnquiryDetailLayout>
  );
}
