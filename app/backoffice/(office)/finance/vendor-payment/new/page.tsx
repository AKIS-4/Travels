"use client";

import FinanceVoucherNewPage from "@/components/office/FinanceVoucherNewPage";

export default function NewVendorPaymentPage() {
  return (
    <FinanceVoucherNewPage
      kind="vendor_payment"
      title="New vendor payment"
      basePath="/backoffice/finance/vendor-payment"
    />
  );
}
