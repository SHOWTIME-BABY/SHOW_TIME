import type { AvailabilityStatus } from "@/components/showtime/status-badge";

export type VenueCallAct = {
  name: string;
  /** "Dream pop · 45 min", already formatted. */
  meta: string;
  photoSrc?: string;
  /** accepted = confirmed act; retained = shortlisted. */
  status: "accepted" | "retained";
  /** Shortlisted and the venue already offered the slot: waiting on the act. */
  venueConfirmed?: boolean;
};

// One Call as the venue's Calendar shows it (Availability + its Booking lineup + application counts).
export type VenueCall = {
  id: string;
  /** "YYYY-MM-DD". */
  date: string;
  /** The Call's title, or its genres when it has none. */
  title: string;
  /** "20:00". */
  doors: string;
  /** "18:00". */
  loadIn?: string;
  status: AvailabilityStatus;
  genres: string[];
  /** "Fixed rate €100", "Door split 70/30", already formatted. */
  pay: string;
  /** Acts wanted (desired_artist_count). */
  total: number;
  lineup: VenueCallAct[];
  /** Applications the venue hasn't opened yet. */
  newApplications: number;
  /** All applications still undecided (new ones included). */
  pending: number;
  /** A few applicants' photos for the "new applications" row. */
  newApplicantPhotos?: string[];
  hrefs: { review: string; edit: string; lineup: string; share: string };
};

export const confirmedCount = (call: VenueCall) => call.lineup.filter((a) => a.status === "accepted").length;
export const shortlistedCount = (call: VenueCall) => call.lineup.filter((a) => a.status === "retained").length;
/** Acts the venue offered the slot to who haven't said yes yet. */
export const awaitingArtists = (call: VenueCall) => call.lineup.filter((a) => a.status === "retained" && a.venueConfirmed).length;
