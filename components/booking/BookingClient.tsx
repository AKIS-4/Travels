"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BusFront, Filter, SearchX, ShieldCheck, TrainFront } from "lucide-react";
import TransportSearchWidget, { type TransportMode } from "@/components/TransportSearchWidget";
import { BusResultCard } from "@/components/booking/VehicleResultCards";
import TrainCard from "@/components/trains/TrainCard";
import TrainFilters, {
  defaultTrainFilters,
  type TrainFilterState,
} from "@/components/trains/TrainFilters";
import TrainResultsSkeleton from "@/components/trains/TrainResultsSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { trainResults, type TrainClassName } from "@/lib/train-data";
import { busResults } from "@/lib/vehicle-data";

type RequestSelection = {
  kind: "Train" | "Bus";
  title: string;
  detail: string;
  price: number;
};

const transportMeta = {
  trains: {
    label: "Trains",
    singular: "train",
    icon: TrainFront,
    description: "Compare railway services, classes and indicative availability.",
  },
  buses: {
    label: "Buses",
    singular: "bus",
    icon: BusFront,
    description: "Review trusted intercity operators, timings and amenities.",
  },
};

const classNames: TrainClassName[] = ["Sleeper", "3AC", "2AC", "1AC"];

function isTransportMode(value: string | null): value is TransportMode {
  return value === "trains" || value === "buses";
}

function formatJourneyDate(value: string, mode: TransportMode) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function normalized(value: string) {
  return value.toLowerCase().replace(/[^a-z]/g, "");
}

