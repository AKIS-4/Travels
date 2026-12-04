"use client";

import FinanceVoucherDetailPage from "@/components/office/FinanceVoucherDetailPage";

export default function VendorPaymentDetailPage() {
  return (
    <FinanceVoucherDetailPage
      kind="vendor_payment"
      title="Vendor payment"
      basePath="/backoffice/finance/vendor-payment"
    />
  );
}
