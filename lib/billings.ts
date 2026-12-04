import { ApiError, apiFetch } from "@/lib/api";

export type MultiDutyRow = {
  id: number;
  bookingNo: string;
  client: string;
  guest: string;
  dateTime: string;
  trip: string;
  vehType: string;
  amount: number;
  status: string;
};

export type MultiDutyInvoiceLine = {
  officeBookingId: number;
  bookingNo: string;
  client: string;
  guest: string;
  dateTime: string;
  trip: string;
  vehType: string;
  amount: number;
};

export type MultiDutyInvoice = {
  id: number;
  billNo: string;
  invoiceDate: string;
  partyName: string;
  totalAmount: number;
  paidAmount?: number;
  balance?: number;
  ledgerId?: number | null;
  dutyCount: number;
  source: string;
  lines: MultiDutyInvoiceLine[];
};

export type MultiDutyInvoiceInput = {
  billNo: string;
  invoiceDate: string;
  partyName: string;
  officeBookingIds: number[];
};

export type LogSheet = {
  id: number;
  logSheetNo: string;
  startDate: string;
  endDate: string;
  companyName: string;
  bookedBy: string;
  userName: string;
  vehicleType: string;
  packageName: string;
  driverName: string;
  vehicleRegNo: string;
  serviceAddress: string;
  totalKms: number;
  maxPackageKm: number;
  extraBillingKms: number;
  totalHrs: number;
  maxPackageHr: number;
  fixCharges: number;
  extraCharges: number;
  exKmCharges: number;
  exHrCharges: number;
  totalDA: number;
  totalNH: number;
  totalToll: number;
  fuelSurcharge: number;
  totalAmount: number;
  officeBookingId?: number | null;
};

export type LogSheetInput = Omit<LogSheet, "id">;

export type PrintInvoice = {
  id: number;
  billNo: string;
  invoiceDate: string;
  partyName: string;
  fileName: string;
  filePath: string;
  totalAmount: number;
  paidAmount?: number;
  balance?: number;
  ledgerId?: number | null;
  source?: string;
  officeBookingId?: number | null;
};

export type PrintInvoiceInput = Omit<PrintInvoice, "id">;

export const EMPTY_PRINT_INVOICE: PrintInvoiceInput = {
  billNo: "",
  invoiceDate: "",
  partyName: "",
  fileName: "",
  filePath: "",
  totalAmount: 0,
  source: "manual",
  officeBookingId: null,
  ledgerId: null,
};

export const EMPTY_LOG_SHEET: LogSheetInput = {
  logSheetNo: "",
  startDate: "",
  endDate: "",
  companyName: "WALK IN CUSTOMER",
  bookedBy: "",
  userName: "",
  vehicleType: "",
  packageName: "",
  driverName: "",
  vehicleRegNo: "",
  serviceAddress: "",
  totalKms: 0,
  maxPackageKm: 80,
  extraBillingKms: 0,
  totalHrs: 0,
  maxPackageHr: 8,
  fixCharges: 0,
  extraCharges: 0,
  exKmCharges: 0,
  exHrCharges: 0,
  totalDA: 0,
  totalNH: 0,
  totalToll: 0,
  fuelSurcharge: 0,
  totalAmount: 0,
  officeBookingId: null,
};

const MULTI_DUTY_DUTIES = "/api/v1/office/bookings/multi-duty";
const MULTI_DUTY_INVOICES = "/api/v1/office/multi-duty-invoices";
const LOG_BASE = "/api/v1/office/log-sheets";
const PRINT_BASE = "/api/v1/office/print-invoices";

export async function loadMultiDutyRows(params?: {
  client?: string;
  guest?: string;
  unbilledOnly?: boolean;
}): Promise<MultiDutyRow[]> {
  const search = new URLSearchParams();
  if (params?.client?.trim()) search.set("client", params.client.trim());
  if (params?.guest?.trim()) search.set("guest", params.guest.trim());
  if (params?.unbilledOnly === false) search.set("unbilled_only", "false");
  const qs = search.toString();
  return apiFetch<MultiDutyRow[]>(
    qs ? `${MULTI_DUTY_DUTIES}?${qs}` : MULTI_DUTY_DUTIES
  );
}

export async function loadMultiDutyInvoices(): Promise<MultiDutyInvoice[]> {
  return apiFetch<MultiDutyInvoice[]>(MULTI_DUTY_INVOICES);
}

export async function getMultiDutyInvoiceById(
  id: number
): Promise<MultiDutyInvoice | undefined> {
  try {
    return await apiFetch<MultiDutyInvoice>(`${MULTI_DUTY_INVOICES}/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createMultiDutyInvoice(
  input: MultiDutyInvoiceInput
): Promise<MultiDutyInvoice> {
  return apiFetch<MultiDutyInvoice>(MULTI_DUTY_INVOICES, {
    method: "POST",
    body: input,
  });
}

export async function deleteMultiDutyInvoice(id: number): Promise<void> {
  await apiFetch<void>(`${MULTI_DUTY_INVOICES}/${id}`, { method: "DELETE" });
}

export async function loadLogSheets(): Promise<LogSheet[]> {
  return apiFetch<LogSheet[]>(LOG_BASE);
}

export async function getLogSheetById(
  id: number
): Promise<LogSheet | undefined> {
  try {
    return await apiFetch<LogSheet>(`${LOG_BASE}/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createLogSheet(input: LogSheetInput): Promise<LogSheet> {
  return apiFetch<LogSheet>(LOG_BASE, { method: "POST", body: input });
}

export async function updateLogSheet(
  id: number,
  input: LogSheetInput
): Promise<LogSheet | null> {
  try {
    return await apiFetch<LogSheet>(`${LOG_BASE}/${id}`, {
      method: "PUT",
      body: input,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function deleteLogSheet(id: number): Promise<void> {
  await apiFetch<void>(`${LOG_BASE}/${id}`, { method: "DELETE" });
}

export async function loadPrintInvoices(): Promise<PrintInvoice[]> {
  return apiFetch<PrintInvoice[]>(PRINT_BASE);
}

export async function getPrintInvoiceById(
  id: number
): Promise<PrintInvoice | undefined> {
  try {
    return await apiFetch<PrintInvoice>(`${PRINT_BASE}/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createPrintInvoice(
  input: PrintInvoiceInput
): Promise<PrintInvoice> {
  return apiFetch<PrintInvoice>(PRINT_BASE, { method: "POST", body: input });
}

export async function updatePrintInvoice(
  id: number,
  input: PrintInvoiceInput
): Promise<PrintInvoice | null> {
  try {
    return await apiFetch<PrintInvoice>(`${PRINT_BASE}/${id}`, {
      method: "PUT",
      body: input,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function deletePrintInvoice(id: number): Promise<void> {
  await apiFetch<void>(`${PRINT_BASE}/${id}`, { method: "DELETE" });
}

export function valueOrDash(value: string | number | null | undefined) {
  if (value == null) return "—";
  const text = String(value).trim();
  return text ? text : "—";
}
