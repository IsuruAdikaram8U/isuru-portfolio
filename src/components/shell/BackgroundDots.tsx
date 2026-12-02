"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useOS } from "@/store/useOS";

type Dot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  r: number;
  alpha: number;
};

const REPEL_RADIUS = 145;
const REPEL_FORCE = 0.65;

/**
 * Ambient interactive dot field fixed behind the entire portfolio.
 * Subtle dots drift slowly across the background and smoothly glide aside
 * (tinting gently toward Cobalt) as the mouse moves near them.
 */
export default function BackgroundDots() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const introOpen = useOS((s) => s.introOpen);

  useEffect(() => {
    // Pause background canvas completely while the opaque Welcome intro covers the screen
    if (introOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots: Dot[] = [];
    let raf = 0;
    let isLight = document.documentElement.dataset.theme === "light";

    const mouse = { x: -9999, y: -9999, active: false };

    const buildDots = () => {
      // Keep dot count lighter on small mobile screens so scrolling & swiping stay 60fps
      const maxCount = width < 768 ? 32 : 84;
      const minCount = width < 768 ? 22 : 42;
      const count = Math.max(minCount, Math.min(maxCount, Math.round((width * height) / 18500)));
      dots = Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.14 + Math.random() * 0.24;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx,
          vy,
          baseVx: vx,
          baseVy: vy,
          r: 1.6 + Math.random() * 1.9,
          alpha: 0.22 + Math.random() * 0.26,
        };
      });
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildDots();
      if (reduce) drawFrame(false);
    };

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      // Palette-matched RGB pairs: cool slate base -> Cobalt near pointer
      const baseRgb = isLight ? [100, 116, 139] : [148, 163, 184];
      const accentRgb = isLight ? [37, 99, 235] : [96, 165, 250];
      const radiusSq = REPEL_RADIUS * REPEL_RADIUS;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let proximity = 0;

        if (animate) {
          if (mouse.active) {
            const dx = d.x - mouse.x;
            const dy = d.y - mouse.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < radiusSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const t = 1 - dist / REPEL_RADIUS;
              proximity = t;
              const push = t * t * REPEL_FORCE;
              d.vx += (dx / dist) * push;
              d.vy += (dy / dist) * push;
            }
          }

          // Smoothly relax velocity back to calm ambient drift
          d.vx += (d.baseVx - d.vx) * 0.045;
          d.vy += (d.baseVy - d.vy) * 0.045;

          d.x += d.vx;
          d.y += d.vy;

          // Wrap seamlessly across viewport edges
          if (d.x < -12) d.x = width + 12;
          else if (d.x > width + 12) d.x = -12;
          if (d.y < -12) d.y = height + 12;
          else if (d.y > height + 12) d.y = -12;
        }

        const mix = proximity;
        const r = Math.round(baseRgb[0] + (accentRgb[0] - baseRgb[0]) * mix);
        const g = Math.round(baseRgb[1] + (accentRgb[1] - baseRgb[1]) * mix);
        const b = Math.round(baseRgb[2] + (accentRgb[2] - baseRgb[2]) * mix);
        const alpha = Math.min(0.75, d.alpha + mix * 0.42);
        const dotR = d.r + mix * 1.1;

        ctx.beginPath();
        ctx.arc(d.x, d.y, dotR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    };

    const tick = () => {
      if (!document.hidden) {
        drawFrame(true);
      }
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const onLeave = () => {
      mouse.active = false;
    };

    const themeObserver = new MutationObserver(() => {
      isLight = document.documentElement.dataset.theme === "light";
      if (reduce) drawFrame(false);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onLeave, { passive: true });
    window.addEventListener("pointercancel", onLeave, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("blur", onLeave, { passive: true });

    if (!reduce) {
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onLeave);
      window.removeEventListener("pointercancel", onLeave);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [reduce, introOpen]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}
