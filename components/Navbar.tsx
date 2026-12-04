"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogIn, LogOut, Menu, User, UserPlus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { isStaffRole } from "@/lib/auth";
import { useAuth } from "@/components/auth/AuthProvider";

const navLinks = [
  { label: "Ticket Booking", href: "/booking" },
  { label: "Veena World Tours", href: "/tours" },
  { label: "Rentals", href: "/hire" },
  { label: "Forex", href: "/forex" },
  { label: "Import/Export", href: "/import-export" },
];

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, ready, signOut } = useAuth();
  const profileRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const isHero = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setProfileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!profileRef.current?.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  function handleSignOut() {
    signOut();
    setMenuOpen(false);
    setProfileOpen(false);
    router.push("/signin");
  }

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 border-b-2 border-[var(--brand)]/35 bg-[var(--paper)] shadow-[0_4px_14px_rgba(15,40,36,0.12)] backdrop-blur-md transition-all duration-300",
        isHero && !scrolled && "bg-[var(--paper)]/97"
      )}
    >
      <nav
        className="flex h-16 w-full items-center justify-between gap-6 px-4 sm:px-6 lg:px-10"
        aria-label="Main navigation"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="Anand Travels — home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand)] font-display text-sm font-semibold tracking-wide text-white">
            AT
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block font-display text-lg font-semibold tracking-tight text-black">
              Anand Travels
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-[var(--brand)]">
              Bibwewadi, Pune
            </span>
          </span>
        </Link>

        <ul
          className="hidden flex-1 items-center justify-center gap-1 md:flex"
          role="list"
        >
          {navLinks.map(({ label, href }) => {
            const active = pathname.startsWith(href);
            return (
              <li key={label}>
                <Link
                  href={href}
                  className={cn(
                    "relative rounded-lg px-3.5 py-2 text-sm font-semibold text-black transition-colors hover:bg-stone-100",
                    active &&
                      "bg-[var(--brand-soft)] text-[var(--brand-deep)] hover:bg-[var(--brand-soft)]"
                  )}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden shrink-0 items-center gap-2 md:flex">
          {!ready ? (
            <div
              className="h-10 w-10 animate-pulse rounded-full bg-stone-200"
              aria-hidden
            />
          ) : user ? (
            <div
              ref={profileRef}
              className="relative"
              onMouseEnter={() => setProfileOpen(true)}
              onMouseLeave={() => setProfileOpen(false)}
            >
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((open) => !open)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand)] text-sm font-bold text-white ring-2 ring-[var(--brand-soft)] transition"
              >
                {initials(user.name)}
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full z-50 pt-2">
                  <div
                    role="menu"
                    className="w-56 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-lg"
                  >
                    <div className="border-b border-stone-100 px-3.5 py-3">
                      <p className="truncate text-sm font-semibold text-stone-900">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-stone-500">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      href="/dashboard"
                      role="menuitem"
                      className="flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
                      onClick={() => setProfileOpen(false)}
                    >
                      <User size={15} />
                      Profile
                    </Link>
                    {isStaffRole(user.role) && (
                      <Link
                        href="/backoffice/dashboard"
                        role="menuitem"
                        className="flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
                        onClick={() => setProfileOpen(false)}
                      >
                        Backoffice
                      </Link>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm font-medium text-rose-700 hover:bg-rose-50"
                    >
                      <LogOut size={15} />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/signin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-4 py-2 text-sm font-semibold text-black transition hover:bg-stone-50"
              >
                <LogIn size={14} />
                Sign In
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--brand-deep)]"
              >
                <UserPlus size={14} />
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-black transition-colors hover:bg-stone-100 md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-label="Toggle mobile menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-stone-100 bg-white px-4 pb-4 pt-2 shadow-lg md:hidden">
          <ul className="mb-3 flex flex-col" role="list">
            {navLinks.map(({ label, href }) => {
              const active = pathname.startsWith(href);
              return (
                <li key={label}>
                  <Link
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between border-b border-stone-50 py-3 text-sm font-semibold last:border-0",
                      active
                        ? "text-[var(--brand)]"
                        : "text-black hover:text-[var(--brand)]"
                    )}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-col gap-2">
            {!ready ? (
              <div className="h-10 animate-pulse rounded-lg bg-stone-200" aria-hidden />
            ) : user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-200 py-2.5 text-sm font-semibold text-black"
                >
                  <User size={14} /> Profile
                </Link>
                {isStaffRole(user.role) && (
                  <Link
                    href="/backoffice/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--brand)]/20 bg-[var(--brand-soft)] py-2.5 text-sm font-semibold text-[var(--brand-deep)]"
                  >
                    Backoffice
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-stone-900 py-2.5 text-sm font-semibold text-white"
                >
                  <LogOut size={14} /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/signin"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-200 py-2.5 text-sm font-semibold text-black"
                >
                  <LogIn size={14} /> Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--brand)] py-2.5 text-sm font-semibold text-white"
                >
                  <UserPlus size={14} /> Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
