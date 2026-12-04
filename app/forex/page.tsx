import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import ForexRequestForm from "@/components/forex/ForexRequestForm";

export const metadata: Metadata = {
  title: "Forex / Currency Exchange — Anand Travels",
  description: "Enquire for travel foreign currency exchange. Our desk confirms rates on WhatsApp.",
};

export default function ForexPage() {
  return (
    <>
      <Navbar />
      <ForexRequestForm />
    </>
  );
}
