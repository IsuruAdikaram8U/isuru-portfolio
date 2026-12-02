"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { beyondGallery, type GalleryItem } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSwipe } from "@/hooks/useSwipe";
import SectionHeader from "@/components/ui/SectionHeader";
import "./beyond.css";

const CARD_W = 224;
const CARD_GAP = 22;
const STRIDE = CARD_W + CARD_GAP;
const BASE_SPEED = 46; // px per second
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Beyond Code: curved 3D continuous photo slideshow (Dribbble concave ribbon style).
 * - Photos glide continuously in a curved 3D perspective arc at the bottom.
 * - Clicking any photo pops it up smoothly into a featured Spotlight viewer right above,
 *   while the curved slideshow keeps running underneath so you can pick the next moment.
 */
export default function BeyondCode() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduce = useReducedMotion();

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [dir, setDir] = useState<-1 | 0 | 1>(0);

  const hoveredRef = useRef(false);
  const visibleRef = useRef(true);
  const offsetRef = useRef(0);
  const velRef = useRef(BASE_SPEED);
  const dragRef = useRef<{ startX: number; startY: number; lastX: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);

  // Only duplicate when gallery is short; with 12+ photos a single pass wraps seamlessly across wide screens
  const loopItems = useMemo(() => {
    const source = beyondGallery.length < 12 ? [...beyondGallery, ...beyondGallery] : beyondGallery;
    return source.map((item, loopIdx) => ({
      item,
      sourceIndex: loopIdx % beyondGallery.length,
      key: `${item.id}-${loopIdx}`,
    }));
  }, []);

  // 60fps curved 3D concave cylinder slideshow engine — runs ONLY while section is visible in viewport
  useEffect(() => {
    const stage = stageRef.current;
    const section = sectionRef.current;
    if (!stage || !section) return;

    const count = loopItems.length;
    const totalSpan = count * STRIDE;
    const halfSpan = totalSpan / 2;
    let raf = 0;
    let last = performance.now();

    const layout = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const targetVel = reduce || hoveredRef.current ? 0 : BASE_SPEED;
      velRef.current += (targetVel - velRef.current) * 0.09;
      offsetRef.current = (offsetRef.current + velRef.current * dt) % totalSpan;

      const stageW = stage.clientWidth || 1200;
      const halfW = Math.max(320, stageW * 0.5);

      for (let i = 0; i < count; i++) {
        const node = cardRefs.current[i];
        if (!node) continue;

        // Wrap x seamlessly into [-halfSpan, +halfSpan]
        let x = ((i * STRIDE - offsetRef.current) % totalSpan + totalSpan) % totalSpan;
        if (x > halfSpan) x -= totalSpan;

        // Hide off-screen cards to keep paint & hit-testing clean
        if (Math.abs(x) > halfW + CARD_W * 1.4) {
          node.style.opacity = "0";
          node.style.visibility = "hidden";
          continue;
        }

        // Normalized horizontal position: -1 (left edge) -> 0 (center) -> +1 (right edge)
        const u = Math.max(-1.25, Math.min(1.25, x / halfW));
        const u2 = u * u;

        // Concave inward curve with strictly non-negative Z so EVERY card stays in front of the stage plane & clickable
        const rotY = -u * 28;
        const z = u2 * 110;
        const scale = 0.84 + Math.min(1.1, u2) * 0.14;

        node.style.opacity = "1";
        node.style.visibility = "visible";
        node.style.zIndex = String(Math.round(20 + u2 * 30));
        node.style.transform = `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }

      if (visibleRef.current) {
        raf = requestAnimationFrame(layout);
      }
    };

    const startLoop = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(layout);
    };

    const stopLoop = () => {
      if (!raf) return;
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) startLoop();
        else stopLoop();
      },
      { rootMargin: "160px 0px" },
    );
    io.observe(section);

    return () => {
      io.disconnect();
      stopLoop();
    };
  }, [loopItems.length, reduce]);

  // Preload adjacent Spotlight photos so swiping Prev/Next is instant
  useEffect(() => {
    if (selectedIndex === null) return;
    const n = beyondGallery.length;
    for (const idx of [(selectedIndex + 1) % n, (selectedIndex - 1 + n) % n]) {
      const src = beyondGallery[idx]?.src;
      if (!src) continue;
      const img = new window.Image();
      img.src = src;
      img.decode?.().catch(() => undefined);
    }
  }, [selectedIndex]);

  const selectPhoto = useCallback(
    (sourceIdx: number) => {
      setDir((prevDir) => {
        if (selectedIndex === null) return 0;
        if (sourceIdx === selectedIndex) return prevDir;
        return sourceIdx > selectedIndex ? 1 : -1;
      });
      setSelectedIndex(sourceIdx);
    },
    [selectedIndex],
  );

  const stepSelected = useCallback((delta: -1 | 1) => {
    setDir(delta);
    setSelectedIndex((idx) =>
      idx === null ? 0 : (idx + delta + beyondGallery.length) % beyondGallery.length,
    );
  }, []);

  const closeSpotlight = useCallback(() => setSelectedIndex(null), []);

  const spotSwipe = useSwipe({
    onSwipeLeft: () => stepSelected(1),
    onSwipeRight: () => stepSelected(-1),
  });

  // Keyboard shortcuts when spotlight is open
  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSpotlight();
      else if (e.key === "ArrowRight") stepSelected(1);
      else if (e.key === "ArrowLeft") stepSelected(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeSpotlight, selectedIndex, stepSelected]);

  const selected = selectedIndex !== null ? beyondGallery[selectedIndex] : null;
  const blockContext = (e: React.MouseEvent) => e.preventDefault();

  return (
    <section ref={sectionRef} id="beyond" className="bc" aria-labelledby="beyond-title">
      <SectionHeader
        id="beyond"
        title="Beyond academics"
        sub="Hackathons, campus exhibitions, music & stage nights, industry visits, volunteering, and university memories. Click any card below to bring it up."
      />

      {/* Pop-up Spotlight Stage right above the running slideshow */}
      {selected && selectedIndex !== null && (
        <div className="bc-spot-wrap" onContextMenu={blockContext}>
          <article
            className="bc-spot"
            style={{ "--tint": selected.accent } as React.CSSProperties}
            aria-live="polite"
            {...spotSwipe}
          >
            <div className="bc-spot-media">
              <div key={selected.id} className="bc-spot-stage" data-dir={dir}>
                {selected.src ? (
                  <>
                    <Image
                      src={selected.src}
                      alt={selected.alt ?? selected.title}
                      fill
                      sizes="(max-width: 820px) 92vw, 560px"
                      priority
                      unoptimized
                      draggable={false}
                      className="bc-spot-img"
                    />
                    <span className="bc-shield" aria-hidden="true" />
                  </>
                ) : (
                  <div className="bc-spot-empty" aria-hidden="true">
                    <span className="bc-icon-ring bc-icon-ring-lg">
                      <MomentIcon kind={selected.icon} />
                    </span>
                    <span className="bc-empty-label">Photo coming soon</span>
                  </div>
                )}
              </div>
            </div>

            <div className="bc-spot-info">
              <div className="bc-spot-top">
                <span className="bc-spot-cat">
                  {selected.category} · {selected.year}
                </span>
                <button
                  type="button"
                  className="bc-spot-close"
                  onClick={closeSpotlight}
                  aria-label="Close featured photo"
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m4 4 8 8M12 4l-8 8" />
                  </svg>
                </button>
              </div>

              <div key={`${selected.id}-txt`} className="bc-spot-copy">
                <h3 className="bc-spot-title">{selected.title}</h3>
                <p className="bc-spot-org">{selected.org}</p>
                <p className="bc-spot-desc">{selected.caption}</p>
              </div>

              <div className="bc-spot-foot">
                <span className="bc-spot-count">
                  {pad(selectedIndex + 1)} / {pad(beyondGallery.length)}
                </span>
                <div className="bc-spot-nav">
                  <button
                    type="button"
                    className="bc-spot-btn"
                    onClick={() => stepSelected(-1)}
                    aria-label="Previous photo"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    className="bc-spot-btn"
                    onClick={() => stepSelected(1)}
                    aria-label="Next photo"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      )}

      {/* Continuous 3D Curved Slideshow Ribbon */}
      <div
        className="bc-ribbon"
        style={{ touchAction: "pan-y" }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") hoveredRef.current = true;
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") hoveredRef.current = false;
        }}
        onTouchStart={(e) => {
          if (e.touches.length !== 1) return;
          const t = e.touches[0];
          dragRef.current = { startX: t.clientX, startY: t.clientY, lastX: t.clientX, moved: false };
          suppressClickRef.current = false;
        }}
        onTouchMove={(e) => {
          const d = dragRef.current;
          if (!d || e.touches.length !== 1) return;
          const t = e.touches[0];
          const totalDx = t.clientX - d.startX;
          const totalDy = t.clientY - d.startY;
          if (!d.moved) {
            if (Math.abs(totalDx) < 8 || Math.abs(totalDx) <= Math.abs(totalDy)) return;
            d.moved = true;
            hoveredRef.current = true;
            suppressClickRef.current = true;
          }
          const stepDx = t.clientX - d.lastX;
          d.lastX = t.clientX;
          offsetRef.current -= stepDx * 1.25;
        }}
        onTouchEnd={() => {
          dragRef.current = null;
          hoveredRef.current = false;
        }}
        onTouchCancel={() => {
          dragRef.current = null;
          hoveredRef.current = false;
        }}
      >
        <div ref={stageRef} className="bc-stage" role="list" aria-label="University photo slideshow">
          {loopItems.map(({ item, sourceIndex, key }, idx) => {
            const isSelected = selectedIndex === sourceIndex;
            return (
              <div
                key={key}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="bc-item"
                role="listitem"
              >
                <button
                  type="button"
                  className="bc-card"
                  style={{ "--tint": item.accent } as React.CSSProperties}
                  data-active={isSelected}
                  onClick={() => {
                    if (suppressClickRef.current) {
                      suppressClickRef.current = false;
                      return;
                    }
                    selectPhoto(sourceIndex);
                  }}
                  aria-pressed={isSelected}
                  aria-label={`Display ${item.title}`}
                >
                  {item.src ? (
                    <Image
                      src={item.src}
                      alt={item.alt ?? item.title}
                      fill
                      unoptimized
                      className="bc-card-img"
                      style={item.focus ? { objectPosition: item.focus } : undefined}
                      draggable={false}
                    />
                  ) : (
                    <div className="bc-card-ph" aria-hidden="true">
                      <span className="bc-icon-ring">
                        <MomentIcon kind={item.icon} />
                      </span>
                      <span className="bc-ph-num">{pad(sourceIndex + 1)}</span>
                    </div>
                  )}

                  <span className="bc-card-scrim" aria-hidden="true" />
                  <span className="bc-card-meta">
                    <span className="bc-card-yr">{item.year}</span>
                    <span className="bc-card-title">{item.title}</span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <p className="bc-hint" aria-hidden="true">
        Hover to pause · Click any card to view above
      </p>
    </section>
  );
}

function MomentIcon({ kind }: { kind: GalleryItem["icon"] }) {
  switch (kind) {
    case "expo":
      return (
        <svg viewBox="0 0 24 24">
          <rect x="3" y="4.5" width="18" height="12" rx="2.2" />
          <path d="M8.5 20h7M12 16.5V20" />
        </svg>
      );
    case "medal":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M8 3h3l2.2 5.5M16 3h-3l-2.2 5.5" />
          <circle cx="12" cy="14.5" r="5.8" />
          <path d="m12 11.7.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3.9-1.8Z" />
        </svg>
      );
    case "lab":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M9 3.5h6M10.5 3.5v5.8L5.6 18a1.8 1.8 0 0 0 1.5 2.7h9.8a1.8 1.8 0 0 0 1.5-2.7l-4.9-8.7V3.5" />
          <path d="M8 15.5h8" />
        </svg>
      );
    case "music":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M9 18V6.5l10-2V16" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="16.5" cy="16" r="2.5" />
        </svg>
      );
    case "relief":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 20.5s-7.5-4.7-7.5-10a4.2 4.2 0 0 1 7.5-2.6 4.2 4.2 0 0 1 7.5 2.6c0 5.3-7.5 10-7.5 10Z" />
        </svg>
      );
    case "rotaract":
      return (
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.8 12h16.4M12 3.5a12.5 12.5 0 0 1 0 17M12 3.5a12.5 12.5 0 0 0 0 17" />
        </svg>
      );
    case "stage":
    default:
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3Z" />
          <path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5M8.5 20.5h7" />
        </svg>
      );
  }
}
