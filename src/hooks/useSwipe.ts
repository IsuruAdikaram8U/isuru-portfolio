import { useRef } from "react";

type SwipeOptions = {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
};

/**
 * Lightweight horizontal swipe (and optional swipe-down-to-close) touch handlers.
 * Ignores pinch-zoom and normal vertical scrolling so gestures never misfire.
 */
export function useSwipe({ onSwipeLeft, onSwipeRight, onSwipeDown, threshold = 44 }: SwipeOptions) {
  const start = useRef<{ x: number; y: number } | null>(null);

  return {
    onTouchStart: (e: React.TouchEvent) => {
      if (e.touches.length !== 1) {
        start.current = null;
        return;
      }
      start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    },
    onTouchCancel: () => {
      start.current = null;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!start.current || e.changedTouches.length !== 1) {
        start.current = null;
        return;
      }
      const dx = e.changedTouches[0].clientX - start.current.x;
      const dy = e.changedTouches[0].clientY - start.current.y;
      start.current = null;

      if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) onSwipeLeft?.();
        else onSwipeRight?.();
      } else if (onSwipeDown && dy >= 90 && Math.abs(dy) > Math.abs(dx) * 1.4) {
        onSwipeDown();
      }
    },
  };
}
