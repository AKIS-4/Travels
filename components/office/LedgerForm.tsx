"use client";

import { cn } from "@/lib/utils";
import {
  GST_TYPES,
  LEDGER_TYPES,
  valueOrDash,
  type LedgerInput,
  type LedgerType,
  type GstType,
} from "@/lib/ledgers";

type LedgerFormProps = {
  value: LedgerInput;
  mode: "view" | "edit" | "create";
  onChange?: (next: LedgerInput) => void;
};

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block min-w-0 space-y-1", className)}>
      <span className="text-xs font-medium text-stone-700">{label}</span>
      {children}
    </label>
  );
}

function ReadRow({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-0.5 border-b border-stone-100 py-2 last:border-b-0 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:items-baseline sm:gap-3",
        className
      )}
    >
      <dt className="text-xs font-medium text-stone-700">{label}</dt>
      <dd className="text-sm font-medium text-stone-900 break-words whitespace-pre-wrap">
        {valueOrDash(value)}
      </dd>
    </div>
  );
}

const inputClass =
  "h-8 w-full rounded-lg border border-stone-200 bg-white px-2.5 text-sm text-stone-900 outline-none transition focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";
const areaClass =
  "w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-sm text-stone-900 outline-none transition focus:border-teal-700/40 focus:ring-2 focus:ring-teal-800/10";

