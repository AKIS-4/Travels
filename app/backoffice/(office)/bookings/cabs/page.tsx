import LeadTypePage from "@/components/backoffice/LeadTypePage";

export default function BackofficeCabEnquiriesPage() {
  return (
    <LeadTypePage
      type="rental"
      eyebrow="Bookings"
      title="Cab enquiries"
      description="Website cab requests. Booked opens the On Call form. Cancelled moves to On Call. Whole-coach stays under Group enquiries."
    />
  );
}
