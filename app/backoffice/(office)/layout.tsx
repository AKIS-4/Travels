"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronLeft,
  Circle,
  FileSpreadsheet,
  LayoutDashboard,
  Menu,
  PieChart,
  Search,
  Settings,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getStoredUser, isOwnerRole } from "@/lib/auth";

type NavSectionId =
  | "desk"
  | "masters"
  | "bookings"
  | "billings"
  | "finance"
  | "mis";

type MasterNavItem = {
  label: string;
  href: string;
};

const deskNav: MasterNavItem[] = [
  { label: "Inbox", href: "/backoffice/dashboard" },
  { label: "Tickets", href: "/backoffice/tickets" },
  { label: "Rentals", href: "/backoffice/rentals" },
  { label: "Forex", href: "/backoffice/forex" },
  { label: "Import/Export", href: "/backoffice/import-export" },
  { label: "Veena World Tours", href: "/backoffice/tours" },
];

const mastersNav: MasterNavItem[] = [
  { label: "Client rates", href: "/backoffice/rate-master" },
  { label: "Company profile", href: "/backoffice/company-profile" },
  { label: "Employees", href: "/backoffice/employees" },
  { label: "Ledgers", href: "/backoffice/ledgers" },
  { label: "Package types", href: "/backoffice/package-types" },
  { label: "Staff logins", href: "/backoffice/office-users" },
  { label: "Vehicle types", href: "/backoffice/vehicle-types" },
  { label: "Vehicles", href: "/backoffice/vehicle-register" },
];

const bookingsNav: MasterNavItem[] = [
  { label: "On Call", href: "/backoffice/bookings/on-call" },
];

const billingsNav: MasterNavItem[] = [
  { label: "Multi-Duty", href: "/backoffice/billings/multi-duty" },
  { label: "Monthly Log Sheet", href: "/backoffice/billings/monthly-log" },
  { label: "Statements", href: "/backoffice/billings/statements" },
];

const financeNav: MasterNavItem[] = [
  { label: "Vendor Payment", href: "/backoffice/finance/vendor-payment" },
  { label: "Client Receipt", href: "/backoffice/finance/client-receipt" },
  { label: "Expenses", href: "/backoffice/finance/expenses" },
];

const misNav: MasterNavItem[] = [
  { label: "Data MIS", href: "/backoffice/mis/data" },
];

const sectionHrefs: Record<NavSectionId, string[]> = {
  desk: [...deskNav.map((item) => item.href), "/backoffice/leads"],
  masters: mastersNav.map((item) => item.href),
  bookings: bookingsNav.map((item) => item.href),
  billings: billingsNav.map((item) => item.href),
  finance: financeNav.map((item) => item.href),
  mis: misNav.map((item) => item.href),
};

function sectionFromPath(pathname: string): NavSectionId | null {
  const match = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const order: NavSectionId[] = [
    "desk",
    "masters",
    "bookings",
    "billings",
    "finance",
    "mis",
  ];

  for (const id of order) {
    if (sectionHrefs[id].some(match)) return id;
  }
  return null;
}

