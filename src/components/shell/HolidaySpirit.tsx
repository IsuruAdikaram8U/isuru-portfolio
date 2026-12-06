"use client";

import { useEffect, useRef } from "react";
import { useHolidaySeason } from "@/lib/holiday";
import { useOS } from "@/store/useOS";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./holiday.css";

type Flake = {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  phase: number;
  sway: number;
  rot: number;
  spin: number;
  alpha: number;
};

/** Pre-render a sharp geometric 6-pointed snowflake crystal onto a small offscreen canvas. */
function makeSnowflakeSprite(strokeColor: string, glowColor: string): HTMLCanvasElement {
  const S = 48;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  g.translate(S / 2, S / 2);
  g.strokeStyle = strokeColor;
  g.fillStyle = strokeColor;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.shadowColor = glowColor;
  g.shadowBlur = 4;

  const arm = 18;
  for (let i = 0; i < 6; i++) {
    g.save();
    g.rotate((i * Math.PI) / 3);

    // Main crystal spine
    g.lineWidth = 2.1;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -arm);
    g.stroke();

    // Outer V-branch
    g.lineWidth = 1.65;
    g.beginPath();
    g.moveTo(-4.4, -15.2);
    g.lineTo(0, -11.4);
    g.lineTo(4.4, -15.2);
    g.stroke();

    // Inner smaller V-branch
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-3.2, -9.2);
    g.lineTo(0, -6.4);
    g.lineTo(3.2, -9.2);
    g.stroke();

    g.restore();
  }

  // Tiny crisp crystal hub
  g.beginPath();
  g.arc(0, 0, 2.1, 0, Math.PI * 2);
  g.fill();
  return c;
}

/**
 * Gentle falling 6-pointed snowflake crystals active only during Dec 1 – Jan 2
 * when holiday mode is enabled. Pauses during Intro, when tab is hidden, and on reduced motion.
 */
export default function HolidaySpirit() {
  const introOpen = useOS((s) => s.introOpen);
  const festive = useOS((s) => s.festive);
  const reduce = useReducedMotion();
  const inSeason = useHolidaySeason();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const active = inSeason && festive && !introOpen && !reduce;

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const darkSprite = makeSnowflakeSprite("rgba(226, 240, 255, 0.95)", "rgba(147, 197, 253, 0.5)");
    const lightSprite = makeSnowflakeSprite("rgba(59, 130, 246, 0.85)", "rgba(96, 165, 250, 0.28)");

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let last = 0;

    const spawn = (randomY: boolean): Flake => {
      const depth = Math.random(); // 0 = distant small crystal, 1 = nearer larger crystal
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -20 - Math.random() * 32,
        size: 9 + depth * 11, // 9px – 20px crisp crystal icons
        vy: 18 + depth * 28,
        vx: -5 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        sway: 10 + depth * 18,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.55),
        alpha: 0.24 + depth * 0.44,
      };
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 760 ? 18 : 30;
      if (flakes.length === 0) {
        flakes = Array.from({ length: count }, () => spawn(true));
      } else if (flakes.length > count) {
        flakes.length = count;
      } else {
        while (flakes.length < count) flakes.push(spawn(true));
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const draw = (now: number) => {
      raf = 0;
      if (document.hidden) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;

      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.dataset.theme === "light";
      const sprite = isLight ? lightSprite : darkSprite;

      for (const f of flakes) {
        f.y += f.vy * dt;
        f.phase += dt * 0.8;
        f.x += (f.vx + Math.sin(f.phase) * f.sway) * dt;
        f.rot += f.spin * dt;

        if (f.y > height + 24) {
          Object.assign(f, spawn(false));
        } else if (f.x < -24) {
          f.x = width + 20;
        } else if (f.x > width + 24) {
          f.x = -20;
        }

        const half = f.size / 2;
        ctx.save();
        ctx.globalAlpha = isLight ? f.alpha * 0.72 : f.alpha;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(sprite, -half, -half, f.size, f.size);
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };

    last = performance.now();
    raf = requestAnimationFrame(draw);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [active]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="hl-snow" aria-hidden="true" />;
}

/** Tiny minimalist vector Santa cap perched on the "I" of Isuru. */
export function HolidaySantaHat() {
  const inSeason = useHolidaySeason();
  const festive = useOS((s) => s.festive);
  if (!inSeason) return null;

  return (
    <svg className="hl-hat" data-show={festive} viewBox="0 0 28 22" aria-hidden="true">
      {/* Hat cone */}
      <path d="M5 16 C6.5 6.5, 14 2.5, 22.5 5.5 C20 8.5, 19.5 11.5, 21.5 16 Z" fill="#dc2626" />
      {/* Subtle shading fold */}
      <path d="M13 4.5 C16.5 4.2, 19.5 5, 22.5 5.5 C19.5 7.5, 18.5 9.8, 19.5 13 C16.5 10.5, 14.5 7.5, 13 4.5 Z" fill="#b91c1c" />
      {/* Fluffy white trim */}
      <rect x="3" y="14.5" width="19.5" height="4.8" rx="2.4" fill="#f8fafc" />
      {/* Pom-pom */}
      <circle cx="23.5" cy="6.2" r="2.7" fill="#f8fafc" />
    </svg>
  );
}

/** Sleek snowflake button in the NavBar allowing visitors to toggle festive mode. */
export function HolidayToggle() {
  const inSeason = useHolidaySeason();
  const festive = useOS((s) => s.festive);
  const toggleFestive = useOS((s) => s.toggleFestive);
  if (!inSeason) return null;

  return (
    <button
      type="button"
      className="hl-toggle"
      aria-pressed={festive}
      aria-label={festive ? "Turn off holiday mode" : "Turn on holiday mode"}
      title={festive ? "Holiday mode: On" : "Holiday mode: Off"}
      onClick={toggleFestive}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2v20M4.93 4.93l14.14 14.14M2 12h20M4.93 19.07 19.07 4.93" />
        <path d="m9.5 4.5 2.5 2.5 2.5-2.5M9.5 19.5 12 17l2.5 2.5M4.5 9.5 7 12l-2.5 2.5M19.5 9.5 17 12l2.5 2.5" />
      </svg>
    </button>
  );
}

/** Creative cursive calligraphy Merry Christmas signature in the Footer. */
export function HolidayFooterPill() {
  const inSeason = useHolidaySeason();
  const festive = useOS((s) => s.festive);
  if (!inSeason) return null;

  return (
    <span className="hl-merry" data-show={festive} aria-hidden={!festive} aria-label="Merry Christmas">
      <svg className="hl-star hl-star-l" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1 9.6 6.4 15 8 9.6 9.6 8 15 6.4 9.6 1 8 6.4 6.4Z" />
      </svg>
      <span className="hl-merry-text">
        Merry Christmas
        <svg className="hl-flourish" viewBox="0 0 140 12" fill="none" aria-hidden="true">
          <path d="M4 8.5C38 2.2 102 2.2 136 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </span>
      <svg className="hl-star hl-star-r" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1 9.6 6.4 15 8 9.6 9.6 8 15 6.4 9.6 1 8 6.4 6.4Z" />
      </svg>
    </span>
  );
}
