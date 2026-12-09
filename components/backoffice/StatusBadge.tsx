import { cn } from "@/lib/utils";
import { deskStatusLabel, deskStatusStyle } from "@/lib/backoffice";

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold",
        deskStatusStyle(status)
      )}
    >
      {deskStatusLabel(status)}
    </span>
  );
}
