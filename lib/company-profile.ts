export type CompanyProfile = {
  companyName: string;
  address: string;
  telephones: string;
  email: string;
  website: string;
  gstin: string;
  pan: string;
  gstRate: number;
  bankName: string;
  branch: string;
  accountNumber: string;
  ifsc: string;
  upiId: string;
};

/** Empty defaults for create/edit — load real values from the API. */
export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  companyName: "",
  address: "",
  telephones: "",
  email: "",
  website: "",
  gstin: "",
  pan: "",
  gstRate: 0,
  bankName: "",
  branch: "",
  accountNumber: "",
  ifsc: "",
  upiId: "",
};

import { apiFetch } from "@/lib/api";

const BASE = "/api/v1/office/company-profile";

export async function getCompanyProfile(): Promise<CompanyProfile> {
  return apiFetch<CompanyProfile>(BASE);
}

export async function saveCompanyProfile(
  profile: CompanyProfile
): Promise<CompanyProfile> {
  return apiFetch<CompanyProfile>(BASE, { method: "PUT", body: profile });
}

export const COMPANY_DETAIL_FIELDS: {
  key: keyof CompanyProfile;
  label: string;
}[] = [
  { key: "companyName", label: "Company" },
  { key: "address", label: "Address" },
  { key: "telephones", label: "Tel/Mobile" },
  { key: "email", label: "E-Mail/Web Site" },
  { key: "gstin", label: "GST IN" },
  { key: "pan", label: "PAN" },
  { key: "gstRate", label: "GST Rate" },
  { key: "bankName", label: "Bank Name" },
  { key: "branch", label: "Branch" },
  { key: "accountNumber", label: "A/C No" },
  { key: "ifsc", label: "IFSC" },
  { key: "upiId", label: "UPI ID" },
];
