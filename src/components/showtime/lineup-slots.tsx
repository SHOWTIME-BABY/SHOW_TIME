import { cn } from "@/lib/utils";

type LineupSlotsProps = {
  /** Acts wanted (Availability.desired_artist_count). */
  total: number;
  /** Confirmed acts (Applications accepted). */
  confirmed: number;
  /** Shortlisted acts (retained). Only as many as there are open slots are drawn. */
  shortlisted?: number;
  /** The ADR 0004 count line, already translated: "1 of 3 acts confirmed". */
  label: string;
  className?: string;
};

// The lineup at a glance (Wonder: Lineup Progress): one bar per act wanted, filled when
// confirmed, outlined when someone is shortlisted for it, grey when open. The count line says
// the same in words, so the bars are decorative.
export function LineupSlots({ total, confirmed, shortlisted = 0, label, className }: LineupSlotsProps) {
  const done = Math.min(confirmed, total);
  const maybe = Math.min(shortlisted, total - done);
  const slots = Array.from({ length: total }, (_, i) => (i < done ? "confirmed" : i < done + maybe ? "shortlisted" : "open"));

  return (
    <div className={cn("flex flex-col items-end gap-1.5", className)}>
      <span className="text-label font-title">{label}</span>
      <span aria-hidden className="flex gap-1">
        {slots.map((slot, i) => (
          <span
            key={i}
            data-slot-state={slot}
            className={cn(
              "h-1.5 rounded-full", total > 6 ? "w-4" : "w-10",
              slot === "confirmed" && "bg-status-application-accepted",
              slot === "shortlisted" && "border border-status-application-retained",
              slot === "open" && "bg-secondary",
            )}
          />
        ))}
      </span>
    </div>
  );
}
