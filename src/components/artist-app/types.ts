import type { PastGigStatus } from "@/components/showtime/status-badge";
import type { GroupChatItem, GroupChatPerson } from "@/components/showtime/group-chat";
import type { Member } from "@/components/artist-onboarding/member-editor";
// A Call as the artist app reads it: the Availability, its venue and its lineup so far, with tags
// already translated. Field names follow docs/data-model.md.
import type { ApplicationStatus, AvailabilityStatus } from "@/components/showtime/status-badge";

import type { AudienceMinimum, AudienceSize } from "@/i18n/app/audience";

export type Tag = { slug: string; label: string };

export type ArtistCall = {
  /** With several acts, how they share the evening (decision 15 Dec 2026), when the venue said. */
  sets?: { format: "roles"; opener: number; headliner: number } | { format: "coplateau" };
  id: string;
  /** Availability.date, "YYYY-MM-DD". */
  date: string;
  /** "20:00" */
  doors: string;
  loadIn?: string;
  setLengthMinutes?: number;
  title?: string;
  genres: Tag[];
  payType: "fixed_rate" | "door_split" | "other";
  /** € per act, fixed rate. */
  payAmount?: number;
  /** Availability.pay_timing. */
  payTiming?: "on_the_night" | "after_the_night";
  /** % of the door to the acts, door split. */
  doorSplit?: number;
  perks: string[];
  description?: string;
  status: AvailabilityStatus;
  desiredArtistCount: number;
  /** Availability.min_audience: the audience the venue asks for, if any. */
  minAudience?: AudienceMinimum;
  /** Availability.applications_close_at, ISO, or none. */
  applicationsCloseAt?: string;
  /** The signed-in act's application to this Call, if any. */
  application?: ApplicationStatus;
  /** Confirmed acts on the bill (BookingArtist + their Application). */
  lineup: { name: string; photoSrc?: string; meta: string }[];
  venue: {
    name: string;
    coverSrc?: string;
    city: string;
    address: string;
    /** VenueProfile.load_in_notes: "Side door, rue Lacuée". */
    loadInNotes?: string;
    capacity?: number;
    /** The artist follows this venue (Follow). */
    followed: boolean;
    /** From the artist's home base; null until distance search exists. */
    distanceKm?: number;
    /** Equipment tags the venue lists, by category (category already translated). */
    equipment: { category: string; items: Tag[] }[];
  };
};

/** The signed-in act, as the Call page and the Apply sheet need it. */
export type ArtistSummary = {
  actName: string;
  /** The person signed in, for "Solo". */
  personName: string;
  /** What they play when they come alone: "Vocals + guitar". */
  personInstrument: string;
  lineup: { instrument: string; count: number }[];
  genres: Tag[];
  /** ArtistProfile.usual_audience */
  usualAudience?: AudienceSize;
  /** backline_requirements */
  backline: Tag[];
  /** artist_members with their needs (decision 28 Nov 2026). When set, applying asks who's playing. */
  members?: Member[];
  /** The whole band's needs (backline_requirements with no member), slugs. */
  bandNeeds?: string[];
};

/** What applying sends (Application row). */
export type NewApplication = {
  availability_id: string;
  performing_as: "full_band" | "individual" | "partial";
  /** null = the profile's lineup applies. */
  lineup: { instrument: string; count: number }[] | null;
  note: string | null;
  /** application_members: who's playing (member ids); everyone when all are ticked. */
  members?: string[];
  /** application_need_changes for this night. */
  need_changes?: { slug: string; change: "add" | "remove" }[];
};

/** One of the act's Applications, with the Call it's for (Application row + Availability). */
export type ArtistApplication = {
  id: string;
  status: ApplicationStatus;
  /** created_at, "YYYY-MM-DD". */
  appliedOn: string;
  /** When the venue shortlisted the act, "YYYY-MM-DD". */
  shortlistedOn?: string;
  /** Application.note, the message sent with the application. */
  note?: string;
  /** decided_at (or when the artist withdrew), "YYYY-MM-DD". */
  decidedOn?: string;
  venueConfirmed: boolean;
  artistConfirmed: boolean;
  performingAs: "full_band" | "individual" | "partial";
  /** People coming for this application. */
  people: number;
  call: ArtistCall;
};

/** A Message (scoped to an Application, docs/data-model.md). */
export type ThreadMessage = {
  id: string;
  sender: "venue" | "artist";
  body: string;
  /** created_at, ISO. */
  at: string;
  /** Read by the other side: drives the unread dot and "Read". */
  read: boolean;
};

