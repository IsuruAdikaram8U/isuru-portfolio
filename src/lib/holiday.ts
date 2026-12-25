import { useSyncExternalStore } from "react";

/**
 * True only during December (Dec 1 - Dec 31).
 * Automatically turns off on January 1 without manual cleanup.
 */
export function isHolidaySeason(date = new Date()): boolean {
  return date.getMonth() === 11; // 0 = Jan, 11 = Dec
}

/**
 * True all day on January 1 (00:00:00 - 23:59:59 local time),
 * or when previewing via `?preview=newyear`.
 */
export function isNewYearDay(date = new Date()): boolean {
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") === "newyear") return true;
  }
  return date.getMonth() === 0 && date.getDate() === 1;
}

/**
 * Year to display on the New Year greeting.
 * When previewing in December, shows the upcoming year (e.g. 2027).
 */
export function getNewYearDisplayYear(date = new Date()): number {
  return date.getMonth() === 11 ? date.getFullYear() + 1 : date.getFullYear();
}

const subscribe = () => () => {};

/** Hydration-safe hook: false on the server, live seasonal check on the client. */
export function useHolidaySeason(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isHolidaySeason(),
    () => false,
  );
}

/** Hydration-safe hook: true on Jan 1 (or with `?preview=newyear`), false on SSR. */
export function useNewYearDay(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isNewYearDay(),
    () => false,
  );
}
