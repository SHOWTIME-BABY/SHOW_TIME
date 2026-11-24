"use client";

import Select from "react-select";
import { PlusIcon } from "lucide-react";

export type GenreOption = { value: string; label: string };

type GenreSelectProps = {
  /** All genres (genre_tags), translated. */
  options: GenreOption[];
  value: string[];
  onChange: (value: string[]) => void;
  /** Slugs offered as one-click "+ Folk" chips under the field. */
  popular?: string[];
  inputId: string;
  copy: { placeholder: string; popular: string; noMatch: string; remove: string };
};

// Genres wanted, searched and picked as chips (react-select, the roadmap's choice for tag pickers),
// styled only with Showtime's Tailwind utilities (`unstyled` + classNames), plus popular quick-adds
// (Wonder: Post a Call, "Looking for").
export function GenreSelect({ options, value, onChange, popular = [], inputId, copy }: GenreSelectProps) {
  const selected = options.filter((option) => value.includes(option.value));
  const quick = options.filter((option) => popular.includes(option.value) && !value.includes(option.value));

  return (
    <div className="flex flex-col gap-sm">
      <Select<GenreOption, true>
        isMulti
        unstyled
        inputId={inputId}
        instanceId={inputId}
        options={options}
        value={selected}
        onChange={(next) => onChange(next.map((option) => option.value))}
        placeholder={copy.placeholder}
        noOptionsMessage={() => copy.noMatch}
        closeMenuOnSelect={false}
        ariaLiveMessages={{ onChange: ({ action, label }) => `${label}${action === "remove-value" || action === "pop-value" ? ` (${copy.remove})` : ""}` }}
        classNames={{
          control: (state) =>
            `min-h-12 rounded-md border bg-card px-3 py-1.5 ${state.isFocused ? "border-ring ring-[3px] ring-ring/50" : "border-input"}`,
          valueContainer: () => "gap-xs",
          placeholder: () => "text-body text-muted-foreground",
          input: () => "text-body text-foreground",
          multiValue: () => "items-center rounded-full bg-secondary pl-3",
          multiValueLabel: () => "text-label",
          multiValueRemove: () => "ml-1 rounded-full p-1 text-muted-foreground hover:bg-overlay-hover hover:text-foreground",
          indicatorsContainer: () => "gap-xs text-muted-foreground",
          clearIndicator: () => "rounded-md p-1 hover:text-foreground",
          dropdownIndicator: () => "rounded-md p-1 hover:text-foreground",
          menu: () => "mt-xs rounded-md border bg-popover p-1 shadow-md",
          option: (state) =>
            `rounded-sm px-3 py-2 text-label ${state.isFocused ? "bg-accent text-accent-foreground" : "text-popover-foreground"}`,
          noOptionsMessage: () => "px-3 py-2 text-label text-muted-foreground",
        }}
      />
      {quick.length > 0 && (
        <div className="flex flex-wrap items-center gap-sm">
          <span className="text-caption text-muted-foreground">{copy.popular}</span>
          {quick.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange([...value, option.value])}
              className="inline-flex h-8 items-center gap-xs rounded-full border px-3 text-label text-foreground outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <PlusIcon aria-hidden className="size-3.5" />
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
