"use client";

import FinanceVoucherDetailPage from "@/components/office/FinanceVoucherDetailPage";

export default function ClientReceiptDetailPage() {
  return (
    <FinanceVoucherDetailPage
      kind="client_receipt"
      title="Client receipt"
      basePath="/backoffice/finance/client-receipt"
    />
  );
}
