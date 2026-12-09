"use client";

import { useEffect, useMemo, useState } from "react";
import MasterFkSelect from "@/components/office/MasterFkSelect";
import { loadEmployees } from "@/lib/employees";
import { loadLedgers } from "@/lib/ledgers";
import {
  BOOKING_TRIP_TYPES,
  ON_CALL_STATUSES,
  calcKmDelta,
  valueOrDash,
  type OnCallBookingInput,
} from "@/lib/on-call-bookings";
import { loadPackageTypes } from "@/lib/package-types";
import { loadRatePackages, type RatePackage } from "@/lib/rate-master";
import { cn } from "@/lib/utils";
import {
  loadRegisteredVehicles,
  type RegisteredVehicle,
} from "@/lib/vehicle-register";
import {
  loadVehicleTypes,
  vehicleFamilyOf,
  type VehicleFamily,
  type VehicleType,
} from "@/lib/vehicle-types";

import { fieldInputClass as inputClass } from "@/lib/form-field-classes";
type Props = {
  value: OnCallBookingInput;
  mode: "view" | "edit" | "create";
  onChange?: (next: OnCallBookingInput) => void;
  /** When false, status is controlled elsewhere (e.g. group enquiry → book). */
  showStatus?: boolean;
  statusOptions?: readonly string[];
  /**
   * Lock types and plates to cabs or coaches.
   * Hire enquiry book forms pass this. Standalone On Call leaves it unset
   * so the Job card can choose family first.
   */
  vehicleFamily?: VehicleFamily;
  /** Garage kms / hours — saved bookings only, not Add. */
  includeClosing?: boolean;
  /** Cab/group enquiry → book: hide fields already on the enquiry. */
  fromEnquiry?: boolean;
  /** When editing, keep this booking's plate in the free list. */
  bookingId?: number | null;
};


