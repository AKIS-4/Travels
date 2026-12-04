"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  deleteOnCallBooking,
  filterOnCallBookings,
  loadOnCallBookings,
  valueOrDash,
  type OnCallBooking,
} from "@/lib/on-call-bookings";

function BookingTable({
  title,
  rows,
  onOpen,
  onEdit,
  onDelete,
}: {
  title: string;
  rows: OnCallBooking[];
  onOpen: (row: OnCallBooking) => void;
  onEdit: (row: OnCallBooking) => void;
  onDelete: (row: OnCallBooking) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div className="border-b border-stone-200 bg-stone-50 px-4 py-3">
        <h2 className="text-sm font-semibold text-stone-900">{title}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1180px] border-collapse text-left text-[12px]">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50 text-[10px] font-semibold uppercase tracking-[0.06em] text-stone-500">
              {[
                "#DS No",
                "Date & time",
                "Client",
                "Guest",
                "Reporting",
                "Trip",
                "Veh / package",
                "Rates",
                "Veh no",
                "Driver",
                "Status",
                "Location",
                "",
              ].map((label) => (
                <th
                  key={label || "actions"}
                  className="whitespace-nowrap px-3 py-2.5 font-semibold"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={13}
                  className="px-4 py-12 text-center text-sm text-stone-500"
                >
                  No bookings in this chart for the selected filters.
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={row.id}
                  role="link"
                  tabIndex={0}
                  onClick={() => onOpen(row)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onOpen(row);
                    }
                  }}
                  className={cn(
                    "cursor-pointer border-b border-stone-100 align-top last:border-b-0 hover:bg-teal-50/40",
                    index % 2 === 1 ? "bg-stone-50/60" : "bg-white"
                  )}
                >
                  <td className="px-3 py-2.5 font-semibold text-stone-900">
                    {valueOrDash(row.dsNo || row.bookingNo)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-stone-700">
                    {valueOrDash(row.dateTime)}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-stone-900">
                    {valueOrDash(row.client)}
                  </td>
                  <td className="px-3 py-2.5 text-stone-700">
                    <div>{valueOrDash(row.guest)}</div>
                    <div className="text-stone-500">{row.guestPhone || ""}</div>
                  </td>
                  <td className="px-3 py-2.5 text-stone-700">
                    {valueOrDash(row.reporting)}
                  </td>
                  <td className="px-3 py-2.5 text-stone-700">
                    {valueOrDash(row.trip)}
                  </td>
                  <td className="px-3 py-2.5 text-stone-700">
                    <div>{valueOrDash(row.vehiclePackage)}</div>
                    <div className="text-stone-500">
                      {row.packageLabel ? `Package: ${row.packageLabel}` : ""}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-stone-700">
                    <div>Fix: {row.fixRate}</div>
                    <div>Km: {row.kmRate}</div>
                    <div>Hr: {row.hrRate}</div>
                    <div>Adv: {row.advance}</div>
                  </td>
                  <td className="px-3 py-2.5 text-stone-700">
                    <div className="font-medium">{valueOrDash(row.vehNo)}</div>
                    <div className="text-stone-500">{row.vehOwner || ""}</div>
                  </td>
                  <td className="px-3 py-2.5 text-stone-700">
                    <div>{valueOrDash(row.driver)}</div>
                    <div className="text-stone-500">{row.driverPhone || ""}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-flex rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-900">
                      {valueOrDash(row.status)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-stone-700">
                    {valueOrDash(row.location)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="inline-flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(row);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-teal-50 hover:text-teal-800"
                        aria-label={`Edit ${row.bookingNo}`}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(row);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-rose-50 hover:text-rose-700"
                        aria-label={`Delete ${row.bookingNo}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function OnCallBookingsPage() {
  const router = useRouter();
  const [items, setItems] = useState<OnCallBooking[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingNo, setBookingNo] = useState("");
  const [text, setText] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [applied, setApplied] = useState({
    bookingNo: "",
    text: "",
    fromDate: "",
    toDate: "",
  });
  const [pendingDelete, setPendingDelete] = useState<OnCallBooking | null>(
    null
  );

  async function refreshItems() {
    try {
      setItems(await loadOnCallBookings());
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load bookings."
      );
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await loadOnCallBookings();
        if (!cancelled) setItems(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load bookings."
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () => filterOnCallBookings(items, applied),
    [applied, items]
  );

  const dutyRows = filtered.filter((item) => item.chart === "duty");
  const returnRows = filtered.filter((item) => item.chart === "return");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setApplied({ bookingNo, text, fromDate, toDate });
  }

  async function handleRefresh() {
    setBookingNo("");
    setText("");
    setFromDate("");
    setToDate("");
    setApplied({ bookingNo: "", text: "", fromDate: "", toDate: "" });
    await refreshItems();
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await deleteOnCallBooking(pendingDelete.id);
      setItems(await loadOnCallBookings());
      setPendingDelete(null);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to delete booking."
      );
    }
  }

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800/70">
            Bookings
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900 sm:text-[1.75rem]">
            On call
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {dutyRows.length} duty · {returnRows.length} return
          </p>
        </div>
        <Link
          href="/backoffice/bookings/on-call/new"
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
        >
          <Plus size={16} />
          Add booking
        </Link>
      </div>

      <form
        onSubmit={handleSearch}
        className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
      >
        <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-stone-200 px-4 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          <label className="block min-w-0 flex-1 space-y-1.5">
            <span className="text-xs font-medium text-stone-500">
              Search booking no
            </span>
            <input
              value={bookingNo}
              onChange={(e) => setBookingNo(e.target.value)}
              className="h-10 w-full rounded-xl border border-stone-200 px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10"
              placeholder="BK-1001"
            />
          </label>
          <label className="block min-w-0 flex-1 space-y-1.5">
            <span className="text-xs font-medium text-stone-500">
              Search text
            </span>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="h-10 w-full rounded-xl border border-stone-200 px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10"
              placeholder="Client, guest, vehicle…"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">From</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-10 rounded-xl border border-stone-200 px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-stone-500">To</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-10 rounded-xl border border-stone-200 px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10"
            />
          </label>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
          >
            <Search size={14} />
            Search
          </button>
        </div>
      </form>

      <BookingTable
        title="Duty chart"
        rows={dutyRows}
        onOpen={(row) => router.push(`/backoffice/bookings/on-call/${row.id}`)}
        onEdit={(row) =>
          router.push(`/backoffice/bookings/on-call/${row.id}?edit=1`)
        }
        onDelete={setPendingDelete}
      />
      <BookingTable
        title="Return chart"
        rows={returnRows}
        onOpen={(row) => router.push(`/backoffice/bookings/on-call/${row.id}`)}
        onEdit={(row) =>
          router.push(`/backoffice/bookings/on-call/${row.id}?edit=1`)
        }
        onDelete={setPendingDelete}
      />

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-5 shadow-lg">
            <h3 className="text-lg font-semibold text-stone-900">
              Delete booking?
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Remove {pendingDelete.bookingNo || pendingDelete.dsNo}. This cannot
              be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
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
