"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  Ticket,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  IndianRupee,
  Package,
  Map,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { clearAuth, getStoredUser, getToken, type AuthUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const sidebarLinks = [
  { label: "Rentals", href: "/dashboard/requests", icon: ClipboardList },
  { label: "Tickets", href: "/dashboard/tickets", icon: Ticket },
  { label: "Veena Tours", href: "/dashboard/tours", icon: Map },
  { label: "Forex", href: "/dashboard/forex", icon: IndianRupee },
  { label: "Import/Export", href: "/dashboard/import-export", icon: Package },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace(`/signin?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setUser(getStoredUser());
    setReady(true);
  }, [pathname, router]);

  function handleSignOut() {
    clearAuth();
    router.push("/signin");
  }

  if (!ready) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-16 flex items-center justify-center bg-slate-50">
          <div className="w-8 h-8 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-16 bg-slate-50">
        <div className="w-full px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
          <div className="mb-6 flex items-center justify-between gap-4 lg:hidden">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                Account
              </p>
              <h1 className="text-xl font-bold text-slate-900">
                {user?.name ?? "Dashboard"}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="h-10 w-10 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-700"
              aria-label="Toggle dashboard menu"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
            <aside
              className={cn(
                "bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden",
                mobileNavOpen ? "block" : "hidden lg:block"
              )}
            >
              <div className="hidden lg:block px-5 py-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                    <LayoutDashboard size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {user?.name ?? "Traveler"}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                </div>
              </div>

              <nav className="p-3 space-y-1" aria-label="Dashboard">
                {sidebarLinks.map(({ label, href, icon: Icon }) => {
                  const active = pathname === href || pathname.startsWith(`${href}/`);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileNavOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                        active
                          ? "bg-emerald-50 text-emerald-800"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      )}
                    >
                      <Icon size={17} />
                      {label}
                    </Link>
                  );
                })}
              </nav>

              <div className="p-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                >
                  <LogOut size={17} />
                  Sign out
                </button>
              </div>
            </aside>

            <main className="min-w-0">{children}</main>
          </div>
        </div>
      </div>
    </>
  );
}
