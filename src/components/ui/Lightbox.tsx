"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import type { Photo } from "@/data/profile";
import { useModalBack } from "@/hooks/useModalBack";
import { useSwipe } from "@/hooks/useSwipe";
import { lockScroll } from "@/lib/scrollLock";
import "./ui.css";

type Props = { photos: Photo[]; start?: number; label: string; onClose: () => void };

/**
 * A full-screen photo viewer. Esc or a click outside the photo closes it;
 * ‹ / › and the ← → keys move between photos when there's more than one.
 */
export default function Lightbox({ photos, start = 0, label, onClose }: Props) {
  const [i, setI] = useState(start);
  const closeRef = useRef<HTMLButtonElement>(null);
  const many = photos.length > 1;
  const photo = photos[i];

  useModalBack(onClose);

  const swipe = useSwipe({
    onSwipeLeft: many ? () => setI((n) => (n + 1) % photos.length) : undefined,
    onSwipeRight: many ? () => setI((n) => (n - 1 + photos.length) % photos.length) : undefined,
    onSwipeDown: onClose,
  });

  useEffect(() => {
    const unlock = lockScroll();
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") setI((n) => (n + 1) % photos.length);
      else if (e.key === "ArrowLeft") setI((n) => (n - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
      opener?.focus({ preventScroll: true }); // give focus back without nudging scroll
    };
  }, [onClose, photos.length]);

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
        <div className="lb-frame">
          <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="92vw" unoptimized draggable={false} />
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

      <button ref={closeRef} type="button" className="lb-btn lb-close" onClick={onClose} aria-label="Close">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m4 4 8 8M12 4l-8 8" />
        </svg>
      </button>

      {many && (
        <>
          <button
            type="button"
            className="lb-btn lb-prev"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              setI((n) => (n - 1 + photos.length) % photos.length);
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
              setI((n) => (n + 1) % photos.length);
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
