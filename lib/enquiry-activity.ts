import { apiFetch } from "@/lib/api";

export type EnquiryActivityType =
  | "ticket"
  | "rental"
  | "forex"
  | "tour"
  | "group";

export type EnquiryActivityItem = {
  id: number;
  action: string;
  actor_user_id: number | null;
  actor_name: string;
  follow_up_text: string | null;
  status_snapshot: string | null;
  created_at: string;
};

export type EnquiryActivityReport = {
  follow_up: string;
  handler_name: string | null;
  handler_action: string | null;
  handler_at: string | null;
  last_viewed_by: string | null;
  last_viewed_at: string | null;
  activities: EnquiryActivityItem[];
};

function path(type: EnquiryActivityType, id: number) {
  return `/api/v1/staff/enquiry-activity/${type}/${id}`;
}

export function loadEnquiryActivity(type: EnquiryActivityType, id: number) {
  return apiFetch<EnquiryActivityReport>(path(type, id));
}

export function saveEnquiryFollowUp(
  type: EnquiryActivityType,
  id: number,
  text: string
) {
  return apiFetch<EnquiryActivityReport>(`${path(type, id)}/follow-up`, {
    method: "PUT",
    body: { text },
  });
}
