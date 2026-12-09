"use client";

import Link from "next/link";
import { Clock3 } from "lucide-react";

export default function DailyBusBrowseClient() {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white px-6 py-16 text-center shadow-sm">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-800/10 text-teal-800">
        <Clock3 size={22} />
      </span>
      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800/70">
        Daily private bus
      </p>
      <h2 className="mt-2 font-display text-2xl font-semibold text-stone-900">
        Coming soon
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
        Seat booking on daily private buses is not open yet. For a cab with
        driver, use Cabs. For a whole coach, use Group.
      </p>
      <Link
        href="/hire?mode=cabs"
        className="mt-6 inline-flex h-10 items-center rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
      >
        Browse cabs
      </Link>
    </div>
  );
}
