"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  USER_CATEGORIES,
  USER_ROLES,
  deleteOfficeUser,
  loadOfficeUsers,
  type OfficeUser,
  type UserCategory,
  type UserRoleLevel,
} from "@/lib/office-users";

export default function OfficeUsersPage() {
  const router = useRouter();
  const [items, setItems] = useState<OfficeUser[]>([]);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<"all" | UserRoleLevel>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | UserCategory>(
    "all"
  );
  const [pendingDelete, setPendingDelete] = useState<OfficeUser | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await loadOfficeUsers();
        if (!cancelled) setItems(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Failed to load staff logins."
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (roleFilter !== "all" && item.role !== roleFilter) return false;
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.userName.toLowerCase().includes(q) ||
        item.billingLocation.toLowerCase().includes(q) ||
        item.mobile.toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q) ||
        String(item.id).includes(q)
      );
    });
  }, [categoryFilter, items, query, roleFilter]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await deleteOfficeUser(pendingDelete.id);
      setItems(await loadOfficeUsers());
      setPendingDelete(null);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to delete staff account."
      );
    }
  }

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="w-full">
      {error && (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800/70">
            Masters
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900 sm:text-[1.75rem]">
            Staff logins
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {filtered.length} of {items.length} staff
          </p>
        </div>
        <Link
          href="/backoffice/office-users/new"
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white transition hover:bg-teal-900"
        >
          <Plus size={16} />
          Add staff
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-stone-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative min-w-0 flex-1 sm:max-w-sm">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search staff…"
              className="h-10 w-full rounded-xl border border-stone-200 pl-9 pr-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10"
            />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value as "all" | UserRoleLevel)
              }
              className="h-10 rounded-xl border border-stone-200 px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10"
            >
              <option value="all">All levels</option>
              {USER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as "all" | UserCategory)
              }
              className="h-10 rounded-xl border border-stone-200 px-3 text-sm outline-none focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10"
            >
              <option value="all">All categories</option>
              {USER_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
                <th className="border-r border-stone-200 px-4 py-3">Name</th>
                <th className="border-r border-stone-200 px-4 py-3">Level</th>
                <th className="border-r border-stone-200 px-4 py-3">Category</th>
                <th className="border-r border-stone-200 px-4 py-3">Location</th>
                <th className="border-r border-stone-200 px-4 py-3">Mobile</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-16 text-center text-stone-500"
                  >
                    No staff match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((item, index) => (
                  <tr
                    key={item.id}
                    role="link"
                    tabIndex={0}
                    onClick={() =>
                      router.push(`/backoffice/office-users/${item.id}`)
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(`/backoffice/office-users/${item.id}`);
                      }
                    }}
                    className={cn(
                      "cursor-pointer border-b border-stone-200/80 last:border-b-0 hover:bg-stone-50",
                      index % 2 === 1 && "bg-sky-50/40"
                    )}
                  >
                    <td className="border-r border-stone-200/70 px-4 py-3 font-semibold text-stone-900">
                      {item.userName}
                    </td>
                    <td className="border-r border-stone-200/70 px-4 py-3 text-stone-700">
                      {item.role}
                    </td>
                    <td className="border-r border-stone-200/70 px-4 py-3 text-stone-700">
                      {item.category || "—"}
                    </td>
                    <td className="border-r border-stone-200/70 px-4 py-3 text-stone-700">
                      {item.billingLocation || "—"}
                    </td>
                    <td className="border-r border-stone-200/70 px-4 py-3 text-stone-700">
                      {item.mobile || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPendingDelete(item);
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 size={12} />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-stone-900/40"
            aria-label="Close"
            onClick={() => setPendingDelete(null)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-stone-900">
              Delete staff account?
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Remove{" "}
              <span className="font-semibold">{pendingDelete.userName}</span>{" "}
              from the list.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold text-stone-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="h-10 rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
