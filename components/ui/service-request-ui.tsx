"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { CheckCircle2, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export const serviceInputClass =
  "w-full h-12 rounded-xl border-2 border-stone-300 bg-[var(--paper)] pl-10 pr-3.5 text-sm text-[var(--ink)] placeholder:text-stone-400 outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20";

export const serviceSelectClass =
  "w-full h-12 rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20";

export const serviceTextareaClass =
  "w-full resize-y rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 py-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20";

export const serviceLabelClass = "mb-2 block text-sm font-semibold text-stone-700";

export function FieldIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400">
      {children}
    </span>
  );
}

export function SectionHeading({
  step,
  title,
  subtitle,
}: {
  step: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] font-display text-sm font-semibold text-[var(--brand-deep)]">
        {step}
      </span>
      <div>
        <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
          {title}
        </h2>
        <p className="mt-1 text-sm text-stone-500">{subtitle}</p>
      </div>
    </div>
  );
}

export function ServicePageHero({
  eyebrow,
  title,
  subtitle,
  compact = false,
  overlapTabs = false,
  className,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  /** Use on pages without overlapping tabs — shorter strip. */
  compact?: boolean;
  /** Extra bottom space so overlapping tabs don’t crowd the subtitle. */
  overlapTabs?: boolean;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "bg-[var(--brand-deep)] px-4 text-center sm:px-6 lg:px-10",
        compact && !overlapTabs && "py-7 sm:py-8",
        compact && overlapTabs && "pb-12 pt-7 sm:pb-14 sm:pt-8",
        !compact && "pb-14 pt-8 lg:pb-16 lg:pt-10",
        className
      )}
    >
      <p className="mb-1.5 text-xs font-bold uppercase tracking-widest text-white/55">
        {eyebrow}
      </p>
      <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {title}
      </h1>
      <p className="mx-auto mt-2 max-w-xl text-sm text-white/65 sm:text-base">
        {subtitle}
      </p>
    </section>
  );
}

export function ServiceModeTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
}: {
  tabs: { value: T; label: string; icon: LucideIcon }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div className="flex justify-center">
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex w-fit gap-1 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-[0_8px_28px_rgba(28,25,23,0.12)]"
      >
        {tabs.map(({ value: tabValue, label, icon: Icon }) => {
          const active = value === tabValue;
          return (
            <button
              key={tabValue}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tabValue)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition",
                active
                  ? "bg-[var(--brand)] text-white shadow-sm"
                  : "text-stone-600 hover:bg-stone-50 hover:text-[var(--ink)]"
              )}
            >
              <Icon size={18} strokeWidth={1.85} />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ServiceFormShell({
  children,
  onSubmit,
  className,
}: {
  children: React.ReactNode;
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  className?: string;
}) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className={cn(
        "mt-5 w-full overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-[0_18px_50px_rgba(28,25,23,0.06)]",
        className
      )}
    >
      <div className="space-y-8 p-5 sm:p-8 lg:p-10">{children}</div>
    </form>
  );
}

export function ServiceConsentSubmit({
  consentId = "consent",
  consentChecked,
  onConsentChange,
  consentLabel,
  consentError,
  submitError,
  submitting,
  submitLabel,
  submittingLabel = "Submitting…",
}: {
  consentId?: string;
  consentChecked: boolean;
  onConsentChange: (checked: boolean) => void;
  consentLabel: string;
  consentError?: string;
  submitError?: string;
  submitting: boolean;
  submitLabel: string;
  submittingLabel?: string;
}) {
  return (
    <div className="pt-1">
      <label className="inline-flex cursor-pointer items-center gap-3">
        <input
          id={consentId}
          type="checkbox"
          checked={consentChecked}
          onChange={(e) => onConsentChange(e.target.checked)}
          className="h-4 w-4 shrink-0 rounded border-stone-300 accent-[var(--brand)]"
        />
        <span className="whitespace-nowrap text-sm text-stone-600">
          {consentLabel}
        </span>
      </label>
      {consentError && <p className="mt-2 text-sm text-red-600">{consentError}</p>}
      {submitError && <p className="mt-3 text-sm text-red-600">{submitError}</p>}
      <div className="mt-4 flex justify-center">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 min-w-[240px] items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-8 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[var(--brand-deep)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send size={17} />
          {submitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </div>
  );
}

export function ServiceSuccessCard({
  requestId,
  title,
  message,
  actionHref,
  actionLabel,
  onAgain,
  againLabel = "Submit another request",
}: {
  requestId: number;
  title: string;
  message: string;
  actionHref: string;
  actionLabel: string;
  onAgain?: () => void;
  againLabel?: string;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--paper)] px-4 pb-16 pt-16">
      <section className="w-full max-w-xl border border-stone-200 bg-white p-8 text-center shadow-sm sm:rounded-2xl sm:p-12">
        <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--brand-soft)]">
          <CheckCircle2 className="text-[var(--brand)]" size={34} />
        </span>
        <p className="mb-2 text-sm font-bold uppercase tracking-widest text-[var(--brand)]">
          Request #{requestId} · Pending
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)]">
          {title}
        </h1>
        <p className="mt-3 leading-relaxed text-stone-600">{message}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={actionHref}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--brand)] px-6 text-sm font-bold text-white transition-colors hover:bg-[var(--brand-deep)]"
          >
            {actionLabel}
          </Link>
        </div>
        {onAgain && (
          <button
            type="button"
            onClick={onAgain}
            className="mt-4 text-sm font-semibold text-stone-500 hover:text-stone-800"
          >
            {againLabel}
          </button>
        )}
      </section>
    </main>
  );
}
