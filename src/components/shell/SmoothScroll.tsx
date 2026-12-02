"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { registerLenis } from "@/lib/scroll";

/**
 * Silky inertia scrolling on desktop (mouse wheel / trackpad) via Lenis,
 * while preserving 100% native iOS/Android touch momentum scrolling on mobile
 * (`syncTouch: false`) and pausing automatically whenever a modal locks scroll.
 */
export default function SmoothScroll() {
  const reduce = useReducedMotion();

  useEffect(() => {
    // Only run Lenis on fine-pointer (desktop) devices; touch phones use native
    // GPU-composited momentum & smooth scroll with zero main-thread RAF overhead.
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || isCoarsePointer) {
      registerLenis(null);
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      smoothWheel: true,
      syncTouch: false,
      lerp: 0.1,
    });
    registerLenis(lenis);

    // Pause Lenis whenever a modal / overlay locks document scrolling
    const html = document.documentElement;
    const syncLock = () => {
      if (html.style.overflow === "hidden") lenis.stop();
      else lenis.start();
    };
    syncLock();

    const observer = new MutationObserver(syncLock);
    observer.observe(html, { attributes: true, attributeFilter: ["style"] });

    // Cancel any in-flight wheel inertia immediately when the user grabs the native scrollbar
    // so dragging the scrollbar thumb feels 100% instant with zero lag or snap-back.
    const onMouseDown = (e: MouseEvent) => {
      if (e.clientX >= html.clientWidth) {
        lenis.scrollTo(window.scrollY, { immediate: true });
      }
    };
    window.addEventListener("mousedown", onMouseDown, { passive: true });

    return () => {
      window.removeEventListener("mousedown", onMouseDown);
      observer.disconnect();
      registerLenis(null);
      lenis.destroy();
    };
  }, [reduce]);

  return null;
}
