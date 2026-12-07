"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { certifications, type Certification, type CertificationCategory } from "@/data/profile";
import { useInView } from "@/hooks/useInView";
import { useModalBack } from "@/hooks/useModalBack";
import { useSwipe } from "@/hooks/useSwipe";
import { lockScroll } from "@/lib/scrollLock";
import SectionHeader from "@/components/ui/SectionHeader";
import "./certifications.css";

type Filter = "All" | CertificationCategory;

const FILTERS: Filter[] = [
  "All",
  "Cloud & Security",
  "Networking",
  "Web & Programming",
  "Non-Technical & Recognition",
];

/**
 * Certifications: horizontal scrollable shelf of framed certificate cards.
 * - Each card has the red certificate ribbon seal pinned to its top-left corner,
 *   a clear description of what the course covered, and opens the real certificate
 *   (image or PDF) in a full-screen viewer modal on click.
 */
export default function Certifications() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, 0.1);

  const [filter, setFilter] = useState<Filter>("All");
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [viewer, setViewer] = useState<{ index: number; dir: -1 | 0 | 1 } | null>(null);

  const items = useMemo(
    () => (filter === "All" ? certifications : certifications.filter((c) => c.category === filter)),
    [filter],
  );

  const syncScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(syncScrollButtons);
    el.addEventListener("scroll", syncScrollButtons, { passive: true });
    window.addEventListener("resize", syncScrollButtons);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", syncScrollButtons);
      window.removeEventListener("resize", syncScrollButtons);
    };
  }, [items, syncScrollButtons]);

  const selectFilter = (next: Filter) => {
    setFilter(next);
    setViewer(null);
    trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  };

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const slide = el.querySelector<HTMLElement>(".ce-slide");
    const gap = parseFloat(getComputedStyle(el).columnGap || "24");
    const step = slide ? slide.offsetWidth + gap : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const closeViewer = useCallback(() => setViewer(null), []);
  const stepViewer = useCallback(
    (delta: -1 | 1) => {
      setViewer((v) => (v === null ? null : { index: (v.index + delta + items.length) % items.length, dir: delta }));
    },
    [items.length],
  );

  const countFor = (f: Filter) =>
    f === "All" ? certifications.length : certifications.filter((c) => c.category === f).length;

  return (
    <section id="certifications" className="ce" aria-labelledby="certifications-title">
      <SectionHeader
        id="certifications"
        title="Certifications"
        sub={`${certifications.length} credentials across cloud, networking, security, web development, and university recognition. Click any card to view the certificate.`}
      />

      <div ref={wrapRef} className="ce-wrap" data-in={inView}>
        {/* Top bar: category filters + horizontal scroll arrows */}
        <div className="ce-bar">
          <div className="ce-filters" role="group" aria-label="Filter certifications by category">
            {FILTERS.map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  className="ce-filter"
                  aria-pressed={active}
                  data-active={active}
                  onClick={() => selectFilter(f)}
                >
                  <span>{f}</span>
                  <span className="ce-filter-n">{countFor(f)}</span>
                </button>
              );
            })}
          </div>

          <div className="ce-nav">
            <button
              type="button"
              className="ce-arrow"
              onClick={() => scrollByCard(-1)}
              disabled={!canPrev}
              aria-label="Scroll certificates left"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M10 3.5 5.5 8 10 12.5" />
              </svg>
            </button>
            <button
              type="button"
              className="ce-arrow"
              onClick={() => scrollByCard(1)}
              disabled={!canNext}
              aria-label="Scroll certificates right"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M6 3.5 10.5 8 6 12.5" />
              </svg>
            </button>
          </div>
        </div>

        {/* Horizontal scrollable track */}
        <div className="ce-track-shell" data-left={canPrev} data-right={canNext}>
          <div ref={trackRef} className="ce-track" role="list" aria-label="Certificates">
            {items.map((cert, i) => (
              <CertCard key={cert.id} cert={cert} index={i} onOpen={() => setViewer({ index: i, dir: 0 })} />
            ))}
          </div>
        </div>
      </div>

      {viewer !== null && items[viewer.index] && (
        <CertificateModal
          items={items}
          index={viewer.index}
          dir={viewer.dir}
          onClose={closeViewer}
          onPrev={() => stepViewer(-1)}
          onNext={() => stepViewer(1)}
        />
      )}
    </section>
  );
}

