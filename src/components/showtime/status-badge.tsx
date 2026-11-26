import {
  BanIcon,
  CheckIcon,
  CircleDotIcon,
  ClockIcon,
  LogOutIcon,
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

type StatusBadgeProps = { lang: Locale; className?: string } & (
  | { group: "availability"; status: AvailabilityStatus }
  | { group: "application"; status: ApplicationStatus }
);

export function StatusBadge({ group, status, lang, className }: StatusBadgeProps) {
  const look =
    group === "availability"
      ? availability[status as AvailabilityStatus]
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
