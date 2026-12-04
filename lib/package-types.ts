export type PackageCategory =
  | "LOCAL"
  | "OUTSTATION"
  | "Lumpsum Fix"
  | "Month";

export type PackageType = {
  id: number;
  category: PackageCategory;
  name: string;
  maxKms: number;
  maxHrs: number;
};

export type PackageTypeInput = Omit<PackageType, "id">;

export const PACKAGE_CATEGORIES: PackageCategory[] = [
  "LOCAL",
  "OUTSTATION",
  "Lumpsum Fix",
  "Month",
];

export const EMPTY_PACKAGE_TYPE: PackageTypeInput = {
  category: "LOCAL",
  name: "",
  maxKms: 80,
  maxHrs: 8,
};

export const SEED_PACKAGE_TYPES: PackageType[] = [
  { id: 1, category: "LOCAL", name: "Local - Pune Only", maxKms: 80, maxHrs: 8 },
  { id: 2, category: "LOCAL", name: "Local 8 Hrs-80 Kms", maxKms: 80, maxHrs: 8 },
  {
    id: 3,
    category: "Lumpsum Fix",
    name: "Fix Rate - Without Toll / Parking / Tax / Entry",
    maxKms: 0,
    maxHrs: 0,
  },
  {
    id: 4,
    category: "Lumpsum Fix",
    name: "Fix Rate with Toll, Parking, Tax, Entry",
    maxKms: 0,
    maxHrs: 0,
  },
  {
    id: 5,
    category: "OUTSTATION",
    name: "Outstation - With Toll, Parking",
    maxKms: 0,
    maxHrs: 0,
  },
  {
    id: 6,
    category: "OUTSTATION",
    name: "Outstation - With Toll & Without Parking",
    maxKms: 0,
    maxHrs: 0,
  },
  {
    id: 7,
    category: "OUTSTATION",
    name: "Outstation - With Toll, Parking & Permit",
    maxKms: 0,
    maxHrs: 0,
  },
  {
    id: 8,
    category: "OUTSTATION",
    name: "Outstation - All Inclusive",
    maxKms: 0,
    maxHrs: 0,
  },
  {
    id: 9,
    category: "OUTSTATION",
    name: "Outstation - Without Toll, Tax, Parking, Entry",
    maxKms: 0,
    maxHrs: 0,
  },
];

import { ApiError, apiFetch } from "@/lib/api";

const BASE = "/api/v1/office/package-types";

export async function loadPackageTypes(): Promise<PackageType[]> {
  return apiFetch<PackageType[]>(BASE);
}

export async function getPackageTypeById(
  id: number
): Promise<PackageType | undefined> {
  try {
    return await apiFetch<PackageType>(`${BASE}/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createPackageType(
  input: PackageTypeInput
): Promise<PackageType> {
  return apiFetch<PackageType>(BASE, { method: "POST", body: input });
}

export async function updatePackageType(
  id: number,
  input: PackageTypeInput
): Promise<PackageType | null> {
  try {
    return await apiFetch<PackageType>(`${BASE}/${id}`, {
      method: "PUT",
      body: input,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function deletePackageType(id: number): Promise<void> {
  await apiFetch<void>(`${BASE}/${id}`, { method: "DELETE" });
}

export function packageCategoryTone(category: PackageCategory): string {
  switch (category) {
    case "LOCAL":
      return "bg-sky-50 text-sky-800 ring-sky-200";
    case "OUTSTATION":
      return "bg-indigo-50 text-indigo-800 ring-indigo-200";
    case "Lumpsum Fix":
      return "bg-amber-50 text-amber-900 ring-amber-200";
    case "Month":
      return "bg-emerald-50 text-emerald-800 ring-emerald-200";
  }
}

export function valueOrDash(value: string | number | null | undefined) {
  if (value == null) return "—";
  const text = String(value).trim();
  return text ? text : "—";
}
