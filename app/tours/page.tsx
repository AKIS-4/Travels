import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import VeenaTourRequestForm from "@/components/tours/VeenaTourRequestForm";

export const metadata: Metadata = {
  title: "Veena World Tours — Anand Travels",
  description:
    "Request a Veena World tour. Tell us your destination and dates — our desk confirms options on WhatsApp.",
};

export default function ToursPage() {
  return (
    <>
      <Navbar />
      <VeenaTourRequestForm />
    </>
  );
}
