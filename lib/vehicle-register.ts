export type DueStatus = "ok" | "due" | "overdue" | "unknown";

export type RegisteredVehicle = {
  id: number;
  regNumber: string;
  owner: string;
  vehicleTypeId: number | null;
  vehicleType: string;
  vehicleKind: string;
  billingLocation: string;
  engineNumber: string;
  chassisNumber: string;
  permitNumber: string;
  registrationDate: string;
  pucDueDate: string;
  insuranceDueDate: string;
  passingDueDate: string;
  taxDueDate: string;
  permitDueDate: string;
};

export type RegisteredVehicleInput = Omit<
  RegisteredVehicle,
  "id" | "vehicleKind"
>;

export type VehicleFormState = RegisteredVehicleInput;

export const EMPTY_REGISTERED_VEHICLE: VehicleFormState = {
  regNumber: "",
  owner: "",
  vehicleTypeId: null,
  vehicleType: "",
  billingLocation: "",
  engineNumber: "",
  chassisNumber: "",
  permitNumber: "",
  registrationDate: "",
  pucDueDate: "",
  insuranceDueDate: "",
  passingDueDate: "",
  taxDueDate: "",
  permitDueDate: "",
};

import { ApiError, apiFetch } from "@/lib/api";

const BASE = "/api/v1/office/registered-vehicles";

function pickStr(raw: Record<string, unknown>, camel: string, snake: string) {
  const value = raw[camel] ?? raw[snake] ?? "";
  return typeof value === "string" ? value : String(value ?? "");
}

function pickId(raw: Record<string, unknown>, camel: string, snake: string) {
  const value = raw[camel] ?? raw[snake];
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function normalizeVehicle(raw: Record<string, unknown>): RegisteredVehicle {
  return {
    id: Number(raw.id),
    regNumber: pickStr(raw, "regNumber", "reg_number"),
    owner: pickStr(raw, "owner", "owner"),
    vehicleTypeId: pickId(raw, "vehicleTypeId", "vehicle_type_id"),
    vehicleType: pickStr(raw, "vehicleType", "vehicle_type"),
    vehicleKind: pickStr(raw, "vehicleKind", "vehicle_kind"),
    billingLocation: pickStr(raw, "billingLocation", "billing_location"),
    engineNumber: pickStr(raw, "engineNumber", "engine_number"),
    chassisNumber: pickStr(raw, "chassisNumber", "chassis_number"),
    permitNumber: pickStr(raw, "permitNumber", "permit_number"),
    registrationDate: pickStr(raw, "registrationDate", "registration_date"),
    pucDueDate: pickStr(raw, "pucDueDate", "puc_due_date"),
    insuranceDueDate: pickStr(raw, "insuranceDueDate", "insurance_due_date"),
    passingDueDate: pickStr(raw, "passingDueDate", "passing_due_date"),
    taxDueDate: pickStr(raw, "taxDueDate", "tax_due_date"),
    permitDueDate: pickStr(raw, "permitDueDate", "permit_due_date"),
  };
}

export async function loadRegisteredVehicles(opts?: {
  availableFrom?: string;
  availableTo?: string;
  excludeBookingId?: number | null;
}): Promise<RegisteredVehicle[]> {
  const params = new URLSearchParams();
  if (opts?.availableFrom) params.set("availableFrom", opts.availableFrom);
  if (opts?.availableTo) params.set("availableTo", opts.availableTo);
  if (opts?.excludeBookingId != null) {
    params.set("excludeBookingId", String(opts.excludeBookingId));
  }
  const qs = params.toString();
  const rows = await apiFetch<Record<string, unknown>[]>(
    qs ? `${BASE}?${qs}` : BASE
  );
  return rows.map(normalizeVehicle);
}

export async function getRegisteredVehicleById(
  id: number
): Promise<RegisteredVehicle | undefined> {
  try {
    const row = await apiFetch<Record<string, unknown>>(`${BASE}/${id}`);
    return normalizeVehicle(row);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createRegisteredVehicle(
  input: RegisteredVehicleInput
): Promise<RegisteredVehicle> {
  const row = await apiFetch<Record<string, unknown>>(BASE, {
    method: "POST",
    body: input,
  });
  return normalizeVehicle(row);
}

export async function updateRegisteredVehicle(
  id: number,
  input: RegisteredVehicleInput
): Promise<RegisteredVehicle | null> {
  try {
    const row = await apiFetch<Record<string, unknown>>(`${BASE}/${id}`, {
      method: "PUT",
      body: input,
    });
    return normalizeVehicle(row);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function deleteRegisteredVehicle(id: number): Promise<void> {
  await apiFetch<void>(`${BASE}/${id}`, { method: "DELETE" });
}

export function toVehicleForm(vehicle: RegisteredVehicle): VehicleFormState {
  const { id: _id, vehicleKind: _kind, ...input } = vehicle;
  return {
    ...EMPTY_REGISTERED_VEHICLE,
    ...input,
  };
}

export function dueStatus(dateValue: string): DueStatus {
  if (!dateValue?.trim()) return "unknown";
  const due = new Date(dateValue);
  if (Number.isNaN(due.getTime())) return "unknown";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil(
    (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays < 0) return "overdue";
  if (diffDays <= 30) return "due";
  return "ok";
}

export function dueStatusTone(status: DueStatus) {
  switch (status) {
    case "ok":
      return "bg-emerald-500";
    case "due":
      return "bg-amber-400";
    case "overdue":
      return "bg-rose-500";
    default:
      return "bg-stone-300";
  }
}

export function valueOrDash(value: string) {
  return value?.trim() ? value : "—";
}

/** Last 5 digits only (empty allowed). */
export function isLastFiveDigits(value: string): boolean {
  const cleaned = value.trim();
  if (!cleaned) return true;
  return /^\d{1,5}$/.test(cleaned);
}
