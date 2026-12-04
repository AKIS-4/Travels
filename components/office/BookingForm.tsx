"use client";

import { useEffect, useState } from "react";
import MasterFkSelect from "@/components/office/MasterFkSelect";
import { loadEmployees } from "@/lib/employees";
import { loadLedgers } from "@/lib/ledgers";
import {
  BOOKING_STATUSES,
  calcKmDelta,
  valueOrDash,
  type OnCallBookingInput,
} from "@/lib/on-call-bookings";
import { loadPackageTypes } from "@/lib/package-types";
import { loadRatePackages, type RatePackage } from "@/lib/rate-master";
import { loadRegisteredVehicles } from "@/lib/vehicle-register";
import { loadVehicleTypes } from "@/lib/vehicle-types";

type Props = {
  value: OnCallBookingInput;
  mode: "view" | "edit" | "create";
  section?: "details" | "closing";
  onChange?: (next: OnCallBookingInput) => void;
};

const inputClass =
  "h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-900 outline-none transition focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10 disabled:bg-stone-50";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-stone-500">{label}</span>
      {children}
    </label>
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
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {children}
      </div>
    </section>
  );
}

function num(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function ReadRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium text-stone-500">{label}</dt>
      <dd className="text-sm font-medium text-stone-900">{valueOrDash(value)}</dd>
    </div>
  );
}

