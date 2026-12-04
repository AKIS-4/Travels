import { Card } from "@/components/ui/card";

export default function TrainResultsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-5" aria-label="Loading train results" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="overflow-hidden p-5 sm:p-6">
          <div className="animate-pulse">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="h-6 w-56 rounded bg-slate-200" />
                <div className="h-4 w-28 rounded bg-slate-100" />
              </div>
              <div className="h-6 w-28 rounded bg-emerald-100" />
            </div>
            <div className="mt-6 grid grid-cols-3 gap-5 rounded-xl bg-slate-50 p-5">
              <div className="space-y-2"><div className="h-7 w-24 rounded bg-slate-200" /><div className="h-4 w-32 rounded bg-slate-200" /></div>
              <div className="flex items-center"><div className="h-px w-full bg-slate-200" /></div>
              <div className="ml-auto space-y-2"><div className="h-7 w-24 rounded bg-slate-200" /><div className="h-4 w-32 rounded bg-slate-200" /></div>
            </div>
            <div className="mt-6 flex gap-3 overflow-hidden">
              {[1, 2, 3].map((item) => <div key={item} className="h-24 min-w-36 rounded-xl bg-slate-100" />)}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