/** One conversation in the artist's Inbox: an Application and its Messages. */
export type ArtistThread = { application: ArtistApplication; messages: ThreadMessage[] };

/** The act's profile as it shows (ArtistProfile, docs/data-model.md), tags already translated. */
export type ArtistProfileView = {
  actName: string;
  /** home_base, the city: "Paris". */
  homeBase: string;
  bio?: string;
  /** usual_audience: the audience the act usually brings (self-reported). */
  usualAudience?: AudienceSize;
  photos: string[];
  genres: Tag[];
  lineup: { instrument: string; count: number }[];
  /** music_embeds; the title is read from the provider later (oEmbed). */
  music: { provider: "spotify" | "soundcloud" | "bandcamp"; url: string; title?: string }[];
  /** video_links: YouTube / Vimeo, shown before the photos on the venue's side. */
  videos: { provider: "youtube" | "vimeo"; url: string; title?: string }[];
  /** backline_requirements */
  backline: Tag[];
  technicalRiderUrl?: string;
  /** past_gigs (6 Dec 2026): the act sees all of its own; anyone else only checked (valid) ones. */
  pastGigs: PastGig[];
  socialLinks: { platform: string; url: string }[];
};

/** A confirmed gig as the act sees it (Gig page: Availability + Booking + BookingArtist + VenueProfile). */
/** The night's group chat (decision 29 Nov 2026), once the venue opened it. */
export type ArtistGroupChat = {
  /** "group-<application id>": its address in the Inbox. */
  id: string;
  applicationId: string;
  /** The night, "YYYY-MM-DD". */
  date: string;
  /** groupChatName(): "Sun 13 Dec · Garage concert". */
  title: string;
  /** Everyone but the act: the venue first, then the other acts on the bill. */
  people: GroupChatPerson[];
  items: GroupChatItem[];
  /** The last message, "YYYY-MM-DDTHH:mm:ss": sorts the list and gives the row's time. */
  lastAt: string;
  unread?: boolean;
  /** The Call was cancelled: read-only. */
  cancelled?: boolean;
};

export type ArtistGig = {
  /** false until the venue shares the running order (decision 15 Dec 2026): the bill shows without order or times. */
  orderShared?: boolean;
  /** The night's group chat, once the venue opened it: the last message, already formatted. */
  groupChat?: { preview: string; time: string; unread?: boolean };
  /** availabilities.poster_path, as a signed URL: the same poster for everyone on the bill. */
  poster?: { src: string; name: string };
  /** The venue makes one poster per act: this one is the act's own, and only the venue adds it. */
  posterPerAct?: boolean;
  /** Only the venue adds posters (its switch): the act can't add or replace one. */
  postersVenueOnly?: boolean;
  /** The night's poster is the venue's own: acts can't replace it. */
  posterFromVenue?: boolean;
  /** The act's Application. */
  application: ArtistApplication;
  /** This act's BookingArtist: set_time, soundcheck_time, set_order (null until the venue sets them). */
  setTime?: string;
  soundcheck?: string;
  setOrder?: number;
  /** The whole bill, every BookingArtist on the Booking (the act included, `you: true`). */
  bill: { name: string; photoSrc?: string; meta: string; setOrder?: number; setTime?: string; you?: boolean }[];
  /** The Call's contact for the night (VenueContact), readable by confirmed acts only. */
  nightContact?: { name: string; role?: string; phone?: string };
  /** VenueGear details by equipment tag slug: "Fender Twin Reverb ×2". */
  gearDetails: Record<string, string>;
  /** Acts the act follows (ArtistFollow), the ones it can recommend for an open slot. */
  following: { id: string; name: string; meta: string }[];
};

/** A gig played before Showtime, with its proof (past_gigs, decisions 28 Nov and 6 Dec 2026). */
export type PastGig = {
  id: string;
  venueName: string;
  /** Missing on names carried over from the old previous_gigs list until the act fills them in. */
  town?: string;
  /** "YYYY-MM-DD". */
  playedOn?: string;
  status: PastGigStatus;
  /** Why the check rejected it or wasn't sure. The act only. */
  reason?: string;
  /** The act only: a file in past-gig-proofs, or a link. */
  proof?: { kind: "file"; name: string } | { kind: "link"; url: string };
};
