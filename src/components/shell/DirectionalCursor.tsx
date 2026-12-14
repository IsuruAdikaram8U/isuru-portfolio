"use client";

import { useEffect, useRef } from "react";
import { useOS } from "@/store/useOS";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./directional-cursor.css";

const INTERACTIVE =
  'a, button, summary, [role="button"], [role="tab"], label[for], .pj-shot, .bn-card, .ct-social, [data-clickable="true"]';
const TEXT_INPUT = 'input, textarea, select, [contenteditable="true"]';

// Visual centroid of the -122deg arrow so the trailing ring settles centered around the whole arrow
const RING_OFFSET_X = 6;
const RING_OFFSET_Y = 9;
const FOLLOW_SPEED = 10.5; // frame-rate independent spring speed

/**
 * Sleek outlined arrow cursor with a trailing rotating ring (desktop fine-pointer only).
 * - Arrow tip tracks the real click pixel with zero lag.
 * - Rotating ring follows behind with a smooth delay and settles centered around the arrow.
 * - Glows & expands on interactive elements, restores native I-beam over text inputs.
 */
export default function DirectionalCursor() {
  const introOpen = useOS((s) => s.introOpen);
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduce) return;
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    if (!mq.matches) return;

    const root = rootRef.current;
    const ring = ringRef.current;
    if (!root || !ring) return;

    let visible = false;
    let overText = false;
    let hovering = false;

    let tx = 0;
    let ty = 0;
    let rx = 0;
    let ry = 0;
    let rafId = 0;
    let lastTs = 0;

    const syncVisibility = () => {
      const show = visible && !overText ? "true" : "false";
      root.dataset.visible = show;
      ring.dataset.visible = show;
    };

    const tick = (ts: number) => {
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
      lastTs = ts;

      const alpha = 1 - Math.exp(-FOLLOW_SPEED * dt);
      rx += (tx - rx) * alpha;
      ry += (ty - ry) * alpha;

      const dx = tx - rx;
      const dy = ty - ry;

      if (dx * dx + dy * dy < 0.04) {
        rx = tx;
        ry = ty;
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        rafId = 0;
        lastTs = 0;
        return;
      }

      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      root.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      tx = e.clientX + RING_OFFSET_X;
      ty = e.clientY + RING_OFFSET_Y;

      if (!visible) {
        visible = true;
        rx = tx;
        ry = ty;
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        document.documentElement.classList.add("has-custom-cursor");
      } else {
        wake();
      }

      const target = e.target as Element | null;
      const nextText = Boolean(target?.closest(TEXT_INPUT));
      const nextHover = !nextText && Boolean(target?.closest(INTERACTIVE));
      if (nextText !== overText) overText = nextText;
      if (nextHover !== hovering) {
        hovering = nextHover;
        const h = hovering ? "true" : "false";
        root.dataset.hover = h;
        ring.dataset.hover = h;
      }
      syncVisibility();
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      root.dataset.pressed = "true";
      ring.dataset.pressed = "true";
    };

    const onUp = () => {
      root.dataset.pressed = "false";
      ring.dataset.pressed = "false";
    };

    const onLeave = () => {
      visible = false;
      root.dataset.pressed = "false";
      ring.dataset.pressed = "false";
      syncVisibility();
    };

    const onMediaChange = (ev: MediaQueryListEvent) => {
      if (!ev.matches) {
        visible = false;
        syncVisibility();
        document.documentElement.classList.remove("has-custom-cursor");
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);
    mq.addEventListener("change", onMediaChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      mq.removeEventListener("change", onMediaChange);
    };
  }, [reduce]);

  if (reduce) return null;

  const surface = introOpen ? "dark" : "auto";

  return (
    <>
      <div
        ref={ringRef}
        className="dc-ring"
        data-visible="false"
        data-hover="false"
        data-pressed="false"
        data-surface={surface}
        aria-hidden="true"
      >
        <span className="dc-ring-scale">
          <svg className="dc-ring-svg" viewBox="0 0 44 44" width="44" height="44">
            <circle className="dc-ring-base" cx="22" cy="22" r="19" />
            <circle className="dc-ring-arcs" cx="22" cy="22" r="19" />
          </svg>
        </span>
      </div>

      <div
        ref={rootRef}
        className="dc-cursor"
        data-visible="false"
        data-hover="false"
        data-pressed="false"
        data-surface={surface}
        aria-hidden="true"
      >
        <span className="dc-rot">
          <svg className="dc-svg" width="1" height="1" viewBox="0 0 1 1" overflow="visible">
            <path className="dc-arrow" d="M 0 0 L -19 -8.2 L -14.2 0 L -19 8.2 Z" />
          </svg>
        </span>
      </div>
    </>
  );
}
