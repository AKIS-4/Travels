"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import StaffLoginRolesPanel from "@/components/office/StaffLoginRolesPanel";

export default function BackofficeSettingsPage() {
  const [whatsapp, setWhatsapp] = useState("919552211211");
  const [officePhone, setOfficePhone] = useState("");
  const [officeEmail, setOfficeEmail] = useState("desk@anandtours.local");
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
          Owner
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
          Super-user only. Grant backoffice login roles and desk contact
          preferences.
        </p>
      </div>

      <StaffLoginRolesPanel />

      <form
        onSubmit={handleSave}
        className="max-w-xl space-y-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <fieldset className="space-y-4">
          <legend className="text-sm font-bold text-slate-900">
            Contact channels
          </legend>
          <div>
            <label
              htmlFor="whatsapp"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              WhatsApp number (with country code)
            </label>
            <input
              id="whatsapp"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              placeholder="919552211211"
            />
            <p className="mt-1.5 text-xs text-slate-400">
              Business WhatsApp for staff to contact customers. Lead alerts go to
              Telegram.
            </p>
          </div>
          <div>
            <label
              htmlFor="officePhone"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Office phone
            </label>
            <input
              id="officePhone"
              value={officePhone}
              onChange={(e) => setOfficePhone(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              placeholder="Optional"
            />
          </div>
          <div>
            <label
              htmlFor="officeEmail"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Desk email
            </label>
            <input
              id="officeEmail"
              type="email"
              value={officeEmail}
              onChange={(e) => setOfficeEmail(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>
        </fieldset>

        <div className="flex items-center gap-3 border-t border-slate-100 pt-5">
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            <Save size={16} />
            Save settings
          </button>
          {saved && (
            <p className="text-sm font-medium text-emerald-700">
              Preview saved (not persisted yet)
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
