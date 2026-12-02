"use client";

import { useEffect, useRef, useState } from "react";
import { useOS } from "@/store/useOS";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { scrollToTop } from "@/lib/scroll";
import "./scroll-top.css";

const RING_R = 21;
const RING_C = 2 * Math.PI * RING_R;

/**
 * Minimalist bottom-right back-to-top button.
 * - Matches the NavBar frosted-glass surface with a hairline circular scroll-progress ring.
 * - Shows scroll percentage while reading and cross-slides to a crisp upward arrow on hover
 *   (or at the bottom of the page, and always on touch screens).
 */
export default function ScrollToTop() {
  const introOpen = useOS((s) => s.introOpen);
  const reduce = useReducedMotion();

  const [visible, setVisible] = useState(false);
  const [atBottom, setAtBottom] = useState(false);
  const [scrollingUp, setScrollingUp] = useState(false);

  const ringRef = useRef<SVGCircleElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const scrollHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      const max = Math.max(1, scrollHeight - window.innerHeight);
      const remaining = max - y;
      const p = Math.max(0, Math.min(1, y / max));
      const bottom = y > 0 && remaining <= 8;

      if (ringRef.current) {
        // Keep a tiny visible gap until the user truly hits the bottom of the page
        const ringP = bottom ? 1 : p * 0.96;
        ringRef.current.style.strokeDashoffset = (RING_C * (1 - ringP)).toFixed(2);
      }

      // Update percentage directly on the DOM node so scrolling triggers zero React re-renders
      if (pctRef.current) {
        const nextPct = bottom ? 100 : Math.min(99, Math.floor(p * 100));
        pctRef.current.textContent = `${nextPct}%`;
      }

      setAtBottom(bottom);
      setVisible(y > 280);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.documentElement);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  const handleClick = () => {
    scrollToTop(reduce);

    if (!reduce) {
      setScrollingUp(true);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setScrollingUp(false), 520);
    }
  };

  const shown = !introOpen && visible;

  return (
    <button
      type="button"
      className="st-btn"
      data-shown={shown}
      data-bottom={atBottom}
      data-going={scrollingUp}
      onClick={handleClick}
      tabIndex={shown ? 0 : -1}
      aria-label="Back to top"
      aria-hidden={!shown}
    >
      <svg className="st-ring" viewBox="0 0 46 46" aria-hidden="true">
        <circle className="st-track" cx="23" cy="23" r={RING_R} />
        <circle
          ref={ringRef}
          className="st-fill"
          cx="23"
          cy="23"
          r={RING_R}
          strokeDasharray={RING_C}
          strokeDashoffset={RING_C}
        />
      </svg>

      <span className="st-inner" aria-hidden="true">
        <span ref={pctRef} className="st-pct">0%</span>
        <svg className="st-arrow" viewBox="0 0 16 16">
          <path d="M8 12.5V3.5M4.2 7.2 8 3.5l3.8 3.7" />
        </svg>
      </span>
    </button>
  );
}
