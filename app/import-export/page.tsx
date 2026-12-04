import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import ImportExportRequestForm from "@/components/import-export/ImportExportRequestForm";

export const metadata: Metadata = {
  title: "Import / Export Enquiry — Anand Travels",
  description: "Request import-export or domestic cargo movement. Our logistics desk follows up on WhatsApp.",
};

export default function ImportExportPage() {
  return (
    <>
      <Navbar />
      <ImportExportRequestForm />
    </>
  );
}
