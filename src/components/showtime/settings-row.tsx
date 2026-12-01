"use client";

import { useId, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type SettingsRowProps = {
  title: string;
  /** One line under the title: what it does, or why it's always on. */
  note?: string;
  /** An icon on the left (phone drill-in rows). */
  icon?: ReactNode;
  /** destructive: red title ("Delete account"); muted: grey title, for something not available yet. */
  tone?: "default" | "destructive" | "muted";
  className?: string;
} & (
  | { switch: { checked: boolean; onCheckedChange?: (checked: boolean) => void; disabled?: boolean }; href?: never; action?: never; value?: never }
  | { href: string; value?: string; switch?: never; action?: never }
  | { action?: ReactNode; value?: string; switch?: never; href?: never }
);

const rowBase = "flex items-center gap-sm px-inset-md py-3.5";
const interactive = "outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset";

// One row of Settings (Wonder: Venue Desktop Settings, Artist Settings, Artist Settings
// Notifications; approved 30 Nov 2026), inside a ListCard: a title, an optional note, and on the
// right a Switch (the whole row toggles it), a link with a chevron (opens a section on phones), a
// value, or an action button.
export function SettingsRow(props: SettingsRowProps) {
  const { title, note, icon, tone = "default", className } = props;
  const id = useId();
  const text = (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span id={`${id}-title`} className={cn("text-label font-title", tone === "destructive" ? "text-destructive" : tone === "muted" ? "text-muted-foreground" : "text-foreground")}>
        {title}
      </span>
      {note ? (
        <span id={`${id}-note`} className="text-caption text-muted-foreground">
          {note}
        </span>
      ) : null}
    </span>
  );
  const lead = icon ? <span aria-hidden className="flex shrink-0 text-muted-foreground [&_svg]:size-[1.125rem]">{icon}</span> : null;

  if (props.switch) {
    return (
      <li>
        <label htmlFor={id} className={cn(rowBase, !props.switch.disabled && "cursor-pointer", className)}>
          {lead}
          {text}
          <Switch
            id={id}
            checked={props.switch.checked}
            onCheckedChange={props.switch.onCheckedChange}
            disabled={props.switch.disabled}
            aria-labelledby={`${id}-title`}
            aria-describedby={note ? `${id}-note` : undefined}
          />
        </label>
      </li>
    );
  }

  if (props.href) {
    return (
      <li>
        <Link href={props.href} className={cn(rowBase, interactive, className)}>
          {lead}
          {text}
          {props.value ? <span className="shrink-0 text-caption text-muted-foreground">{props.value}</span> : null}
          <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </Link>
      </li>
    );
  }

  return (
    <li className={cn(rowBase, className)}>
      {lead}
      {text}
      {props.value ? <span className="shrink-0 text-caption text-muted-foreground">{props.value}</span> : null}
      {props.action ? <span className="shrink-0">{props.action}</span> : null}
    </li>
  );
}
