"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Printer } from "lucide-react";
import BookingForm from "@/components/office/BookingForm";
import { ApiError } from "@/lib/api";
import {
  BOOKING_PRINT_DUMMY_URL,
  deleteOnCallBooking,
  getOnCallBookingById,
  updateOnCallBooking,
  validateOnCallBooking,
  type OnCallBooking,
  type OnCallBookingInput,
} from "@/lib/on-call-bookings";

export default function OnCallBookingDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = Number(params.id);
  const [item, setItem] = useState<OnCallBooking | null>(null);
  const [draft, setDraft] = useState<OnCallBookingInput | null>(null);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState(false);
  const [showPrint, setShowPrint] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const found = Number.isFinite(id)
          ? await getOnCallBookingById(id)
          : undefined;
        if (!cancelled) {
          setItem(found ?? null);
          if (found) {
            const { id: _id, ...rest } = found;
            setDraft(rest);
            if (searchParams.get("edit") === "1") setEditing(true);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load booking."
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, searchParams]);

  async function handleSave() {
    if (!item || !draft) return;
    const message = validateOnCallBooking(draft);
    if (message) {
      setError(message);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await updateOnCallBooking(item.id, {
        ...draft,
        bookingNo: draft.bookingNo.trim(),
      });
      if (updated) {
        setItem(updated);
        const { id: _id, ...rest } = updated;
        setDraft(rest);
        setEditing(false);
      }
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to update booking."
      );
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!item) return;
    try {
      await deleteOnCallBooking(item.id);
      router.push("/backoffice/bookings/on-call");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to delete booking."
      );
      setPendingDelete(false);
    }
  }

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  if (!item || !draft) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm font-medium text-stone-800">Booking not found.</p>
        <button
          type="button"
          onClick={() => router.push("/backoffice/bookings/on-call")}
          className="mt-4 text-sm font-semibold text-teal-800"
        >
          Back to on call
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/backoffice/bookings/on-call"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
          >
            <ArrowLeft size={14} />
            Back to on call
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
            {item.bookingNo || `Booking #${item.id}`}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {item.client || "No client"}
            {item.guestPhone ? ` · ${item.guestPhone}` : ""} ·{" "}
            {item.chart === "return" ? "Return journey" : "One way journey"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!editing ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="h-10 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
            >
              Edit
            </button>
          ) : null}
          {editing ? (
            <>
              <button
                type="button"
                onClick={() => {
                  const { id: _id, ...rest } = item;
                  setDraft(rest);
                  setEditing(false);
                }}
                className="h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="h-10 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
              >
                {saving ? "Saving…" : "Update booking"}
              </button>
            </>
          ) : null}
          <button
            type="button"
            onClick={() => setShowPrint(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-stone-200 px-4 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            <Printer size={14} />
            Print
          </button>
          <button
            type="button"
            onClick={() => setPendingDelete(true)}
            className="h-10 rounded-xl border border-rose-200 px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50"
          >
            Delete
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}

      <BookingForm
        mode={editing ? "edit" : "view"}
        includeClosing
        bookingId={item.id}
        value={draft}
        onChange={setDraft}
      />

      {showPrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-5 shadow-lg">
            <h3 className="text-lg font-semibold text-stone-900">
              Print preview
            </h3>
            <p className="mt-1 text-sm text-stone-500">
              Dummy slip image for now — replace with real print URL later.
            </p>
            <div className="mt-4 overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BOOKING_PRINT_DUMMY_URL}
                alt="Duty slip print preview"
                className="h-auto w-full"
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPrint(false)}
                className="h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold"
              >
                Close
              </button>
              <a
                href={BOOKING_PRINT_DUMMY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
              >
                Open image
              </a>
            </div>
          </div>
        </div>
      )}

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-5 shadow-lg">
            <h3 className="text-lg font-semibold text-stone-900">
              Delete booking?
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Remove {item.bookingNo}. This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(false)}
                className="h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="h-10 rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
