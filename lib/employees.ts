export type EmployeeRole = "DRIVER" | "STAFF";

export type Employee = {
  id: number;
  name: string;
  role: EmployeeRole;
  mobile: string;
  email: string;
  address: string;
  employer: string;
  licenseNumber: string;
  licenseExpDate: string;
  batchNo: string;
  aadharNo: string;
  dateOfBirth: string;
};

export type EmployeeInput = Omit<Employee, "id">;

export const EMPLOYEE_ROLES: EmployeeRole[] = ["DRIVER", "STAFF"];

export const EMPTY_EMPLOYEE: EmployeeInput = {
  name: "",
  role: "DRIVER",
  mobile: "",
  email: "",
  address: "",
  employer: "",
  licenseNumber: "",
  licenseExpDate: "",
  batchNo: "",
  aadharNo: "",
  dateOfBirth: "",
};

export const SEED_EMPLOYEES: Employee[] = [
  {
    id: 87,
    name: "ABBAS SHAIK",
    role: "DRIVER",
    mobile: "9000000087",
    email: "",
    address: "Pune",
    employer: "Own",
    licenseNumber: "",
    licenseExpDate: "",
    batchNo: "",
    aadharNo: "",
    dateOfBirth: "",
  },
  {
    id: 86,
    name: "ABHIJEET RAMPURE",
    role: "DRIVER",
    mobile: "9000000086",
    email: "",
    address: "Pune",
    employer: "Own",
    licenseNumber: "",
    licenseExpDate: "",
    batchNo: "",
    aadharNo: "",
    dateOfBirth: "",
  },
  {
    id: 15,
    name: "AJAY MORE",
    role: "DRIVER",
    mobile: "9000000015",
    email: "",
    address: "Pune",
    employer: "",
    licenseNumber: "",
    licenseExpDate: "",
    batchNo: "",
    aadharNo: "",
    dateOfBirth: "",
  },
];

import { ApiError, apiFetch } from "@/lib/api";

const BASE = "/api/v1/office/employees";

export async function loadEmployees(): Promise<Employee[]> {
  return apiFetch<Employee[]>(BASE);
}

export async function getEmployeeById(
  id: number
): Promise<Employee | undefined> {
  try {
    return await apiFetch<Employee>(`${BASE}/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createEmployee(input: EmployeeInput): Promise<Employee> {
  return apiFetch<Employee>(BASE, { method: "POST", body: input });
}

export async function deleteEmployee(id: number): Promise<void> {
  await apiFetch<void>(`${BASE}/${id}`, { method: "DELETE" });
}

export function valueOrDash(value: string) {
  return value?.trim() ? value : "—";
}
