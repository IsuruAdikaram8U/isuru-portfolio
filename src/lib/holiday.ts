import { useSyncExternalStore } from "react";

/**
 * True only during December (Dec 1 – Dec 31).
 * Automatically turns off on January 1 without manual cleanup.
 */
export function isHolidaySeason(date = new Date()): boolean {
  return date.getMonth() === 11; // 0 = Jan, 11 = Dec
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
