import {
  BadgeCheckIcon,
  BanIcon,
  CheckIcon,
  CircleDotIcon,
  ClockIcon,
  LogOutIcon,
  PaperclipIcon,
  StarIcon,
  Undo2Icon,
  UsersIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

// Status values exactly as stored (docs/data-model.md). Labels, colours and styles: ADR 0004.
export type AvailabilityStatus = "open" | "partially_filled" | "filled" | "cancelled";
export type ApplicationStatus = "pending" | "retained" | "accepted" | "declined" | "withdrawn" | "dropped_out";
/** past_gigs.status (6 Dec 2026). Only `valid` is ever shown to someone other than the act. */
export type PastGigStatus = "waiting_for_proof" | "to_check" | "unsure" | "valid" | "rejected";

type Look = {
  label: Record<Locale, string>;
  icon: LucideIcon;
  // Full class strings so Tailwind can find them. Filled = colour at 16% behind the text;
  // outline = coloured border. Colour is never the only signal: every badge has a label and an icon.
  className: string;
};

const availability: Record<AvailabilityStatus, Look> = {
  open: {
    label: { en: "Open", fr: "Ouverte" },
    icon: CircleDotIcon,
    className: "bg-status-availability-open/16 text-status-availability-open",
  },
  // Same badge as open: for an artist the question is "can I still apply?".
  // The count ("1 of 3 acts confirmed") is written next to the badge, never in it.
  partially_filled: {
    label: { en: "Open", fr: "Ouverte" },
    icon: CircleDotIcon,
    className: "bg-status-availability-partially-filled/16 text-status-availability-partially-filled",
  },
  filled: {
    label: { en: "Lineup complete", fr: "Programmation complète" },
    icon: UsersIcon,
    className: "bg-status-availability-filled/16 text-status-availability-filled",
  },
  cancelled: {
    label: { en: "Cancelled", fr: "Annulée" },
    icon: BanIcon,
    className: "border-status-availability-cancelled text-status-availability-cancelled",
  },
};

const application: Record<ApplicationStatus, Look> = {
  pending: {
    label: { en: "Pending", fr: "En attente" },
    icon: ClockIcon,
    className: "border-status-application-pending text-status-application-pending",
  },
  retained: {
    label: { en: "Shortlisted", fr: "Présélectionnée" },
    icon: StarIcon,
    className: "border-status-application-retained text-status-application-retained",
  },
  accepted: {
    label: { en: "Confirmed", fr: "Confirmée" },
    icon: CheckIcon,
    className: "bg-status-application-accepted/16 text-status-application-accepted",
  },
  declined: {
    label: { en: "Not selected", fr: "Non retenue" },
    icon: XIcon,
    className: "bg-status-application-declined/16 text-status-application-declined",
  },
  withdrawn: {
    label: { en: "Withdrawn", fr: "Retirée" },
    icon: Undo2Icon,
    className: "border-status-application-withdrawn text-status-application-withdrawn",
  },
  // A confirmed act left the gig (ADR 0004, 25 Nov 2026). Same colour as withdrawn, its own label.
  dropped_out: {
    label: { en: "Dropped out", fr: "Désistée" },
    icon: LogOutIcon,
    className: "border-status-application-withdrawn text-status-application-withdrawn",
  },
};

// A past gig and its proof (review round 2026-12-06 round 2). Amber while it waits on the act or
// on the check, pink once checked, grey when the check said no.
const pastGig: Record<PastGigStatus, Look> = {
  waiting_for_proof: {
    label: { en: "Add proof", fr: "Preuve à ajouter" },
    icon: PaperclipIcon,
    className: "border-status-past-gig-waiting-for-proof text-status-past-gig-waiting-for-proof",
  },
  to_check: {
    label: { en: "Being checked", fr: "En vérification" },
    icon: ClockIcon,
    className: "bg-status-past-gig-to-check/16 text-status-past-gig-to-check",
  },
  // From the act's side the check isn't over: a person looks at it.
  unsure: {
    label: { en: "With the team", fr: "Vérif. par l’équipe" },
    icon: UsersIcon,
    className: "bg-status-past-gig-unsure/16 text-status-past-gig-unsure",
  },
  valid: {
    label: { en: "Checked", fr: "Vérifié" },
    icon: BadgeCheckIcon,
    className: "bg-status-past-gig-valid/16 text-status-past-gig-valid",
  },
  rejected: {
    label: { en: "Not accepted", fr: "Non validé" },
    icon: XIcon,
    className: "bg-status-past-gig-rejected/16 text-status-past-gig-rejected",
  },
};

type StatusBadgeProps = { lang: Locale; className?: string } & (
  | { group: "availability"; status: AvailabilityStatus }
  | { group: "application"; status: ApplicationStatus }
  | { group: "pastGig"; status: PastGigStatus }
);

export function StatusBadge({ group, status, lang, className }: StatusBadgeProps) {
  const look =
    group === "availability"
      ? availability[status as AvailabilityStatus]
      : group === "pastGig"
        ? pastGig[status as PastGigStatus]
        : application[status as ApplicationStatus];
  const Icon = look.icon;

  return (
    <span
      data-group={group}
      data-status={status}
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-xs rounded-full border border-transparent px-2 py-0.5 text-caption font-title whitespace-nowrap",
        look.className,
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {look.label[lang]}
    </span>
  );
}
