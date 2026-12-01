/**
 * Locks document scrolling while a full-screen modal/lightbox is open and
 * compensates for the Windows/Linux scrollbar width via `--sbw` so the page
 * behind never shifts horizontally, while keeping full-bleed fixed overlays
 * edge-to-edge with zero gutter strip.
 */
export function lockScroll(): () => void {
  const html = document.documentElement;
  const scrollbarW = Math.max(0, window.innerWidth - html.clientWidth);
  const prevOverflow = html.style.overflow;
  const prevSbw = html.style.getPropertyValue("--sbw");

  html.style.overflow = "hidden";
  if (scrollbarW > 0) {
    html.style.setProperty("--sbw", `${scrollbarW}px`);
  }

  return () => {
    html.style.overflow = prevOverflow;
    if (prevSbw) html.style.setProperty("--sbw", prevSbw);
    else html.style.removeProperty("--sbw");
  };
}
