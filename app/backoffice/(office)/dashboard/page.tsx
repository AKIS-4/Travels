"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Briefcase,
  Bus,
  Car,
  CheckCircle2,
  Clock3,
  IndianRupee,
  Map,
  MessageSquare,
  Ticket,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiFetch } from "@/lib/api";
import {
  LEAD_LIST_PATH,
  LEAD_STATUS_LABEL,
  LEAD_TYPE_LABEL,
  leadDetailPath,
  type LeadType,
  type StaffDashboard,
} from "@/lib/backoffice";
import { cn } from "@/lib/utils";

const STATUS_COLORS = [
  "#d97706",
  "#0284c7",
  "#4f46e5",
  "#0f5c56",
  "#78716c",
];

const TYPE_COLORS = [
  "#1c1917",
  "#0f5c56",
  "#0a3f3b",
  "#059669",
  "#57534e",
];

function formatInr(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function shortDay(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-stone-200 bg-white px-3 py-2 shadow-lg">
      {label ? (
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
          {label}
        </p>
      ) : null}
      {payload.map((item) => (
        <p key={item.name} className="text-sm font-medium text-stone-800">
          <span
            className="mr-2 inline-block h-2 w-2 rounded-full"
            style={{ background: item.color || "var(--brand)" }}
          />
          {item.name}:{" "}
          {typeof item.value === "number" && item.name === "amount"
            ? formatInr(item.value)
            : item.value}
        </p>
      ))}
    </div>
  );
}

