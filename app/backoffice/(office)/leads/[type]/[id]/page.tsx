"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MessageCircle, Save } from "lucide-react";
import StatusBadge from "@/components/backoffice/StatusBadge";
import TypeBadge from "@/components/backoffice/TypeBadge";
import { apiFetch, ApiError } from "@/lib/api";
import {
  LEAD_STATUS_LABEL,
  LEAD_STATUS_OPTIONS,
  LEAD_TYPE_LABEL,
  type BackofficeLeadDetail,
  type LeadType,
} from "@/lib/backoffice";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const VALID_TYPES = new Set([
  "ticket",
  "rental",
  "forex",
  "import_export",
  "tour",
]);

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

  const load = useCallback(async () => {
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
          Back to inbox
        </button>
      </div>
    );
  }

  const wa = buildWhatsAppUrl(
    [`Lead ${lead.ref}`, lead.customer, lead.phone, lead.summary].join("\n")
  );
  const dirty =
    status !== lead.status || staffNotes !== (lead.staff_notes || "");

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/backoffice/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft size={15} /> Inbox
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <TypeBadge type={lead.type} />
            <StatusBadge status={lead.status} />
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            {lead.ref}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {LEAD_TYPE_LABEL[lead.type]} ·{" "}
            {new Date(lead.created_at).toLocaleString("en-IN")}
          </p>
        </div>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 text-sm font-bold text-white hover:bg-[#1ebe5d]"
        >
          <MessageCircle size={16} /> WhatsApp
        </a>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500">
          Customer
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs text-slate-400">Name</p>
            <p className="font-semibold text-slate-900">{lead.customer}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Phone</p>
            <p className="font-semibold text-slate-900">{lead.phone}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-slate-400">Email</p>
            <p className="font-semibold text-slate-900">{lead.email}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-slate-400">Summary</p>
            <p className="text-slate-700">{lead.summary}</p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500">
          Request details
        </h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          {Object.entries(lead.details || {}).map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-slate-400">{label}</dt>
              <dd className="text-sm font-medium text-slate-900">
                {value === null || value === undefined || value === ""
                  ? "—"
                  : String(value)}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500">
          Desk update
        </h2>
        <div>
          <label
            htmlFor="status"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-11 w-full max-w-xs rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-600"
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
        <div>
          <label
            htmlFor="staffNotes"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Staff notes
          </label>
          <textarea
            id="staffNotes"
            rows={5}
            value={staffNotes}
            onChange={(e) => setStaffNotes(e.target.value)}
            placeholder="Internal notes for the desk…"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-600 resize-y"
          />
        </div>
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={() => setConfirmOpen(true)}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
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
    </div>
  );
}
