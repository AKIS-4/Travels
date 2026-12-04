import { ApiError, apiFetch } from "@/lib/api";

export type OnCallBooking = {
  id: number;
  dsNo: string;
  bookingNo: string;
  dateTime: string;
  client: string;
  guest: string;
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
  location: string;
  chart: "duty" | "return";
  dutyDate: string;
  closingDate: string;
  reportingTime: string;
  startTime: string;
  booker: string;
  reference: string;
  dropAddress: string;
  guestEmail: string;
  remarks: string;
  maxKm: number;
  maxHr: number;
  amount: number;
  debitCreditTo: string;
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
  ledgerId: number | null;
  registeredVehicleId: number | null;
  employeeId: number | null;
};

export type OnCallBookingInput = Omit<OnCallBooking, "id">;

export const EMPTY_ON_CALL_BOOKING: OnCallBookingInput = {
  dsNo: "",
  bookingNo: "",
  dateTime: "",
  client: "",
  guest: "",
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
  status: "Open",
  location: "",
  chart: "duty",
  dutyDate: "",
  closingDate: "",
  reportingTime: "",
  startTime: "",
  booker: "",
  reference: "",
  dropAddress: "",
  guestEmail: "",
  remarks: "",
  maxKm: 0,
  maxHr: 0,
  amount: 0,
  debitCreditTo: "",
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
  ledgerId: null,
  registeredVehicleId: null,
  employeeId: null,
};

export type BookingPaymentKind = "advance" | "driver_pay";

export type BookingPayment = {
  id: number;
  officeBookingId: number;
  kind: BookingPaymentKind;
  ledgerId: number | null;
  ledgerName: string;
  creditDebitTo: string;
  amount: number;
};

export type BookingPaymentInput = {
  kind: BookingPaymentKind;
  ledgerId: number | null;
  ledgerName: string;
  creditDebitTo: string;
  amount: number;
};

export const BOOKING_STATUSES = [
  "Open",
  "Closed",
  "Cancelled",
  "Success",
] as const;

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
  const dateTime = pickStr(raw, "dateTime", "date_time");
  const dutyDate =
    pickStr(raw, "dutyDate", "duty_date") || toInputDate(dateTime);
  const reportingTime =
    pickStr(raw, "reportingTime", "reporting_time") ||
    toInputTime(dateTime.includes("-") ? dateTime.split("-").slice(1).join("-") : "");

  return {
    id: Number(raw.id),
    dsNo: pickStr(raw, "dsNo", "ds_no"),
    bookingNo: pickStr(raw, "bookingNo", "booking_no"),
    dateTime,
    client: pickStr(raw, "client", "client"),
    guest: pickStr(raw, "guest", "guest"),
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
    location: pickStr(raw, "location", "location"),
    chart: chartRaw === "return" ? "return" : "duty",
    dutyDate,
    closingDate: pickStr(raw, "closingDate", "closing_date") || dutyDate,
    reportingTime,
    startTime: pickStr(raw, "startTime", "start_time"),
    booker: pickStr(raw, "booker", "booker"),
    reference: pickStr(raw, "reference", "reference"),
    dropAddress: pickStr(raw, "dropAddress", "drop_address"),
    guestEmail: pickStr(raw, "guestEmail", "guest_email"),
    remarks: pickStr(raw, "remarks", "remarks"),
    maxKm: pickNum(raw, "maxKm", "max_km"),
    maxHr: pickNum(raw, "maxHr", "max_hr"),
    amount: pickNum(raw, "amount", "amount"),
    debitCreditTo: pickStr(raw, "debitCreditTo", "debit_credit_to"),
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

function normalizePayment(raw: Record<string, unknown>): BookingPayment {
  const kindRaw = pickStr(raw, "kind", "kind");
  return {
    id: Number(raw.id),
    officeBookingId: Number(
      raw.officeBookingId ?? raw.office_booking_id ?? 0
    ),
    kind: kindRaw === "driver_pay" ? "driver_pay" : "advance",
    ledgerId: pickId(raw, "ledgerId", "ledger_id"),
    ledgerName: pickStr(raw, "ledgerName", "ledger_name"),
    creditDebitTo: pickStr(raw, "creditDebitTo", "credit_debit_to"),
    amount: pickNum(raw, "amount", "amount"),
  };
}

export async function loadBookingPayments(
  bookingId: number
): Promise<BookingPayment[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(
    `${BASE}/${bookingId}/payments`
  );
  return rows.map(normalizePayment);
}

export async function createBookingPayment(
  bookingId: number,
  input: BookingPaymentInput
): Promise<BookingPayment> {
  const row = await apiFetch<Record<string, unknown>>(
    `${BASE}/${bookingId}/payments`,
    { method: "POST", body: input }
  );
  return normalizePayment(row);
}

export async function updateBookingPayment(
  bookingId: number,
  paymentId: number,
  input: BookingPaymentInput
): Promise<BookingPayment> {
  const row = await apiFetch<Record<string, unknown>>(
    `${BASE}/${bookingId}/payments/${paymentId}`,
    { method: "PUT", body: input }
  );
  return normalizePayment(row);
}

export async function deleteBookingPayment(
  bookingId: number,
  paymentId: number
): Promise<void> {
  await apiFetch<void>(`${BASE}/${bookingId}/payments/${paymentId}`, {
    method: "DELETE",
  });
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
        item.guest,
        item.guestPhone,
        item.reporting,
        item.trip,
        item.vehiclePackage,
        item.vehNo,
        item.driver,
        item.location,
        item.status,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(text)) return false;
    }
    if (from || to) {
      const date = parseChartDate(item.dateTime) || parseChartDate(item.dutyDate);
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
