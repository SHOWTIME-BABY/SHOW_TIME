"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { CountedTextarea, Field, fieldIds } from "@/components/showtime/field";

// Interactive demos for the gallery (they need state, so they live in a client file).

// The 20 seeded genres (docs/context.md, 23 Nov 2026), EN labels.
const genres = [
  "Rock", "Indie", "Pop", "Punk", "Garage", "Post-punk", "Metal", "Folk", "Acoustic", "Singer-songwriter",
  "Jazz", "Blues", "Soul/Funk", "Hip-hop/Rap", "Electronic", "Experimental", "World", "Reggae", "Country", "Classical",
].map((label) => ({ value: label.toLowerCase(), label }));

export function ChipsDemo() {
  const [type, setType] = useState("bar");
  const [picked, setPicked] = useState<string[]>(["rock", "garage"]);

  return (
    <div className="flex flex-col gap-lg">
      <Field label="Single (venue type, can be cleared)" group>
        <ChoiceChips
          type="single"
          options={[
            { value: "bar", label: "Bar" },
            { value: "club", label: "Club" },
            { value: "concert_hall", label: "Concert hall" },
          ]}
          value={type}
          onValueChange={setType}
        />
      </Field>
      <Field label={`Multiple with max (genres, pick 1 to 5): ${picked.length} picked`} group>
        <ChoiceChips type="multiple" options={genres} value={picked} onValueChange={setPicked} max={5} />
      </Field>
    </div>
  );
}

export function FieldDemo() {
  const [text, setText] = useState("Free-entry rock bar near Bastille.");

  return (
    <div className="grid gap-md sm:grid-cols-2">
      <Field label="With a hint" htmlFor="demo-hint" hint="Optional. Artists filter by capacity.">
        <Input id="demo-hint" inputMode="numeric" defaultValue="250" aria-describedby={fieldIds("demo-hint").message} />
      </Field>
      <Field label="With an error" htmlFor="demo-error" error="Your venue needs a name.">
        <Input id="demo-error" aria-invalid aria-describedby={fieldIds("demo-error").message} />
      </Field>
      <Field label="Counted textarea" htmlFor="demo-count" className="sm:col-span-2">
        <CountedTextarea id="demo-count" maxLength={2000} value={text} onChange={(event) => setText(event.target.value)} />
      </Field>
    </div>
  );
}
