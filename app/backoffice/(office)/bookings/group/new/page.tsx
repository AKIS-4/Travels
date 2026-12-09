import { redirect } from "next/navigation";

/** Manual add removed — enquiries come from the public hire site. */
export default function NewGroupEnquiryPage() {
  redirect("/backoffice/bookings/group");
}
