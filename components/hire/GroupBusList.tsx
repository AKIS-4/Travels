"use client";

import Link from "next/link";
import { ArrowRight, Check, Snowflake, Users } from "lucide-react";
import { formatInr, GROUP_BUSES } from "@/lib/group-buses";

export default function GroupBusList() {
  return (
    <div className="w-full">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-slate-900">
          Hire a whole bus
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Pick a coach, open details for inclusions and a distance-based fare
          estimate. Enquiry only for now — desk confirms later.
        </p>
      </div>

      <div className="space-y-4">
        {GROUP_BUSES.map((bus) => (
          <Link
            key={bus.slug}
            href={`/hire/group/${bus.slug}`}
            className="group grid overflow-hidden rounded-2xl border-2 border-slate-300 bg-white shadow-[0_12px_36px_rgba(15,23,42,0.1)] transition hover:border-teal-700/40 hover:shadow-md sm:grid-cols-[minmax(0,1fr)_200px]"
          >
            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold text-slate-900">
                  {bus.name}
                </h3>
                {bus.ac && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    <Snowflake size={11} />
                    AC
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-500">{bus.tagline}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                  <Users size={12} />
                  {bus.seats} seats
                </span>
                <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                  {bus.luggage}
                </span>
                {bus.driverIncluded && (
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                    Driver included
                  </span>
                )}
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                {bus.highlights.slice(0, 3).map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-1 text-xs text-slate-600"
                  >
                    <Check size={12} className="text-teal-700" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between border-t border-slate-100 bg-slate-50/90 p-4 sm:border-l sm:border-t-0 sm:p-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  From
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">
                  ₹ {formatInr(bus.minFare)}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  Min hire · ₹ {formatInr(bus.perKmRate)} / km
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-800 group-hover:gap-1.5">
                View & estimate
                <ArrowRight size={15} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
