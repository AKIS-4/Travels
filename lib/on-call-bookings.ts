import { ApiError, apiFetch } from "@/lib/api";

export type OnCallBooking = {
  id: number;
  bookingNo: string;
  vehicleKind: string;
  client: string;
  guestPhone: string;
  reporting: string;
  trip: string;
  vehicleTypeId: number | null;
  vehiclePackage: string;
  packageTypeId: number | null;
  packageLabel: string;
  fixRate: number;
  kmRate: number;
  hrRate: number;
  advance: number;
  vehNo: string;
  vehOwner: string;
  driver: string;
  driverPhone: string;
  driverAdvance: number;
  status: string;
  chart: "duty" | "return";
  dutyDate: string;
  closingDate: string;
  reportingTime: string;
  booker: string;
  reference: string;
  dropAddress: string;
  guestEmail: string;
  remarks: string;
  maxKm: number;
  maxHr: number;
  amount: number;
  paymentMode: string;
  garageStartKms: number;
  startKms: number;
  closeKms: number;
  garageCloseKms: number;
  garageStartHrs: string;
  repHrs: string;
  closeHrs: string;
  garageCloseHrs: string;
  closeDutyDate: string;
  toll: number;
  parking: number;
  dieselExpense: number;
  ledgerId: number | null;
  registeredVehicleId: number | null;
  employeeId: number | null;
};

export type OnCallBookingInput = Omit<OnCallBooking, "id">;

export const EMPTY_ON_CALL_BOOKING: OnCallBookingInput = {
  bookingNo: "",
  vehicleKind: "",
  client: "",
  guestPhone: "",
  reporting: "",
  trip: "",
  vehicleTypeId: null,
  vehiclePackage: "",
  packageTypeId: null,
  packageLabel: "",
  fixRate: 0,
  kmRate: 0,
  hrRate: 0,
  advance: 0,
  vehNo: "",
  vehOwner: "",
  driver: "",
  driverPhone: "",
  driverAdvance: 0,
  status: "Booked",
  chart: "duty",
  dutyDate: "",
  closingDate: "",
  reportingTime: "",
  booker: "",
  reference: "",
  dropAddress: "",
  guestEmail: "",
  remarks: "",
  maxKm: 0,
  maxHr: 0,
  amount: 0,
  paymentMode: "",
  garageStartKms: 0,
  startKms: 0,
  closeKms: 0,
  garageCloseKms: 0,
  garageStartHrs: "",
  repHrs: "",
  closeHrs: "",
  garageCloseHrs: "",
  closeDutyDate: "",
  toll: 0,
  parking: 0,
  dieselExpense: 0,
  ledgerId: null,
  registeredVehicleId: null,
  employeeId: null,
};

/** On Call: Booked → Closed | Cancelled */
export const ON_CALL_STATUSES = ["Booked", "Closed", "Cancelled"] as const;

/** Aligns with hire enquiry trip types, stored on `trip`. */
export const BOOKING_TRIP_TYPES = ["One way", "Round trip", "Outstation"] as const;

/** Dummy print slip image until real PDF/print is wired. */
export const BOOKING_PRINT_DUMMY_URL =
  "https://placehold.co/800x1100/f5f5f4/1c1917?text=Duty+Slip+Print+Preview";

const BASE = "/api/v1/office/bookings";

function pickStr(raw: Record<string, unknown>, camel: string, snake: string) {
  const value = raw[camel] ?? raw[snake] ?? "";
  return typeof value === "string" ? value : String(value ?? "");
}

