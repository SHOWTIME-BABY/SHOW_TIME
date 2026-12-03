"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StepActions } from "./step-actions";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { CheckIcon } from "lucide-react";
import { CityField, searchFrenchAddresses, type CitySuggestion } from "@/components/showtime/city-field";
import { CountedTextarea, Field, fieldIds } from "@/components/showtime/field";
import { format, venueTypes, type VenueOnboardingCopy, type VenueType } from "@/i18n/app/venue-onboarding";

export type BasicsValues = {
  name: string;
  venueType: VenueType | "";
  address: string;
  /** The town and position, when the address was picked from the suggestions. */
  place?: { town: string; lat: number; lng: number };
  capacity: string;
  description: string;
};

// Limits match the venue_profiles checks in supabase/migrations.
const NAME_MAX = 120;
const ADDRESS_MAX = 300;
const DESCRIPTION_MAX = 2000;

type BasicsStepProps = {
  copy: VenueOnboardingCopy;
  /** Prefilled from the waitlist signup where possible (venue name and type). */
  defaultValues?: Partial<BasicsValues>;
  onContinue: (values: BasicsValues) => void;
  /** Where address suggestions come from (default: French addresses). Stories pass a fake one. */
  searchAddresses?: (query: string, signal?: AbortSignal) => Promise<CitySuggestion[]>;
};

// Step 1 of the venue onboarding (Wonder: "Venue Onboarding Basics").
// Only the name is required; everything else can be filled in later from the profile.
export function BasicsStep({ copy, defaultValues, onContinue, searchAddresses = searchFrenchAddresses }: BasicsStepProps) {
  const t = copy.basics;
  const [values, setValues] = useState<BasicsValues>({
    name: "",
    venueType: "",
    address: "",
    capacity: "",
    description: "",
    ...defaultValues,
  });
  const [submitted, setSubmitted] = useState(false);

  const set = <K extends keyof BasicsValues>(key: K, value: BasicsValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  const errors = {
    name: values.name.trim() ? undefined : t.nameRequired,
    capacity: values.capacity === "" || /^[1-9]\d*$/.test(values.capacity) ? undefined : t.capacityInvalid,
  };
  // Errors show once the venue tries to continue, then update as they type.
  const shown = submitted ? errors : { name: undefined, capacity: undefined };

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (errors.name || errors.capacity) {
      const firstInvalid = errors.name ? "venue-name" : "venue-capacity";
      document.getElementById(firstInvalid)?.focus();
      return;
    }
    onContinue({ ...values, name: values.name.trim() });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-1 flex-col gap-6">
      <div className="flex flex-col gap-sm">
        <h1 className="text-title-lg font-title">{t.title}</h1>
        <p className="text-body text-muted-foreground">{t.intro}</p>
      </div>

      <Field label={t.name} htmlFor="venue-name" error={shown.name}>
        <Input
          id="venue-name"
          autoComplete="organization"
          maxLength={NAME_MAX}
          value={values.name}
          onChange={(event) => set("name", event.target.value)}
          aria-invalid={!!shown.name}
          aria-describedby={shown.name ? fieldIds("venue-name").message : undefined}
          required
        />
      </Field>

      <Field label={t.type} group>
        <ChoiceChips
          type="single"
          options={venueTypes.map((value) => ({ value, label: copy.venueTypes[value] }))}
          value={values.venueType}
          onValueChange={(value) => set("venueType", value as VenueType | "")}
        />
      </Field>

      <div className="flex flex-col gap-sm">
        <div className="grid gap-md sm:grid-cols-[1fr_11rem]">
          {/* Addresses suggested as you type (review round 2026-12-03 round 4); typing one that isn't listed still works. */}
          <div className="flex flex-col gap-sm">
            <Field label={t.address} htmlFor="venue-address">
              <CityField
                id="venue-address"
                value={{ name: values.address, lat: values.place?.lat, lng: values.place?.lng, town: values.place?.town }}
                onChange={(next) =>
                  setValues((current) => ({
                    ...current,
                    address: next.name.slice(0, ADDRESS_MAX),
                    place: next.lat !== undefined && next.lng !== undefined ? { town: next.town ?? "", lat: next.lat, lng: next.lng } : undefined,
                  }))
                }
                search={searchAddresses}
                listLabel={t.addresses}
              />
            </Field>
            {values.place?.town ? (
              <p className="flex items-center gap-xs text-caption text-muted-foreground">
                <CheckIcon aria-hidden className="size-4 shrink-0 text-primary" />
                {format(t.addressPlaced, { town: values.place.town })}
              </p>
            ) : null}
          </div>
          <Field label={t.capacity} htmlFor="venue-capacity">
            <Input
              id="venue-capacity"
              inputMode="numeric"
              value={values.capacity}
              onChange={(event) => set("capacity", event.target.value.trim())}
              aria-invalid={!!shown.capacity}
              aria-describedby={fieldIds("venue-capacity").message}
            />
          </Field>
        </div>
        {/* The capacity hint spans the row, as on the Wonder screen; it's the capacity field's description. */}
        <p
          id={fieldIds("venue-capacity").message}
          role={shown.capacity ? "alert" : undefined}
          className={shown.capacity ? "text-caption text-error" : "text-caption text-muted-foreground"}
        >
          {shown.capacity ?? t.capacityHint}
        </p>
      </div>

      <Field label={t.description} htmlFor="venue-description">
        <CountedTextarea
          id="venue-description"
          maxLength={DESCRIPTION_MAX}
          placeholder={t.descriptionPlaceholder}
          value={values.description}
          onChange={(event) => set("description", event.target.value)}
        />
      </Field>

      <StepActions className="flex justify-end">
        <Button type="submit" size="lg">
          {t.next}
        </Button>
      </StepActions>
    </form>
  );
}
