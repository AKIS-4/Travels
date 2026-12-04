export type DueStatus = "ok" | "due" | "overdue" | "unknown";

export type RegisteredVehicle = {
  id: number;
  regNumber: string;
  owner: string;
  vehicleTypeId: number | null;
  vehicleType: string;
  billingLocation: string;
  engineNumber: string;
  chassisNumber: string;
  permitNumber: string;
  rcOwner: string;
  purchaseDate: string;
  pucDueDate: string;
  insuranceDueDate: string;
  passingDueDate: string;
  taxDueDate: string;
  permitDueDate: string;
  servicingKms: string;
};

export type RegisteredVehicleInput = Omit<RegisteredVehicle, "id">;

export const EMPTY_REGISTERED_VEHICLE: RegisteredVehicleInput = {
  regNumber: "",
  owner: "Own",
  vehicleTypeId: null,
  vehicleType: "",
  billingLocation: "",
  engineNumber: "",
  chassisNumber: "",
  permitNumber: "",
  rcOwner: "",
  purchaseDate: "",
  pucDueDate: "",
  insuranceDueDate: "",
  passingDueDate: "",
  taxDueDate: "",
  permitDueDate: "",
  servicingKms: "",
};

export const SEED_REGISTERED_VEHICLES: RegisteredVehicle[] = [
  {
    id: 1,
    regNumber: "MH12VT7301",
    owner: "Own",
    vehicleTypeId: null,
    vehicleType: "20 Seat Ac Tempo Traveler",
    billingLocation: "PA",
    engineNumber: "",
    chassisNumber: "",
    permitNumber: "",
    rcOwner: "Own",
    purchaseDate: "",
    pucDueDate: "2026-06-01",
    insuranceDueDate: "2026-08-15",
    passingDueDate: "2026-12-01",
    taxDueDate: "2027-03-31",
    permitDueDate: "2027-01-15",
    servicingKms: "45000",
  },
  {
    id: 2,
    regNumber: "MH12VT7302",
    owner: "Own",
    vehicleTypeId: null,
    vehicleType: "35 Seat Ac Bharat Benz",
    billingLocation: "PA",
    engineNumber: "",
    chassisNumber: "",
    permitNumber: "",
    rcOwner: "Own",
    purchaseDate: "",
    pucDueDate: "2025-11-01",
    insuranceDueDate: "2026-04-10",
    passingDueDate: "2026-09-20",
    taxDueDate: "2026-12-31",
    permitDueDate: "2026-10-01",
    servicingKms: "82000",
  },
  {
    id: 3,
    regNumber: "MH12VT7303",
    owner: "Own",
    vehicleTypeId: null,
    vehicleType: "Crysta",
    billingLocation: "PA",
    engineNumber: "",
    chassisNumber: "",
    permitNumber: "",
    rcOwner: "Own",
    purchaseDate: "",
    pucDueDate: "2026-02-01",
    insuranceDueDate: "2026-05-01",
    passingDueDate: "2026-07-01",
    taxDueDate: "2026-11-30",
    permitDueDate: "2026-08-01",
    servicingKms: "21000",
  },
];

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
    billingLocation: pickStr(raw, "billingLocation", "billing_location"),
    engineNumber: pickStr(raw, "engineNumber", "engine_number"),
    chassisNumber: pickStr(raw, "chassisNumber", "chassis_number"),
    permitNumber: pickStr(raw, "permitNumber", "permit_number"),
    rcOwner: pickStr(raw, "rcOwner", "rc_owner"),
    purchaseDate: pickStr(raw, "purchaseDate", "purchase_date"),
    pucDueDate: pickStr(raw, "pucDueDate", "puc_due_date"),
    insuranceDueDate: pickStr(raw, "insuranceDueDate", "insurance_due_date"),
    passingDueDate: pickStr(raw, "passingDueDate", "passing_due_date"),
    taxDueDate: pickStr(raw, "taxDueDate", "tax_due_date"),
    permitDueDate: pickStr(raw, "permitDueDate", "permit_due_date"),
    servicingKms: pickStr(raw, "servicingKms", "servicing_kms"),
  };
}

export async function loadRegisteredVehicles(): Promise<RegisteredVehicle[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(BASE);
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
