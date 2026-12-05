import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import GroupBusDetailClient from "@/components/hire/GroupBusDetailClient";
import { getGroupBus } from "@/lib/group-buses";

type Props = { params: { slug: string } };

export function generateMetadata({ params }: Props): Metadata {
  const bus = getGroupBus(params.slug);
  if (!bus) return { title: "Bus not found — Anand Travels" };
  return {
    title: `${bus.name} · Group hire — Anand Travels`,
    description: bus.tagline,
  };
}

export default function GroupBusDetailPage({ params }: Props) {
  const bus = getGroupBus(params.slug);
  if (!bus) notFound();

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--paper)] pt-16">
        <GroupBusDetailClient bus={bus} />
      </main>
    </>
  );
}
