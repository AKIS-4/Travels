"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

export default function HeroSection() {
  return (
    <>
      <section
        className="relative flex min-h-[100svh] items-end overflow-hidden pb-16 pt-28 sm:pb-20 sm:pt-32"
        aria-label="Anand Travels home"
      >
        <div className="absolute inset-0 -z-10">
          <Image
            src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1920&q=85&auto=format&fit=crop"
            alt="Car on an open road at dusk"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--brand-deep)]/95 via-black/45 to-black/25" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(15,92,86,0.35),transparent_55%)]" />
        </div>

        <div className="relative z-10 w-full px-6 sm:px-8 lg:px-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Anand Travels
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: "easeOut" }}
            className="mt-3 max-w-xl text-base text-white/85 sm:text-lg"
          >
            Car hire, tickets and desk support from Bibwewadi, Pune. Request
            here, confirm on WhatsApp.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: "easeOut" }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link
              href="/hire"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-white px-6 text-sm font-bold text-[var(--brand-deep)] transition hover:bg-[var(--sand)]"
            >
              Hire a car
            </Link>
            <Link
              href="/booking"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/45 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Book tickets
            </Link>
          </motion.div>
        </div>
      </section>

      <section
        className="border-b border-stone-200 bg-[var(--paper)] px-4 py-12 sm:px-6 lg:px-10"
        aria-label="Desk services"
      >
        <div className="grid gap-8 lg:grid-cols-[0.9fr_2.1fr] lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand)]">
              Bibwewadi desk
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              One office for the trip.
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              {
                title: "Rentals",
                copy: "Cars and buses for city and outstation. Rate on request, confirmed by our desk.",
              },
              {
                title: "Tickets & tours",
                copy: "Train, bus and Veena World enquiries handled on WhatsApp after you submit.",
              },
              {
                title: "Forex & cargo",
                copy: "Currency and import-export requests for the same desk that knows your trip.",
              },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="border-t border-[var(--brand)]/30 pt-4"
              >
                <h3 className="font-display text-lg font-semibold text-stone-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {item.copy}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
