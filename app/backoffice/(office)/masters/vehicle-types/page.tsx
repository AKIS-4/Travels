"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function VehicleTypesRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/backoffice/masters/vehicles?tab=types");
  }, [router]);

  return (
    <div className="flex justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-800 border-t-transparent" />
    </div>
  );
}
