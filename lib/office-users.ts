import { ApiError, apiFetch } from "@/lib/api";

export type UserRoleLevel = "MASTER" | "EXECUTIVE" | "USER";
export type UserCategory = "USER" | "CLIENT" | "Vendor";

export type UserAccessKey =
  | "masters"
  | "onCall"
  | "expenses"
  | "payroll"
  | "finance"
  | "mis"
  | "billing";

export type OfficeUser = {
  id: number;
  userName: string;
  role: UserRoleLevel;
  billingLocation: string;
  mobile: string;
  password: string;
  category: UserCategory | "";
  access: Record<UserAccessKey, boolean>;
  connectedAccount: string;
  userId?: number | null;
  hasPassword?: boolean;
};

export type OfficeUserInput = Omit<OfficeUser, "id" | "hasPassword">;

export const USER_ROLES: UserRoleLevel[] = ["MASTER", "EXECUTIVE", "USER"];
export const USER_CATEGORIES: UserCategory[] = ["USER", "CLIENT", "Vendor"];
export const USER_ACCESS_OPTIONS: { key: UserAccessKey; label: string }[] = [
  { key: "masters", label: "Masters" },
  { key: "onCall", label: "On Call" },
  { key: "expenses", label: "Expenses" },
  { key: "payroll", label: "Payroll" },
  { key: "finance", label: "Finance" },
  { key: "mis", label: "MIS" },
  { key: "billing", label: "Billing" },
];

export const EMPTY_OFFICE_USER: OfficeUserInput = {
  userName: "",
  role: "MASTER",
  billingLocation: "",
  mobile: "00000",
  password: "",
  category: "USER",
  access: {
    masters: false,
    onCall: false,
    expenses: false,
    payroll: false,
    finance: false,
    mis: false,
    billing: false,
  },
  connectedAccount: "",
  userId: null,
};

const BASE = "/api/v1/office/office-users";

export async function loadOfficeUsers(): Promise<OfficeUser[]> {
  return apiFetch<OfficeUser[]>(BASE);
}

export async function getOfficeUserById(
  id: number
): Promise<OfficeUser | undefined> {
  try {
    return await apiFetch<OfficeUser>(`${BASE}/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createOfficeUser(
  input: OfficeUserInput
): Promise<OfficeUser> {
  return apiFetch<OfficeUser>(BASE, { method: "POST", body: input });
}

export async function updateOfficeUser(
  id: number,
  input: OfficeUserInput
): Promise<OfficeUser | null> {
  try {
    return await apiFetch<OfficeUser>(`${BASE}/${id}`, {
      method: "PUT",
      body: input,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function deleteOfficeUser(id: number): Promise<void> {
  await apiFetch<void>(`${BASE}/${id}`, { method: "DELETE" });
}

export function valueOrDash(value: string) {
  return value?.trim() ? value : "—";
}
