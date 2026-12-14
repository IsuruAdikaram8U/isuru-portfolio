"use client";

import { useEffect, useRef } from "react";
import { useOS } from "@/store/useOS";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./directional-cursor.css";

const INTERACTIVE =
  'a, button, summary, [role="button"], [role="tab"], label[for], .pj-shot, .bn-card, .ct-social, [data-clickable="true"]';
const TEXT_INPUT = 'input, textarea, select, [contenteditable="true"]';

/**
 * Sleek outlined arrow cursor at a crisp fixed pointer angle (desktop fine-pointer only).
 * Tip tracks the real click pixel with zero lag, glows on interactive elements,
 * and automatically restores the native I-beam cursor over text inputs.
 */
export default function DirectionalCursor() {
  const introOpen = useOS((s) => s.introOpen);
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduce) return;
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    if (!mq.matches) return;

    const root = rootRef.current;
    if (!root) return;

    let visible = false;
    let overText = false;
    let hovering = false;

    const syncVisibility = () => {
      root.dataset.visible = visible && !overText ? "true" : "false";
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      root.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

      if (!visible) {
        visible = true;
        document.documentElement.classList.add("has-custom-cursor");
      }

      const target = e.target as Element | null;
      const nextText = Boolean(target?.closest(TEXT_INPUT));
      const nextHover = !nextText && Boolean(target?.closest(INTERACTIVE));
      if (nextText !== overText) overText = nextText;
      if (nextHover !== hovering) {
        hovering = nextHover;
        root.dataset.hover = hovering ? "true" : "false";
      }
      syncVisibility();
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      root.dataset.pressed = "true";
    };

    const onUp = () => {
      root.dataset.pressed = "false";
    };

    const onLeave = () => {
      visible = false;
      root.dataset.pressed = "false";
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

  return (
    <div
      ref={rootRef}
      className="dc-cursor"
      data-visible="false"
      data-hover="false"
      data-pressed="false"
      data-surface={introOpen ? "dark" : "auto"}
      aria-hidden="true"
    >
      <span className="dc-rot">
        <svg className="dc-svg" width="1" height="1" viewBox="0 0 1 1" overflow="visible">
          <path className="dc-arrow" d="M 0 0 L -19 -8.2 L -14.2 0 L -19 8.2 Z" />
        </svg>
      </span>
    </div>
  );
}
