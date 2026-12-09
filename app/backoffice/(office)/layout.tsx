"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  Building2,
  ClipboardList,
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
import { getStoredUser, isOwnerAccess } from "@/lib/auth";

type NavSectionId =
  | "enquiries"
  | "masters"
  | "bookings"
  | "billings"
  | "finance"
  | "mis";

/** Temporary deploy flags: green = production-safe, yellow = in progress, red = not ready. */
type ReadyFlag = true | "yellow" | false;

type MasterNavItem = {
  label: string;
  href: string;
  ready?: ReadyFlag;
};

function readyTone(ready: ReadyFlag | undefined): ReadyFlag {
  if (ready === true) return true;
  if (ready === "yellow") return "yellow";
  return false;
}

function sectionReadyFlag(items: MasterNavItem[]): ReadyFlag {
  if (items.length === 0) return false;
  const tones = items.map((item) => readyTone(item.ready));
  if (tones.every((t) => t === true)) return true;
  if (tones.every((t) => t === "yellow")) return "yellow";
  if (tones.some((t) => t === false)) return false;
  return "yellow";
}

function ReadyMark({ ready }: { ready: ReadyFlag | undefined }) {
  const tone = readyTone(ready);
  return (
    <span
      title={
        tone === true
          ? "Production ready"
          : tone === "yellow"
            ? "In progress"
            : "Not ready"
      }
      className={cn(
        "ml-auto h-2 w-2 shrink-0 rounded-full",
        tone === true
          ? "bg-emerald-400"
          : tone === "yellow"
            ? "bg-amber-400"
            : "bg-rose-500"
      )}
    />
  );
}

const enquiriesNav: MasterNavItem[] = [
  { label: "Tickets", href: "/backoffice/enquiries/tickets", ready: true },
  { label: "Forex", href: "/backoffice/enquiries/forex", ready: true },
  { label: "Veena World Tours", href: "/backoffice/enquiries/tours", ready: true },
];

const mastersNav: MasterNavItem[] = [
  { label: "Company profile", href: "/backoffice/masters/company-profile", ready: true },
  { label: "Employees", href: "/backoffice/masters/employees", ready: true },
  { label: "Ledgers", href: "/backoffice/masters/ledgers", ready: true },
  { label: "Package types", href: "/backoffice/masters/package-types", ready: true },
  { label: "Client rates", href: "/backoffice/masters/rate-master", ready: true },
  { label: "Vehicles", href: "/backoffice/masters/vehicles", ready: true },
];

const bookingsNav: MasterNavItem[] = [
  { label: "Cab enquiries", href: "/backoffice/bookings/cabs", ready: true },
  { label: "Group enquiries", href: "/backoffice/bookings/group", ready: true },
  { label: "On Call", href: "/backoffice/bookings/on-call", ready: true },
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
  enquiries: enquiriesNav.map((item) => item.href),
  masters: mastersNav.map((item) => item.href),
  bookings: bookingsNav.map((item) => item.href),
  billings: billingsNav.map((item) => item.href),
  finance: financeNav.map((item) => item.href),
  mis: misNav.map((item) => item.href),
};

