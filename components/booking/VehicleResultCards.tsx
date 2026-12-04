"use client";

import { BusFront, Check, Clock3, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { BusResult } from "@/lib/vehicle-data";

interface BusResultCardProps {
  bus: BusResult;
  onRequest: () => void;
}

export function BusResultCard({ bus, onRequest }: BusResultCardProps) {
  return (
    <Card className="overflow-hidden p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <BusFront size={20} className="text-emerald-700" />
            <h2 className="font-serif text-xl font-semibold text-slate-950 sm:text-2xl">{bus.operator}</h2>
            <Badge>Agent Assisted</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">{bus.service}</p>

          <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <div>
              <p className="text-xl font-bold text-slate-950">{bus.departureTime}</p>
              <p className="mt-1 text-sm text-slate-500">{bus.boarding}</p>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <Clock3 size={15} /> {bus.duration}
            </div>
            <div className="sm:text-right">
              <p className="text-xl font-bold text-slate-950">{bus.arrivalTime}</p>
              <p className="mt-1 text-sm text-slate-500">{bus.dropping}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
            <span className="flex items-center gap-1.5"><Star size={15} className="fill-amber-400 text-amber-400" /> {bus.rating}</span>
            <span>{bus.seatsLeft} seats left</span>
            {bus.amenities.map((item) => <span key={item} className="flex items-center gap-1.5"><Check size={14} className="text-emerald-700" /> {item}</span>)}
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4 xl:w-44 xl:border-l xl:border-t-0 xl:pl-5 xl:pt-0 xl:text-right">
          <p className="text-sm text-slate-500">Starting fare</p>
          <p className="mt-1 text-2xl font-bold text-slate-950">₹{bus.price.toLocaleString("en-IN")}</p>
          <Button onClick={onRequest} className="mt-4 w-full">Request to Book</Button>
        </div>
      </div>
    </Card>
  );
}

