"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Marks the page as scripted, then shows each [data-reveal] block once it
// enters the viewport. Without script, nothing is hidden (see globals.css).
// This sits in the layout, which stays mounted when you click to another page,
// so it sets up again on every page change: otherwise the new page's blocks
// were never watched and stayed invisible until a refresh.
export function RevealOnScroll() {
  const pathname = usePathname();
  useEffect(() => {
    document.documentElement.classList.add("js");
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
    const watch = () =>
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-shown)").forEach((block) => observer.observe(block));
    watch();
    // The new page's content can arrive a moment after the URL changes.
    const mutations = new MutationObserver(watch);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, [pathname]);
  return null;
}
