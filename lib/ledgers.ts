import { ApiError, apiFetch } from "@/lib/api";

export type LedgerType =
  | "Bank Accounts"
  | "Capital Account"
  | "Cash-in-hand"
  | "Creditors"
  | "Debtors";

export type GstType = "Regular" | "Composition" | "Unregistered" | "N/A";

export type LedgerContact = {
  slot: 1 | 2;
  name: string;
  email: string;
  phone: string;
};

export type Ledger = {
  id: number;
  ledgerName: string;
  address: string;
  telephones: string;
  email: string;
  website: string;
  contacts: [LedgerContact, LedgerContact];
  type: LedgerType;
  billingLocation: string;
  gstin: string;
  pan: string;
  gstType: GstType;
  gstApplicable: boolean;
  taxOnTollParking: boolean;
  bankDetails: string;
  gstNoteOnBill: string;
};

export type LedgerInput = Omit<Ledger, "id">;

export const LEDGER_TYPES: LedgerType[] = [
  "Bank Accounts",
  "Capital Account",
  "Cash-in-hand",
  "Creditors",
  "Debtors",
].sort((a, b) =>
  a.localeCompare(b, undefined, { sensitivity: "base" })
) as LedgerType[];

export const GST_TYPES: GstType[] = [
  "Composition",
  "N/A",
  "Regular",
  "Unregistered",
];

export const EMPTY_CONTACTS: [LedgerContact, LedgerContact] = [
  { slot: 1, name: "", email: "", phone: "" },
  { slot: 2, name: "", email: "", phone: "" },
];

export const EMPTY_LEDGER_INPUT: LedgerInput = {
  ledgerName: "",
  address: "",
  telephones: "",
  email: "",
  website: "",
  contacts: [
    { slot: 1, name: "", email: "", phone: "" },
    { slot: 2, name: "", email: "", phone: "" },
  ],
  type: "Debtors",
  billingLocation: "",
  gstin: "",
  pan: "",
  gstType: "N/A",
  gstApplicable: false,
  taxOnTollParking: false,
  bankDetails: "",
  gstNoteOnBill: "",
};

function seedLedger(
  id: number,
  ledgerName: string,
  type: LedgerType,
  extras: Partial<LedgerInput> = {}
): Ledger {
  return {
    id,
    ...EMPTY_LEDGER_INPUT,
    ledgerName,
    type,
    billingLocation: "Pune",
    ...extras,
  };
}

export const SEED_LEDGERS: Ledger[] = [
  seedLedger(1, "IDBI Entp 189", "Bank Accounts", {
    bankDetails: "IDBI Bank — Entp A/C 189",
  }),
  seedLedger(2, "IDBI Holidays 186", "Bank Accounts", {
    bankDetails: "IDBI Bank — Holidays A/C 186",
  }),
  seedLedger(3, "IDBI Tours 188", "Bank Accounts", {
    bankDetails: "IDBI Bank — Tours A/C 188",
  }),
  seedLedger(4, "Advance To Anand Travels", "Capital Account"),
  seedLedger(5, "Cash", "Cash-in-hand"),
  seedLedger(6, "Akbar Travels", "Creditors", {
    email: "accounts@akbartravels.example",
    telephones: "020-0000000",
  }),
  seedLedger(7, "Anand Tours And Travels", "Creditors"),
  seedLedger(8, "Around The World Holidays", "Creditors"),
  seedLedger(9, "Baba Travels", "Creditors"),
  seedLedger(10, "Balaji Tours And Travels", "Creditors"),
  seedLedger(11, "Chadchankar Travels", "Debtors", {
    address: "Pune",
    telephones: "9876543210",
  }),
  seedLedger(12, "Dhanashree Tours & Travels", "Debtors"),
  seedLedger(13, "Dream Holidays", "Debtors"),
  seedLedger(14, "EaseMyTrip", "Creditors"),
  seedLedger(15, "Lala Urban Co Op Bank", "Bank Accounts", {
    bankDetails: "Lala Urban Co Op Bank Ltd, Shivajinagar",
  }),
];

const BASE = "/api/v1/office/ledgers";

