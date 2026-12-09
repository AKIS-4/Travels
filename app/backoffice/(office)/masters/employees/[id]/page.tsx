"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import EmployeeForm from "@/components/office/EmployeeForm";
import { ApiError } from "@/lib/api";
import {
  getEmployeeById,
  type Employee,
  type EmployeeInput,
} from "@/lib/employees";

export default function EmployeeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);
  const [item, setItem] = useState<Employee | null>(null);
  const [draft, setDraft] = useState<EmployeeInput | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const found = Number.isFinite(id)
          ? await getEmployeeById(id)
          : undefined;
        if (cancelled) return;
        setItem(found ?? null);
        if (found) {
          const { id: _id, ...input } = found;
          setDraft(input);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load employee."
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
      </div>
    );
  }

  if (!item || !draft) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
        <p className="text-sm font-medium">
          {error || "Employee not found."}
        </p>
        <button
          type="button"
          onClick={() => router.push("/backoffice/masters/employees")}
          className="mt-4 text-sm font-semibold text-teal-800"
        >
          Back to list
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-5">
        <Link
          href="/backoffice/masters/employees"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
        >
          <ArrowLeft size={14} />
          Back to list
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          {item.name}
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          ID {item.id} · {item.role} · {item.employer || "No employer"}
        </p>
      </div>
      <EmployeeForm mode="view" value={draft} />
    </div>
  );
}
