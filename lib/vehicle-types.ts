import { ApiError, apiFetch } from "@/lib/api";

export type VehicleKind = "Car" | "SUV" | "Van" | "Bus" | "Tempo";
export type FuelType = "Petrol" | "Diesel" | "CNG" | "Electric";

export type VehicleType = {
  id: number;
  make: string;
  kind: VehicleKind;
  ac: boolean;
  fuel: FuelType;
  mileage: number;
  seatingCapacity: number;
  slug: string | null;
  listOnHire: boolean;
};

export type VehicleTypeInput = Omit<VehicleType, "id">;

export const VEHICLE_KINDS: VehicleKind[] = ["Car", "SUV", "Van", "Bus", "Tempo"];
export const FUEL_TYPES: FuelType[] = ["Petrol", "Diesel", "CNG", "Electric"];

export const EMPTY_VEHICLE_TYPE: VehicleTypeInput = {
  make: "",
  kind: "Car",
  ac: true,
  fuel: "Diesel",
  mileage: 0,
  seatingCapacity: 4,
  slug: "",
  listOnHire: false,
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
