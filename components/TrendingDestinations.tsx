"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function TrendingDestinations() {
  return (
    <section
      className="bg-[var(--sand)] px-4 py-16 sm:px-6 lg:px-8"
      aria-labelledby="veena-heading"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex flex-col gap-6 border-y border-[var(--brand)]/15 py-10 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand)]">
            Veena World Tours
          </p>
          <h2
            id="veena-heading"
            className="font-display mt-2 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl"
          >
            Plan a Veena World trip with our desk
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
            Tell us the destination, dates and travelers. We check packages and
            confirm on WhatsApp — no public catalogue.
          </p>
        </div>
        <Link
          href="/tours"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-6 text-sm font-bold text-white transition hover:bg-[var(--brand-deep)]"
        >
          Submit tour enquiry
          <ArrowRight size={16} />
        </Link>
      </motion.div>
    </section>
  );
}
