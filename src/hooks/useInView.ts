"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * true once the element has scrolled into view (and stays true).
 * Used to start "fade up" and "count up" animations when a block is first seen.
 * Automatically relaxes the threshold for tall containers on mobile screens so
 * stacked sections never stay invisible waiting for 20-35% of their height to appear.
 */
export function useInView(ref: RefObject<Element | null>, threshold = 0.2) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;

    const rect = el.getBoundingClientRect();
    const isTall = rect.height > window.innerHeight * 0.6;
    const effectiveThreshold = isTall ? Math.min(threshold, 0.05) : Math.min(threshold, 0.25);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: effectiveThreshold, rootMargin: "0px 0px -24px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, inView]);

  return inView;
}
