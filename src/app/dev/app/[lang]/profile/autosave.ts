"use client";

import { useEffect, useRef, useState } from "react";
import type { SaveState } from "@/components/venue-profile/venue-profile-editor";

/**
 * Autosave for the profile editors: waits for a pause in typing, then runs `save` with the latest
 * values. One save at a time; changes made meanwhile are saved right after. `save` gets the values
 * and the ones last saved, so it only sends the parts that changed. A failed save leaves the last
 * saved values as they were, so the next change tries the failed part again.
 */
export function useAutosave<T>(initial: T, save: (next: T, last: T) => Promise<void>, delay = 800) {
  const [state, setState] = useState<SaveState>("idle");
  const last = useRef(initial);
  const pending = useRef<T | null>(null);
  const running = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  async function flush() {
    if (running.current || pending.current === null) return;
    running.current = true;
    const values = pending.current;
    pending.current = null;
    try {
      await save(values, last.current);
      last.current = values;
      setState(pending.current ? "saving" : "saved");
    } catch (error) {
      console.error(error);
      setState("failed");
    } finally {
      running.current = false;
      if (pending.current) flush();
    }
  }

  function change(values: T) {
    pending.current = values;
    setState("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, delay);
  }

  // Leaving with a change not saved yet: the browser asks first.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (pending.current || running.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  return { state, change };
}

/** Whether a part of the values changed since the last save (files compared by their preview). */
export const changed = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);