export default function OfficeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [openSection, setOpenSection] = useState<NavSectionId | null>("desk");
  const user = getStoredUser();
  const showOwner = isOwnerRole(user?.role);

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  useEffect(() => {
    const active = sectionFromPath(pathname);
    if (active) setOpenSection(active);
  }, [pathname]);

  function toggleSection(id: NavSectionId) {
    setOpenSection((current) => (current === id ? null : id));
  }

  function NavGroup({
    id,
    label,
    icon: Icon,
    items,
  }: {
    id: NavSectionId;
    label: string;
    icon: typeof LayoutDashboard;
    items: MasterNavItem[];
  }) {
    const open = openSection === id;
    const sectionActive = sectionHrefs[id].some((href) => isActive(href));

    return (
      <div className="mt-0.5">
        <button
          type="button"
          onClick={() => toggleSection(id)}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold tracking-wide transition-colors",
            sectionActive || open
              ? "bg-teal-500/15 text-teal-50"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          )}
        >
          <Icon
            size={15}
            className={cn(
              sectionActive || open ? "text-teal-300" : "text-slate-400"
            )}
          />
          <span className="flex-1 text-left">{label}</span>
          <ChevronDown
            size={14}
            className={cn(
              "text-slate-500 transition-transform duration-200",
              open && "rotate-180 text-teal-300/80"
            )}
          />
        </button>

        <div
          className={cn(
            "grid transition-[grid-template-rows] duration-200 ease-out",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          )}
        >
          <div className="overflow-hidden">
            <div className="mt-1 ml-3 space-y-0.5 border-l border-white/10 pl-2.5 pb-1">
              {items.map((item) => {
                const activeItem = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] transition-colors",
                      activeItem
                        ? "bg-teal-500 font-semibold text-slate-950 shadow-sm shadow-teal-900/30"
                        : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                    )}
                  >
                    <Circle
                      size={6}
                      className={
                        activeItem
                          ? "fill-slate-950 text-slate-950"
                          : "text-slate-600"
                      }
                    />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navLinks = (
    <nav
      className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2.5 pb-3 pt-5"
      aria-label="Backoffice"
    >
      <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
        Operations
      </p>
      <NavGroup id="desk" label="Desk" icon={LayoutDashboard} items={deskNav} />

      <p className="mb-1.5 mt-4 px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
        Anand office
      </p>
      <NavGroup
        id="masters"
        label="Masters"
        icon={Building2}
        items={mastersNav}
      />
      <NavGroup
        id="bookings"
        label="Bookings"
        icon={Briefcase}
        items={bookingsNav}
      />
      <NavGroup
        id="billings"
        label="Billings"
        icon={FileSpreadsheet}
        items={billingsNav}
      />
      <NavGroup id="finance" label="Finance" icon={Wallet} items={financeNav} />
      <NavGroup id="mis" label="MIS" icon={PieChart} items={misNav} />
    </nav>
  );

  const sidebarInner = (
    <div className="flex h-full w-60 flex-col bg-[#0f1f24]">
      {navLinks}
      {showOwner && (
        <div className="border-t border-white/10 px-2.5 py-2">
          <Link
            href="/backoffice/settings"
            onClick={() => setMobileDrawerOpen(false)}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold tracking-wide transition-colors",
              isActive("/backoffice/settings")
                ? "bg-teal-500 text-slate-950"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            )}
          >
            <Settings
              size={15}
              className={
                isActive("/backoffice/settings")
                  ? "text-slate-950"
                  : "text-slate-400"
              }
            />
            Settings
          </Link>
        </div>
      )}
      <div className="border-t border-white/10 px-4 py-3">
        <p className="truncate text-xs font-semibold text-slate-200">
          {user?.name ?? "Staff"}
        </p>
        <p className="truncate text-[11px] text-slate-500">
          {user?.email ?? "—"}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#eef2f1] text-stone-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-[0_1px_0_rgba(15,23,42,0.04)] backdrop-blur-xl">
        <div className="flex h-14 items-center gap-3 px-3 sm:px-5">
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 lg:hidden"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={17} />
            </button>
            <button
              type="button"
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 lg:flex"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-label={drawerOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              {drawerOpen ? <ChevronLeft size={17} /> : <Menu size={17} />}
            </button>
            <div className="hidden h-6 w-px bg-slate-200 sm:block" />
            <Link
              href="/backoffice/dashboard"
              className="hidden min-w-0 items-center gap-2.5 sm:flex"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-800 text-[11px] font-bold tracking-wide text-white">
                AT
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold text-slate-900">
                  Anand Travels
                </p>
                <p className="text-[11px] font-medium text-teal-800/70">
                  Backoffice
                </p>
              </div>
            </Link>
          </div>

          <div className="mx-auto hidden w-full max-w-lg flex-1 md:block">
            <label className="relative block">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                placeholder="Search bookings, ledgers, bills…"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-700/35 focus:bg-white focus:ring-2 focus:ring-teal-800/10"
              />
            </label>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900 sm:inline-flex"
            >
              <BookOpen size={13} />
              Public site
            </Link>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1 pl-1 pr-3 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f1f24] text-[11px] font-bold text-teal-100">
                {(user?.name || "A").slice(0, 1).toUpperCase()}
              </span>
              <div className="hidden min-w-0 leading-tight sm:block">
                <p className="max-w-[8.5rem] truncate text-xs font-semibold text-slate-800">
                  {user?.name ?? "Staff"}
                </p>
                <p className="text-[10px] font-medium capitalize text-slate-500">
                  {user?.role ?? "staff"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside
          className={cn(
            "sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 overflow-hidden shadow-[4px_0_24px_rgba(15,31,36,0.08)] transition-[width] duration-200 ease-out lg:block",
            drawerOpen ? "w-60" : "w-0"
          )}
        >
          {sidebarInner}
        </aside>

        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
              aria-label="Close menu"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <aside className="absolute inset-y-0 left-0 flex w-[min(18rem,88vw)] flex-col shadow-2xl">
              <div className="absolute right-3 top-3 z-10">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-slate-200 hover:bg-white/15"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>
              {sidebarInner}
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-5 lg:px-6 lg:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
