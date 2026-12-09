import LeadTypePage from "@/components/backoffice/LeadTypePage";

export default function GroupEnquiriesPage() {
  return (
    <LeadTypePage
      type="group"
      eyebrow="Bookings"
      title="Group enquiries"
      description="Whole-coach requests. Booked opens the On Call form. Cancelled moves to On Call."
    />
  );
}