function CertCard({
  cert,
  index,
  onOpen,
}: {
  cert: Certification;
  index: number;
  onOpen: () => void;
}) {
  return (
    <div className="ce-slide" role="listitem" style={{ "--s": Math.min(index, 4) } as React.CSSProperties}>
      <button
        type="button"
        className="ce-card"
        onClick={onOpen}
        aria-label={`View certificate: ${cert.title}`}
      >
        {/* Red ribbon seal centered directly on the top-left corner of the card */}
        <span className="ce-seal-pin" aria-hidden="true">
          <RedCertSeal id={cert.id} />
        </span>

        <div className="ce-frame">
          <div className="ce-top">
            <div className="ce-issuer-wrap">
              <p className="ce-issuer">{cert.issuer}</p>
              <p className="ce-date">{cert.issued}</p>
            </div>

            {cert.badge ? (
              <span className="ce-badge">
                <Image src={cert.badge} alt="" width={40} height={40} unoptimized />
              </span>
            ) : (
              <span className="ce-kind">{cert.kind}</span>
            )}
          </div>

          <h3 className="ce-title">{cert.title}</h3>
          <p className="ce-desc">{cert.description}</p>

          <ul className="ce-topics" aria-label="Topics covered">
            {cert.topics.map((topic) => (
              <li key={topic} className="ce-topic">
                {topic}
              </li>
            ))}
          </ul>

          <div className="ce-foot">
            <span className="ce-view-cue" aria-hidden="true">
              View certificate
              <svg viewBox="0 0 16 16">
                <path d="M5 11 11 5M6 5h5v5" />
              </svg>
            </span>
          </div>
        </div>
      </button>
    </div>
  );
}

/**
 * Full-screen view-only certificate modal.
 * - Preloads adjacent certificates so Previous / Next transitions are instant & smooth.
 * - No download / open-file controls; disables right-click and image drag.
 */
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

function clampZoom(z: number) {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(z * 100) / 100));
}