export default function BookingForm({
  value,
  mode,
  section = "details",
  onChange,
}: Props) {
  const editing = mode === "edit" || mode === "create";
  const [ledgers, setLedgers] = useState<{ id: number; label: string }[]>([]);
  const [vehicleTypes, setVehicleTypes] = useState<
    { id: number; label: string }[]
  >([]);
  const [vehicles, setVehicles] = useState<{ id: number; label: string }[]>([]);
  const [employees, setEmployees] = useState<{ id: number; label: string }[]>(
    []
  );
  const [packages, setPackages] = useState<
    { id: number; label: string; maxKms: number; maxHrs: number }[]
  >([]);
  const [rateCards, setRateCards] = useState<RatePackage[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!editing || section !== "details") return;
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const [ledgerRows, typeRows, vehicleRows, employeeRows, packageRows, cards] =
          await Promise.all([
            loadLedgers(),
            loadVehicleTypes(),
            loadRegisteredVehicles(),
            loadEmployees(),
            loadPackageTypes(),
            loadRatePackages(),
          ]);
        if (!alive) return;
        setLedgers(
          ledgerRows.map((row) => ({ id: row.id, label: row.ledgerName }))
        );
        setVehicleTypes(
          typeRows.map((row) => ({ id: row.id, label: row.make }))
        );
        setVehicles(
          vehicleRows.map((row) => ({ id: row.id, label: row.regNumber }))
        );
        setEmployees(
          employeeRows.map((row) => ({ id: row.id, label: row.name }))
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
          setVehicleTypes([]);
          setVehicles([]);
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
  }, [editing, section]);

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

  if (section === "closing") {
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
          <ReadRow label="Duty date" value={value.dutyDate} />
          <ReadRow label="Close date" value={value.closeDutyDate} />
          <ReadRow label="Toll" value={value.toll} />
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
        <Field label="Duty date">
          <input
            type="date"
            className={inputClass}
            value={value.dutyDate}
            readOnly
            title="Set on the duty schedule"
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

  if (!editing) {
    return (
      <div className="space-y-5">
        <Section title="Schedule">
          <ReadRow label="DS no" value={value.dsNo} />
          <ReadRow label="Booking no" value={value.bookingNo} />
          <ReadRow label="Chart" value={value.chart} />
          <ReadRow label="Duty date" value={value.dutyDate} />
          <ReadRow label="Closing date" value={value.closingDate} />
          <ReadRow label="Reporting time" value={value.reportingTime} />
          <ReadRow label="Start time" value={value.startTime} />
          <ReadRow label="Status" value={value.status} />
        </Section>
        <Section title="Client & guest">
          <ReadRow label="Client" value={value.client} />
          <ReadRow label="Guest" value={value.guest} />
          <ReadRow label="Mobile" value={value.guestPhone} />
          <ReadRow label="E-mail" value={value.guestEmail} />
          <ReadRow label="Booker" value={value.booker} />
          <ReadRow label="Reference" value={value.reference} />
        </Section>
        <Section title="Trip">
          <ReadRow label="Reporting" value={value.reporting} />
          <ReadRow label="Drop address" value={value.dropAddress} />
          <ReadRow label="Trip / destination" value={value.trip} />
          <ReadRow label="Remarks" value={value.remarks} />
          <ReadRow label="Handling / location" value={value.location} />
          <ReadRow label="Vehicle type" value={value.vehiclePackage} />
          <ReadRow label="Package" value={value.packageLabel} />
        </Section>
        <Section title="Rates">
          <ReadRow label="Fix rate" value={value.fixRate} />
          <ReadRow label="Km rate" value={value.kmRate} />
          <ReadRow label="Hr rate" value={value.hrRate} />
          <ReadRow label="Advance (payments)" value={value.advance} />
          <ReadRow label="Max km" value={value.maxKm} />
          <ReadRow label="Max hr" value={value.maxHr} />
          <ReadRow label="Bill amount" value={value.amount} />
          <ReadRow label="Debit / credit to" value={value.debitCreditTo} />
        </Section>
        <Section title="Allocation">
          <ReadRow label="Vendor / owner" value={value.vehOwner} />
          <ReadRow label="Vehicle no" value={value.vehNo} />
          <ReadRow label="Driver" value={value.driver} />
          <ReadRow label="Driver mobile" value={value.driverPhone} />
          <ReadRow label="Driver advance (payments)" value={value.driverAdvance} />
          <ReadRow label="Payment mode" value={value.paymentMode} />
        </Section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Section title="Schedule">
        <Field label="DS no">
          <input
            className={inputClass}
            value={value.dsNo}
            onChange={(e) => set("dsNo", e.target.value)}
          />
        </Field>
        <Field label="Booking no">
          <input
            required
            className={inputClass}
            value={value.bookingNo}
            onChange={(e) => set("bookingNo", e.target.value)}
            placeholder="BK-1001"
          />
        </Field>
        <Field label="Chart">
          <select
            className={inputClass}
            value={value.chart}
            onChange={(e) =>
              set("chart", e.target.value === "return" ? "return" : "duty")
            }
          >
            <option value="duty">Duty</option>
            <option value="return">Return</option>
          </select>
        </Field>
        <Field label="Duty date">
          <input
            type="date"
            className={inputClass}
            value={value.dutyDate}
            onChange={(e) => set("dutyDate", e.target.value)}
          />
        </Field>
        <Field label="Closing date">
          <input
            type="date"
            className={inputClass}
            value={value.closingDate}
            onChange={(e) => set("closingDate", e.target.value)}
          />
        </Field>
        <Field label="Reporting time">
          <input
            type="time"
            className={inputClass}
            value={value.reportingTime}
            onChange={(e) => set("reportingTime", e.target.value)}
          />
        </Field>
        <Field label="Start time">
          <input
            type="time"
            className={inputClass}
            value={value.startTime}
            onChange={(e) => set("startTime", e.target.value)}
          />
        </Field>
        <Field label="Status">
          <select
            className={inputClass}
            value={
              BOOKING_STATUSES.includes(
                value.status as (typeof BOOKING_STATUSES)[number]
              )
                ? value.status
                : value.status || "Open"
            }
            onChange={(e) => set("status", e.target.value)}
          >
            {!BOOKING_STATUSES.includes(
              value.status as (typeof BOOKING_STATUSES)[number]
            ) && value.status ? (
              <option value={value.status}>{value.status}</option>
            ) : null}
            {BOOKING_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </Field>
      </Section>

      <Section title="Client & guest">
        <MasterFkSelect
          label="Client (ledger)"
          valueId={value.ledgerId}
          valueLabel={value.client}
          options={ledgers}
          loading={loading}
          emptyLabel="Walk-in / type below"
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
        <Field label="Client name">
          <input
            className={inputClass}
            value={value.client}
            onChange={(e) => set("client", e.target.value)}
            placeholder="WALK IN CUSTOMER"
          />
        </Field>
        <Field label="Guest name">
          <input
            className={inputClass}
            value={value.guest}
            onChange={(e) => set("guest", e.target.value)}
          />
        </Field>
        <Field label="Guest mobile">
          <input
            className={inputClass}
            value={value.guestPhone}
            onChange={(e) => set("guestPhone", e.target.value)}
          />
        </Field>
        <Field label="Guest e-mail">
          <input
            type="email"
            className={inputClass}
            value={value.guestEmail}
            onChange={(e) => set("guestEmail", e.target.value)}
          />
        </Field>
        <Field label="Booker">
          <input
            className={inputClass}
            value={value.booker}
            onChange={(e) => set("booker", e.target.value)}
          />
        </Field>
        <Field label="Reference">
          <input
            className={inputClass}
            value={value.reference}
            onChange={(e) => set("reference", e.target.value)}
          />
        </Field>
      </Section>

      <Section title="Trip">
        <Field label="Reporting address">
          <input
            className={inputClass}
            value={value.reporting}
            onChange={(e) => set("reporting", e.target.value)}
          />
        </Field>
        <Field label="Drop address">
          <input
            className={inputClass}
            value={value.dropAddress}
            onChange={(e) => set("dropAddress", e.target.value)}
          />
        </Field>
        <Field label="Trip / destination">
          <input
            className={inputClass}
            value={value.trip}
            onChange={(e) => set("trip", e.target.value)}
          />
        </Field>
        <Field label="Remarks">
          <input
            className={inputClass}
            value={value.remarks}
            onChange={(e) => set("remarks", e.target.value)}
          />
        </Field>
        <Field label="Handling / location">
          <input
            className={inputClass}
            value={value.location}
            onChange={(e) => set("location", e.target.value)}
          />
        </Field>
        <MasterFkSelect
          label="Vehicle type"
          valueId={value.vehicleTypeId}
          valueLabel={value.vehiclePackage}
          options={vehicleTypes}
          loading={loading}
          emptyLabel="Select vehicle type"
          onChange={(id, label) =>
            onChange?.(
              withAgreedRate({
                ...value,
                vehicleTypeId: id,
                vehiclePackage: id ? label : value.vehiclePackage,
              })
            )
          }
        />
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
      </Section>

      <Section title="Rates">
        <p className="text-xs text-stone-500 sm:col-span-2 lg:col-span-3 xl:col-span-4">
          Fix rate, km rate, and hour rate are the price. Bill amount is what
          this trip charges. Choosing a package fills them from the client rate
          card when one matches. Advance and driver pay are recorded in the
          payments list.
        </p>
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
        <Field label="Bill amount">
          <input
            className={inputClass}
            value={value.amount}
            type="number"
            step="0.01"
            onChange={(e) => set("amount", num(e.target.value))}
          />
        </Field>
        <Field label="Debit / credit to">
          <input
            className={inputClass}
            value={value.debitCreditTo}
            onChange={(e) => set("debitCreditTo", e.target.value)}
          />
        </Field>
      </Section>

      <Section title="Allocation">
        <MasterFkSelect
          label="Registered vehicle"
          valueId={value.registeredVehicleId}
          valueLabel={value.vehNo}
          options={vehicles}
          loading={loading}
          emptyLabel="Select vehicle"
          onChange={(id, label) =>
            onChange?.({
              ...value,
              registeredVehicleId: id,
              vehNo: label || value.vehNo,
            })
          }
        />
        <Field label="Vehicle no">
          <input
            className={inputClass}
            value={value.vehNo}
            onChange={(e) => set("vehNo", e.target.value)}
          />
        </Field>
        <Field label="Vendor / owner">
          <input
            className={inputClass}
            value={value.vehOwner}
            onChange={(e) => set("vehOwner", e.target.value)}
          />
        </Field>
        <MasterFkSelect
          label="Driver (employee)"
          valueId={value.employeeId}
          valueLabel={value.driver}
          options={employees}
          loading={loading}
          emptyLabel="Select driver"
          onChange={(id, label) =>
            onChange?.({
              ...value,
              employeeId: id,
              driver: label || value.driver,
            })
          }
        />
        <Field label="Driver name">
          <input
            className={inputClass}
            value={value.driver}
            onChange={(e) => set("driver", e.target.value)}
          />
        </Field>
        <Field label="Driver mobile">
          <input
            className={inputClass}
            value={value.driverPhone}
            onChange={(e) => set("driverPhone", e.target.value)}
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
    </div>
  );
}
