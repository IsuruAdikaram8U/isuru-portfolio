import type Lenis from "lenis";

/** Height of the fixed nav bar plus a little air, so a section's heading isn't hidden under it. */
const NAV_OFFSET = 72;

let activeLenis: Lenis | null = null;

export function registerLenis(instance: Lenis | null) {
  activeLenis = instance;
}

/** Smoothly scroll to a section by its id ("home" goes to the very top) and update the URL hash. */
export function scrollToSection(id: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = id === "home" ? null : document.getElementById(id);

  if (activeLenis && !reduce) {
    // Ensure Lenis is running even if a mobile menu or modal just unlocked overflow in the same tick
    activeLenis.start();
    activeLenis.scrollTo(el ?? 0, { offset: el ? -NAV_OFFSET : 0, duration: 0.9, force: true });
  } else {
    const top = !el ? 0 : el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }

  history.replaceState(null, "", id === "home" ? location.pathname : `#${id}`);
}

/** Smoothly scroll back to the very top of the page. */
export function scrollToTop(reduce: boolean) {
  history.replaceState(null, "", location.pathname);
  if (activeLenis && !reduce) {
    activeLenis.start();
    activeLenis.scrollTo(0, { duration: 0.9, force: true });
  } else {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }
}
