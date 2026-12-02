"use client";

import { useEffect, useRef } from "react";
import { hero } from "@/data/profile";

/**
 * Isuru's photo, drawn entirely with 0s and 1s in the photo's real colours.
 *
 * How it works:
 * 1. Shrink the photo to one pixel per character cell (same size and position
 *    as the normal photo, so nothing moves).
 * 2. In every cell, draw a "0" or "1" in that pixel's colour.
 *    Transparent pixels (the removed background) get no digit.
 * 3. On load, the digits appear from top to bottom: each one flickers between
 *    0 and 1 for a moment (in its real colour), then settles.
 * 4. After that, a few digits quietly flip between 0 and 1.
 */

const PHOTO = encodeURI(hero.photo.src);

/** Digits are thin, so the picture looks darker than the photo. These lift it back:
 *  colour = LIFT + original * GAIN (punchy contrast keeps eyes & smile crisp). */
const GAIN = 1.24;
const LIFT = 18;

/** Target number of digit columns across the picture on desktop; scales down cleanly
 *  on narrow mobile canvases so digits stay crisp, visible, and 60fps. */
const COLUMNS = 220;

/** Reveal timing (ms): the scan takes SWEEP_MS top to bottom, each digit
 *  starts up to JITTER_MS early/late, and flickers for DECODE_MS before settling. */
const SWEEP_MS = 1300;
const JITTER_MS = 450;
const DECODE_MS = 280;

/** How often (ms) the finished picture gently flips a few digits. */
const FLIP_MS = 90;

type Cell = {
  x: number;
  y: number;
  color: string;
  ch: string;
  delay: number; // when this digit starts decoding
  state: 0 | 1 | 2; // 0 = hidden, 1 = decoding, 2 = settled
};

