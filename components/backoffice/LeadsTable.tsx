"use client";

import Link from "next/link";
import StatusBadge from "@/components/backoffice/StatusBadge";
import TypeBadge from "@/components/backoffice/TypeBadge";
import { leadDetailPath, type BackofficeLead } from "@/lib/backoffice";

type LeadsTableProps = {
  leads: BackofficeLead[];
  showType?: boolean;
};

function formatWhen(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function LeadsTable({ leads, showType = true }: LeadsTableProps) {
  if (leads.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
        <p className="text-sm font-semibold text-slate-900">No leads yet</p>
        <p className="mt-1 text-sm text-slate-500">
          New customer submissions from the site will show up here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Ref</th>
              {showType && <th className="px-4 py-3 font-semibold">Type</th>}
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Summary</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Created</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => {
              const rowKey = `${lead.type}-${lead.id}`;
              const href = leadDetailPath(lead.type, lead.id);
              return (
                <tr key={rowKey} className="hover:bg-slate-50/70 group">
                  <td className="px-4 py-3.5">
                    <Link
                      href={href}
                      className="font-mono text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      {lead.ref}
                    </Link>
                  </td>
                  {showType && (
                    <td className="px-4 py-3.5">
                      <Link href={href}>
                        <TypeBadge type={lead.type} />
                      </Link>
                    </td>
                  )}
                  <td className="px-4 py-3.5">
                    <Link href={href} className="block">
                      <p className="font-semibold text-slate-900 group-hover:text-emerald-800">
                        {lead.customer}
                      </p>
                      <p className="text-xs text-slate-500">{lead.phone}</p>
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 max-w-[280px]">
                    <Link href={href} className="block">
                      <p className="truncate text-slate-700" title={lead.summary}>
                        {lead.summary}
                      </p>
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <Link href={href}>
                      <StatusBadge status={lead.status} />
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                    <Link href={href}>{formatWhen(lead.created_at)}</Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={href}
                        className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Open
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
