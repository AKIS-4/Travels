"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function OfficeUserDetailRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/backoffice/office-users");
  }, [router]);
  return null;
}
