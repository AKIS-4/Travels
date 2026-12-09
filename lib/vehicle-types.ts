import { ApiError, apiFetch } from "@/lib/api";

export type VehicleKind = "Car" | "SUV" | "Van" | "Bus" | "Mini bus";
export type FuelType = "Petrol" | "Diesel" | "CNG" | "Electric";
export type VehicleFamily = "cab" | "coach";

export type VehicleType = {
  id: number;
  make: string;
  kind: VehicleKind;
  ac: boolean;
  fuel: FuelType;
  seatingCapacity: number;
};

export type VehicleTypeInput = Omit<VehicleType, "id">;

export const CAB_KINDS: VehicleKind[] = ["Car", "SUV", "Van"];
export const COACH_KINDS: VehicleKind[] = ["Bus", "Mini bus"];
export const VEHICLE_KINDS: VehicleKind[] = [...CAB_KINDS, ...COACH_KINDS];

export function isCoachKind(kind: string) {
  return (COACH_KINDS as readonly string[]).includes(kind);
}

export function isCabKind(kind: string) {
  return (CAB_KINDS as readonly string[]).includes(kind);
}

export function vehicleFamilyOf(kind: string): VehicleFamily | null {
  if (isCoachKind(kind)) return "coach";
  if (isCabKind(kind)) return "cab";
  return null;
}
export const FUEL_TYPES: FuelType[] = ["Petrol", "Diesel", "CNG", "Electric"];

export const EMPTY_VEHICLE_TYPE: VehicleTypeInput = {
  make: "",
  kind: "Car",
  ac: false,
  fuel: "Petrol",
  seatingCapacity: 0,
};

const BASE = "/api/v1/office/vehicle-types";

export async function loadVehicleTypes(): Promise<VehicleType[]> {
  return apiFetch<VehicleType[]>(BASE);
}

export async function getVehicleTypeById(
  id: number
): Promise<VehicleType | undefined> {
  try {
    return await apiFetch<VehicleType>(`${BASE}/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createVehicleType(
  input: VehicleTypeInput
): Promise<VehicleType> {
  return apiFetch<VehicleType>(BASE, { method: "POST", body: input });
}

export async function updateVehicleType(
  id: number,
  input: VehicleTypeInput
): Promise<VehicleType | null> {
  try {
    return await apiFetch<VehicleType>(`${BASE}/${id}`, {
      method: "PUT",
      body: input,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function deleteVehicleType(id: number): Promise<void> {
  await apiFetch<void>(`${BASE}/${id}`, { method: "DELETE" });
}

export function valueOrDash(value: string | number | boolean | null | undefined) {
  if (value == null || value === "") return "—";
  return String(value);
}