export default function BinaryPhoto({ reduce }: { reduce: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const holdRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const clipEl = clipRef.current;
    const holdEl = holdRef.current;
    if (!canvas || !ctx) return;

    const setUnderlay = (p: number) => {
      if (!clipEl || !holdEl) return;
      const clamped = Math.max(0, Math.min(1, p));
      if (clamped >= 0.999) {
        clipEl.style.transform = "translate3d(0, 0, 0)";
        holdEl.style.transform = "translate3d(0, 0, 0)";
        return;
      }
      const shift = ((1 - clamped) * builtH * 1.2).toFixed(2);
      clipEl.style.transform = `translate3d(0, -${shift}px, 0)`;
      holdEl.style.transform = `translate3d(0, ${shift}px, 0)`;
    };

    let cancelled = false;
    let flicker = 0;
    let raf = 0;
    let cells: Cell[] = [];
    let cellW = 0;
    let cellH = 0;
    let halfW = 0;
    let halfH = 0;
    let font = "";
    let builtW = 0; // CSS layout size the cells were built for
    let builtH = 0;
    let bufW = 0; // physical backing buffer size
    let bufH = 0;

    const img = new Image();
    img.decoding = "async";
    img.fetchPriority = "high";
    // next/font gives JetBrains Mono a generated name; read it from the CSS variable
    const family =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-jetbrains")
        .trim() || "monospace";

    const drawCell = (c: Cell, color = c.color, ch = c.ch) => {
      ctx.fillStyle = color;
      ctx.fillText(ch, c.x + halfW, c.y + halfH);
    };
    const clearCell = (c: Cell) => ctx.clearRect(c.x, c.y, cellW, cellH);
    const randomDigit = () => (Math.random() < 0.5 ? "0" : "1");

    /** Measure the canvas and sample the photo into digit cells. */
    function build() {
      if (!canvas || !ctx) return false;
      // layout size (not affected by the slow "breathing" zoom on the parent)
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (!W || !H || !img.naturalWidth) return false;
      builtW = W;
      builtH = H;

      // Always supersample at 2x and draw in exact integer buffer pixels so
      // fractional DPI displays (e.g. 125%/150% Windows laptops) never produce
      // periodic horizontal scanlines from subpixel glyph-baseline rounding.
      const scale = 2;
      bufW = Math.round(W * scale);
      bufH = Math.round(H * scale);
      canvas.width = bufW;
      canvas.height = bufH;
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      // Scale column density to CSS width so mobile digits stay legible and 60fps
      const targetCols = Math.round(Math.max(92, Math.min(COLUMNS, W * 0.36)));
      // Snap cell dimensions to exact integer backing pixels to eliminate moire bands
      cellW = Math.max(2, Math.round(bufW / targetCols));
      const cols = Math.floor(bufW / cellW);
      const fontPx = cellW / 0.6;
      cellH = Math.max(2, Math.round(fontPx * 0.82));
      const rows = Math.floor(bufH / cellH);
      halfW = Math.floor(cellW / 2);
      halfH = Math.floor(cellH / 2);
      const offX = Math.floor((bufW - cols * cellW) / 2);
      const offY = Math.floor((bufH - rows * cellH) / 2);
      font = `700 ${fontPx.toFixed(2)}px ${family}`;

      // shrink the photo to one pixel per cell, then read the colours
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.drawImage(img, 0, 0, cols, rows);
      const px = o.getImageData(0, 0, cols, rows).data;

      const lift = (v: number) => Math.min(255, Math.round(LIFT + v * GAIN));
      const next: Cell[] = [];
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = (j * cols + i) * 4;
          const a = px[k + 3];
          if (a < 24) continue; // background: no digit
          next.push({
            x: offX + i * cellW,
            y: offY + j * cellH,
            color: `rgba(${lift(px[k])},${lift(px[k + 1])},${lift(px[k + 2])},${(a / 255).toFixed(2)})`,
            ch: randomDigit(),
            // top rows start first; a little randomness makes the scan line uneven
            delay: (j / rows) * SWEEP_MS + Math.random() * JITTER_MS,
            state: 0,
          });
        }
      }
      cells = next;

      ctx.clearRect(0, 0, bufW, bufH);
      ctx.font = font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      return true;
    }

    /** Clear the canvas and draw the finished picture in one go. A full redraw
     *  leaves no leftover marks from digits that were drawn earlier. */
    function drawAll() {
      if (!ctx) return;
      ctx.clearRect(0, 0, bufW, bufH);
      for (const c of cells) {
        c.state = 2;
        drawCell(c);
      }
    }

    /** The decode reveal. Only cells that change are redrawn, so it stays smooth. */
    function reveal(onDone: () => void) {
      let start = 0;
      let frame = 0;
      const underlaySpan = SWEEP_MS + DECODE_MS * 0.85;
      const step = (now: number) => {
        if (!start) start = now;
        const t = now - start;
        const scramble = frame++ % 2 === 0; // new random digits every other frame
        let pending = 0;
        for (const c of cells) {
          if (c.state === 2) continue;
          if (t < c.delay) {
            pending++;
            continue;
          }
          if (t < c.delay + DECODE_MS) {
            pending++;
            // appearing: a flickering random digit, already in its real colour
            if (c.state === 0 || scramble) {
              c.state = 1;
              clearCell(c);
              drawCell(c, c.color, randomDigit());
            }
          } else {
            // settled: the real colour and its final digit
            c.state = 2;
            clearCell(c);
            drawCell(c);
          }
        }
        setUnderlay(t / underlaySpan);
        if (pending && !cancelled) raf = requestAnimationFrame(step);
        else if (!cancelled) {
          setUnderlay(1);
          onDone();
        }
      };
      raf = requestAnimationFrame(step);
    }

    /** Gently flip a small trickle of random digits in-place with a smooth ramp-in
     *  so the handoff from the reveal sweep into ambient shimmer is seamless. */
    let flipTick = 0;
    function flip() {
      const ramp = Math.min(1, ++flipTick / 5);
      const n = Math.max(1, Math.round(cells.length * 0.0025 * ramp));
      for (let i = 0; i < n; i++) {
        const c = cells[(Math.random() * cells.length) | 0];
        if (!c) continue;
        c.ch = c.ch === "0" ? "1" : "0";
        clearCell(c);
        drawCell(c);
      }
    }

    let started = false;
    const startDrawing = () => {
      if (cancelled || started || !build()) return;
      started = true;
      if (reduce) {
        drawAll(); // reduced motion: no reveal, no flicker
        setUnderlay(1);
        return;
      }
      setUnderlay(0);
      reveal(() => {
        if (!cancelled) flicker = window.setInterval(flip, FLIP_MS);
      });
    };

    // on resize, rebuild and show the finished picture straight away
    // (or start drawing if initial layout had zero size)
    const ro = new ResizeObserver(() => {
      if (!img.naturalWidth) return;
      if (!started) {
        startDrawing();
        return;
      }
      if (canvas.clientWidth === builtW && canvas.clientHeight === builtH)
        return;
      cancelAnimationFrame(raf);
      if (build()) {
        drawAll();
        setUnderlay(1);
      }
    });

    // Wait for the image independently of font loading so a slow/rejected font never cancels the photo
    const loadImage = new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to load portrait"));
      img.src = PHOTO;
      if (img.complete && img.naturalWidth > 0) resolve();
    });

    const loadFont = Promise.race([
      document.fonts?.load(`700 10px ${family}`).catch(() => undefined) ?? Promise.resolve(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
    ]);

    // Fetch image and font in parallel so the decode reveal kicks off immediately
    Promise.all([loadImage, loadFont])
      .then(() => {
        if (cancelled) return;
        ro.observe(canvas);
        startDrawing();
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearInterval(flicker);
      ro.disconnect();
    };
  }, [reduce]);

  return (
    <div className="ios-binary-wrap" aria-hidden="true">
      <div className="ios-binary-clip" ref={clipRef}>
        <div className="ios-binary-hold" ref={holdRef}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ios-binary-base" src={PHOTO} alt="" draggable={false} />
        </div>
      </div>
      <canvas ref={ref} />
    </div>
  );
}
