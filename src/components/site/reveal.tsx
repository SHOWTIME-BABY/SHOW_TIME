"use client";

import { useEffect } from "react";

// Marks the page as scripted, then shows each [data-reveal] block once it
// enters the viewport. Without script, nothing is hidden (see globals.css).
export function RevealOnScroll() {
  useEffect(() => {
    document.documentElement.classList.add("js");
    const blocks = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-shown");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    blocks.forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, []);
  return null;
}
