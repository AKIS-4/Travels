"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { BusFront, MapPin, Search, TrainFront } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type TransportMode = "trains" | "buses";

export interface TransportSearchValues {
  from: string;
  to: string;
  date: string;
  option: string;
}

interface TransportSearchWidgetProps {
  defaultTab?: TransportMode;
  initialValues?: Partial<TransportSearchValues>;
  onNavigate?: () => void;
  className?: string;
}

const tabs = [
  { value: "trains" as const, label: "Trains", icon: TrainFront },
  { value: "buses" as const, label: "Buses", icon: BusFront },
];

const optionSets: Record<TransportMode, string[]> = {
  trains: ["All", "Sleeper", "3AC", "2AC", "1AC"],
  buses: ["All", "Volvo/AC", "Seater", "Sleeper"],
};

function fieldLabels(mode: TransportMode) {
  switch (mode) {
    case "trains":
      return {
        from: "From station",
        to: "To station",
        fromPlaceholder: "Pune Junction",
        toPlaceholder: "Mumbai CSMT",
        date: "Journey date",
        option: "Class",
        dateType: "date",
      } as const;
    case "buses":
      return {
        from: "From city",
        to: "To city",
        fromPlaceholder: "Pune",
        toPlaceholder: "Goa",
        date: "Journey date",
        option: "Bus type",
        dateType: "date",
      } as const;
  }
}

export default function TransportSearchWidget({
  defaultTab = "trains",
  initialValues,
  onNavigate,
  className,
}: TransportSearchWidgetProps) {
  const router = useRouter();
  const id = useId().replace(/:/g, "");
  const [activeTab, setActiveTab] = useState<TransportMode>(defaultTab);
  const [values, setValues] = useState<TransportSearchValues>({
    from: initialValues?.from ?? "",
    to: initialValues?.to ?? "",
    date: initialValues?.date ?? "",
    option: initialValues?.option ?? optionSets[defaultTab][0],
  });
  const [error, setError] = useState("");
  const labels = fieldLabels(activeTab);

  function changeTab(mode: TransportMode) {
    setActiveTab(mode);
    setValues((current) => ({ ...current, option: optionSets[mode][0] }));
    setError("");
  }

  function update(key: keyof TransportSearchValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    if (error) setError("");
  }

  function handleSearch() {
    if (!values.from.trim() || !values.to.trim() || !values.date) {
      setError("Add your origin, destination and travel date to continue.");
      return;
    }

    const params = new URLSearchParams({
      mode: activeTab,
      from: values.from.trim(),
      to: values.to.trim(),
      date: values.date,
    });

    if (activeTab === "trains") params.set("class", values.option);
    if (activeTab === "buses") params.set("type", values.option);

    router.push(`/booking?${params.toString()}`);
    onNavigate?.();
  }

  return (
    <Card className={cn("overflow-hidden border-slate-200 shadow-xl shadow-slate-900/10", className)}>
      <div className="flex items-center gap-1 overflow-x-auto px-4 pt-4 sm:px-6" role="tablist" aria-label="Transport type">
        {tabs.map(({ value, label, icon: Icon }) => {
          const active = activeTab === value;
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => changeTab(value)}
              className={cn(
                "inline-flex min-w-28 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors",
                active
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Icon size={17} />
              {label}
            </button>
          );
        })}
      </div>

      <Separator className="mt-4" />

      <CardContent className="p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[1.15fr_1.15fr_0.9fr_0.8fr_auto] xl:items-end">
          <div className="space-y-2">
            <Label htmlFor={`${id}-from`}>{labels.from}</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
              <Input
                id={`${id}-from`}
                value={values.from}
                onChange={(event) => update("from", event.target.value)}
                placeholder={labels.fromPlaceholder}
                className="bg-slate-50 pl-10 shadow-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${id}-to`}>{labels.to}</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-700" size={17} />
              <Input
                id={`${id}-to`}
                value={values.to}
                onChange={(event) => update("to", event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && handleSearch()}
                placeholder={labels.toPlaceholder}
                className="bg-slate-50 pl-10 shadow-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${id}-date`}>{labels.date}</Label>
            <Input
              id={`${id}-date`}
              type={labels.dateType}
              value={values.date}
              onChange={(event) => update("date", event.target.value)}
              className="bg-slate-50 shadow-none [color-scheme:light]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${id}-option`}>{labels.option}</Label>
            <Select value={values.option} onValueChange={(value) => update("option", value)}>
              <SelectTrigger id={`${id}-option`} className="h-11 bg-slate-50 shadow-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {optionSets[activeTab].map((option) => (
                  <SelectItem key={option} value={option}>{option}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button type="button" size="lg" onClick={handleSearch} className="h-11 rounded-lg px-6 text-sm md:col-span-2 xl:col-span-1">
            <Search size={17} />
            Search
          </Button>
        </div>

        {error && <p className="mt-4 text-sm font-medium text-red-600" role="alert">{error}</p>}
      </CardContent>
    </Card>
  );
}
