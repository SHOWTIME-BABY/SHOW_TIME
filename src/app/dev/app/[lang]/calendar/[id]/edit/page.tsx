import { notFound, redirect } from "next/navigation";
import { format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import { hasLocale } from "@/i18n/config";
import { venueCalendarCopy } from "@/i18n/app/venue-calendar";
import { UUID } from "../../../../validate";
import { appHrefs } from "../../../../session";
import { readCallForEdit } from "../../../../call-data";
import { PostCallLive } from "../../post-call-live";
import { postCallProps } from "../../post-call-props";
import { signedInVenue, VenueFrame } from "../../venue-frame";

// Editing one of the venue's Calls on real data in the TEST project: the Post a Call form,
// started from the Call, one night, Save changes; and Cancel this night.
// Open it from the Calendar (Edit), signed in as the venue.
export const instant = false;

export default async function EditCallPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !UUID.test(id)) notFound();
  const { supabase, venue } = await signedInVenue(lang);
  const saved = await readCallForEdit(supabase, venue.id, id);
  if (!saved) notFound();
  // A cancelled Call can't change (the database keeps it cancelled).
  if (saved.status === "cancelled") redirect(appHrefs(lang).calendar);

  const [props, { count }] = await Promise.all([
    postCallProps(supabase, venue, lang, id),
    supabase.from("applications").select("id", { count: "exact", head: true }).eq("availability_id", id).in("status", ["pending", "retained", "accepted"]),
  ]);
  const t = venueCalendarCopy(lang);
  const night = format(parseISO(saved.values.date), "EEE d MMM", { locale: lang === "fr" ? fr : enGB });

  return (
    <VenueFrame supabase={supabase} venue={venue} lang={lang}>
      <PostCallLive
        {...props}
        initial={saved.values}
        minActs={saved.confirmed}
        edit={{ id, applicants: count ?? 0, name: [saved.values.title, night].filter(Boolean).join(" · "), cancelCopy: t.cancelDialog, cancelLabel: t.list.cancel }}
      />
    </VenueFrame>
  );
}
