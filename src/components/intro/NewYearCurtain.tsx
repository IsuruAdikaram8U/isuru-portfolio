"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getNewYearDisplayYear } from "@/lib/holiday";
import "./new-year.css";

const HOLD_MS = 3800; // how long the New Year greeting stays before fading into Isuru's welcome screen
const FADE_MS = 750; // smooth dissolve duration into the binary welcome screen

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
};

const COLORS = [
  "#fbbf24", // warm gold
  "#fde68a", // champagne
  "#60a5fa", // cobalt sky
  "#93c5fd", // ice blue
  "#f8fafc", // crisp starlight
];

/**
 * Lightweight 60fps canvas firework bursts behind the New Year greeting.
 * Launches 3 tasteful, spaced bursts (zero visual noise) and cleans up on unmount.
 */
function FireworkCanvas({ reduce }: { reduce: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduce) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: Particle[] = [];

    const spawnBurst = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 1.1 + Math.random() * 2.8;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          life: 0,
          maxLife: 55 + Math.random() * 45,
          size: 1.4 + Math.random() * 1.8,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
    };

    // Timed soft celebratory bursts framed around the center typography
    const timers = [
      window.setTimeout(() => spawnBurst(w * 0.24, h * 0.3, 34), 220),
      window.setTimeout(() => spawnBurst(w * 0.77, h * 0.28, 34), 780),
      window.setTimeout(() => spawnBurst(w * 0.5, h * 0.22, 42), 1450),
      window.setTimeout(() => spawnBurst(w * 0.3, h * 0.68, 28), 2150),
      window.setTimeout(() => spawnBurst(w * 0.72, h * 0.66, 28), 2550),
    ];

    let raf = 0;
    const loop = () => {
      ctx.clearRect(0, 0, w, h);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.978;
        p.vy = p.vy * 0.978 + 0.032; // gentle gravity

        const progress = p.life / p.maxLife;
        const alpha = progress < 0.15 ? progress / 0.15 : 1 - (progress - 0.15) / 0.85;

        ctx.globalAlpha = Math.max(0, alpha * 0.88);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => clearTimeout(t));
      window.removeEventListener("resize", resize);
    };
  }, [reduce]);

  if (reduce) return null;
  return <canvas ref={ref} className="ny-canvas" aria-hidden="true" />;
}

/**
 * January 1st full-screen New Year greeting curtain.
 * Plays briefly on arrival (00:00 - 23:59 on Jan 1, or `?preview=newyear`),
 * then automatically dissolves into Isuru's normal welcome screen.
 */
export default function NewYearCurtain({
  reduce,
  onDone,
}: {
  reduce: boolean;
  onDone: () => void;
}) {
  const [fading, setFading] = useState(false);
  const doneRef = useRef(false);
  const year = getNewYearDisplayYear();

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (reduce) {
      onDone();
      return;
    }
    setFading(true);
    window.setTimeout(onDone, FADE_MS);
  }, [onDone, reduce]);

  // Auto-dismiss after HOLD_MS into Isuru's normal welcome screen
  useEffect(() => {
    const t = window.setTimeout(finish, reduce ? 1600 : HOLD_MS);
    return () => clearTimeout(t);
  }, [finish, reduce]);

  // Allow skipping immediately via Escape / Enter / Space
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (["Escape", "Enter", " ", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish]);

  return (
    <div
      className={`ny-curtain ${fading ? "ny-fading" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Happy New Year ${year}`}
      onClick={finish}
    >
      <div className="ny-glow" aria-hidden="true" />
      <FireworkCanvas reduce={reduce} />

      <div className="ny-center">
        <p className="ny-script">Happy New Year</p>
        <h1 className="ny-year">
          {year}
          <span>.</span>
        </h1>
      </div>
    </div>
  );
}
