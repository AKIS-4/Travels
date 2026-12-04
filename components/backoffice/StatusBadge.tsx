import { cn } from "@/lib/utils";
import { LEAD_STATUS_LABEL } from "@/lib/backoffice";

const styles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  contacted: "bg-sky-50 text-sky-800 border-sky-200",
  quoted: "bg-violet-50 text-violet-800 border-violet-200",
  booked: "bg-emerald-50 text-emerald-800 border-emerald-200",
  confirmed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  closed: "bg-slate-100 text-slate-600 border-slate-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200",
  failed: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold",
        styles[status] ?? "bg-slate-100 text-slate-600 border-slate-200"
      )}
    >
      {LEAD_STATUS_LABEL[status] ?? status}
    </span>
  );
}
