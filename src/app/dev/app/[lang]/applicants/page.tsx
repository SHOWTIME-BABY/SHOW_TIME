import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { hasLocale } from "@/i18n/config";
import { appHrefs } from "../../session";
import { signedInVenue } from "../calendar/venue-frame";

// The venue sidebar's « Candidatures » on real data (sprint 5): applicants are reviewed per night,
// so this opens the Applicants tab of the next night with applications waiting, else the next
// night, else the Calendar (nothing to review yet). The rail beside it switches nights.
// Open http://localhost:3000/dev/app/fr/applicants, signed in as the venue.
export const instant = false;

export default async function AllApplicantsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { supabase, venue } = await signedInVenue(lang);
  const hrefs = appHrefs(lang);
  const { data, error } = await supabase
    .from("availabilities")
    .select("id, applications(status)")
    .eq("venue_id", venue.id)
    .neq("status", "cancelled")
    .gte("date", format(new Date(), "yyyy-MM-dd"))
    .order("date");
  if (error) console.error("[applicants] read the nights:", error.message);
  const nights = (data ?? []) as { id: string; applications: { status: string }[] }[];
  const next = nights.find((n) => n.applications.some((a) => a.status === "pending")) ?? nights[0];
  redirect(next ? hrefs.applicants(next.id) : hrefs.calendar);
}
