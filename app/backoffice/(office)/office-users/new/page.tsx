"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function OfficeUsersNewRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/backoffice/office-users");
  }, [router]);
  return null;
}