function pickNum(raw: Record<string, unknown>, camel: string, snake: string) {
  const value = raw[camel] ?? raw[snake] ?? 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function pickId(raw: Record<string, unknown>, camel: string, snake: string) {
  const value = raw[camel] ?? raw[snake];
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Prefer yyyy-mm-dd; convert d/m/yyyy chart stamps when needed. */
export function toInputDate(value: string): string {
  const raw = (value || "").trim();
  if (!raw) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  const m = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!m) return "";
  const d = Number(m[1]);
  const mo = Number(m[2]);
  const y = Number(m[3]);
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function toInputTime(value: string): string {
  const raw = (value || "").trim();
  const m = raw.match(/(\d{1,2}):(\d{2})/);
  if (!m) return "";
  return `${String(Number(m[1])).padStart(2, "0")}:${m[2]}`;
}

function normalizeBooking(raw: Record<string, unknown>): OnCallBooking {
  const chartRaw = pickStr(raw, "chart", "chart");
  const dutyDate = pickStr(raw, "dutyDate", "duty_date");
  const reportingTime = pickStr(raw, "reportingTime", "reporting_time");

  return {
    id: Number(raw.id),
    bookingNo: pickStr(raw, "bookingNo", "booking_no"),
    vehicleKind: pickStr(raw, "vehicleKind", "vehicle_kind"),
    client: pickStr(raw, "client", "client"),
    guestPhone: pickStr(raw, "guestPhone", "guest_phone"),
    reporting: pickStr(raw, "reporting", "reporting"),
    trip: pickStr(raw, "trip", "trip"),
    vehicleTypeId: pickId(raw, "vehicleTypeId", "vehicle_type_id"),
    vehiclePackage: pickStr(raw, "vehiclePackage", "vehicle_package"),
    packageTypeId: pickId(raw, "packageTypeId", "package_type_id"),
    packageLabel: pickStr(raw, "packageLabel", "package_label"),
    fixRate: pickNum(raw, "fixRate", "fix_rate"),
    kmRate: pickNum(raw, "kmRate", "km_rate"),
    hrRate: pickNum(raw, "hrRate", "hr_rate"),
    advance: pickNum(raw, "advance", "advance"),
    vehNo: pickStr(raw, "vehNo", "veh_no"),
    vehOwner: pickStr(raw, "vehOwner", "veh_owner"),
    driver: pickStr(raw, "driver", "driver"),
    driverPhone: pickStr(raw, "driverPhone", "driver_phone"),
    driverAdvance: pickNum(raw, "driverAdvance", "driver_advance"),
    status: pickStr(raw, "status", "status"),
    chart: chartRaw === "return" ? "return" : "duty",
    dutyDate,
    closingDate: pickStr(raw, "closingDate", "closing_date"),
    reportingTime,
    booker: pickStr(raw, "booker", "booker"),
    reference: pickStr(raw, "reference", "reference"),
    dropAddress: pickStr(raw, "dropAddress", "drop_address"),
    guestEmail: pickStr(raw, "guestEmail", "guest_email"),
    remarks: pickStr(raw, "remarks", "remarks"),
    maxKm: pickNum(raw, "maxKm", "max_km"),
    maxHr: pickNum(raw, "maxHr", "max_hr"),
    amount: pickNum(raw, "amount", "amount"),
    paymentMode: pickStr(raw, "paymentMode", "payment_mode"),
    garageStartKms: pickNum(raw, "garageStartKms", "garage_start_kms"),
    startKms: pickNum(raw, "startKms", "start_kms"),
    closeKms: pickNum(raw, "closeKms", "close_kms"),
    garageCloseKms: pickNum(raw, "garageCloseKms", "garage_close_kms"),
    garageStartHrs: pickStr(raw, "garageStartHrs", "garage_start_hrs"),
    repHrs: pickStr(raw, "repHrs", "rep_hrs"),
    closeHrs: pickStr(raw, "closeHrs", "close_hrs"),
    garageCloseHrs: pickStr(raw, "garageCloseHrs", "garage_close_hrs"),
    closeDutyDate: pickStr(raw, "closeDutyDate", "close_duty_date"),
    toll: pickNum(raw, "toll", "toll"),
    parking: pickNum(raw, "parking", "parking"),
    dieselExpense: pickNum(raw, "dieselExpense", "diesel_expense"),
    ledgerId: pickId(raw, "ledgerId", "ledger_id"),
    registeredVehicleId: pickId(
      raw,
      "registeredVehicleId",
      "registered_vehicle_id"
    ),
    employeeId: pickId(raw, "employeeId", "employee_id"),
  };
}

export async function loadOnCallBookings(
  chart?: "duty" | "return"
): Promise<OnCallBooking[]> {
  const qs = chart ? `?chart=${chart}` : "";
  const rows = await apiFetch<Record<string, unknown>[]>(`${BASE}${qs}`);
  return rows.map(normalizeBooking);
}

export async function getOnCallBookingById(
  id: number
): Promise<OnCallBooking | undefined> {
  try {
    const row = await apiFetch<Record<string, unknown>>(`${BASE}/${id}`);
    return normalizeBooking(row);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createOnCallBooking(
  input: OnCallBookingInput
): Promise<OnCallBooking> {
  const row = await apiFetch<Record<string, unknown>>(BASE, {
    method: "POST",
    body: input,
  });
  return normalizeBooking(row);
}

export async function updateOnCallBooking(
  id: number,
  input: OnCallBookingInput
): Promise<OnCallBooking | null> {
  try {
    const row = await apiFetch<Record<string, unknown>>(`${BASE}/${id}`, {
      method: "PUT",
      body: input,
    });
    return normalizeBooking(row);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function deleteOnCallBooking(id: number): Promise<void> {
  await apiFetch<void>(`${BASE}/${id}`, { method: "DELETE" });
}

export function parseChartDate(value: string): Date | null {
  const raw = (value || "").trim();
  if (!raw) return null;
  const slashMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (slashMatch) {
    return new Date(
      Number(slashMatch[3]),
      Number(slashMatch[2]) - 1,
      Number(slashMatch[1])
    );
  }
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    );
  }
  return null;
}

function parseFilterDate(isoDate: string): Date | null {
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function filterOnCallBookings(
  items: OnCallBooking[],
  opts: {
    bookingNo: string;
    text: string;
    fromDate: string;
    toDate: string;
  }
) {
  const bookingNo = opts.bookingNo.trim().toLowerCase();
  const text = opts.text.trim().toLowerCase();
  const from = opts.fromDate ? parseFilterDate(opts.fromDate) : null;
  const to = opts.toDate ? parseFilterDate(opts.toDate) : null;
  if (from) from.setHours(0, 0, 0, 0);
  if (to) to.setHours(23, 59, 59, 999);

  return items.filter((item) => {
    if (bookingNo && !item.bookingNo.toLowerCase().includes(bookingNo)) {
      return false;
    }
    if (text) {
      const haystack = [
        item.client,
        item.guestPhone,
        item.reporting,
        item.trip,
        item.vehiclePackage,
        item.vehNo,
        item.driver,
        item.status,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(text)) return false;
    }
    if (from || to) {
      const date = parseChartDate(item.dutyDate);
      if (!date) return false;
      if (from && date < from) return false;
      if (to && date > to) return false;
    }
    return true;
  });
}

export function calcKmDelta(start: number, close: number): string {
  if (!Number.isFinite(start) || !Number.isFinite(close) || close < start) return "—";
  return String(close - start);
}

export function valueOrDash(value: string | number | null | undefined) {
  if (value == null) return "—";
  const text = String(value).trim();
  return text ? text : "—";
}

export function formatDutyWhen(dutyDate: string, reportingTime: string) {
  const date = (dutyDate || "").trim();
  const time = (reportingTime || "").trim();
  if (date && time) return `${date} · ${time}`;
  return date || time || "";
}

export function validateOnCallBooking(input: OnCallBookingInput): string | null {
  if (!input.dutyDate.trim()) return "Date is required.";
  if (!input.reportingTime.trim()) return "Time is required.";
  if (input.chart === "return" && !input.closingDate.trim()) {
    return "Return date is required for a return journey.";
  }
  if (!input.client.trim() && input.ledgerId == null) {
    return "Enter a name or pick a ledger.";
  }
  if (!input.reporting.trim()) return "Pickup is required.";
  if (input.vehicleTypeId == null) return "Vehicle type is required.";
  if (input.registeredVehicleId == null) {
    return "Select a vehicle.";
  }
  if (input.employeeId == null) {
    return "Select a driver.";
  }
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return "Bill amount is required.";
  }
  return null;
}
