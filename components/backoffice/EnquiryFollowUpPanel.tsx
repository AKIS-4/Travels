"use client";

import { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { ApiError } from "@/lib/api";
import {
  loadEnquiryActivity,
  saveEnquiryFollowUp,
  type EnquiryActivityItem,
  type EnquiryActivityReport,
  type EnquiryActivityType,
} from "@/lib/enquiry-activity";

function formatWhen(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function activityLine(item: EnquiryActivityItem): { title: string; detail: string } {
  if (item.action === "viewed") {
    return { title: `${item.actor_name} saw this enquiry`, detail: "" };
  }
  if (item.action === "updated") {
    const bits = (item.status_snapshot || "")
      .split("|")
      .map((part) => part.trim())
      .filter(Boolean);
    const notesChanged = bits.includes("notes");
    const status = bits
      .filter((part) => part !== "notes")
      .join(" ")
      .replace(/_/g, " ");
    const detail = [
      status ? `Status set to ${status}` : "",
      notesChanged ? "Staff notes changed" : "",
    ]
      .filter(Boolean)
      .join(" · ");
    return {
      title: `${item.actor_name} updated this enquiry`,
      detail,
    };
  }
  if (item.action === "follow_up") {
    const note = (item.follow_up_text || "").trim();
    return {
      title: `${item.actor_name} saved a follow-up`,
      detail: note || "Cleared the follow-up note",
    };
  }
  return { title: `${item.actor_name} · ${item.action}`, detail: "" };
}

type Props = {
  enquiryType: EnquiryActivityType;
  enquiryId: number;
  refreshKey?: number;
};

export default function EnquiryFollowUpPanel({
  enquiryType,
  enquiryId,
  refreshKey = 0,
}: Props) {
  const [report, setReport] = useState<EnquiryActivityReport | null>(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await loadEnquiryActivity(enquiryType, enquiryId);
      setReport(data);
      setNote(data.follow_up || "");
      setSaved(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load follow-up.");
    } finally {
      setLoading(false);
    }
  }, [enquiryType, enquiryId]);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  async function saveNote() {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const data = await saveEnquiryFollowUp(enquiryType, enquiryId, note);
      setReport(data);
      setNote(data.follow_up || "");
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save follow-up.");
    } finally {
      setSaving(false);
    }
  }

  const dirty = (report?.follow_up || "") !== note;

  if (loading && !report) {
    return (
      <div className="flex justify-center rounded-2xl border border-stone-200 bg-white py-16 shadow-sm">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <section className="shrink-0 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
          Follow-up
        </h2>
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
          Assigned
        </p>
        <p className="mt-0.5 text-sm font-semibold text-stone-900">
          {report?.handler_name || "Unassigned"}
        </p>
        <p className="text-xs text-stone-500">
          {report?.handler_name
            ? `First seen · ${formatWhen(report.handler_at)}`
            : "Assigns to the first staff member who opens this enquiry."}
        </p>
        {report?.last_viewed_by &&
        report.last_viewed_by !== report.handler_name ? (
          <p className="mt-1 text-xs text-stone-500">
            Also opened by {report.last_viewed_by}
            {report.last_viewed_at ? ` · ${formatWhen(report.last_viewed_at)}` : ""}
          </p>
        ) : null}

        {error ? (
          <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
            {error}
          </p>
        ) : null}

        <label className="mt-4 block space-y-1.5">
          <span className="text-xs font-medium text-stone-500">Follow-up note</span>
          <textarea
            rows={4}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setSaved(false);
            }}
            placeholder="What was promised, and what happens next…"
            className="w-full resize-none rounded-xl border-2 border-stone-300 bg-[var(--paper)] px-3.5 py-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20"
          />
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={() => void saveNote()}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-50"
          >
            <Save size={15} />
            {saving ? "Saving…" : "Save follow-up"}
          </button>
          {saved && !dirty ? (
            <span className="text-sm font-medium text-teal-800">Saved</span>
          ) : null}
        </div>
      </section>

      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="shrink-0 px-5 pt-5">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            Activity log
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Every save is logged with who did it.
          </p>
        </div>
        {!report?.activities.length ? (
          <p className="px-5 pb-5 pt-4 text-sm text-stone-500">No activity yet.</p>
        ) : (
          <ol className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
            {report.activities.map((item) => {
              const line = activityLine(item);
              return (
                <li
                  key={item.id}
                  className="border-t border-stone-100 py-3 first:border-t-0 first:pt-0"
                >
                  <p className="text-sm font-medium text-stone-900">{line.title}</p>
                  {line.detail ? (
                    <p className="mt-0.5 whitespace-pre-wrap text-sm text-stone-600">
                      {line.detail}
                    </p>
                  ) : null}
                  <time
                    dateTime={item.created_at}
                    className="mt-1 block text-xs text-stone-400"
                  >
                    {formatWhen(item.created_at)}
                  </time>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
