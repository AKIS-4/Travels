"use client";

import { useState } from "react";
import { ArrowRight, Clock3, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { TrainClassOption, TrainResult } from "@/lib/train-data";

interface TrainCardProps {
  train: TrainResult;
  onRequest: (train: TrainResult, travelClass: TrainClassOption) => void;
}

const statusStyles = {
  Available: "text-emerald-700",
  RAC: "text-amber-700",
  WL: "text-red-600",
};

export default function TrainCard({ train, onRequest }: TrainCardProps) {
  const [selectedClass, setSelectedClass] = useState(train.classes[0]);

  return (
    <Card className="overflow-hidden shadow-sm transition-shadow hover:shadow-md">
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0 p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-xl font-semibold text-slate-950 sm:text-2xl">
              {train.name} <span className="font-sans text-base font-medium text-slate-500">({train.number})</span>
            </h2>
            <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800">Agent Assisted</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">{train.days}</p>
        </div>
      </CardHeader>

      <CardContent className="p-5 pt-0 sm:p-6 sm:pt-0">
        <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-[1fr_1.1fr_1fr] sm:items-center sm:p-5">
          <div>
            <p className="text-2xl font-bold tracking-tight text-slate-950">{train.departureTime}</p>
            <p className="mt-1 text-sm font-bold text-slate-800">{train.departureCode}</p>
            <p className="text-sm text-slate-500">{train.departureStation}</p>
          </div>

          <div className="flex items-center gap-3 sm:flex-col sm:gap-2">
            <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-slate-500">
              <Clock3 size={15} /> {train.duration}
            </span>
            <div className="relative h-px flex-1 bg-slate-300 sm:w-full">
              <span className="absolute -right-1 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-slate-50">
                <ArrowRight size={14} className="text-slate-500" />
              </span>
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-2xl font-bold tracking-tight text-slate-950">{train.arrivalTime}</p>
            <p className="mt-1 text-sm font-bold text-slate-800">{train.arrivalCode}</p>
            <p className="text-sm text-slate-500">{train.arrivalStation}</p>
          </div>
        </div>

        <Separator className="my-5" />

        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
              <Info size={15} />
              Select a class to request current availability
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {train.classes.map((option) => {
                const selected = selectedClass.name === option.name;
                return (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => setSelectedClass(option)}
                    aria-pressed={selected}
                    className={cn(
                      "min-w-36 rounded-xl border p-3 text-left transition-colors",
                      selected
                        ? "border-emerald-700 bg-emerald-50 ring-1 ring-emerald-700"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    )}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-sm font-bold text-slate-900">{option.name}</span>
                      <span className="text-sm font-bold text-slate-900">₹{option.price}</span>
                    </span>
                    <span className={cn("mt-2 block text-sm font-semibold", statusStyles[option.status])}>
                      {option.status}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">{option.detail}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="xl:w-48">
            <p className="mb-2 text-sm text-slate-500">
              Selected: <span className="font-semibold text-slate-800">{selectedClass.name} · ₹{selectedClass.price}</span>
            </p>
            <Button className="h-11 w-full" onClick={() => onRequest(train, selectedClass)}>
              Request to Book
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
