"use client";

import { useEffect, useRef, useState } from "react";

/**
 * How a profile editor saves (review round 2026-12-07 round 1):
 * - "section" (chosen, decision 7 Dec 2026): Save / Cancel at the bottom of the open section;
 *   switching section or leaving with unsaved changes asks first.
 * - "bar" (option B, not chosen): one save bar at the bottom of the page saves every changed section.
 * - "auto" (until 7 Dec 2026): every change goes to onChange as it happens.
 */
export type SaveMode = "auto" | "section" | "bar";

/** Saves `next` (the last saved values with the given sections' changes); `last` is what was saved before. */
export type SaveSections<V, S extends string> = (next: V, last: V, sections: S[]) => Promise<void>;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * The editor's values with a Save button: `values` is what's on screen, `saved` what was last
 * saved; each section knows its fields, so it can tell whether it changed, save or undo on its
 * own. A navigation away from changed sections goes through `guard`, which asks first.
 */
export function useSectionSave<V extends object, S extends string>({
  initial,
  fields,
  onSave,
  guardLeaving = false,
}: {
  initial: V;
  fields: Record<S, (keyof V)[]>;
  onSave?: SaveSections<V, S>;
  /** Ask before a link or closing the tab leaves changes unsaved. */
  guardLeaving?: boolean;
}) {
  const [values, setValues] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [asking, setAsking] = useState<{ sections: S[]; then: () => void } | null>(null);

  const pick = (from: V, sections: S[]) => Object.fromEntries(sections.flatMap((s) => fields[s]).map((key) => [key, from[key]])) as Partial<V>;
  const isDirty = (section: S) => fields[section].length > 0 && !same(pick(values, [section]), pick(saved, [section]));
  const dirty = (Object.keys(fields) as S[]).filter(isDirty);

  function update(patch: Partial<V>) {
    setValues((current) => ({ ...current, ...patch }));
    if (state === "saved" || state === "failed") setState("idle");
  }

  /** Saves the given sections (default: every changed one); resolves whether it worked. */
  async function save(sections: S[] = dirty) {
    const changedSections = sections.filter(isDirty);
    if (!changedSections.length) return true;
    const next = { ...saved, ...pick(values, changedSections) };
    setState("saving");
    try {
      await onSave?.(next, saved, changedSections);
      setSaved(next);
      setState("saved");
      return true;
    } catch (error) {
      console.error(error);
      setState("failed");
      return false;
    }
  }

  /** Puts the given sections (default: every changed one) back as last saved. */
  function discard(sections: S[] = dirty) {
    setValues((current) => ({ ...current, ...pick(saved, sections) }));
    setState("idle");
  }

  /** Runs `then` at once, or asks first when any of `sections` has unsaved changes. */
  function guard(sections: S[], then: () => void) {
    const changedSections = sections.filter(isDirty);
    if (changedSections.length) setAsking({ sections: changedSections, then });
    else then();
  }

  // Leaving the page with unsaved changes: a link click goes through guard() (any same-tab link,
  // the app's menus included); closing or reloading the tab gets the browser's own prompt.
  const latest = useRef({ dirty, guard });
  useEffect(() => {
    latest.current = { dirty, guard };
  });
  useEffect(() => {
    if (!guardLeaving) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (latest.current.dirty.length) event.preventDefault();
    };
    const click = (event: MouseEvent) => {
      const { dirty: unsaved, guard: ask } = latest.current;
      if (!unsaved.length || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      event.preventDefault();
      event.stopPropagation();
      ask(unsaved, () => window.location.assign(link.href));
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", click, true);
    };
  }, [guardLeaving]);

  const dialog = {
    open: !!asking,
    sections: asking?.sections ?? [],
    saving: state === "saving",
    onOpenChange: (open: boolean) => !open && state !== "saving" && setAsking(null),
    onSave: async () => {
      if (!asking) return;
      if (await save(asking.sections)) {
        setAsking(null);
        asking.then();
      }
    },
    onDiscard: () => {
      if (!asking) return;
      discard(asking.sections);
      setAsking(null);
      asking.then();
    },
  };

  return { values, update, dirty, isDirty, save, discard, guard, state, dialog };
}
