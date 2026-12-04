import { ApiError, apiFetch } from "@/lib/api";

export type FinancePayment = {
  id: number;
  kind?: "vendor_payment" | "client_receipt";
  voucherNo: string;
  date: string;
  party: string;
  amount: number;
  mode: string;
  narration: string;
  creditAccount?: string;
  tds?: number;
  status: string;
  ledgerId?: number | null;
  allocations?: InvoiceAllocation[];
};

export type InvoiceAllocation = {
  printInvoiceId: number;
  amount: number;
  billNo?: string;
};

export type OpenInvoice = {
  id: number;
  billNo: string;
  invoiceDate: string;
  partyName: string;
  ledgerId: number | null;
  totalAmount: number;
  paidAmount: number;
  balance: number;
};

export type FinancePaymentInput = {
  kind: "vendor_payment" | "client_receipt";
  voucherNo?: string;
  date: string;
  party: string;
  amount: number;
  mode: string;
  narration: string;
  creditAccount: string;
  tds: number;
  status: string;
  ledgerId: number | null;
  allocations: InvoiceAllocation[];
};

export const VOUCHER_STATUSES = ["Draft", "Posted", "Cancelled"] as const;

export function emptyVoucherInput(
  kind: "vendor_payment" | "client_receipt"
): FinancePaymentInput {
  return {
    kind,
    voucherNo: "",
    date: "",
    party: "",
    amount: 0,
    mode: "",
    narration: "",
    creditAccount: "",
    tds: 0,
    status: "Posted",
    ledgerId: null,
    allocations: [],
  };
}

export type Expense = {
  id: number;
  expenseDate: string;
  vendorName: string;
  expenseType: string;
  debitTo: string;
  vehicleNo: string;
  driver: string;
  partyBillRef: string;
  dutySlipRef: string;
  reading: number;
  fuelLtr: number;
  amount: number;
  details: string;
  ledgerId?: number | null;
  officeBookingId?: number | null;
};

export type ExpenseInput = Omit<Expense, "id">;

export type MisReport = {
  kind: string;
  title: string;
  filters: Record<string, string>;
  totalAmount: number;
  rowCount: number;
  rows: Record<string, unknown>[];
};

export const EXPENSE_TYPES = [
  "Fuel",
  "Toll",
  "Parking",
  "Repair",
  "Driver Allowance",
  "Misc",
] as const;

export const ACCOUNT_OPTIONS = [
  "Cash",
  "HDFC Bank",
  "ICICI Bank",
  "SBI Current",
  "Petty Cash",
] as const;

export const EMPTY_EXPENSE: ExpenseInput = {
  expenseDate: "",
  vendorName: "",
  expenseType: "",
  debitTo: "",
  vehicleNo: "",
  driver: "",
  partyBillRef: "",
  dutySlipRef: "",
  reading: 0,
  fuelLtr: 0,
  amount: 0,
  details: "",
  ledgerId: null,
  officeBookingId: null,
};

const EXPENSE_BASE = "/api/v1/office/expenses";
const VOUCHER_BASE = "/api/v1/office/finance/vouchers";
const MIS_BASE = "/api/v1/office/mis/report";

export async function loadExpenses(): Promise<Expense[]> {
  return apiFetch<Expense[]>(EXPENSE_BASE);
}

export async function getExpenseById(id: number): Promise<Expense | undefined> {
  try {
    return await apiFetch<Expense>(`${EXPENSE_BASE}/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createExpense(input: ExpenseInput): Promise<Expense> {
  return apiFetch<Expense>(EXPENSE_BASE, { method: "POST", body: input });
}

export async function updateExpense(
  id: number,
  input: ExpenseInput
): Promise<Expense | null> {
  try {
    return await apiFetch<Expense>(`${EXPENSE_BASE}/${id}`, {
      method: "PUT",
      body: input,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function deleteExpense(id: number): Promise<void> {
  await apiFetch<void>(`${EXPENSE_BASE}/${id}`, { method: "DELETE" });
}

export async function loadOpenInvoices(opts?: {
  party?: string;
  ledgerId?: number | null;
}): Promise<OpenInvoice[]> {
  const params = new URLSearchParams();
  if (opts?.ledgerId) params.set("ledgerId", String(opts.ledgerId));
  else if (opts?.party) params.set("party", opts.party);
  const qs = params.toString();
  return apiFetch<OpenInvoice[]>(
    `/api/v1/office/finance/open-invoices${qs ? `?${qs}` : ""}`
  );
}

export async function loadVouchers(opts?: {
  kind?: "vendor_payment" | "client_receipt";
  party?: string;
  status?: string;
}): Promise<FinancePayment[]> {
  const params = new URLSearchParams();
  if (opts?.kind) params.set("kind", opts.kind);
  if (opts?.party) params.set("party", opts.party);
  if (opts?.status) params.set("status", opts.status);
  const qs = params.toString();
  return apiFetch<FinancePayment[]>(`${VOUCHER_BASE}${qs ? `?${qs}` : ""}`);
}

export async function getVoucherById(
  id: number
): Promise<FinancePayment | undefined> {
  try {
    return await apiFetch<FinancePayment>(`${VOUCHER_BASE}/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createVoucher(
  input: FinancePaymentInput
): Promise<FinancePayment> {
  return apiFetch<FinancePayment>(VOUCHER_BASE, {
    method: "POST",
    body: input,
  });
}

export async function updateVoucher(
  id: number,
  input: FinancePaymentInput
): Promise<FinancePayment | null> {
  try {
    return await apiFetch<FinancePayment>(`${VOUCHER_BASE}/${id}`, {
      method: "PUT",
      body: input,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function deleteVoucher(id: number): Promise<void> {
  await apiFetch<void>(`${VOUCHER_BASE}/${id}`, { method: "DELETE" });
}

export async function runMisReport(opts: {
  kind: string;
  party?: string;
  vehicleNo?: string;
  driver?: string;
  fromDate?: string;
  toDate?: string;
}): Promise<MisReport> {
  const params = new URLSearchParams();
  params.set("kind", opts.kind);
  if (opts.party) params.set("party", opts.party);
  if (opts.vehicleNo) params.set("vehicleNo", opts.vehicleNo);
  if (opts.driver) params.set("driver", opts.driver);
  if (opts.fromDate) params.set("fromDate", opts.fromDate);
  if (opts.toDate) params.set("toDate", opts.toDate);
  return apiFetch<MisReport>(`${MIS_BASE}?${params.toString()}`);
}

export function formatInr(amount: number) {
  return amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
