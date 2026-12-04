"use client";

import { RotateCcw } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import type { DeparturePeriod, QuotaName, TrainClassName } from "@/lib/train-data";

export interface TrainFilterState {
  departureTimes: DeparturePeriod[];
  classes: TrainClassName[];
  quotas: QuotaName[];
  maxFare: number;
}

interface TrainFiltersProps {
  filters: TrainFilterState;
  onChange: (filters: TrainFilterState) => void;
  resultCount: number;
  className?: string;
  idPrefix?: string;
}

const departureOptions: { value: DeparturePeriod; label: string }[] = [
  { value: "Morning", label: "Morning · 6 AM–12 PM" },
  { value: "Afternoon", label: "Afternoon · 12 PM–6 PM" },
  { value: "Evening", label: "Evening · 6 PM–12 AM" },
  { value: "Night", label: "Night · 12 AM–6 AM" },
];
const classOptions: TrainClassName[] = ["Sleeper", "3AC", "2AC", "1AC"];
const quotaOptions: QuotaName[] = ["General", "Tatkal", "Ladies"];

export const defaultTrainFilters: TrainFilterState = {
  departureTimes: [],
  classes: [],
  quotas: [],
  maxFare: 1600,
};

function toggleValue<T extends string>(values: T[], value: T) {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

export default function TrainFilters({ filters, onChange, resultCount, className, idPrefix = "desktop" }: TrainFiltersProps) {
  return (
    <Card className={className}>
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Filter trains</h2>
          <p className="mt-0.5 text-sm text-slate-500">{resultCount} matching options</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => onChange(defaultTrainFilters)} className="text-slate-500">
          <RotateCcw size={14} /> Clear
        </Button>
      </div>

      <Accordion type="multiple" defaultValue={["departure", "class", "quota", "fare"]} className="px-5">
        <AccordionItem value="departure">
          <AccordionTrigger className="font-semibold text-slate-900">Departure time</AccordionTrigger>
          <AccordionContent className="space-y-3">
            {departureOptions.map((option) => {
              const id = `${idPrefix}-departure-${option.value}`;
              return (
                <div key={option.value} className="flex items-center gap-3">
                  <Checkbox
                    id={id}
                    checked={filters.departureTimes.includes(option.value)}
                    onCheckedChange={() => onChange({
                      ...filters,
                      departureTimes: toggleValue(filters.departureTimes, option.value),
                    })}
                  />
                  <Label htmlFor={id} className="cursor-pointer font-normal text-slate-600">{option.label}</Label>
                </div>
              );
            })}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="class">
          <AccordionTrigger className="font-semibold text-slate-900">Train class</AccordionTrigger>
          <AccordionContent className="grid grid-cols-2 gap-3">
            {classOptions.map((option) => {
              const id = `${idPrefix}-class-${option}`;
              return (
                <div key={option} className="flex items-center gap-3">
                  <Checkbox
                    id={id}
                    checked={filters.classes.includes(option)}
                    onCheckedChange={() => onChange({
                      ...filters,
                      classes: toggleValue(filters.classes, option),
                    })}
                  />
                  <Label htmlFor={id} className="cursor-pointer font-normal text-slate-600">{option}</Label>
                </div>
              );
            })}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="quota">
          <AccordionTrigger className="font-semibold text-slate-900">Quota</AccordionTrigger>
          <AccordionContent className="space-y-3">
            {quotaOptions.map((option) => {
              const id = `${idPrefix}-quota-${option}`;
              return (
                <div key={option} className="flex items-center gap-3">
                  <Checkbox
                    id={id}
                    checked={filters.quotas.includes(option)}
                    onCheckedChange={() => onChange({
                      ...filters,
                      quotas: toggleValue(filters.quotas, option),
                    })}
                  />
                  <Label htmlFor={id} className="cursor-pointer font-normal text-slate-600">{option}</Label>
                </div>
              );
            })}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="fare">
          <AccordionTrigger className="font-semibold text-slate-900">Maximum fare</AccordionTrigger>
          <AccordionContent>
            <div className="mb-4 flex items-center justify-between text-sm text-slate-500">
              <span>₹200</span>
              <span className="font-bold text-slate-900">Up to ₹{filters.maxFare}</span>
            </div>
            <Slider
              min={200}
              max={1600}
              step={50}
              value={[filters.maxFare]}
              onValueChange={([maxFare]) => onChange({ ...filters, maxFare })}
              aria-label="Maximum train fare"
            />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