export default function BackofficeDashboardPage() {
  const [data, setData] = useState<StaffDashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const next = await apiFetch<StaffDashboard>("/api/v1/staff/dashboard");
      setData(next);
      setError(null);
    } catch {
      setData(null);
      setError("Could not load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const dutyChart = useMemo(
    () =>
      (data?.dutyTrend || []).map((row) => ({
        ...row,
        label: shortDay(row.date),
      })),
    [data]
  );

  const statusMix = data?.statusMix || [];
  const statusTotal = useMemo(
    () => statusMix.reduce((sum, row) => sum + (row.value || 0), 0),
    [statusMix]
  );

  const kpis = [
    {
      label: "Open pipeline",
      value: data?.openPipeline,
      hint: "Pending · contacted · quoted",
      icon: Clock3,
      href: "/backoffice/enquiries/tickets",
    },
    {
      label: "Cab open",
      value: data?.rentalOpen,
      hint: "Needs desk follow-up",
      icon: Car,
      href: "/backoffice/bookings/cabs",
    },
    {
      label: "Group open",
      value: data?.groupOpen,
      hint: "Coach enquiries live",
      icon: Bus,
      href: "/backoffice/bookings/group",
    },
    {
      label: "Live On Call",
      value: data?.onCallBooked,
      hint: "Booked duties",
      icon: Briefcase,
      href: "/backoffice/bookings/on-call",
    },
    {
      label: "Duty value",
      value: data ? formatInr(data.onCallAmount) : undefined,
      hint: "Booked + closed amount",
      icon: IndianRupee,
      href: "/backoffice/bookings/on-call",
    },
  ];

  const typeLinks: {
    type: LeadType;
    icon: typeof Ticket;
    count?: number;
  }[] = [
    { type: "ticket", icon: Ticket, count: data?.ticket },
    { type: "rental", icon: Car, count: data?.rental },
    { type: "group", icon: Bus, count: data?.group },
    { type: "forex", icon: IndianRupee, count: data?.forex },
    { type: "tour", icon: Map, count: data?.tour },
  ];

  if (loading && !data) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--brand)] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="relative space-y-8 pb-8">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-6 h-56 rounded-3xl bg-[radial-gradient(ellipse_at_top,_var(--brand-soft)_0%,_transparent_70%)]"
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--brand)]">
          Operations
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
          Dashboard
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-stone-500">
          What needs attention today — open enquiries, live duties, and the last
          two weeks of On Call work.
        </p>
        {error ? (
          <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800">
            {error}
          </p>
        ) : null}
      </motion.div>

      <section className="relative grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.04 * index }}
            >
              <Link
                href={item.href}
                className="group block overflow-hidden rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm backdrop-blur transition hover:border-[var(--brand)]/30 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-stone-500">
                      {item.label}
                    </p>
                    <p className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[var(--ink)]">
                      {item.value ?? "—"}
                    </p>
                    <p className="mt-1 text-[11px] text-stone-400">{item.hint}</p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-deep)] transition group-hover:bg-[var(--brand)] group-hover:text-white">
                    <Icon size={18} />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </section>

      <section className="relative grid gap-5 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm lg:col-span-3"
        >
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
                Duties · last 14 days
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                On Call bookings by duty date (excludes cancelled)
              </p>
            </div>
            <Link
              href="/backoffice/bookings/on-call"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline"
            >
              On Call <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dutyChart}>
                <defs>
                  <linearGradient id="dutyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0f5c56" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#0f5c56" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#a8a29e", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#a8a29e", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="duties"
                  name="duties"
                  stroke="#0f5c56"
                  strokeWidth={2.5}
                  fill="url(#dutyFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm lg:col-span-2"
        >
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
            Enquiry pipeline
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">Status mix across all desks</p>
          <div className="mt-3 h-72 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusMix}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={78}
                  outerRadius={118}
                  paddingAngle={3}
                  labelLine={false}
                  label={({
                    cx,
                    cy,
                    midAngle,
                    innerRadius,
                    outerRadius,
                    value,
                  }) => {
                    if (!value || !statusTotal) return null;
                    const pct = Math.round((Number(value) / statusTotal) * 100);
                    if (pct < 6) return null;
                    const radius =
                      Number(innerRadius) +
                      (Number(outerRadius) - Number(innerRadius)) * 0.55;
                    const x =
                      Number(cx) +
                      radius * Math.cos((-Number(midAngle) * Math.PI) / 180);
                    const y =
                      Number(cy) +
                      radius * Math.sin((-Number(midAngle) * Math.PI) / 180);
                    return (
                      <text
                        x={x}
                        y={y}
                        fill="#fff"
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ fontSize: 13, fontWeight: 700 }}
                      >
                        {pct}%
                      </text>
                    );
                  }}
                >
                  {statusMix.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={STATUS_COLORS[i % STATUS_COLORS.length]}
                    />
                  ))}
                  <Label
                    position="center"
                    content={({ viewBox }) => {
                      if (!viewBox || !("cx" in viewBox)) return null;
                      const { cx, cy } = viewBox;
                      return (
                        <g>
                          <text
                            x={cx}
                            y={Number(cy) - 8}
                            textAnchor="middle"
                            style={{
                              fill: "#1c1917",
                              fontSize: 32,
                              fontWeight: 650,
                            }}
                          >
                            {statusTotal}
                          </text>
                          <text
                            x={cx}
                            y={Number(cy) + 16}
                            textAnchor="middle"
                            style={{
                              fill: "#a8a29e",
                              fontSize: 11,
                              fontWeight: 600,
                              letterSpacing: "0.08em",
                            }}
                          >
                            TOTAL
                          </text>
                        </g>
                      );
                    }}
                  />
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0];
                    const value = Number(row.value || 0);
                    const pct = statusTotal
                      ? Math.round((value / statusTotal) * 100)
                      : 0;
                    return (
                      <div className="rounded-xl border border-stone-200 bg-white px-3 py-2 shadow-lg">
                        <p className="text-sm font-semibold text-stone-900">
                          {row.name}
                        </p>
                        <p className="mt-0.5 text-xs text-stone-500">
                          {value} · {pct}%
                        </p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
            {statusMix.map((row, i) => {
              const pct = statusTotal
                ? Math.round((row.value / statusTotal) * 100)
                : 0;
              return (
                <li
                  key={row.name}
                  className="flex items-center justify-between gap-2 text-sm text-stone-600"
                >
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        background: STATUS_COLORS[i % STATUS_COLORS.length],
                      }}
                    />
                    {row.name}
                  </span>
                  <span className="font-semibold text-stone-900">
                    {row.value}
                    <span className="ml-1.5 font-medium text-stone-400">
                      ({pct}%)
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </motion.div>
      </section>

      <section className="relative grid gap-5 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18 }}
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm lg:col-span-2"
        >
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
            By enquiry type
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">Volume across channels</p>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.typeMix || []} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#a8a29e", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#a8a29e", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" name="enquiries" radius={[8, 8, 0, 0]}>
                  {(data?.typeMix || []).map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={TYPE_COLORS[i % TYPE_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {typeLinks.map(({ type, icon: Icon, count }) => (
              <Link
                key={type}
                href={LEAD_LIST_PATH[type]}
                className="flex items-center gap-2 rounded-xl border border-stone-100 bg-stone-50/80 px-2.5 py-2 text-xs font-medium text-stone-700 transition hover:border-[var(--brand)]/25 hover:bg-[var(--brand-soft)]"
              >
                <Icon size={14} className="text-[var(--brand)]" />
                <span className="min-w-0 flex-1 truncate">
                  {LEAD_TYPE_LABEL[type]}
                </span>
                <span className="font-semibold text-stone-900">{count ?? "—"}</span>
              </Link>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.22 }}
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm lg:col-span-3"
        >
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
                Needs attention
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                Open enquiries waiting on the desk
              </p>
            </div>
          </div>
          {(data?.attention.length ?? 0) === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-stone-200 bg-stone-50/50 text-center">
              <CheckCircle2 className="text-[var(--brand)]" size={28} />
              <p className="mt-2 text-sm font-medium text-stone-800">
                Inbox is clear
              </p>
              <p className="mt-0.5 text-xs text-stone-500">
                No pending, contacted, or quoted items right now.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {data!.attention.map((item) => (
                <li key={`${item.type}-${item.id}`}>
                  <Link
                    href={leadDetailPath(item.type, item.id)}
                    className="flex items-start gap-3 py-3 transition hover:bg-stone-50/80"
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--brand-deep)]",
                        item.status === "pending"
                          ? "bg-amber-50 text-amber-700"
                          : item.status === "quoted"
                            ? "bg-indigo-50 text-indigo-700"
                            : "bg-sky-50 text-sky-700"
                      )}
                    >
                      {item.status === "pending" ? (
                        <Clock3 size={15} />
                      ) : item.status === "quoted" ? (
                        <MessageSquare size={15} />
                      ) : (
                        <MessageSquare size={15} />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-stone-900">
                          {item.customer || "Customer"}
                        </p>
                        <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-500">
                          {LEAD_TYPE_LABEL[item.type]}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                          {LEAD_STATUS_LABEL[item.status as keyof typeof LEAD_STATUS_LABEL] ||
                            item.status}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-stone-500">
                        {item.summary}
                      </p>
                    </div>
                    <ArrowUpRight size={14} className="mt-1 shrink-0 text-stone-300" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </section>

      <section className="relative grid gap-5 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.26 }}
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
                Today&apos;s duties
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                On Call running or scheduled for today
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-stone-500">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 size={12} className="text-teal-700" />{" "}
                {data?.onCallClosed ?? 0} closed
              </span>
              <span className="inline-flex items-center gap-1">
                <XCircle size={12} className="text-stone-400" />{" "}
                {data?.onCallCancelled ?? 0} cancelled
              </span>
            </div>
          </div>
          {(data?.todayDuties.length ?? 0) === 0 ? (
            <p className="rounded-xl bg-stone-50 px-4 py-8 text-center text-sm text-stone-500">
              No active duties dated today.
            </p>
          ) : (
            <ul className="space-y-2">
              {data!.todayDuties.map((duty) => (
                <li key={duty.id}>
                  <Link
                    href={`/backoffice/bookings/on-call/${duty.id}`}
                    className="flex items-center gap-3 rounded-xl border border-stone-100 bg-stone-50/60 px-3 py-2.5 transition hover:border-[var(--brand)]/25 hover:bg-[var(--brand-soft)]/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-stone-900">
                        {duty.bookingNo || `Duty #${duty.id}`} · {duty.client || "—"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-stone-500">
                        {[duty.reportingTime, duty.vehNo, duty.driver]
                          .filter(Boolean)
                          .join(" · ") || "No vehicle / driver yet"}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-stone-700">
                      {formatInr(duty.amount)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="overflow-hidden rounded-2xl border border-stone-200/80 bg-[var(--brand-deep)] p-5 text-white shadow-sm"
        >
          <h2 className="font-display text-lg font-semibold">Quick desk</h2>
          <p className="mt-1 text-sm text-white/65">
            Jump into the flows that matter for partial production.
          </p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {[
              {
                href: "/backoffice/bookings/cabs",
                label: "Cab enquiries",
                hint: `${data?.rentalOpen ?? 0} open`,
              },
              {
                href: "/backoffice/bookings/group",
                label: "Group enquiries",
                hint: `${data?.groupOpen ?? 0} open`,
              },
              {
                href: "/backoffice/bookings/on-call",
                label: "On Call board",
                hint: `${data?.onCallBooked ?? 0} live`,
              },
              {
                href: "/backoffice/bookings/on-call/new",
                label: "Add manual duty",
                hint: "New booking",
              },
              {
                href: "/backoffice/enquiries/tickets",
                label: "Tickets",
                hint: `${data?.ticket ?? 0} total`,
              },
              {
                href: "/backoffice/masters/vehicles",
                label: "Fleet register",
                hint: "Plates & types",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 transition hover:bg-white/10"
              >
                <p className="text-sm font-semibold">{item.label}</p>
                <p className="mt-0.5 text-xs text-white/55">{item.hint}</p>
              </Link>
            ))}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
