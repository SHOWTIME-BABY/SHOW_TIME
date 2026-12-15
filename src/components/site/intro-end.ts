// How the hero arrival ends, on desktop and phones (review round 2026-12-15-5).
//
// - On the beat: the pink cuts in from CSS (the backdrop's intro-out), and the
//   arrival ends on that same animation's end, so the page settles in the same
//   frame. The timer is only a fallback.
// - Early: scrolling, a click or tap, or any key ends it at once (the page
//   can't scroll while it plays, and Tab would otherwise reach the hidden nav).
//
// Adds html.intro-done when it ends, so the beams don't replay their
// page-load fade-in (globals.css).
export function endIntro(root: HTMLElement, pending: string, backdrop: Element | null, fallbackMs: number, onEnd?: () => void) {
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    cleanup();
    root.classList.add("intro-done");
    root.classList.remove(pending);
    onEnd?.();
  };
  const onBackdropEnd = (e: Event) => {
    if ((e as AnimationEvent).animationName === "intro-out") finish();
  };
  const early = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  const timer = window.setTimeout(finish, fallbackMs);
  for (const type of early) window.addEventListener(type, finish, { passive: true, capture: true });
  document.addEventListener("intro-skip", finish);
  backdrop?.addEventListener("animationend", onBackdropEnd);
  function cleanup() {
    window.clearTimeout(timer);
    for (const type of early) window.removeEventListener(type, finish, { capture: true });
    document.removeEventListener("intro-skip", finish);
    backdrop?.removeEventListener("animationend", onBackdropEnd);
  }
  return cleanup;
}
