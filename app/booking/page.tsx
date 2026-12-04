import { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import BookingRequestForm from "@/components/booking/BookingRequestForm";

export const metadata: Metadata = {
  title: "Ticket Booking Request — Anand Travels",
  description:
    "Request train or bus tickets. Our travel desk confirms options on WhatsApp and books on official sites.",
};

export default function BookingPage() {
  return (
    <>
      <Navbar />
      <Suspense
        fallback={
          <div className="min-h-screen pt-16 flex items-center justify-center bg-slate-50">
            <div className="w-8 h-8 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <BookingRequestForm />
      </Suspense>
    </>
  );
}