export default function LedgerForm({ value, mode, onChange }: LedgerFormProps) {
  const editing = mode === "edit" || mode === "create";

  function set<K extends keyof LedgerInput>(key: K, next: LedgerInput[K]) {
    onChange?.({ ...value, [key]: next });
  }

  if (!editing) {
    return (
      <div className="grid max-h-[calc(100vh-11rem)] gap-4 overflow-y-auto lg:grid-cols-2 lg:gap-5">
        <dl className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            Account
          </h3>
          <ReadRow label="Ledger name" value={value.ledgerName} />
          <ReadRow label="Address" value={value.address} />
          <ReadRow label="Tel / Mobile" value={value.telephones} />
          <ReadRow
            label="E-Mail / Web"
            value={[value.email, value.website].filter(Boolean).join(" / ")}
          />
          {value.contacts.map((contact) => (
            <ReadRow
              key={contact.slot}
              label={`Contact ${contact.slot}`}
              value={[contact.name, contact.phone, contact.email]
                .filter(Boolean)
                .join(" · ")}
            />
          ))}
        </dl>

        <dl className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            Billing & tax
          </h3>
          <ReadRow label="Ledger type" value={value.type} />
          <ReadRow label="Billing location" value={value.billingLocation} />
          <ReadRow label="GST IN" value={value.gstin} />
          <ReadRow label="PAN" value={value.pan} />
          <ReadRow label="GST type" value={value.gstType} />
          <ReadRow
            label="GST applicable"
            value={value.gstApplicable ? "Yes" : "No"}
          />
          <ReadRow
            label="Tax on toll / parking"
            value={value.taxOnTollParking ? "Yes" : "No"}
          />
          <ReadRow label="Bank details" value={value.bankDetails} />
          <ReadRow label="GST note on bill" value={value.gstNoteOnBill} />
        </dl>
      </div>
    );
  }

  return (
    <div className="max-h-[calc(100vh-11rem)] overflow-y-auto rounded-2xl border border-stone-200 bg-white p-3 shadow-sm sm:p-4">
      <div className="grid gap-x-4 gap-y-2 lg:grid-cols-2">
        <div className="space-y-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            Account
          </h3>
          <Field label="Ledger name">
            <input
              required
              className={inputClass}
              value={value.ledgerName}
              onChange={(e) => set("ledgerName", e.target.value)}
              placeholder="Company / party name"
            />
          </Field>
          <Field label="Address">
            <textarea
              rows={2}
              className={areaClass}
              value={value.address}
              onChange={(e) => set("address", e.target.value)}
              placeholder="Full billing address"
            />
          </Field>
          <Field label="Tel / Mobile">
            <input
              className={inputClass}
              value={value.telephones}
              onChange={(e) => set("telephones", e.target.value)}
              placeholder="Phone numbers"
            />
          </Field>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="E-Mail">
              <input
                type="email"
                className={inputClass}
                value={value.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="email@example.com"
              />
            </Field>
            <Field label="Web site">
              <input
                className={inputClass}
                value={value.website}
                onChange={(e) => set("website", e.target.value)}
                placeholder="https://"
              />
            </Field>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {value.contacts.map((contact, index) => (
              <div key={contact.slot} className="space-y-2 rounded-lg border border-stone-100 p-2">
                <p className="text-xs font-semibold text-stone-500">
                  Contact {contact.slot}
                </p>
                <Field label="Name">
                  <input
                    className={inputClass}
                    value={contact.name}
                    onChange={(e) => {
                      const contacts = value.contacts.map((item, i) =>
                        i === index ? { ...item, name: e.target.value } : item
                      ) as LedgerInput["contacts"];
                      set("contacts", contacts);
                    }}
                  />
                </Field>
                <Field label="Phone">
                  <input
                    type="tel"
                    className={inputClass}
                    value={contact.phone}
                    onChange={(e) => {
                      const contacts = value.contacts.map((item, i) =>
                        i === index ? { ...item, phone: e.target.value } : item
                      ) as LedgerInput["contacts"];
                      set("contacts", contacts);
                    }}
                  />
                </Field>
                <Field label="E-mail">
                  <input
                    type="email"
                    className={inputClass}
                    value={contact.email}
                    onChange={(e) => {
                      const contacts = value.contacts.map((item, i) =>
                        i === index ? { ...item, email: e.target.value } : item
                      ) as LedgerInput["contacts"];
                      set("contacts", contacts);
                    }}
                  />
                </Field>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            Billing & tax
          </h3>
          <Field label="Ledger type">
            <select
              className={inputClass}
              value={value.type}
              onChange={(e) => set("type", e.target.value as LedgerType)}
            >
              {[...LEDGER_TYPES]
                .sort((a, b) =>
                  a.localeCompare(b, undefined, { sensitivity: "base" })
                )
                .map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
            </select>
          </Field>
          <Field label="Billing location">
            <input
              className={inputClass}
              value={value.billingLocation}
              onChange={(e) => set("billingLocation", e.target.value)}
              placeholder="Client billing location"
            />
          </Field>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="GST IN">
              <input
                className={inputClass}
                value={value.gstin}
                onChange={(e) => set("gstin", e.target.value)}
                placeholder="GSTIN"
              />
            </Field>
            <Field label="PAN">
              <input
                className={inputClass}
                value={value.pan}
                onChange={(e) => set("pan", e.target.value)}
                placeholder="PAN"
              />
            </Field>
          </div>
          <Field label="GST type">
            <select
              className={inputClass}
              value={value.gstType}
              onChange={(e) => set("gstType", e.target.value as GstType)}
            >
              {GST_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-sm text-stone-800">
              <input
                type="checkbox"
                checked={value.gstApplicable}
                onChange={(e) => set("gstApplicable", e.target.checked)}
              />
              GST applicable
            </label>
            <label className="flex items-center gap-2 text-sm text-stone-800">
              <input
                type="checkbox"
                checked={value.taxOnTollParking}
                onChange={(e) => set("taxOnTollParking", e.target.checked)}
              />
              Tax on toll / parking
            </label>
          </div>
          <Field label="Bank details">
            <textarea
              rows={2}
              className={areaClass}
              value={value.bankDetails}
              onChange={(e) => set("bankDetails", e.target.value)}
              placeholder="Bank name, A/C, IFSC…"
            />
          </Field>
          <Field label="GST note on bill">
            <textarea
              rows={2}
              className={areaClass}
              value={value.gstNoteOnBill}
              onChange={(e) => set("gstNoteOnBill", e.target.value)}
              placeholder="Note printed on bill"
            />
          </Field>
        </div>
      </div>
    </div>
  );
}