function CertificateModal({
  items,
  index,
  dir,
  onClose,
  onPrev,
  onNext,
}: {
  items: Certification[];
  index: number;
  dir: -1 | 0 | 1;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const pinchRef = useRef<{ dist: number; startZoom: number } | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const cert = items[index];
  const total = items.length;

  useModalBack(onClose);

  const clampPan = useCallback((nx: number, ny: number, z: number) => {
    if (z <= 1) return { x: 0, y: 0 };
    const el = bodyRef.current;
    if (!el) return { x: nx, y: ny };
    const maxX = (el.clientWidth * (z - 1)) / 2;
    const maxY = (el.clientHeight * (z - 1)) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  }, []);

  const applyZoom = useCallback(
    (next: number | ((prev: number) => number)) => {
      setZoom((prev) => {
        const target = clampZoom(typeof next === "function" ? next(prev) : next);
        setPan((p) => clampPan(p.x, p.y, target));
        return target;
      });
    },
    [clampPan],
  );

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const handlePrev = useCallback(() => {
    resetZoom();
    onPrev();
  }, [onPrev, resetZoom]);

  const handleNext = useCallback(() => {
    resetZoom();
    onNext();
  }, [onNext, resetZoom]);

  const modalSwipe = useSwipe({
    onSwipeLeft: zoom === 1 && total > 1 ? handleNext : undefined,
    onSwipeRight: zoom === 1 && total > 1 ? handlePrev : undefined,
    onSwipeDown: zoom === 1 ? onClose : undefined,
  });

  // Preload neighbouring certificates for instant, flicker-free switching
  useEffect(() => {
    if (total <= 1) return;
    const prev = items[(index - 1 + total) % total];
    const next = items[(index + 1) % total];
    for (const c of [prev, next]) {
      const preload = new window.Image();
      preload.src = c.image;
    }
  }, [index, items, total]);

  useEffect(() => {
    const unlock = lockScroll();
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && total > 1) handleNext();
      else if (e.key === "ArrowLeft" && total > 1) handlePrev();
      else if (e.key === "+" || e.key === "=") applyZoom((z) => z + ZOOM_STEP);
      else if (e.key === "-" || e.key === "_") applyZoom((z) => z - ZOOM_STEP);
      else if (e.key === "0") resetZoom();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
      opener?.focus({ preventScroll: true });
    };
  }, [onClose, handleNext, handlePrev, total, applyZoom, resetZoom]);

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    applyZoom((z) => z + delta);
  };

  const onDoubleClick = () => {
    if (zoom > 1) resetZoom();
    else applyZoom(2);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (zoom <= 1 || e.pointerType === "touch") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    setPan(clampPan(d.origX + (e.clientX - d.startX), d.origY + (e.clientY - d.startY), zoom));
  };

  const onPointerUp = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDragging(false);
  };

  // Touch pinch-to-zoom & single-finger pan when zoomed
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), startZoom: zoom };
      dragRef.current = null;
    } else if (e.touches.length === 1 && zoom > 1) {
      dragRef.current = {
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        origX: pan.x,
        origY: pan.y,
      };
      setDragging(true);
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / Math.max(1, pinchRef.current.dist);
      applyZoom(pinchRef.current.startZoom * ratio);
    } else if (e.touches.length === 1 && dragRef.current && zoom > 1) {
      const d = dragRef.current;
      setPan(
        clampPan(
          d.origX + (e.touches[0].clientX - d.startX),
          d.origY + (e.touches[0].clientY - d.startY),
          zoom,
        ),
      );
    }
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) pinchRef.current = null;
    if (e.touches.length === 0) {
      dragRef.current = null;
      setDragging(false);
    }
  };

  const blockContext = (e: React.MouseEvent) => e.preventDefault();

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="ce-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Certificate: ${cert.title}`}
      onClick={onClose}
      onContextMenu={blockContext}
    >
      <div className="ce-modal-box" onClick={(e) => e.stopPropagation()} {...modalSwipe}>
        <div className="ce-modal-head">
          <div key={cert.id} className="ce-modal-title-wrap">
            <h3 className="ce-modal-title">{cert.title}</h3>
            <p className="ce-modal-sub">
              {cert.issuer} · {cert.issued}
            </p>
          </div>

          <div className="ce-modal-tools">
            <div className="ce-zoom-group" role="group" aria-label="Zoom controls">
              <button
                type="button"
                className="ce-zoom-btn"
                onClick={() => applyZoom((z) => z - ZOOM_STEP)}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                title="Zoom out (-)"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.5 8h9" />
                </svg>
              </button>
              <button
                type="button"
                className="ce-zoom-pct"
                onClick={resetZoom}
                disabled={zoom === 1}
                aria-label="Reset zoom to 100%"
                title="Reset zoom (0)"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                className="ce-zoom-btn"
                onClick={() => applyZoom((z) => z + ZOOM_STEP)}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                title="Zoom in (+)"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M8 3.5v9M3.5 8h9" />
                </svg>
              </button>
            </div>

            <button
              ref={closeRef}
              type="button"
              className="ce-modal-close"
              onClick={onClose}
              aria-label="Close certificate viewer"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m4 4 8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>
        </div>

        <div
          ref={bodyRef}
          className="ce-modal-body"
          data-zoomed={zoom > 1}
          data-dragging={dragging}
          onContextMenu={blockContext}
          onWheel={onWheel}
          onDoubleClick={onDoubleClick}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div key={cert.id} className="ce-modal-stage" data-dir={dir}>
            <div
              className="ce-modal-zoom"
              data-dragging={dragging}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              }}
            >
              <Image
                src={cert.image}
                alt={`${cert.title} certificate`}
                fill
                sizes="(max-width: 1080px) 94vw, 980px"
                priority
                unoptimized
                draggable={false}
                className="ce-modal-img"
              />
            </div>
            <span className="ce-modal-shield" aria-hidden="true" />
          </div>
        </div>

        {total > 1 && (
          <div className="ce-modal-foot">
            <button type="button" className="ce-modal-step" onClick={handlePrev} aria-label="Previous certificate">
              ← Previous
            </button>
            <span className="ce-modal-count">
              {index + 1} / {total}
            </span>
            <button type="button" className="ce-modal-step" onClick={handleNext} aria-label="Next certificate">
              Next →
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

/**
 * Classic royal blue ribbon certificate rosette seal with twin notched tails.
 * Centered at (28, 28) so translate(-50%, -50%) places the circle's center
 * directly on the card's top-left corner.
 */
function RedCertSeal({ id }: { id: string }) {
  const gradId = `ce-seal-g-${id}`;
  const ribId = `ce-rib-g-${id}`;

  return (
    <svg className="ce-seal-svg" viewBox="0 0 56 76" width="52" height="70">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="55%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e40af" />
        </radialGradient>
        <linearGradient id={ribId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>

      {/* Twin hanging ribbon tails */}
      <path d="M19 42 L13 71 L21 65.5 L26 72 L27 45 Z" fill={`url(#${ribId})`} stroke="#93c5fd" strokeOpacity="0.35" strokeWidth="0.8" />
      <path d="M37 42 L43 71 L35 65.5 L30 72 L29 45 Z" fill={`url(#${ribId})`} stroke="#93c5fd" strokeOpacity="0.35" strokeWidth="0.8" />

      {/* Scalloped rosette centered at (28, 28) */}
      <path
        d="M28 4 L31.6 7.4 L36.4 6.2 L38.6 10.6 L43.6 11.2 L44.2 16.2 L48.6 18.4 L47.4 23.2 L50.8 26.8 L48.2 31.1 L49.9 35.8 L45.8 38.6 L45.8 43.6 L40.8 44.6 L39.1 49.3 L34.2 48.6 L30.9 52.3 L26.5 49.9 L22 52.3 L18.7 48.6 L13.8 49.3 L12.1 44.6 L7.1 43.6 L7.1 38.6 L3 35.8 L4.7 31.1 L2.1 26.8 L5.5 23.2 L4.3 18.4 L8.7 16.2 L9.3 11.2 L14.3 10.6 L16.5 6.2 L21.3 7.4 Z"
        fill={`url(#${gradId})`}
        stroke="#bfdbfe"
        strokeOpacity="0.45"
        strokeWidth="1"
      />

      <circle cx="28" cy="28" r="16" fill="none" stroke="#dbeafe" strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="2 2" />
      <circle cx="28" cy="28" r="12.5" fill="#1e3a8a" fillOpacity="0.45" stroke="#bfdbfe" strokeOpacity="0.55" strokeWidth="1" />
      <path
        d="M22.5 28.4 L26.2 32.1 L33.8 24.3"
        fill="none"
        stroke="#eff6ff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
