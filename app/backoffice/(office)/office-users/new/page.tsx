"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import OfficeUserForm from "@/components/office/OfficeUserForm";
import { ApiError } from "@/lib/api";
import {
  EMPTY_OFFICE_USER,
  createOfficeUser,
  type OfficeUserInput,
} from "@/lib/office-users";

export default function NewOfficeUserPage() {
  const router = useRouter();
  const [form, setForm] = useState<OfficeUserInput>(EMPTY_OFFICE_USER);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.userName.trim()) return;
    if (form.password && form.password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSaving(true);
    try {
      const created = await createOfficeUser({
        ...form,
        userName: form.userName.trim(),
      });
      router.push(`/backoffice/office-users/${created.id}`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create user."
      );
      setSaving(false);
    }
  }

  return (
    <div className="w-full">
      <div className="mb-5">
        <Link
          href="/backoffice/office-users"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
        >
          <ArrowLeft size={14} />
          Back to list
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          New staff profile
        </h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <OfficeUserForm
          mode="create"
          value={form}
          onChange={setForm}
          confirmPassword={confirmPassword}
          onConfirmPasswordChange={setConfirmPassword}
        />
        {error && (
          <p className="text-sm font-medium text-rose-700">{error}</p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link
            href="/backoffice/office-users"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || !form.userName.trim()}
            className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : "Add new"}
          </button>
        </div>
      </form>
    </div>
  );
}
