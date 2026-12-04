"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import VoucherForm from "@/components/office/VoucherForm";
import { ApiError } from "@/lib/api";
import {
  emptyVoucherInput,
  getVoucherById,
  updateVoucher,
  type FinancePayment,
  type FinancePaymentInput,
} from "@/lib/finance";

type Props = {
  kind: "vendor_payment" | "client_receipt";
  title: string;
  basePath: string;
};

export default function FinanceVoucherDetailPage({
  kind,
  title,
  basePath,
}: Props) {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);
  const [item, setItem] = useState<FinancePayment | null>(null);
  const [draft, setDraft] = useState<FinancePaymentInput | null>(null);
  const [editing, setEditing] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!Number.isFinite(id)) {
        setReady(true);
        return;
      }
      try {
        const found = await getVoucherById(id);
        if (cancelled) return;
        if (!found || found.kind !== kind) {
          setItem(null);
          setDraft(null);
        } else {
          setItem(found);
          setDraft({
            kind,
            voucherNo: found.voucherNo,
            date: found.date,
            party: found.party,
            amount: found.amount,
            mode: found.mode,
            narration: found.narration,
            creditAccount: found.creditAccount || "",
            tds: Number(found.tds) || 0,
            status: found.status || "Posted",
            ledgerId: found.ledgerId ?? null,
            allocations: found.allocations || [],
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load entry."
          );
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, kind]);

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
        <p className="text-sm font-medium">{title} not found.</p>
        {error && (
          <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
        )}
        <button
          type="button"
          onClick={() => router.push(basePath)}
          className="mt-4 text-sm font-semibold text-teal-800"
        >
          Back to list
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href={basePath}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
          >
            <ArrowLeft size={14} />
            Back to list
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
            {item.voucherNo}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {item.party || "—"} · {item.status || "Posted"}
          </p>
          {error && (
            <p className="mt-2 text-sm font-medium text-rose-700">{error}</p>
          )}
        </div>
        {!editing ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white"
          >
            <Pencil size={14} />
            Edit
          </button>
        ) : null}
      </div>

      {editing ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!draft.party.trim()) return;
            setSaving(true);
            try {
              const updated = await updateVoucher(id, draft);
              if (!updated) throw new Error("not found");
              setItem(updated);
              setDraft({
                kind,
                voucherNo: updated.voucherNo,
                date: updated.date,
                party: updated.party,
                amount: updated.amount,
                mode: updated.mode,
                narration: updated.narration,
                creditAccount: updated.creditAccount || "",
                tds: Number(updated.tds) || 0,
                status: updated.status || "Posted",
                ledgerId: updated.ledgerId ?? null,
                allocations: updated.allocations || [],
              });
              setEditing(false);
              setError(null);
            } catch (err) {
              setError(
                err instanceof ApiError
                  ? err.message
                  : "Failed to save entry."
              );
            } finally {
              setSaving(false);
            }
          }}
          className="space-y-5"
        >
          <VoucherForm mode="edit" value={draft} onChange={setDraft} />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                setDraft({
                  kind,
                  voucherNo: item.voucherNo,
                  date: item.date,
                  party: item.party,
                  amount: item.amount,
                  mode: item.mode,
                  narration: item.narration,
                  creditAccount: item.creditAccount || "",
                  tds: Number(item.tds) || 0,
                  status: item.status || "Posted",
                  ledgerId: item.ledgerId ?? null,
                  allocations: item.allocations || [],
                });
                setEditing(false);
                setError(null);
              }}
              className="h-11 rounded-xl border border-stone-200 px-5 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !draft.party.trim()}
              className="h-11 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      ) : (
        <VoucherForm
          mode="view"
          value={draft || emptyVoucherInput(kind)}
        />
      )}
    </div>
  );
}
