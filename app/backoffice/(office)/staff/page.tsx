import { redirect } from "next/navigation";

/** Former Owner → Staff page; login roles now live under Settings / Staff logins. */
export default function BackofficeStaffRedirectPage() {
  redirect("/backoffice/office-users");
}
