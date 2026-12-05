import { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import HirePageClient from "@/components/hire/HirePageClient";

export const metadata: Metadata = {
  title: "Vehicle Hire — Cars & Buses — Anand Travels",
  description:
    "Cab hire with driver, daily private-bus tickets, and whole-coach group hire from Anand Travels.",
};

export default function HirePage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--paper)] pt-16">
        <Suspense
          fallback={
            <div className="flex justify-center px-4 py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--brand)] border-t-transparent" />
            </div>
          }
        >
          <HirePageClient />
        </Suspense>
      </main>
    </>
  );
}
