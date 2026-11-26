import { AlertTriangleIcon, CheckCircle2Icon, EyeIcon, InfoIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type NoticeTone = "neutral" | "info" | "success" | "warning";

type NoticeProps = {
  tone?: NoticeTone;
  /**
   * "status" for something that just happened or a mode the screen is in (read politely),
   * "alert" when it blocks the next step. Leave it out for a fact that was there on load.
   */
  role?: "status" | "alert";
  /** Replaces the tone's icon; `false` for none. */
  icon?: React.ReactNode | false;
  /** A small button or link on the right ("Back to my profile"). */
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

const tones: Record<NoticeTone, { box: string; icon: string; Icon: typeof InfoIcon }> = {
  neutral: { box: "border-border bg-secondary text-muted-foreground", icon: "text-muted-foreground", Icon: InfoIcon },
  info: { box: "border-primary/40 bg-primary/10", icon: "text-primary", Icon: EyeIcon },
  success: { box: "border-success/40 bg-success/10", icon: "text-success", Icon: CheckCircle2Icon },
  warning: { box: "border-warning/40 bg-warning/10", icon: "text-warning", Icon: AlertTriangleIcon },
};

// A short message in the flow of a screen: a warning before acting (missing gear, a full bill),
// what just happened ("You're on the bill"), or the mode the screen is in ("how venues see you").
// One look for all of them (cleanup pass, 26 Nov 2026); toasts and errors on a field are not this.
export function Notice({ tone = "neutral", role, icon, action, className, children }: NoticeProps) {
  const t = tones[tone];
  return (
    <div role={role} className={cn("flex flex-wrap items-center justify-between gap-x-md gap-y-2 rounded-card border px-4 py-3 text-label", t.box, className)}>
      <p className="flex min-w-0 flex-1 basis-56 items-start gap-2">
        {icon === false ? null : icon ? icon : <t.Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", t.icon)} />}
        <span>{children}</span>
      </p>
      {action}
    </div>
  );
}
