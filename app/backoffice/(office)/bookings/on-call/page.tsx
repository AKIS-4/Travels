"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  ON_CALL_STATUSES,
  filterOnCallBookings,
  formatDutyWhen,
  loadOnCallBookings,
  valueOrDash,
  type OnCallBooking,
} from "@/lib/on-call-bookings";
import { vehicleFamilyOf, type VehicleFamily } from "@/lib/vehicle-types";

type JourneyFilter = "all" | "duty" | "return";
type StatusFilter = "all" | "Booked" | "Closed" | "Cancelled";
type FamilyFilter = "all" | VehicleFamily;

type PanelFilters = {
  journey: JourneyFilter;
  family: FamilyFilter;
  status: StatusFilter;
};

const EMPTY_PANEL: PanelFilters = {
  journey: "all",
  family: "all",
  status: "all",
};

function journeyLabel(chart: string) {
  return chart === "return" ? "Return" : "One way";
}

function countActiveFilters(filters: PanelFilters) {
  let n = 0;
  if (filters.journey !== "all") n += 1;
  if (filters.family !== "all") n += 1;
  if (filters.status !== "all") n += 1;
  return n;
}

function BookingTable({
  rows,
  onOpen,
}: {
  rows: OnCallBooking[];
  onOpen: (row: OnCallBooking) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-collapse text-left text-[12px]">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50 text-[10px] font-semibold uppercase tracking-[0.06em] text-stone-500">
              {[
                "Booking no",
                "Journey",
                "Date & time",
                "Customer",
                "Mobile",
                "Reporting",
                "Trip",
                "Veh / package",
                "Rates",
                "Veh no",
                "Driver",
                "Status",
              ].map((label) => (
                <th
                  key={label}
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
                  colSpan={12}
                  className="px-4 py-12 text-center text-sm text-stone-500"
                >
                  No bookings in this list for the selected filters.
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
                    {valueOrDash(row.bookingNo)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-stone-700">
                    {journeyLabel(row.chart)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-stone-700">
                    {valueOrDash(formatDutyWhen(row.dutyDate, row.reportingTime))}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-stone-900">
                    {valueOrDash(row.client)}
                  </td>
                  <td className="px-3 py-2.5 text-stone-700">
                    {valueOrDash(row.guestPhone)}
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
  const [panelOpen, setPanelOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<PanelFilters>(EMPTY_PANEL);
  const [filters, setFilters] = useState<PanelFilters>(EMPTY_PANEL);
  const [applied, setApplied] = useState({
    bookingNo: "",
    text: "",
    fromDate: "",
    toDate: "",
  });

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

  useEffect(() => {
    if (!panelOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setPanelOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panelOpen]);

  const filtered = useMemo(
    () => filterOnCallBookings(items, applied),
    [applied, items]
  );

  const listed = filtered.filter((item) => {
    if (filters.journey !== "all" && item.chart !== filters.journey) return false;
    if (filters.status !== "all" && item.status !== filters.status) return false;
    if (
      filters.family !== "all" &&
      vehicleFamilyOf(item.vehicleKind) !== filters.family
    ) {
      return false;
    }
    return true;
  });

  const activeFilterCount = countActiveFilters(filters);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setApplied({ bookingNo, text, fromDate, toDate });
  }

  function openFilters() {
    if (panelOpen) {
      setPanelOpen(false);
      return;
    }
    setDraftFilters(filters);
    setPanelOpen(true);
  }

  function applyFilters() {
    setFilters(draftFilters);
    setPanelOpen(false);
  }

  function clearFilters() {
    setDraftFilters(EMPTY_PANEL);
    setFilters(EMPTY_PANEL);
    setPanelOpen(false);
  }

  function removeFilter(key: keyof PanelFilters) {
    setFilters((prev) => ({ ...prev, [key]: "all" }));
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
            {listed.length} booking{listed.length === 1 ? "" : "s"}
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
        className="flex flex-wrap items-end gap-2 rounded-2xl border border-stone-200 bg-white px-3 py-2.5 shadow-sm"
      >
        <label className="block w-36 space-y-1">
          <span className="text-[11px] font-medium text-stone-500">
            Booking no
          </span>
          <input
            value={bookingNo}
            onChange={(e) => setBookingNo(e.target.value)}
            placeholder="BK-0001"
            className="h-10 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-2.5 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
          />
        </label>
        <label className="block min-w-[12rem] flex-1 space-y-1">
          <span className="text-[11px] font-medium text-stone-500">Search</span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Name, vehicle, driver"
            className="h-10 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-2.5 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-stone-500">From</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-10 rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-2 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-stone-500">To</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-10 rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-2 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
          />
        </label>
        <button
          type="submit"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-800 px-3 text-sm font-semibold text-white hover:bg-teal-900"
        >
          <Search size={14} />
          Search
        </button>
        <div className="relative">
          <button
            type="button"
            onClick={openFilters}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold transition",
              activeFilterCount > 0 || panelOpen
                ? "border-teal-800 bg-teal-50 text-teal-900"
                : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
            )}
          >
            <SlidersHorizontal size={14} />
            Filters
            {activeFilterCount > 0 ? (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-800 px-1.5 text-[11px] font-bold text-white">
                {activeFilterCount}
              </span>
            ) : null}
          </button>

          {panelOpen ? (
            <>
              <button
                type="button"
                aria-label="Close filters"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setPanelOpen(false)}
              />
              <div className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-[18.5rem] rounded-xl border border-stone-200 bg-white p-3 shadow-lg">
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-sm font-semibold text-stone-900">Filters</p>
                  <button
                    type="button"
                    onClick={() => setPanelOpen(false)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="space-y-3">
                  <FilterRow label="Journey">
                    {(
                      [
                        { value: "all", label: "All" },
                        { value: "duty", label: "One way" },
                        { value: "return", label: "Return" },
                      ] as const
                    ).map((option) => (
                      <FilterChip
                        key={option.value}
                        label={option.label}
                        active={draftFilters.journey === option.value}
                        onClick={() =>
                          setDraftFilters((prev) => ({
                            ...prev,
                            journey: option.value,
                          }))
                        }
                      />
                    ))}
                  </FilterRow>

                  <FilterRow label="Cab / coach">
                    {(
                      [
                        { value: "all", label: "All" },
                        { value: "cab", label: "Cab" },
                        { value: "coach", label: "Coach" },
                      ] as const
                    ).map((option) => (
                      <FilterChip
                        key={option.value}
                        label={option.label}
                        active={draftFilters.family === option.value}
                        onClick={() =>
                          setDraftFilters((prev) => ({
                            ...prev,
                            family: option.value,
                          }))
                        }
                      />
                    ))}
                  </FilterRow>

                  <FilterRow label="Status">
                    {(
                      [
                        { value: "all", label: "All" },
                        ...ON_CALL_STATUSES.map((option) => ({
                          value: option,
                          label: option,
                        })),
                      ] as const
                    ).map((option) => (
                      <FilterChip
                        key={option.value}
                        label={option.label}
                        active={draftFilters.status === option.value}
                        onClick={() =>
                          setDraftFilters((prev) => ({
                            ...prev,
                            status: option.value,
                          }))
                        }
                      />
                    ))}
                  </FilterRow>
                </div>

                <div className="mt-3 flex gap-2 border-t border-stone-100 pt-3">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="h-8 flex-1 rounded-lg border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={applyFilters}
                    className="h-8 flex-1 rounded-lg bg-teal-800 text-xs font-semibold text-white hover:bg-teal-900"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </form>

      {activeFilterCount > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {filters.journey !== "all" ? (
            <button
              type="button"
              onClick={() => removeFilter("journey")}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              Journey: {filters.journey === "return" ? "Return" : "One way"}
              <X size={12} />
            </button>
          ) : null}
          {filters.family !== "all" ? (
            <button
              type="button"
              onClick={() => removeFilter("family")}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              {filters.family === "cab" ? "Cab" : "Coach"}
              <X size={12} />
            </button>
          ) : null}
          {filters.status !== "all" ? (
            <button
              type="button"
              onClick={() => removeFilter("status")}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              {filters.status}
              <X size={12} />
            </button>
          ) : null}
          <button
            type="button"
            onClick={clearFilters}
            className="h-8 px-2 text-xs font-semibold text-teal-800 hover:underline"
          >
            Clear all
          </button>
        </div>
      ) : null}

      <BookingTable
        rows={listed}
        onOpen={(row) => router.push(`/backoffice/bookings/on-call/${row.id}`)}
      />
    </div>
  );
}

function FilterRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-[11px] font-medium text-stone-500">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-7 rounded-md border px-2.5 text-xs font-semibold transition",
        active
          ? "border-teal-800 bg-teal-800 text-white"
          : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
      )}
    >
      {label}
    </button>
  );
}
