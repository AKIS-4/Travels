"use client";

import FinanceVoucherNewPage from "@/components/office/FinanceVoucherNewPage";

export default function NewClientReceiptPage() {
  return (
    <FinanceVoucherNewPage
      kind="client_receipt"
      title="New client receipt"
      basePath="/backoffice/finance/client-receipt"
    />
  );
}
