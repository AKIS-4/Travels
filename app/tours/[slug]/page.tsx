import { redirect } from "next/navigation";

/** Catalogue detail pages removed — Veena World is form-only. */
export default function TourSlugRedirectPage() {
  redirect("/tours");
}