function Field({
  label,
  required,
  className,
  as = "label",
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  as?: "label" | "div";
  children: React.ReactNode;
}) {
  const Tag = as;
  return (
    <Tag className={cn("block space-y-1.5", className)}>
      <span className="text-xs font-medium text-stone-500">
        {label}
        {required ? <span className="text-rose-600"> *</span> : null}
      </span>
      {children}
    </Tag>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
        {title}
      </h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function num(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function ReadRow({
  label,
  value,
  className,
}: {
  label: string;
  value: string | number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1", className)}>
      <dt className="text-xs font-medium text-stone-500">{label}</dt>
      <dd className="text-sm font-medium text-stone-900">{valueOrDash(value)}</dd>
    </div>
  );
}

function familyLabel(kind: string, family?: VehicleFamily | null) {
  const resolved = family ?? vehicleFamilyOf(kind);
  if (resolved === "cab") return "Cab";
  if (resolved === "coach") return "Coach";
  return "";
}

export default function BookingForm({
  value,
  mode,
  onChange,
  showStatus = true,
  statusOptions = ON_CALL_STATUSES,
  vehicleFamily,
  includeClosing = false,
  fromEnquiry = false,
  bookingId = null,
}: Props) {
  const editing = mode === "edit" || mode === "create";
  /** After save: freeze enquiry-shaped customer/trip fields; ops stay editable. */
  const coreLocked = mode === "edit";
  const familyLocked = vehicleFamily != null || coreLocked;
  const [pickedFamily, setPickedFamily] = useState<VehicleFamily | null>(
    vehicleFamily ?? null
  );
  const [ledgers, setLedgers] = useState<{ id: number; label: string }[]>([]);
  const [typeRows, setTypeRows] = useState<VehicleType[]>([]);
  const [vehicleRows, setVehicleRows] = useState<RegisteredVehicle[]>([]);
  const [employees, setEmployees] = useState<
    { id: number; label: string; mobile: string }[]
  >([]);
  const [packages, setPackages] = useState<
    { id: number; label: string; maxKms: number; maxHrs: number }[]
  >([]);
  const [rateCards, setRateCards] = useState<RatePackage[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (vehicleFamily) setPickedFamily(vehicleFamily);
  }, [vehicleFamily]);

  const availableFrom = value.dutyDate.trim();
  const availableTo = (value.closingDate || value.dutyDate).trim();

  useEffect(() => {
    if (!editing) return;
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const [ledgerRows, loadedTypes, loadedVehicles, employeeRows, packageRows, cards] =
          await Promise.all([
            loadLedgers(),
            loadVehicleTypes(),
            loadRegisteredVehicles(
              availableFrom
                ? {
                    availableFrom,
                    availableTo: availableTo || availableFrom,
                    excludeBookingId: bookingId,
                  }
                : undefined
            ),
            loadEmployees(),
            loadPackageTypes(),
            loadRatePackages(),
          ]);
        if (!alive) return;
        setLedgers(
          ledgerRows.map((row) => ({ id: row.id, label: row.ledgerName }))
        );
        setTypeRows(loadedTypes);
        setVehicleRows(loadedVehicles);
        setEmployees(
          employeeRows
            .filter((row) => row.role === "DRIVER")
            .map((row) => ({
              id: row.id,
              label: row.name,
              mobile: row.mobile,
            }))
        );
        setPackages(
          packageRows.map((row) => ({
            id: row.id,
            label: `${row.category} · ${row.name}`,
            maxKms: row.maxKms,
            maxHrs: row.maxHrs,
          }))
        );
        setRateCards(cards);
      } catch {
        if (alive) {
          setLedgers([]);
          setTypeRows([]);
          setVehicleRows([]);
          setEmployees([]);
          setPackages([]);
          setRateCards([]);
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [editing, availableFrom, availableTo, bookingId]);

  const selectedType = typeRows.find((row) => row.id === value.vehicleTypeId);

  useEffect(() => {
    if (familyLocked || pickedFamily) return;
    const inferred =
      vehicleFamilyOf(value.vehicleKind) ||
      (selectedType ? vehicleFamilyOf(selectedType.kind) : null);
    if (inferred) setPickedFamily(inferred);
  }, [familyLocked, pickedFamily, selectedType, value.vehicleKind]);

  const effectiveFamily = vehicleFamily ?? pickedFamily;

  const vehicleTypes = useMemo(() => {
    return typeRows
      .filter((row) => {
        if (row.id === value.vehicleTypeId) return true;
        if (!effectiveFamily) return false;
        return vehicleFamilyOf(row.kind) === effectiveFamily;
      })
      .map((row) => ({
        id: row.id,
        label: `${row.make} · ${row.kind}`,
      }));
  }, [effectiveFamily, typeRows, value.vehicleTypeId]);

  const vehicles = useMemo(() => {
    return vehicleRows
      .filter((row) => {
        if (row.id === value.registeredVehicleId) return true;
        if (coreLocked && value.vehicleTypeId != null) {
          return row.vehicleTypeId === value.vehicleTypeId;
        }
        if (!effectiveFamily) return false;
        return vehicleFamilyOf(row.vehicleKind) === effectiveFamily;
      })
      .map((row) => ({ id: row.id, label: row.regNumber }));
  }, [
    coreLocked,
    effectiveFamily,
    value.registeredVehicleId,
    value.vehicleTypeId,
    vehicleRows,
  ]);

  function set<K extends keyof OnCallBookingInput>(
    key: K,
    next: OnCallBookingInput[K]
  ) {
    onChange?.({ ...value, [key]: next });
  }

  function withAgreedRate(next: OnCallBookingInput): OnCallBookingInput {
    if (!next.packageTypeId || !next.vehicleTypeId) return next;
    const name = next.client.trim().toLowerCase();
    const cards = rateCards.filter(
      (card) => card.vehicleTypeId === next.vehicleTypeId
    );
    const card =
      cards.find((item) => next.ledgerId != null && item.ledgerId === next.ledgerId) ||
      cards.find((item) => item.clientVendor.trim().toLowerCase() === name);
    const line = card?.lines.find(
      (item) => item.packageTypeId === next.packageTypeId
    );
    if (!line) return next;
    return {
      ...next,
      fixRate: line.baseRate,
      kmRate: line.extraKmRate,
      hrRate: line.extraHrRate,
      amount: line.baseRate,
    };
  }

  function chooseFamily(next: VehicleFamily) {
    setPickedFamily(next);
    const typeOk =
      selectedType != null && vehicleFamilyOf(selectedType.kind) === next;
    const currentVeh = vehicleRows.find(
      (row) => row.id === value.registeredVehicleId
    );
    const vehOk =
      currentVeh != null && vehicleFamilyOf(currentVeh.vehicleKind) === next;
    onChange?.(
      withAgreedRate({
        ...value,
        vehicleTypeId: typeOk ? value.vehicleTypeId : null,
        vehiclePackage: typeOk ? value.vehiclePackage : "",
        registeredVehicleId: vehOk ? value.registeredVehicleId : null,
        vehNo: vehOk
          ? value.vehNo
          : value.registeredVehicleId
            ? ""
            : value.vehNo,
      })
    );
  }

  function closingCard() {
    if (!includeClosing) return null;
    if (!editing) {
      return (
        <Section title="Driver closing">
          <ReadRow label="Garage start kms" value={value.garageStartKms} />
          <ReadRow label="Start kms" value={value.startKms} />
          <ReadRow label="Close kms" value={value.closeKms} />
          <ReadRow label="Garage close kms" value={value.garageCloseKms} />
          <ReadRow
            label="Total kms"
            value={calcKmDelta(value.startKms, value.closeKms)}
          />
          <ReadRow label="Garage start hrs" value={value.garageStartHrs} />
          <ReadRow label="Rep. hrs" value={value.repHrs} />
          <ReadRow label="Close hrs" value={value.closeHrs} />
          <ReadRow label="Garage close hrs" value={value.garageCloseHrs} />
          <ReadRow label="Close date" value={value.closeDutyDate} />
          <ReadRow label="Toll" value={value.toll} />
          <ReadRow label="Diesel expense" value={value.dieselExpense} />
          <ReadRow label="Parking" value={value.parking} />
        </Section>
      );
    }

    return (
      <Section title="Driver closing">
        <Field label="Garage start kms">
          <input
            className={inputClass}
            value={value.garageStartKms}
            type="number"
            step="0.01"
            onChange={(e) => set("garageStartKms", num(e.target.value))}
          />
        </Field>
        <Field label="Start kms">
          <input
            className={inputClass}
            value={value.startKms}
            type="number"
            step="0.01"
            onChange={(e) => set("startKms", num(e.target.value))}
          />
        </Field>
        <Field label="Close kms">
          <input
            className={inputClass}
            value={value.closeKms}
            type="number"
            step="0.01"
            onChange={(e) => set("closeKms", num(e.target.value))}
          />
        </Field>
        <Field label="Garage close kms">
          <input
            className={inputClass}
            value={value.garageCloseKms}
            type="number"
            step="0.01"
            onChange={(e) => set("garageCloseKms", num(e.target.value))}
          />
        </Field>
        <Field label="Total kms (computed)">
          <input
            className={inputClass}
            disabled
            value={calcKmDelta(value.startKms, value.closeKms)}
          />
        </Field>
        <Field label="Garage start hrs">
          <input
            type="time"
            className={inputClass}
            value={value.garageStartHrs}
            onChange={(e) => set("garageStartHrs", e.target.value)}
          />
        </Field>
        <Field label="Rep. hrs">
          <input
            type="time"
            className={inputClass}
            value={value.repHrs}
            onChange={(e) => set("repHrs", e.target.value)}
          />
        </Field>
        <Field label="Close hrs">
          <input
            type="time"
            className={inputClass}
            value={value.closeHrs}
            onChange={(e) => set("closeHrs", e.target.value)}
          />
        </Field>
        <Field label="Garage close hrs">
          <input
            type="time"
            className={inputClass}
            value={value.garageCloseHrs}
            onChange={(e) => set("garageCloseHrs", e.target.value)}
          />
        </Field>
        <Field label="Close date">
          <input
            type="date"
            className={inputClass}
            value={value.closeDutyDate}
            onChange={(e) => set("closeDutyDate", e.target.value)}
          />
        </Field>
        <Field label="Toll">
          <input
            className={inputClass}
            value={value.toll}
            type="number"
            step="0.01"
            onChange={(e) => set("toll", num(e.target.value))}
          />
        </Field>
        <Field label="Diesel expense">
          <input
            className={inputClass}
            value={value.dieselExpense}
            type="number"
            step="0.01"
            min={0}
            onChange={(e) => set("dieselExpense", num(e.target.value))}
          />
        </Field>
        <Field label="Parking">
          <input
            className={inputClass}
            value={value.parking}
            type="number"
            step="0.01"
            onChange={(e) => set("parking", num(e.target.value))}
          />
        </Field>
      </Section>
    );
  }

  const journeyLabel =
    value.chart === "return" ? "Return journey" : "One way journey";
  const shownFamily = familyLabel(value.vehicleKind, effectiveFamily);
  const tripOptions = BOOKING_TRIP_TYPES.includes(
    value.trip as (typeof BOOKING_TRIP_TYPES)[number]
  )
    ? BOOKING_TRIP_TYPES
    : value.trip
      ? ([value.trip, ...BOOKING_TRIP_TYPES] as readonly string[])
      : BOOKING_TRIP_TYPES;

  if (!editing) {
    return (
      <div className="space-y-5">
        <Section title="Job">
          <ReadRow label="Booking no" value={value.bookingNo} />
          <ReadRow label="Cab / coach" value={shownFamily} />
          <ReadRow label="Journey" value={journeyLabel} />
          {showStatus ? <ReadRow label="Status" value={value.status} /> : null}
        </Section>
        <Section title="When">
          <ReadRow label="Date" value={value.dutyDate} />
          <ReadRow label="Return date" value={value.closingDate} />
          <ReadRow label="Time" value={value.reportingTime} />
        </Section>
        <Section title="Customer">
          <ReadRow label="Name" value={value.client} />
          <ReadRow label="Mobile" value={value.guestPhone} />
          <ReadRow label="Email" value={value.guestEmail} />
          <ReadRow label="Booked by" value={value.booker} />
          <ReadRow label="Ref" value={value.reference} />
        </Section>
        <Section title="Trip">
          <ReadRow
            label="Pickup"
            value={value.reporting}
            className="sm:col-span-2"
          />
          <ReadRow label="Drop" value={value.dropAddress} />
          <ReadRow label="Trip type" value={value.trip} />
          <ReadRow label="Notes" value={value.remarks} />
        </Section>
        <Section title="Vehicle">
          <ReadRow label="Type" value={value.vehiclePackage} />
          <ReadRow label="Package" value={value.packageLabel} />
          <ReadRow label="Vehicle" value={value.vehNo} />
          <ReadRow label="Driver" value={value.driver} />
          <ReadRow label="Driver mobile" value={value.driverPhone} />
        </Section>
        <Section title="Rates">
          <ReadRow label="Fix rate" value={value.fixRate} />
          <ReadRow label="Km rate" value={value.kmRate} />
          <ReadRow label="Hr rate" value={value.hrRate} />
          <ReadRow label="Max km" value={value.maxKm} />
          <ReadRow label="Max hr" value={value.maxHr} />
          <ReadRow label="Bill amount" value={value.amount} />
          <ReadRow label="Advance" value={value.advance} />
          <ReadRow label="Driver pay" value={value.driverAdvance} />
          <ReadRow label="Payment mode" value={value.paymentMode} />
        </Section>
        {closingCard()}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {fromEnquiry && !coreLocked ? null : (
      <>
      <Section title="Job">
        <Field label="Booking no">
          <p className="flex h-10 items-center text-sm font-medium text-stone-800">
            {value.bookingNo || "Assigned on save · BK-0001"}
          </p>
        </Field>
        {coreLocked ? (
          <ReadRow label="Cab / coach" value={shownFamily} />
        ) : (
          <Field label="Cab / coach" required={!familyLocked} as="div">
            {familyLocked ? (
              <p className="flex h-10 items-center text-sm font-medium text-stone-800">
                {shownFamily || "—"}
              </p>
            ) : (
              <div className="flex h-12 rounded-xl border-2 border-stone-300 bg-[var(--paper)] p-1">
                {(["cab", "coach"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => chooseFamily(opt)}
                    className={cn(
                      "h-full flex-1 rounded-lg text-sm font-semibold transition",
                      effectiveFamily === opt
                        ? "bg-teal-800 text-white"
                        : "text-stone-600 hover:bg-stone-50"
                    )}
                  >
                    {opt === "cab" ? "Cab" : "Coach"}
                  </button>
                ))}
              </div>
            )}
          </Field>
        )}
        {coreLocked ? (
          <ReadRow label="Journey" value={journeyLabel} />
        ) : (
          <Field label="Journey">
            <select
              className={inputClass}
              value={value.chart}
              onChange={(e) =>
                set("chart", e.target.value === "return" ? "return" : "duty")
              }
            >
              <option value="duty">One way</option>
              <option value="return">Return</option>
            </select>
          </Field>
        )}
        {showStatus ? (
          <Field label="Status">
            <select
              className={inputClass}
              value={
                statusOptions.includes(value.status)
                  ? value.status
                  : value.status || "Booked"
              }
              onChange={(e) => set("status", e.target.value)}
            >
              {!statusOptions.includes(value.status) && value.status ? (
                <option value={value.status}>{value.status}</option>
              ) : null}
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </Field>
        ) : null}
      </Section>

      <Section title="When">
        {coreLocked ? (
          <>
            <ReadRow label="Date" value={value.dutyDate} />
            <ReadRow label="Return date" value={value.closingDate} />
          </>
        ) : (
          <>
            <Field label="Date" required>
              <input
                type="date"
                required
                className={inputClass}
                value={value.dutyDate}
                onChange={(e) => set("dutyDate", e.target.value)}
              />
            </Field>
            <Field label="Return date" required={value.chart === "return"}>
              <input
                type="date"
                required={value.chart === "return"}
                className={inputClass}
                value={value.closingDate}
                onChange={(e) => set("closingDate", e.target.value)}
              />
            </Field>
          </>
        )}
        <Field label="Time" required>
          <input
            type="time"
            required
            className={inputClass}
            value={value.reportingTime}
            onChange={(e) => set("reportingTime", e.target.value)}
          />
        </Field>
      </Section>
      </>
      )}

      <Section title={fromEnquiry && !coreLocked ? "Ledger" : "Customer"}>
        {coreLocked ? (
          <ReadRow label="Ledger" value={value.client} />
        ) : (
          <MasterFkSelect
            label="Ledger"
            valueId={value.ledgerId}
            valueLabel={value.client}
            options={ledgers}
            loading={loading}
            emptyLabel="None"
            onChange={(id, label) =>
              onChange?.(
                withAgreedRate({
                  ...value,
                  ledgerId: id,
                  client: label || value.client,
                })
              )
            }
          />
        )}
        {fromEnquiry && !coreLocked ? null : coreLocked ? (
          <>
            <ReadRow label="Name" value={value.client} />
            <ReadRow label="Mobile" value={value.guestPhone} />
            <ReadRow label="Email" value={value.guestEmail} />
            <ReadRow label="Booked by" value={value.booker} />
            <ReadRow label="Ref" value={value.reference} />
          </>
        ) : (
          <>
            <Field label="Name" required>
              <input
                className={inputClass}
                value={value.client}
                required={!value.ledgerId}
                onChange={(e) => set("client", e.target.value)}
                placeholder="Name"
              />
            </Field>
            <Field label="Mobile">
              <input
                className={inputClass}
                value={value.guestPhone}
                onChange={(e) => set("guestPhone", e.target.value)}
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className={inputClass}
                value={value.guestEmail}
                onChange={(e) => set("guestEmail", e.target.value)}
              />
            </Field>
            <Field label="Booked by">
              <input
                className={inputClass}
                value={value.booker}
                onChange={(e) => set("booker", e.target.value)}
              />
            </Field>
            <Field label="Ref">
              <input
                className={inputClass}
                value={value.reference}
                onChange={(e) => set("reference", e.target.value)}
              />
            </Field>
          </>
        )}
      </Section>

      {fromEnquiry && !coreLocked ? null : (
      <Section title="Trip">
        {coreLocked ? (
          <>
            <ReadRow
              label="Pickup"
              value={value.reporting}
              className="sm:col-span-2"
            />
            <ReadRow label="Drop" value={value.dropAddress} />
            <ReadRow label="Trip type" value={value.trip} />
          </>
        ) : (
          <>
            <Field label="Pickup" required className="sm:col-span-2">
              <input
                className={inputClass}
                value={value.reporting}
                required
                onChange={(e) => set("reporting", e.target.value)}
              />
            </Field>
            <Field label="Drop">
              <input
                className={inputClass}
                value={value.dropAddress}
                onChange={(e) => set("dropAddress", e.target.value)}
              />
            </Field>
            <Field label="Trip type">
              <select
                className={inputClass}
                value={value.trip}
                onChange={(e) => set("trip", e.target.value)}
              >
                <option value="">Select</option>
                {tripOptions.map((trip) => (
                  <option key={trip} value={trip}>
                    {trip}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}
        <Field label="Notes">
          <input
            className={inputClass}
            value={value.remarks}
            onChange={(e) => set("remarks", e.target.value)}
          />
        </Field>
      </Section>
      )}

      <Section title="Vehicle">
        {fromEnquiry && !coreLocked ? null : coreLocked ? (
          <ReadRow label="Type" value={value.vehiclePackage} />
        ) : (
        <MasterFkSelect
          label="Type"
          required
          valueId={value.vehicleTypeId}
          valueLabel={value.vehiclePackage}
          options={vehicleTypes}
          loading={loading}
          emptyLabel={
            !effectiveFamily
              ? "Select cab or coach first"
              : effectiveFamily === "coach"
                ? "Select coach type"
                : "Select cab type"
          }
          onChange={(id, label) => {
            const nextType = typeRows.find((row) => row.id === id);
            const nextFamily =
              effectiveFamily ??
              (nextType ? vehicleFamilyOf(nextType.kind) : null);
            const currentVeh = vehicleRows.find(
              (row) => row.id === value.registeredVehicleId
            );
            const vehOk =
              currentVeh &&
              (!nextFamily ||
                vehicleFamilyOf(currentVeh.vehicleKind) === nextFamily);
            onChange?.(
              withAgreedRate({
                ...value,
                vehicleTypeId: id,
                vehiclePackage: id
                  ? nextType?.make || label
                  : value.vehiclePackage,
                registeredVehicleId: vehOk ? value.registeredVehicleId : null,
                vehNo: vehOk ? value.vehNo : "",
              })
            );
          }}
        />
        )}
        <MasterFkSelect
          label="Package"
          valueId={value.packageTypeId}
          valueLabel={value.packageLabel}
          options={packages}
          loading={loading}
          emptyLabel="Select package"
          onChange={(id, label) => {
            const found = packages.find((row) => row.id === id);
            onChange?.(
              withAgreedRate({
                ...value,
                packageTypeId: id,
                packageLabel: id ? label : value.packageLabel,
                maxKm: found && found.maxKms > 0 ? found.maxKms : value.maxKm,
                maxHr: found && found.maxHrs > 0 ? found.maxHrs : value.maxHr,
              })
            );
          }}
        />
        <MasterFkSelect
          label="Vehicle"
          required
          valueId={value.registeredVehicleId}
          valueLabel={value.vehNo}
          options={vehicles}
          loading={loading}
          emptyLabel={
            !effectiveFamily
              ? "Select cab or coach first"
              : availableFrom && !loading && vehicleRows.length === 0
                ? effectiveFamily === "coach"
                  ? "No coaches free on these dates"
                  : "No cabs free on these dates"
                : effectiveFamily === "coach"
                  ? "Select coach"
                  : "Select cab"
          }
          onChange={(id, label) => {
            const row = vehicleRows.find((item) => item.id === id);
            const type = typeRows.find((item) => item.id === row?.vehicleTypeId);
            onChange?.({
              ...value,
              registeredVehicleId: id,
              vehNo: id ? label : "",
              vehOwner: row?.owner || "",
              ...(!fromEnquiry && !coreLocked && row?.vehicleTypeId
                ? {
                    vehicleTypeId: row.vehicleTypeId,
                    vehiclePackage: type?.make || value.vehiclePackage,
                  }
                : {}),
            });
          }}
        />
        <MasterFkSelect
          label="Driver"
          required
          valueId={value.employeeId}
          valueLabel={value.driver}
          options={employees}
          loading={loading}
          emptyLabel="Select driver"
          onChange={(id, label) => {
            const row = employees.find((item) => item.id === id);
            onChange?.({
              ...value,
              employeeId: id,
              driver: id ? label : "",
              driverPhone: row?.mobile || "",
            });
          }}
        />
      </Section>

      <Section title="Rates">
        <Field label="Fix rate">
          <input
            className={inputClass}
            value={value.fixRate}
            type="number"
            step="0.01"
            onChange={(e) => set("fixRate", num(e.target.value))}
          />
        </Field>
        <Field label="Km rate">
          <input
            className={inputClass}
            value={value.kmRate}
            type="number"
            step="0.01"
            onChange={(e) => set("kmRate", num(e.target.value))}
          />
        </Field>
        <Field label="Hr rate">
          <input
            className={inputClass}
            value={value.hrRate}
            type="number"
            step="0.01"
            onChange={(e) => set("hrRate", num(e.target.value))}
          />
        </Field>
        <Field label="Max km">
          <input
            className={inputClass}
            value={value.maxKm}
            type="number"
            step="0.01"
            onChange={(e) => set("maxKm", num(e.target.value))}
          />
        </Field>
        <Field label="Max hr">
          <input
            className={inputClass}
            value={value.maxHr}
            type="number"
            step="0.01"
            onChange={(e) => set("maxHr", num(e.target.value))}
          />
        </Field>
        <Field label="Bill amount" required>
          <input
            className={inputClass}
            value={value.amount}
            type="number"
            step="0.01"
            min={0.01}
            required
            onChange={(e) => set("amount", num(e.target.value))}
          />
        </Field>
        <Field label="Advance">
          <input
            className={inputClass}
            value={value.advance}
            type="number"
            step="0.01"
            min={0}
            onChange={(e) => set("advance", num(e.target.value))}
          />
        </Field>
        <Field label="Driver pay">
          <input
            className={inputClass}
            value={value.driverAdvance}
            type="number"
            step="0.01"
            min={0}
            onChange={(e) => set("driverAdvance", num(e.target.value))}
          />
        </Field>
        <Field label="Payment mode">
          <input
            className={inputClass}
            value={value.paymentMode}
            onChange={(e) => set("paymentMode", e.target.value)}
            placeholder="Cash / UPI / Bank"
          />
        </Field>
      </Section>
      {closingCard()}
    </div>
  );
}
