import LeadTypePage from "@/components/backoffice/LeadTypePage";

export default function BackofficeTicketsPage() {
  return (
    <LeadTypePage
      type="ticket"
      description="Train and bus booking requests. Update status after you check availability and confirm on WhatsApp."
    />
  );
}
