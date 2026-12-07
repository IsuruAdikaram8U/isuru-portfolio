"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import type { Photo } from "@/data/profile";
import { MAX_ZOOM, MIN_ZOOM, ZOOM_STEP, useImageZoom } from "@/hooks/useImageZoom";
import { useModalBack } from "@/hooks/useModalBack";
import { useSwipe } from "@/hooks/useSwipe";
import { lockScroll } from "@/lib/scrollLock";
import "./ui.css";

type Props = { photos: Photo[]; start?: number; label: string; onClose: () => void };

/**
 * Full-screen photo viewer with cursor-anchored wheel/touchpad/pinch zoom and free pan.
 * Esc or a click outside closes it; ‹ / › and ← → move between photos when there's more than one.
 */
export default function Lightbox({ photos, start = 0, label, onClose }: Props) {
  const [i, setI] = useState(start);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { containerRef, zoom, pan, isZoomed, dragging, smooth, stepZoom, resetZoom, handlers } = useImageZoom();
  const many = photos.length > 1;
  const photo = photos[i];

  useModalBack(onClose);

  const goPrev = useCallback(() => {
    resetZoom(false);
    setI((n) => (n - 1 + photos.length) % photos.length);
  }, [photos.length, resetZoom]);

  const goNext = useCallback(() => {
    resetZoom(false);
    setI((n) => (n + 1) % photos.length);
  }, [photos.length, resetZoom]);

  const swipe = useSwipe({
    onSwipeLeft: !isZoomed && many ? goNext : undefined,
    onSwipeRight: !isZoomed && many ? goPrev : undefined,
    onSwipeDown: !isZoomed ? onClose : undefined,
  });

  useEffect(() => {
    const unlock = lockScroll();
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && many) goNext();
      else if (e.key === "ArrowLeft" && many) goPrev();
      else if (e.key === "+" || e.key === "=") stepZoom(ZOOM_STEP);
      else if (e.key === "-" || e.key === "_") stepZoom(-ZOOM_STEP);
      else if (e.key === "0") resetZoom(true);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
      opener?.focus({ preventScroll: true }); // give focus back without nudging scroll
    };
  }, [onClose, many, goNext, goPrev, stepZoom, resetZoom]);

  if (!photo || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="lb"
      data-many={many || undefined}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
    >
      <figure className="lb-figure" onClick={(e) => e.stopPropagation()} {...swipe}>
        <div
          ref={containerRef}
          className="lb-frame"
          data-zoomed={isZoomed}
          data-dragging={dragging}
          {...handlers}
        >
          <div
            className="lb-zoom"
            data-smooth={smooth}
            style={{
              width: `${zoom * 100}%`,
              height: `${zoom * 100}%`,
              transform: `translate3d(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px), 0)`,
            }}
          >
            <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="92vw" unoptimized draggable={false} />
          </div>
        </div>
        <figcaption className="lb-caption">
          <span>{photo.alt}</span>
          {many && (
            <span className="lb-count">
              {i + 1} / {photos.length}
            </span>
          )}
        </figcaption>
      </figure>

      <div className="lb-top-tools" onClick={(e) => e.stopPropagation()}>
        <div className="lb-zoom-group" role="group" aria-label="Zoom controls">
          <button
            type="button"
            className="lb-zoom-btn"
            onClick={() => stepZoom(-ZOOM_STEP)}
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
            className="lb-zoom-pct"
            onClick={() => resetZoom(true)}
            disabled={!isZoomed}
            aria-label="Reset zoom to 100%"
            title="Reset zoom (0)"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            className="lb-zoom-btn"
            onClick={() => stepZoom(ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            title="Zoom in (+)"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 3.5v9M3.5 8h9" />
            </svg>
          </button>
        </div>

        <button ref={closeRef} type="button" className="lb-btn lb-close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 4 8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>

      {many && (
        <>
          <button
            type="button"
            className="lb-btn lb-prev"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3 5 8l5 5" />
            </svg>
          </button>
          <button
            type="button"
            className="lb-btn lb-next"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
        </>
      )}
    </div>,
    document.body,
  );
}
