"use client";

import { useEffect, useState } from "react";
import {
  getCompanyProfile,
  type CompanyProfile,
  DEFAULT_COMPANY_PROFILE,
} from "@/lib/company-profile";
import {
  toInputDate,
  valueOrDash,
  type OnCallBookingInput,
} from "@/lib/on-call-bookings";

type Props = {
  value: OnCallBookingInput;
};

export default function BookingEmailPreview({ value }: Props) {
  const [company, setCompany] = useState<CompanyProfile>(DEFAULT_COMPANY_PROFILE);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const profile = await getCompanyProfile();
        if (alive) setCompany(profile);
      } catch {
        /* keep default */
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const requiredDate =
    value.dutyDate || toInputDate(value.dateTime) || valueOrDash("");
  const requiredTime = value.reportingTime || "—";

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm text-stone-700">Dear Sir/Madam,</p>
      <p className="mt-1 text-sm text-stone-700">Greetings of the day!</p>
      <p className="mt-4 text-sm leading-relaxed text-stone-700">
        Thank you for booking with{" "}
        <span className="font-semibold text-stone-900">
          {company.companyName || "ANAND TRAVELS"}
        </span>
        . Please find the booking confirmation below.
      </p>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2">
        {[
          ["Booking no", value.bookingNo || value.dsNo],
          ["Trip", value.trip],
          ["Vehicle", value.vehiclePackage],
          ["Required date", requiredDate],
          ["Required time", requiredTime],
          ["Vehicle allocated", value.vehNo],
          ["Driver", value.driver],
          ["Mobile", value.driverPhone],
          ["Reporting", value.reporting],
          ["Guest", value.guest],
        ].map(([label, val]) => (
          <div key={label} className="rounded-xl bg-stone-50 px-4 py-3">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
              {label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-stone-900">
              {valueOrDash(String(val))}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 text-xs italic text-stone-500">
        Kindly mention start &amp; end kms on the duty slip when releasing the
        vehicle.
      </p>
      {company.telephones ? (
        <p className="mt-3 text-xs text-stone-500">
          Desk: {company.telephones}
          {company.email ? ` · ${company.email}` : ""}
        </p>
      ) : null}
    </div>
  );
}
