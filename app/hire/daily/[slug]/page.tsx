import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import DailyBusDetailClient from "@/components/hire/DailyBusDetailClient";

export const metadata: Metadata = {
  title: "Daily bus — coming soon — Anand Travels",
};

export default function DailyBusDetailPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--paper)] pt-16">
        <DailyBusDetailClient />
      </main>
    </>
  );
}
