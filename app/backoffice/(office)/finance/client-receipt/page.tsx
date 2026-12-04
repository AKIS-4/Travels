"use client";

import FinanceVoucherListPage from "@/components/office/FinanceVoucherListPage";

export default function ClientReceiptPage() {
  return (
    <FinanceVoucherListPage
      kind="client_receipt"
      title="Client receipt"
      basePath="/backoffice/finance/client-receipt"
      addLabel="Add receipt"
    />
  );
}
