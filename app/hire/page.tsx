import { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import HireBrowseClient from "@/components/hire/HireBrowseClient";
import { ServicePageHero } from "@/components/ui/service-request-ui";

export const metadata: Metadata = {
  title: "Vehicle Hire — Cars & Buses — Anand Travels",
  description:
    "Enter your trip, compare inclusive cab estimates, then open a vehicle for inclusions and booking.",
};

export default function HirePage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--paper)] pt-16">
        <ServicePageHero
          compact
          overlapTabs
          eyebrow="Anand Travels · Rentals"
          title="Book a cab with driver"
          subtitle="Enter pickup and drop, explore vehicles, then open a listing for what’s included."
        />
        <Suspense
          fallback={
            <div className="flex justify-center px-4 py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--brand)] border-t-transparent" />
            </div>
          }
        >
          <HireBrowseClient />
        </Suspense>
      </main>
    </>
  );
}
