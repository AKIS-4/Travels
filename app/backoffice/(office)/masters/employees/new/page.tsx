"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import EmployeeForm from "@/components/office/EmployeeForm";
import { ApiError } from "@/lib/api";
import { getStoredUser, isOwnerAccess } from "@/lib/auth";
import {
  EMPTY_EMPLOYEE,
  createEmployee,
  type EmployeeInput,
} from "@/lib/employees";

export default function NewEmployeePage() {
  const router = useRouter();
  const [form, setForm] = useState<EmployeeInput>(EMPTY_EMPLOYEE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!isOwnerAccess(getStoredUser())) {
      router.replace("/backoffice/masters/employees");
      return;
    }
    setAllowed(true);
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const created = await createEmployee({
        ...form,
        name: form.name.trim().toUpperCase(),
      });
      router.push(`/backoffice/masters/employees/${created.id}`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create employee."
      );
      setSaving(false);
    }
  }

  if (!allowed) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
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
          New employee
        </h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </p>
        )}
        <EmployeeForm mode="create" value={form} onChange={setForm} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link
            href="/backoffice/masters/employees"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || !form.name.trim()}
            className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : "Add new"}
          </button>
        </div>
      </form>
    </div>
  );
}