function sectionFromPath(pathname: string): NavSectionId | null {
  const order: NavSectionId[] = [
    "enquiries",
    "masters",
    "bookings",
    "billings",
    "finance",
    "mis",
  ];
  for (const id of order) {
    const prefix = `/backoffice/${id}`;
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return id;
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
  const [openSection, setOpenSection] = useState<NavSectionId | null>(null);
  const user = getStoredUser();
  const showOwner = isOwnerAccess(user);

  function isActive(href: string) {
    if (href === "/backoffice/dashboard") {
      return pathname === "/backoffice/dashboard";
    }
    if (href === "/backoffice/masters/vehicles") {
      return (
        pathname.startsWith("/backoffice/masters/vehicles") ||
        pathname.startsWith("/backoffice/masters/vehicle-types")
      );
    }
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
    const sectionReady = sectionReadyFlag(items);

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
          <ReadyMark ready={sectionReady} />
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
                        ? "bg-white/10 font-semibold text-white"
                        : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                    )}
                  >
                    <Circle
                      size={6}
                      className={
                        activeItem
                          ? "fill-teal-300 text-teal-300"
                          : "text-slate-600"
                      }
                    />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    <ReadyMark ready={item.ready} />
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
      className="sidebar-scroll flex flex-1 flex-col gap-0.5 overflow-y-scroll px-2.5 pb-3 pt-5"
      aria-label="Backoffice"
    >
      <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
        Operations
      </p>
      <Link
        href="/backoffice/dashboard"
        onClick={() => setMobileDrawerOpen(false)}
        className={cn(
          "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold tracking-wide transition-colors",
          isActive("/backoffice/dashboard")
            ? "bg-teal-500/15 text-teal-50"
            : "text-slate-300 hover:bg-white/5 hover:text-white"
        )}
      >
        <LayoutDashboard
          size={15}
          className={
            isActive("/backoffice/dashboard") ? "text-teal-300" : "text-slate-400"
          }
        />
        <span className="min-w-0 flex-1 truncate">Dashboard</span>
        <ReadyMark ready={true} />
      </Link>
      <NavGroup
        id="enquiries"
        label="Enquiries"
        icon={ClipboardList}
        items={enquiriesNav}
      />

      <p className="mb-1.5 mt-4 px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
        Anand office
      </p>
      {showOwner && (
        <NavGroup
          id="masters"
          label="Masters"
          icon={Building2}
          items={mastersNav}
        />
      )}
      <NavGroup
        id="bookings"
        label="Bookings"
        icon={Briefcase}
        items={bookingsNav}
      />
      {showOwner && (
        <>
          <NavGroup
            id="billings"
            label="Billings"
            icon={FileSpreadsheet}
            items={billingsNav}
          />
          <NavGroup
            id="finance"
            label="Finance"
            icon={Wallet}
            items={financeNav}
          />
          <NavGroup id="mis" label="MIS" icon={PieChart} items={misNav} />
        </>
      )}
    </nav>
  );

  const sidebarInner = (
    <div className="flex h-full w-60 flex-col bg-[#0f1f24]">
      {navLinks}
      <div className="border-t border-white/10 px-2.5 py-2">
        {showOwner && (
          <Link
            href="/backoffice/office-users"
            onClick={() => setMobileDrawerOpen(false)}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold tracking-wide transition-colors",
              isActive("/backoffice/office-users")
                ? "bg-white/10 text-white"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            )}
          >
            <span className="min-w-0 flex-1 truncate">Backoffice access</span>
            <ReadyMark ready={true} />
          </Link>
        )}
        <Link
          href="/backoffice/settings"
          onClick={() => setMobileDrawerOpen(false)}
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold tracking-wide transition-colors",
            showOwner && "mt-1",
            isActive("/backoffice/settings")
              ? "bg-white/10 text-white"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          )}
        >
          <Settings
            size={15}
            className={
              isActive("/backoffice/settings")
                ? "text-teal-300"
                : "text-slate-400"
            }
          />
          <span className="min-w-0 flex-1 truncate">Settings</span>
          <ReadyMark ready={true} />
        </Link>
      </div>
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
    <div className="flex h-screen flex-col overflow-hidden bg-[#eef2f1] text-stone-900">
      <header className="z-40 shrink-0 border-b border-slate-200/80 bg-white/90 shadow-[0_1px_0_rgba(15,23,42,0.04)] backdrop-blur-xl">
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
                className="h-10 w-full rounded-xl border-2 border-stone-300 bg-[var(--paper)] pl-10 pr-4 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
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
                  {user?.backofficeLevel ?? "staff"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside
          className={cn(
            "hidden h-full shrink-0 overflow-hidden shadow-[4px_0_24px_rgba(15,31,36,0.08)] transition-[width] duration-200 ease-out lg:block",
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

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5 lg:px-6 lg:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
