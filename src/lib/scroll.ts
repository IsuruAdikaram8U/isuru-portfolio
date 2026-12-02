import type Lenis from "lenis";

/** Height of the fixed nav bar plus a little air, so a section's heading isn't hidden under it. */
const NAV_OFFSET = 72;

let activeLenis: Lenis | null = null;

export function registerLenis(instance: Lenis | null) {
  activeLenis = instance;
}

/** Gentle cubic ease-in-out so long scrolls glide smoothly without a jerky launch. */
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Smoothly scroll to a section by its id ("home" goes to the very top) and update the URL hash. */
export function scrollToSection(id: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = id === "home" ? null : document.getElementById(id);

  if (activeLenis && !reduce) {
    // Ensure Lenis is running even if a mobile menu or modal just unlocked overflow in the same tick
    activeLenis.start();
    const targetY = !el ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET);
    const dist = Math.abs(targetY - window.scrollY);
    const duration = Math.min(1.2, Math.max(0.65, dist / 3600));
    activeLenis.scrollTo(el ?? 0, {
      offset: el ? -NAV_OFFSET : 0,
      duration,
      easing: easeInOutCubic,
      force: true,
    });
  } else {
    const top = !el ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET);
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }

  history.replaceState(null, "", id === "home" ? location.pathname : `#${id}`);
}

/** Smoothly scroll back to the very top of the page. */
export function scrollToTop(reduce: boolean) {
  history.replaceState(null, "", location.pathname);
  if (activeLenis && !reduce) {
    activeLenis.start();
    const duration = Math.min(1.25, Math.max(0.75, window.scrollY / 4200));
    activeLenis.scrollTo(0, {
      duration,
      easing: easeInOutCubic,
      force: true,
    });
  } else {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }
}