function pickStr(raw: Record<string, unknown>, camel: string, snake: string) {
  const value = raw[camel] ?? raw[snake] ?? "";
  return typeof value === "string" ? value : String(value ?? "");
}

function normalizeContacts(raw: Record<string, unknown>): [LedgerContact, LedgerContact] {
  const rows = Array.isArray(raw.contacts) ? raw.contacts : [];
  return [1, 2].map((slot) => {
    const found = rows.find(
      (item) =>
        item &&
        typeof item === "object" &&
        Number((item as { slot?: number }).slot) === slot
    ) as { name?: string; email?: string; phone?: string } | undefined;
    return {
      slot: slot as 1 | 2,
      name: found?.name || "",
      email: found?.email || "",
      phone: found?.phone || "",
    };
  }) as [LedgerContact, LedgerContact];
}

function normalizeLedger(raw: Record<string, unknown>): Ledger {
  return {
    id: Number(raw.id),
    ledgerName: pickStr(raw, "ledgerName", "ledger_name"),
    address: pickStr(raw, "address", "address"),
    telephones: pickStr(raw, "telephones", "telephones"),
    email: pickStr(raw, "email", "email"),
    website: pickStr(raw, "website", "website"),
    contacts: normalizeContacts(raw),
    type: pickStr(raw, "type", "type") as LedgerType,
    billingLocation: pickStr(raw, "billingLocation", "billing_location"),
    gstin: pickStr(raw, "gstin", "gstin"),
    pan: pickStr(raw, "pan", "pan"),
    gstType: pickStr(raw, "gstType", "gst_type") as GstType,
    gstApplicable: Boolean(raw.gstApplicable ?? raw.gst_applicable),
    taxOnTollParking: Boolean(raw.taxOnTollParking ?? raw.tax_on_toll_parking),
    bankDetails: pickStr(raw, "bankDetails", "bank_details"),
    gstNoteOnBill: pickStr(raw, "gstNoteOnBill", "gst_note_on_bill"),
  };
}

export async function loadLedgers(): Promise<Ledger[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(BASE);
  return rows.map(normalizeLedger);
}

export async function getLedgerById(id: number): Promise<Ledger | undefined> {
  try {
    const row = await apiFetch<Record<string, unknown>>(`${BASE}/${id}`);
    return normalizeLedger(row);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createLedger(input: LedgerInput): Promise<Ledger> {
  const row = await apiFetch<Record<string, unknown>>(BASE, {
    method: "POST",
    body: input,
  });
  return normalizeLedger(row);
}

export async function updateLedger(
  id: number,
  input: LedgerInput
): Promise<Ledger | null> {
  try {
    const row = await apiFetch<Record<string, unknown>>(`${BASE}/${id}`, {
      method: "PUT",
      body: input,
    });
    return normalizeLedger(row);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function deleteLedger(id: number): Promise<void> {
  await apiFetch<void>(`${BASE}/${id}`, { method: "DELETE" });
}

export function ledgerTypeTone(type: LedgerType): string {
  switch (type) {
    case "Bank Accounts":
      return "bg-sky-50 text-sky-800 ring-sky-200";
    case "Capital Account":
      return "bg-emerald-50 text-emerald-800 ring-emerald-200";
    case "Cash-in-hand":
      return "bg-teal-50 text-teal-800 ring-teal-200";
    case "Creditors":
      return "bg-stone-100 text-stone-700 ring-stone-200";
    case "Debtors":
      return "bg-indigo-50 text-indigo-800 ring-indigo-200";
  }
}

export function ledgerRowTone(type: LedgerType): string {
  switch (type) {
    case "Bank Accounts":
      return "bg-sky-50/70 hover:bg-sky-100/80";
    case "Capital Account":
      return "bg-emerald-50/60 hover:bg-emerald-100/70";
    case "Cash-in-hand":
      return "bg-teal-50/60 hover:bg-teal-100/70";
    case "Creditors":
      return "bg-stone-50/80 hover:bg-stone-100";
    case "Debtors":
      return "bg-indigo-50/60 hover:bg-indigo-100/70";
  }
}

export function valueOrDash(value: string) {
  return value?.trim() ? value : "—";
}
