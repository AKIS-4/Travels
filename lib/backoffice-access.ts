import { apiFetch } from "@/lib/api";

export type BackofficeLevel = "master" | "owner";
export type BackofficeEditLevel = BackofficeLevel | "none";

export type BackofficeAccessRow = {
  id: number;
  name: string;
  mobile: string;
  email: string;
  backofficeLevel: BackofficeLevel;
};

export type BackofficeCandidate = {
  id: number;
  name: string;
  mobile: string;
  email: string;
};

const BASE = "/api/v1/office/backoffice-access";

export function loadBackofficeAccess() {
  return apiFetch<BackofficeAccessRow[]>(BASE);
}

export function loadBackofficeCandidates() {
  return apiFetch<BackofficeCandidate[]>(`${BASE}/candidates`);
}

export function grantBackofficeAccess(input: {
  employeeId: number;
  backofficeLevel: BackofficeLevel;
}) {
  return apiFetch<BackofficeAccessRow>(BASE, { method: "POST", body: input });
}

export function updateBackofficeAccess(
  id: number,
  backofficeLevel: BackofficeEditLevel
) {
  return apiFetch<BackofficeAccessRow>(`${BASE}/${id}`, {
    method: "PATCH",
    body: { backofficeLevel },
  });
}
