"use client";

import FinanceVoucherListPage from "@/components/office/FinanceVoucherListPage";

export default function VendorPaymentPage() {
  return (
    <FinanceVoucherListPage
      kind="vendor_payment"
      title="Vendor payment"
      basePath="/backoffice/finance/vendor-payment"
      addLabel="Add payment"
    />
  );
}
