export type LeadType =
  | "ticket"
  | "rental"
  | "forex"
  | "import_export"
  | "tour";

export type LeadStatus =
  | "pending"
  | "contacted"
  | "quoted"
  | "booked"
  | "closed"
  | "cancelled"
  | "confirmed"
  | "failed";

export type BackofficeLead = {
  id: number;
  type: LeadType;
  ref: string;
  customer: string;
  phone: string;
  email: string;
  summary: string;
  status: string;
  staff_notes: string;
  created_at: string;
};

export type BackofficeLeadDetail = BackofficeLead & {
  details: Record<string, string | number | null>;
  updated_at?: string | null;
};

export function leadDetailPath(type: LeadType, id: number) {
  return `/backoffice/leads/${type}/${id}`;
}

export type LeadStats = {
  total: number;
  pending: number;
  ticket: number;
  rental: number;
  forex: number;
  import_export: number;
  tour: number;
};

export const LEAD_TYPE_LABEL: Record<LeadType, string> = {
  ticket: "Ticket",
  rental: "Rental",
  forex: "Forex",
  import_export: "Import/Export",
  tour: "Veena World",
};

export const LEAD_STATUS_OPTIONS: LeadStatus[] = [
  "pending",
  "contacted",
  "quoted",
  "booked",
  "closed",
  "cancelled",
];

export const LEAD_STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  contacted: "Contacted",
  quoted: "Quoted",
  booked: "Booked",
  closed: "Closed",
  cancelled: "Cancelled",
  confirmed: "Confirmed",
  failed: "Failed",
};

export function buildLeadsQuery(opts: {
  type?: LeadType | "all";
  status?: string | "all";
  q?: string;
}) {
  const params = new URLSearchParams();
  if (opts.type && opts.type !== "all") params.set("type", opts.type);
  if (opts.status && opts.status !== "all") params.set("status", opts.status);
  if (opts.q?.trim()) params.set("q", opts.q.trim());
  const qs = params.toString();
  return qs ? `/api/v1/staff/leads?${qs}` : "/api/v1/staff/leads";
}
