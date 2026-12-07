"use client";

import { useState } from "react";
import { ChevronDownIcon } from "lucide-react";
import type { ContactRoleCopy } from "@/i18n/app/contact-roles";
import { Input } from "@/components/ui/input";

const OTHER = "__other";

type ContactRoleFieldProps = {
  /** For the Field's label (htmlFor). The « Other » text field gets `${id}-other`. */
  id: string;
  copy: ContactRoleCopy;
  /** The role as stored: one of copy.roles, something typed under « Other », or "" for none. */
  value: string;
  onChange: (role: string) => void;
};

// A venue contact's role (review round 2026-12-06-3): a short list of the usual roles, then
// « Other », which opens a text field. The browser's own select, so phones get their native picker.
export function ContactRoleField({ id, copy: t, value, onChange }: ContactRoleFieldProps) {
  const [other, setOther] = useState(!!value && !t.roles.includes(value));
  const choice = other ? OTHER : value;

  return (
    <div className="flex flex-col gap-sm">
      <div className="relative">
        <select
          id={id}
          value={choice}
          onChange={(event) => {
            const next = event.target.value;
            setOther(next === OTHER);
            onChange(next === OTHER ? "" : next);
          }}
          className="h-12 w-full appearance-none rounded-md border border-input bg-card pr-10 pl-4 text-body shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <option value="">{t.none}</option>
          {t.roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
          <option value={OTHER}>{t.other}</option>
        </select>
        <ChevronDownIcon aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
      {other ? <Input id={`${id}-other`} aria-label={t.otherLabel} maxLength={80} autoComplete="off" placeholder={t.otherPlaceholder} value={value} onChange={(event) => onChange(event.target.value)} /> : null}
    </div>
  );
}
