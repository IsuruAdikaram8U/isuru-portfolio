"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 5;
export const ZOOM_STEP = 0.5;

type Transform = { scale: number; x: number; y: number };

type DragState = {
  startX: number;
  startY: number;
  origX: number;
  origY: number;
};

type PinchState = {
  dist: number;
  midX: number;
  midY: number;
  startScale: number;
  startX: number;
  startY: number;
};

const IDENTITY: Transform = { scale: 1, x: 0, y: 0 };

/**
 * Cursor-anchored zoom & free-pan engine for image modals.
 * - Mouse wheel & touchpad vertical scroll zoom in/out anchored at the cursor.
 * - Trackpad pinch-to-zoom (ctrl+wheel) zooms smoothly at the cursor.
 * - Double-click zooms into the clicked spot (or resets to 1x).
 * - Click-and-drag (mouse/touchpad) & single-finger touch pan freely when zoomed.
 * - Two-finger touchscreen pinch zooms & pans around the finger midpoint.
 */
export function useImageZoom() {
  const containerRef = useRef<HTMLDivElement>(null);
  const tfRef = useRef<Transform>(IDENTITY);
  const dragRef = useRef<DragState | null>(null);
  const pinchRef = useRef<PinchState | null>(null);

  const [tf, setTf] = useState<Transform>(IDENTITY);
  const [dragging, setDragging] = useState(false);
  const [smooth, setSmooth] = useState(false);

  const clampTransform = useCallback((scale: number, x: number, y: number): Transform => {
    const s = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, scale));
    if (s <= 1.005) return IDENTITY;
    const el = containerRef.current;
    if (!el) return { scale: s, x, y };
    const maxX = (el.clientWidth * (s - 1)) / 2;
    const maxY = (el.clientHeight * (s - 1)) / 2;
    return {
      scale: s,
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  }, []);

  const commit = useCallback((next: Transform, animate: boolean) => {
    tfRef.current = next;
    setSmooth(animate);
    setTf(next);
  }, []);

  const zoomAt = useCallback(
    (nextScale: number, clientX?: number, clientY?: number, animate = false) => {
      const cur = tfRef.current;
      const target = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextScale));
      if (target <= 1.005) {
        commit(IDENTITY, animate);
        return;
      }

      const ratio = target / cur.scale;
      const el = containerRef.current;

      if (el && clientX !== undefined && clientY !== undefined) {
        const rect = el.getBoundingClientRect();
        const cx = clientX - (rect.left + rect.width / 2);
        const cy = clientY - (rect.top + rect.height / 2);
        const nx = cx - (cx - cur.x) * ratio;
        const ny = cy - (cy - cur.y) * ratio;
        commit(clampTransform(target, nx, ny), animate);
      } else {
        commit(clampTransform(target, cur.x * ratio, cur.y * ratio), animate);
      }
    },
    [clampTransform, commit],
  );

  const stepZoom = useCallback(
    (delta: number) => {
      const cur = tfRef.current.scale;
      const snapped = Math.round((cur + delta) * 4) / 4;
      zoomAt(snapped, undefined, undefined, true);
    },
    [zoomAt],
  );

  const resetZoom = useCallback(
    (animate = true) => {
      dragRef.current = null;
      pinchRef.current = null;
      setDragging(false);
      commit(IDENTITY, animate);
    },
    [commit],
  );

  // Native non-passive wheel listener: handles mouse wheel, touchpad scroll, & trackpad pinch
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      let factor: number;
      if (e.ctrlKey) {
        // Trackpad pinch-to-zoom (Windows Precision Touchpad / macOS trackpad)
        factor = Math.exp(-e.deltaY * 0.012);
      } else {
        // Mouse wheel or two-finger touchpad scroll up/down
        let dy = e.deltaY;
        if (e.deltaMode === 1) dy *= 28;
        else if (e.deltaMode === 2) dy *= 320;
        factor = Math.exp(-dy * 0.0028);
      }

      factor = Math.max(0.7, Math.min(1.45, factor));
      zoomAt(tfRef.current.scale * factor, e.clientX, e.clientY, false);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  const onDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      if (tfRef.current.scale > 1.05) {
        resetZoom(true);
      } else {
        zoomAt(2.5, e.clientX, e.clientY, true);
      }
    },
    [resetZoom, zoomAt],
  );

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.pointerType === "touch" || e.button !== 0 || tfRef.current.scale <= 1.01) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: tfRef.current.x,
      origY: tfRef.current.y,
    };
    setSmooth(false);
    setDragging(true);
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const nx = d.origX + (e.clientX - d.startX);
      const ny = d.origY + (e.clientY - d.startY);
      commit(clampTransform(tfRef.current.scale, nx, ny), false);
    },
    [clampTransform, commit],
  );

  const onPointerUp = useCallback(() => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDragging(false);
  }, []);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      pinchRef.current = {
        dist: Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY),
        midX: (t0.clientX + t1.clientX) / 2,
        midY: (t0.clientY + t1.clientY) / 2,
        startScale: tfRef.current.scale,
        startX: tfRef.current.x,
        startY: tfRef.current.y,
      };
      dragRef.current = null;
      setSmooth(false);
      setDragging(true);
    } else if (e.touches.length === 1 && tfRef.current.scale > 1.01) {
      dragRef.current = {
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        origX: tfRef.current.x,
        origY: tfRef.current.y,
      };
      setSmooth(false);
      setDragging(true);
    }
  }, []);

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current) {
        const p = pinchRef.current;
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;
        const target = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, p.startScale * (dist / Math.max(1, p.dist))));

        const el = containerRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const cx0 = p.midX - centerX;
          const cy0 = p.midY - centerY;
          const cx1 = midX - centerX;
          const cy1 = midY - centerY;
          const lx = (cx0 - p.startX) / p.startScale;
          const ly = (cy0 - p.startY) / p.startScale;
          const nx = cx1 - lx * target;
          const ny = cy1 - ly * target;
          commit(clampTransform(target, nx, ny), false);
        } else {
          commit(clampTransform(target, p.startX, p.startY), false);
        }
      } else if (e.touches.length === 1 && dragRef.current && tfRef.current.scale > 1.01) {
        const d = dragRef.current;
        const nx = d.origX + (e.touches[0].clientX - d.startX);
        const ny = d.origY + (e.touches[0].clientY - d.startY);
        commit(clampTransform(tfRef.current.scale, nx, ny), false);
      }
    },
    [clampTransform, commit],
  );

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      pinchRef.current = null;
    }
    if (e.touches.length === 1 && tfRef.current.scale > 1.01) {
      dragRef.current = {
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        origX: tfRef.current.x,
        origY: tfRef.current.y,
      };
      setDragging(true);
    } else if (e.touches.length === 0) {
      dragRef.current = null;
      setDragging(false);
    }
  }, []);

  return {
    containerRef,
    zoom: tf.scale,
    pan: { x: tf.x, y: tf.y },
    isZoomed: tf.scale > 1.01,
    dragging,
    smooth,
    stepZoom,
    resetZoom,
    handlers: {
      onDoubleClick,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onTouchStart,
      onTouchMove,
      onTouchEnd,
    },
  };
}
