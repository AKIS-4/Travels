import Link from "next/link";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import TrendingDestinations from "@/components/TrendingDestinations";

export default function HomePage() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <TrendingDestinations />

      <footer className="bg-[var(--brand-deep)] px-4 py-12 text-center text-sm text-white/65">
        <p className="font-display text-xl font-semibold text-white">
          Anand Travels
        </p>
        <p className="mt-2">
          Shop No. 8, Shivratan Society, opp. Sahyadri Hospital, Bibwewadi, Pune
          411037
        </p>
        <p className="mt-1">
          WhatsApp{" "}
          <a
            href="https://wa.me/919552211211"
            className="font-semibold text-white hover:underline"
          >
            +91 95522 11211
          </a>
        </p>
        <p className="mt-6 text-white/40">
          © {new Date().getFullYear()}{" "}
          <Link href="/" className="text-white/70 hover:text-white">
            Anand Travels
          </Link>
          . All rights reserved.
        </p>
      </footer>
    </main>
  );
}