export default function BookingClient() {
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode");
  const mode: TransportMode = isTransportMode(modeParam) ? modeParam : "trains";
  const from = searchParams.get("from")?.trim() || "";
  const to = searchParams.get("to")?.trim() || "";
  const date = searchParams.get("date") || "";
  const selectedOption = mode === "trains"
    ? searchParams.get("class") || "All"
    : searchParams.get("type") || "All";
  const hasSearched = Boolean(from && to && date);
  const queryKey = searchParams.toString();

  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<TrainFilterState>(defaultTrainFilters);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [requestSelection, setRequestSelection] = useState<RequestSelection | null>(null);

  useEffect(() => {
    if (!hasSearched) {
      setLoading(false);
      return;
    }
    setFilters({
      ...defaultTrainFilters,
      classes:
        mode === "trains" && classNames.includes(selectedOption as TrainClassName)
          ? [selectedOption as TrainClassName]
          : [],
    });
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 450);
    return () => window.clearTimeout(timer);
  }, [queryKey, hasSearched, mode, selectedOption]);

  const availableTrains = useMemo(() => {
    const validRoute = normalized(from).includes("pune") &&
      (normalized(to).includes("mumbai") || normalized(to).includes("csmt"));
    if (!validRoute) return [];
    return trainResults.filter((train) => {
      if (filters.departureTimes.length && !filters.departureTimes.includes(train.departurePeriod)) return false;
      if (filters.classes.length && !filters.classes.some((name) => train.classes.some((item) => item.name === name))) return false;
      if (filters.quotas.length && !filters.quotas.some((quota) => train.quotas.includes(quota))) return false;
      return train.classes.some((item) => item.price <= filters.maxFare);
    });
  }, [from, to, filters]);

  const availableBuses = useMemo(() => {
    const validRoute = normalized(from).includes("pune") && normalized(to).includes("goa");
    if (!validRoute) return [];
    if (selectedOption === "All") return busResults;
    if (selectedOption === "Volvo/AC") {
      return busResults.filter((bus) => /volvo|a\/c/i.test(bus.service));
    }
    return busResults.filter((bus) => bus.service.toLowerCase().includes(selectedOption.toLowerCase()));
  }, [from, to, selectedOption]);

  const resultCount = mode === "trains" ? availableTrains.length : availableBuses.length;
  const meta = transportMeta[mode];
  const MetaIcon = meta.icon;
  const dateLabel = formatJourneyDate(date, mode);

  const nextUrl = useMemo(() => {
    if (!requestSelection) return "/booking";
    const params = new URLSearchParams(searchParams.toString());
    params.set("request", requestSelection.title);
    return `/booking?${params.toString()}`;
  }, [requestSelection, searchParams]);

  return (
    <div className="min-h-screen bg-slate-50 pt-16">
      <section className="bg-slate-900 px-4 pb-10 pt-12 sm:px-6 lg:px-10 lg:pb-12 lg:pt-14">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-400">Travel, connected</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Ticket booking, made clearer.
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
              Search train and intercity bus tickets from one clear booking desk.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <ShieldCheck size={18} className="text-emerald-400" />
            Every request is verified by the Anand Travels desk.
          </div>
        </div>

        <TransportSearchWidget
          key={queryKey || mode}
          defaultTab={mode}
          initialValues={{ from, to, date, option: selectedOption }}
          className="shadow-2xl shadow-black/20"
        />
      </section>

      {!hasSearched ? (
        <section className="px-4 py-12 sm:px-6 lg:px-10 lg:py-16" aria-labelledby="booking-options-title">
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">One booking desk</p>
            <h2 id="booking-options-title" className="mt-2 font-serif text-3xl font-semibold text-slate-950">
              Choose how you want to travel.
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {(Object.entries(transportMeta) as [TransportMode, typeof transportMeta.trains][]).map(([key, item]) => {
              const Icon = item.icon;
              return (
                <Card key={key} className="p-6 shadow-none">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Icon size={24} /></span>
                  <h3 className="mt-5 font-serif text-2xl font-semibold text-slate-950">{item.label}</h3>
                  <p className="mt-2 text-base leading-relaxed text-slate-600">{item.description}</p>
                  <p className="mt-5 text-sm font-semibold text-emerald-700">Select the {item.label.toLowerCase()} tab above to begin.</p>
                </Card>
              );
            })}
          </div>
        </section>
      ) : (
        <main className="px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700"><MetaIcon size={17} /> {meta.label}</div>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl">
                {from} to {to}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{dateLabel} · {resultCount} {meta.singular}{resultCount === 1 ? "" : "s"} found</p>
            </div>
            {mode === "trains" && (
              <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                <SheetTrigger asChild><Button variant="outline" className="md:hidden"><Filter size={16} /> Filters</Button></SheetTrigger>
                <SheetContent side="right" className="w-full max-w-sm overflow-y-auto p-0">
                  <SheetHeader><SheetTitle>Filter trains</SheetTitle></SheetHeader>
                  <div className="p-4">
                    <TrainFilters filters={filters} onChange={setFilters} resultCount={availableTrains.length} idPrefix="booking-mobile" className="border-0 shadow-none" />
                  </div>
                </SheetContent>
              </Sheet>
            )}
          </div>

          {loading ? (
            <TrainResultsSkeleton />
          ) : resultCount === 0 ? (
            <Card className="flex min-h-80 flex-col items-center justify-center p-8 text-center shadow-none">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400"><SearchX size={30} /></span>
              <h2 className="mt-5 font-serif text-2xl font-semibold text-slate-950">No matching {meta.label.toLowerCase()}</h2>
              <p className="mt-2 max-w-lg text-base leading-relaxed text-slate-500">
                Try another route or ticket type. Current demonstration inventory includes Pune–Mumbai trains and Pune–Goa buses.
              </p>
            </Card>
          ) : mode === "trains" ? (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-[minmax(220px,25%)_minmax(0,75%)]">
              <aside className="sticky top-24 hidden self-start md:block">
                <TrainFilters filters={filters} onChange={setFilters} resultCount={availableTrains.length} idPrefix="booking-desktop" />
              </aside>
              <div className="min-w-0 space-y-5">
                {availableTrains.map((train) => (
                  <TrainCard
                    key={train.id}
                    train={train}
                    onRequest={(selectedTrain, travelClass) => setRequestSelection({
                      kind: "Train",
                      title: `${selectedTrain.name} (${selectedTrain.number})`,
                      detail: `${travelClass.name} · ${selectedTrain.departureTime} to ${selectedTrain.arrivalTime}`,
                      price: travelClass.price,
                    })}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {availableBuses.map((bus) => (
                <BusResultCard key={bus.id} bus={bus} onRequest={() => setRequestSelection({
                  kind: "Bus",
                  title: bus.operator,
                  detail: `${bus.service} · ${bus.departureTime}`,
                  price: bus.price,
                })} />
              ))}
            </div>
          )}
        </main>
      )}

      <Sheet open={Boolean(requestSelection)} onOpenChange={(open) => !open && setRequestSelection(null)}>
        <SheetContent side="right" className="w-full max-w-md overflow-y-auto p-0">
          <SheetHeader>
            <SheetTitle className="font-serif text-2xl">Continue your request</SheetTitle>
            <p className="text-sm leading-relaxed text-slate-500">Sign in so our Bibwewadi desk can verify availability and collect the remaining traveller details.</p>
          </SheetHeader>
          {requestSelection && (
            <div className="space-y-5 p-6">
              <Card className="bg-slate-50 p-5 shadow-none">
                <Badge className="mb-3">Agent Assisted</Badge>
                <p className="font-serif text-xl font-semibold text-slate-950">{requestSelection.title}</p>
                <p className="mt-2 text-sm text-slate-600">{requestSelection.kind} · {from} to {to}</p>
                <p className="mt-1 text-sm text-slate-600">{requestSelection.detail}</p>
                <p className="mt-4 text-lg font-bold text-slate-950">₹{requestSelection.price.toLocaleString("en-IN")}</p>
              </Card>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
                This is an assisted request, not an instant confirmation. Final availability and pricing are confirmed before payment.
              </div>
              <Button asChild className="h-11 w-full"><Link href={`/signin?next=${encodeURIComponent(nextUrl)}`}>Sign in to continue</Link></Button>
              <Button variant="ghost" className="w-full" onClick={() => setRequestSelection(null)}>Choose another option</Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
