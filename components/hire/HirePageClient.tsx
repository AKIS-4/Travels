"use client";

import { useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BusFront, Car, Users } from "lucide-react";
import HireBrowseClient from "@/components/hire/HireBrowseClient";
import DailyBusBrowseClient from "@/components/hire/DailyBusBrowseClient";
import GroupBusList from "@/components/hire/GroupBusList";
import {
  ServiceModeTabs,
  ServicePageHero,
} from "@/components/ui/service-request-ui";

export type HireMode = "cabs" | "daily" | "group";

const MODE_TABS = [
  { value: "cabs" as const, label: "Cabs", icon: Car },
  { value: "daily" as const, label: "Daily", icon: BusFront },
  { value: "group" as const, label: "Group", icon: Users },
];

/** Shared hero so the blue strip height stays identical across modes. */
const HERO = {
  title: "Cars & bus rentals",
  subtitle:
    "Cabs with driver, daily private-bus tickets, or hire a whole coach — desk confirms on WhatsApp.",
};

function parseMode(raw: string | null): HireMode {
  if (raw === "daily" || raw === "group" || raw === "cabs") return raw;
  // Legacy query values from earlier UI
  if (raw === "bus-seats" || raw === "seats") return "daily";
  if (raw === "bus-group" || raw === "bus" || raw === "buses") return "group";
  return "cabs";
}

export default function HirePageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = useMemo(
    () => parseMode(searchParams.get("mode")),
    [searchParams]
  );

  const setMode = useCallback(
    (next: HireMode) => {
      const params = new URLSearchParams();
      params.set("mode", next);
      const qs = params.toString();
      router.replace(`/hire?${qs}`, { scroll: false });
    },
    [router]
  );

  return (
    <>
      <ServicePageHero
        compact
        overlapTabs
        eyebrow="Anand Travels · Rentals"
        title={HERO.title}
        subtitle={HERO.subtitle}
        className="flex min-h-[13.5rem] flex-col justify-center pb-16 pt-8 sm:min-h-[14.5rem] sm:pb-[4.25rem] sm:pt-9"
      />

      <div className="relative z-10 -mt-[2.45rem] w-full px-3 pb-16 sm:-mt-10 sm:px-5 lg:px-8">
        <ServiceModeTabs
          tabs={MODE_TABS}
          value={mode}
          onChange={setMode}
          ariaLabel="Rental type"
        />

        <div className="mx-auto mt-5 w-full max-w-7xl">
          {mode === "cabs" ? (
            <HireBrowseClient embedded />
          ) : mode === "daily" ? (
            <DailyBusBrowseClient />
          ) : (
            <GroupBusList />
          )}
        </div>
      </div>
    </>
  );
}
