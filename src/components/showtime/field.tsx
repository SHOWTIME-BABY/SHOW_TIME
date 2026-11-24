import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FieldProps = {
  label: string;
  /** id of the control inside, so the label points at it. Leave out for a group (chips): pass `group` instead. */
  htmlFor?: string;
  /** For a group of controls (chips, checkboxes): the label names the group instead of one input. */
  group?: boolean;
  /** A short line under the control: what the field is for, or "Optional." */
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
};

// One form field: label, control, then a hint or an error. The error replaces the hint
// and is announced (role="alert"); point the control at it with aria-describedby={fieldIds(id).message}.
export function Field({ label, htmlFor, group, hint, error, className, children }: FieldProps) {
  const ids = htmlFor ? fieldIds(htmlFor) : undefined;
  const message = error ?? hint;

  if (group) {
    return (
      <fieldset className={cn("flex min-w-0 flex-col gap-sm", className)}>
        <legend className="mb-sm text-label font-title">{label}</legend>
        {children}
        {message && <FieldMessage error={!!error}>{message}</FieldMessage>}
      </fieldset>
    );
  }

  return (
    <div className={cn("flex min-w-0 flex-col gap-sm", className)}>
      <Label htmlFor={htmlFor} className="text-label font-title">
        {label}
      </Label>
      {children}
      {message && (
        <FieldMessage id={ids?.message} error={!!error}>
          {message}
        </FieldMessage>
      )}
    </div>
  );
}

function FieldMessage({ id, error, children }: { id?: string; error: boolean; children: React.ReactNode }) {
  return (
    <p id={id} role={error ? "alert" : undefined} className={cn("text-caption", error ? "text-error" : "text-muted-foreground")}>
      {children}
    </p>
  );
}

export const fieldIds = (id: string) => ({ message: `${id}-message` });

// A character count in the textarea's bottom-right corner ("112 / 2000"), as on the Wonder screens.
export function CountedTextarea({
  value,
  maxLength,
  className,
  ...props
}: React.ComponentProps<"textarea"> & { value: string; maxLength: number }) {
  return (
    <div className="relative">
      <textarea
        data-slot="textarea"
        value={value}
        maxLength={maxLength}
        className={cn(
          "flex field-sizing-content min-h-24 w-full rounded-md border border-input bg-card px-4 pt-3 pb-8 text-body shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
          className,
        )}
        {...props}
      />
      <span aria-hidden className="pointer-events-none absolute right-4 bottom-2 text-caption text-muted-foreground">
        {value.length} / {maxLength}
      </span>
    </div>
  );
}
