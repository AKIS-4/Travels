export type LeadType = "ticket" | "rental" | "forex" | "tour" | "group";

export type LeadStatus =
  | "pending"
  | "contacted"
  | "quoted"
  | "booked"
  | "closed"
  | "cancelled";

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

export type CabRentalSeed = {
  vehicle_type_id: number;
  vehicle_label: string;
  trip_type: string;
  pickup: string;
  destination: string;
  departure_date: string;
  departure_time: string;
  return_date: string | null;
  estimated_fare: number | null;
  notes: string;
  passengers: number;
};

export type BackofficeLeadDetail = BackofficeLead & {
  details: Record<string, string | number | null>;
  updated_at?: string | null;
  office_booking_id?: number | null;
  rental?: CabRentalSeed | null;
};

export function leadDetailPath(type: LeadType, id: number) {
  if (type === "rental") return `/backoffice/bookings/cabs/${id}`;
  if (type === "group") return `/backoffice/bookings/group/${id}`;
  return `/backoffice/enquiries/leads/${type}/${id}`;
}

export type LeadStats = {
  total: number;
  pending: number;
  contacted: number;
  quoted: number;
  booked: number;
  closed: number;
  cancelled: number;
  ticket: number;
  rental: number;
  forex: number;
  tour: number;
  group: number;
};

export type StaffDashboard = {
  openPipeline: number;
  pending: number;
  contacted: number;
  quoted: number;
  bookedEnquiries: number;
  cancelledEnquiries: number;
  ticket: number;
  rental: number;
  group: number;
  forex: number;
  tour: number;
  rentalOpen: number;
  groupOpen: number;
  onCallBooked: number;
  onCallClosed: number;
  onCallCancelled: number;
  onCallAmount: number;
  statusMix: { name: string; value: number }[];
  typeMix: { name: string; value: number }[];
  dutyTrend: { date: string; duties: number; amount: number }[];
  attention: {
    id: number;
    type: LeadType;
    customer: string;
    summary: string;
    status: string;
    created_at: string;
  }[];
  todayDuties: {
    id: number;
    bookingNo: string;
    client: string;
    driver: string;
    vehNo: string;
    reportingTime: string;
    status: string;
    amount: number;
  }[];
};

export const LEAD_LIST_PATH: Record<LeadType, string> = {
  ticket: "/backoffice/enquiries/tickets",
  rental: "/backoffice/bookings/cabs",
  forex: "/backoffice/enquiries/forex",
  tour: "/backoffice/enquiries/tours",
  group: "/backoffice/bookings/group",
};

export const LEAD_TYPE_LABEL: Record<LeadType, string> = {
  ticket: "Ticket",
  rental: "Cab",
  forex: "Forex",
  tour: "Veena World",
  group: "Group",
};

export const LEAD_STATUS_OPTIONS: LeadStatus[] = [
  "pending",
  "contacted",
  "quoted",
  "booked",
  "closed",
  "cancelled",
];

/** Cab/group desk: Closed is not used. Booked/Cancelled leave this list for On Call. */
export const HIRE_ENQUIRY_STATUS_OPTIONS: LeadStatus[] = [
  "pending",
  "contacted",
  "quoted",
  "booked",
  "cancelled",
];

export const HIRE_ENQUIRY_LIST_STATUS_OPTIONS: LeadStatus[] = [
  "pending",
  "contacted",
  "quoted",
];

export const LEAD_STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  contacted: "Contacted",
  quoted: "Quoted",
  booked: "Booked",
  closed: "Closed",
  cancelled: "Cancelled",
};

export const DESK_STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  contacted: "bg-sky-50 text-sky-800 border-sky-200",
  quoted: "bg-violet-50 text-violet-800 border-violet-200",
  booked: "bg-emerald-50 text-emerald-800 border-emerald-200",
  closed: "bg-slate-100 text-slate-600 border-slate-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

/** Desk labels for customer lists. Old confirmed/failed rows map to booked/cancelled. */
export function deskStatusLabel(status: string): string {
  if (status === "confirmed") return LEAD_STATUS_LABEL.booked;
  if (status === "failed") return LEAD_STATUS_LABEL.cancelled;
  return LEAD_STATUS_LABEL[status] ?? status;
}

export function deskStatusStyle(status: string): string {
  if (status === "confirmed") return DESK_STATUS_STYLES.booked;
  if (status === "failed") return DESK_STATUS_STYLES.cancelled;
  return DESK_STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600 border-slate-200";
}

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
