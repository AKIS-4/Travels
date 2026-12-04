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

export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  companyName: "ANAND TRAVELS",
  address:
    "SHOP NO-8 & 9, SHIVRATNA SOCIETY, OPP SUHAG MANGAL KARYALAY, BIBVEWADI, PUNE - 411037",
  telephones: "9552211211 / 9422513091 / 9422507531",
  email: "booking@theanandtravels.com",
  website: "",
  gstin: "27AJYPD3006C1ZH",
  pan: "NO",
  gstRate: 5,
  bankName: "LALA URBAN CO OP BANK LTD",
  branch: "SHIVAJINAGAR PUNE",
  accountNumber: "007002100000628",
  ifsc: "HDFCOCLALAB",
  upiId: "XXXXX",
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
