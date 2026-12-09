"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MessageCircle, Save } from "lucide-react";
import EnquiryDetailLayout from "@/components/backoffice/EnquiryDetailLayout";
import EnquiryFollowUpPanel from "@/components/backoffice/EnquiryFollowUpPanel";
import StatusBadge from "@/components/backoffice/StatusBadge";
import TypeBadge from "@/components/backoffice/TypeBadge";
import { apiFetch, ApiError } from "@/lib/api";
import {
  LEAD_LIST_PATH,
  LEAD_STATUS_LABEL,
  LEAD_STATUS_OPTIONS,
  LEAD_TYPE_LABEL,
  type BackofficeLeadDetail,
  type LeadType,
} from "@/lib/backoffice";
import { customerWhatsAppUrl } from "@/lib/whatsapp";

const VALID_TYPES = new Set(["ticket", "forex", "tour"]);

export default function BackofficeLeadDetailPage() {
  const params = useParams<{ type: string; id: string }>();
  const router = useRouter();
  const leadType = params.type as LeadType;
  const leadId = Number(params.id);

  const [lead, setLead] = useState<BackofficeLeadDetail | null>(null);
  const [status, setStatus] = useState("pending");
  const [staffNotes, setStaffNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [activityRefresh, setActivityRefresh] = useState(0);

  const load = useCallback(async () => {
    if (leadType === "rental") return;
    if (!VALID_TYPES.has(leadType) || !Number.isFinite(leadId)) {
      setError("Invalid lead.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<BackofficeLeadDetail>(
        `/api/v1/staff/leads/${leadType}/${leadId}`
      );
      setLead(data);
      setStatus(data.status);
      setStaffNotes(data.staff_notes || "");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load lead.");
    } finally {
      setLoading(false);
    }
  }, [leadType, leadId]);

  useEffect(() => {
    if (leadType === "rental" && Number.isFinite(leadId)) {
      router.replace(`/backoffice/bookings/cabs/${leadId}`);
    }
  }, [leadType, leadId, router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function confirmSave() {
    if (!lead) return;
    setSaving(true);
    setError("");
    try {
      const updated = await apiFetch<BackofficeLeadDetail>(
        `/api/v1/staff/leads/${lead.type}/${lead.id}`,
        {
          method: "PATCH",
          body: { status, staff_notes: staffNotes },
        }
      );
      setLead(updated);
      setStatus(updated.status);
      setStaffNotes(updated.staff_notes || "");
      setConfirmOpen(false);
      setActivityRefresh((n) => n + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-600">{error || "Lead not found."}</p>
        <button
          type="button"
          onClick={() => router.push("/backoffice/dashboard")}
          className="text-sm font-semibold text-emerald-700"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  const wa = customerWhatsAppUrl(
    lead.phone,
    [`${LEAD_TYPE_LABEL[lead.type]} ${lead.ref}`, lead.customer, lead.summary].join(
      "\n"
    )
  );
  const dirty =
    status !== lead.status || staffNotes !== (lead.staff_notes || "");

  return (
    <EnquiryDetailLayout
      header={
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              href={LEAD_LIST_PATH[lead.type]}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-stone-800"
            >
              <ArrowLeft size={15} /> {LEAD_TYPE_LABEL[lead.type]} enquiries
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold text-stone-900">
                {lead.ref}
              </h1>
              <TypeBadge type={lead.type} />
              <StatusBadge status={lead.status} />
            </div>
            <p className="mt-1 text-sm text-stone-500">
              {LEAD_TYPE_LABEL[lead.type]} ·{" "}
              {new Date(lead.created_at).toLocaleString("en-IN")}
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
          enquiryType={lead.type}
          enquiryId={lead.id}
          refreshKey={activityRefresh}
        />
      }
    >
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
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
          {lead.summary ? (
            <div className="min-w-0 sm:col-span-3">
              <dt className="text-xs text-stone-500">Summary</dt>
              <dd className="mt-0.5 text-sm text-stone-700">{lead.summary}</dd>
            </div>
          ) : null}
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
          Enquiry update
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="status"
              className="mb-1.5 block text-xs font-medium text-stone-500"
            >
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-12 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
            >
              {!LEAD_STATUS_OPTIONS.includes(
                status as (typeof LEAD_STATUS_OPTIONS)[number]
              ) && (
                <option value={status}>
                  {LEAD_STATUS_LABEL[status] ?? status}
                </option>
              )}
              {LEAD_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {LEAD_STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="staffNotes"
              className="mb-1.5 block text-xs font-medium text-stone-500"
            >
              Staff notes
            </label>
            <textarea
              id="staffNotes"
              rows={4}
              value={staffNotes}
              onChange={(e) => setStaffNotes(e.target.value)}
              placeholder="Internal notes for the desk…"
              className="w-full resize-none rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 py-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
            />
          </div>
        </div>
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={() => setConfirmOpen(true)}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-50"
        >
          <Save size={16} />
          Save changes
        </button>
      </section>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-black/45"
            aria-label="Close"
            disabled={saving}
            onClick={() => setConfirmOpen(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Confirm update?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Update {lead.ref} to{" "}
              <span className="font-semibold">
                {LEAD_STATUS_LABEL[status] ?? status}
              </span>
              . This saves to the database.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmOpen(false)}
                className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void confirmSave()}
                className="h-10 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white disabled:opacity-60"
              >
                {saving ? "Saving…" : "Yes, update"}
              </button>
            </div>
          </div>
        </div>
      )}
    </EnquiryDetailLayout>
  );
}
