"use client";

import { notFound } from "next/navigation";
import { useState } from "react";
import { SplashIntro } from "@/components/site/splash-intro";

// Developer-only preview of the splash intro draft, with a replay button.
export default function SplashPreview() {
  const [run, setRun] = useState(0);
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="relative h-dvh w-full">
      <SplashIntro key={run} />
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="absolute right-4 bottom-4 rounded-md bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
      >
        Replay
      </button>
    </main>
  );
}
