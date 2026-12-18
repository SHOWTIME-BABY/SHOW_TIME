// An application as the venue reviews it: the Application row plus what the screen needs from
// the artist's profile, with tags already translated. Field names follow docs/data-model.md.

import type { AudienceMinimum, AudienceSize } from "@/i18n/app/audience";
import type { VideoLink } from "@/lib/video";

export type ReviewStatus = "pending" | "retained" | "accepted" | "declined";

export type Tag = { slug: string; label: string };

export type ReviewApplication = {
  id: string;
  status: ReviewStatus;
  venueConfirmed: boolean;
  artistConfirmed: boolean;
  /** Application.created_at, ISO. */
  appliedAt: string;
  /** Application.note: the optional message sent with it. */
  note?: string;
  performingAs: "full_band" | "individual" | "partial";
  /** Application.lineup, or the profile's when null. Instrument already translated. */
  lineup: { instrument: string; count: number }[];
  /** Name of the act on the bill who recommended them (referred_by_artist_id). */
  recommendedBy?: string;
  /** Recommended by an act on the bill but hasn't applied (a Recommendation pending review, round 2026-12-15-3). */
  recommendationOnly?: boolean;
  /** Not opened by the venue yet. Needs a field (see the review round). */
  unseen?: boolean;
  artist: {
    name: string;
    photos: string[];
    /** video_links: shown before the photos (review 2026-12-02-1: the venue's first check is a live video). */
    videos?: VideoLink[];
    genres: Tag[];
    homeCity?: string;
    /** ArtistProfile.usual_audience: the audience they usually bring (self-reported). */
    usualAudience?: AudienceSize;
    previousGigs: string[];
    musicEmbeds: { provider: "spotify" | "soundcloud" | "bandcamp"; url: string }[];
    socialLinks: { platform: string; url: string }[];
    /** backline_requirements: equipment tags they need from the venue. */
    backline: Tag[];
  };
};

export type ReviewCall = {
  title: string;
  /** "Indie concert · Tue 15 September · La Dame de Canton", for the confirm dialog. */
  line: string;
  setLengthMinutes?: number;
  /** "18:00" */
  loadIn?: string;
  doors: string;
  /** "Fixed rate €100", already formatted. */
  pay: string;
  /** "Tue 15 September · Doors 20:00 · Rock, Indie · Fixed rate €100", already formatted. */
  subtitle: string;
  desiredArtistCount: number;
  /** Availability.min_audience: the audience the venue asked for, if any. */
  minAudience?: AudienceMinimum;
  genres: string[];
  /** Equipment tag slugs the venue has (its profile). */
  venueEquipment: string[];
};
