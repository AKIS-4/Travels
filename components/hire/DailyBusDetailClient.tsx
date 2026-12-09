"use client";

import Link from "next/link";
import { Clock3 } from "lucide-react";

export default function DailyBusDetailClient() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-800/10 text-teal-800">
        <Clock3 size={22} />
      </span>
      <h1 className="mt-4 font-display text-2xl font-semibold text-stone-900">
        Daily bus booking — coming soon
      </h1>
      <p className="mt-2 text-sm text-stone-500">
        This booking form is not live. No daily-bus requests are stored.
      </p>
      <Link
        href="/hire?mode=daily"
        className="mt-6 inline-flex h-10 items-center rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900"
      >
        Back to hire
      </Link>
    </div>
  );
}
