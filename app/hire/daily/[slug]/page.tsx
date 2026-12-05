import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import DailyBusDetailClient from "@/components/hire/DailyBusDetailClient";
import { getDailyBus } from "@/lib/daily-buses";

type Props = {
  params: { slug: string };
  searchParams?: Record<string, string | string[] | undefined>;
};

function first(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] || "";
  return value || "";
}

export function generateMetadata({ params }: Props): Metadata {
  const bus = getDailyBus(params.slug);
  if (!bus) return { title: "Bus not found — Anand Travels" };
  return {
    title: `${bus.name} · Daily bus — Anand Travels`,
    description: `${bus.fromCity} to ${bus.toCity} · ${bus.service}`,
  };
}

export default function DailyBusDetailPage({ params, searchParams }: Props) {
  const bus = getDailyBus(params.slug);
  if (!bus) notFound();

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--paper)] pt-16">
        <DailyBusDetailClient
          bus={bus}
          from={first(searchParams?.from)}
          to={first(searchParams?.to)}
          date={first(searchParams?.date)}
        />
      </main>
    </>
  );
}
