import { cn } from "@/lib/utils";
import { LEAD_TYPE_LABEL, type LeadType } from "@/lib/backoffice";

const styles: Record<LeadType, string> = {
  ticket: "bg-slate-100 text-slate-700",
  rental: "bg-teal-50 text-teal-800",
  forex: "bg-emerald-50 text-emerald-800",
  import_export: "bg-orange-50 text-orange-800",
  tour: "bg-indigo-50 text-indigo-800",
};

export default function TypeBadge({ type }: { type: LeadType }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold",
        styles[type]
      )}
    >
      {LEAD_TYPE_LABEL[type]}
    </span>
  );
}
