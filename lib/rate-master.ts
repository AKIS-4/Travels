import { ApiError, apiFetch } from "@/lib/api";

export type RatePackageLine = {
  id?: number;
  packageTypeId: number | null;
  packageName?: string;
  baseRate: number;
  extraKmRate: number;
  extraHrRate: number;
  nightHalt: number;
  driverAllowance: number;
  minKm: number;
};

export type RatePackage = {
  id: number;
  ledgerId: number | null;
  clientVendor: string;
  vehicleTypeId: number | null;
  vehicleType: string;
  billingLocation: string;
  contractStartDate: string;
  contractEndDate: string;
  lines: RatePackageLine[];
};

export type RatePackageInput = Omit<RatePackage, "id">;

export const EMPTY_RATE_LINE: RatePackageLine = {
  packageTypeId: null,
  packageName: "",
  baseRate: 0,
  extraKmRate: 0,
  extraHrRate: 0,
  nightHalt: 0,
  driverAllowance: 0,
  minKm: 0,
};

export const EMPTY_RATE_PACKAGE: RatePackageInput = {
  ledgerId: null,
  clientVendor: "",
  vehicleTypeId: null,
  vehicleType: "",
  billingLocation: "",
  contractStartDate: "",
  contractEndDate: "",
  lines: [],
};

const BASE = "/api/v1/office/rate-packages";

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

function num(value: unknown) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function normalizeLine(raw: Record<string, unknown>): RatePackageLine {
  return {
    id: raw.id == null ? undefined : Number(raw.id),
    packageTypeId: pickId(raw, "packageTypeId", "package_type_id"),
    packageName: pickStr(raw, "packageName", "package_name"),
    baseRate: num(raw.baseRate ?? raw.base_rate),
    extraKmRate: num(raw.extraKmRate ?? raw.extra_km_rate),
    extraHrRate: num(raw.extraHrRate ?? raw.extra_hr_rate),
    nightHalt: num(raw.nightHalt ?? raw.night_halt),
    driverAllowance: num(raw.driverAllowance ?? raw.driver_allowance),
    minKm: num(raw.minKm ?? raw.min_km),
  };
}

function normalizeRatePackage(raw: Record<string, unknown>): RatePackage {
  const lines = Array.isArray(raw.lines) ? raw.lines : [];
  return {
    id: Number(raw.id),
    ledgerId: pickId(raw, "ledgerId", "ledger_id"),
    clientVendor: pickStr(raw, "clientVendor", "client_vendor"),
    vehicleTypeId: pickId(raw, "vehicleTypeId", "vehicle_type_id"),
    vehicleType: pickStr(raw, "vehicleType", "vehicle_type"),
    billingLocation: pickStr(raw, "billingLocation", "billing_location"),
    contractStartDate: pickStr(raw, "contractStartDate", "contract_start_date"),
    contractEndDate: pickStr(raw, "contractEndDate", "contract_end_date"),
    lines: lines
      .filter((item) => item && typeof item === "object")
      .map((item) => normalizeLine(item as Record<string, unknown>)),
  };
}

export async function loadRatePackages(): Promise<RatePackage[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(BASE);
  return rows.map(normalizeRatePackage);
}

export async function getRatePackageById(
  id: number
): Promise<RatePackage | undefined> {
  try {
    const row = await apiFetch<Record<string, unknown>>(`${BASE}/${id}`);
    return normalizeRatePackage(row);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createRatePackage(
  input: RatePackageInput
): Promise<RatePackage> {
  const row = await apiFetch<Record<string, unknown>>(BASE, {
    method: "POST",
    body: input,
  });
  return normalizeRatePackage(row);
}

export async function updateRatePackage(
  id: number,
  input: RatePackageInput
): Promise<RatePackage | null> {
  try {
    const row = await apiFetch<Record<string, unknown>>(`${BASE}/${id}`, {
      method: "PUT",
      body: input,
    });
    return normalizeRatePackage(row);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function deleteRatePackage(id: number): Promise<void> {
  await apiFetch<void>(`${BASE}/${id}`, { method: "DELETE" });
}

export function valueOrDash(value: string) {
  return value?.trim() ? value : "—";
}
