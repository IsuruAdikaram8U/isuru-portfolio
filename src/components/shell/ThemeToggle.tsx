"use client";

import { useSyncExternalStore } from "react";
import { useOS, type Theme } from "@/store/useOS";

function subscribeTheme(onChange: () => void) {
  const el = document.documentElement;
  const mo = new MutationObserver(onChange);
  mo.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

function getClientTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerTheme(): Theme {
  return "light";
}

/**
 * Tactile Day / Night pill switch.
 * Reads live <html data-theme> via useSyncExternalStore so SSR and client never mismatch,
 * and persists the visitor's choice through useOS.setTheme().
 */
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, getClientTheme, getServerTheme);
  const setTheme = useOS((s) => s.setTheme);
  const isDark = theme === "dark";

  const toggle = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      className="nv-theme"
      role="switch"
      aria-checked={isDark}
      data-theme-state={theme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={toggle}
    >
      {/* Decorative sky elements: twinkling stars in dark, soft clouds in light */}
      <span className="nv-theme-sky" aria-hidden="true">
        <span className="nv-star nv-star-1" />
        <span className="nv-star nv-star-2" />
        <span className="nv-star nv-star-3" />
        <span className="nv-cloud nv-cloud-1" />
        <span className="nv-cloud nv-cloud-2" />
      </span>

      {/* Sliding Sun ↔ Moon thumb */}
      <span className="nv-theme-thumb" aria-hidden="true">
        <svg className="nv-sun" viewBox="0 0 20 20">
          <circle cx="10" cy="10" r="3.6" fill="currentColor" stroke="none" />
          <path d="M10 2.4v2M10 15.6v2M2.4 10h2M15.6 10h2M4.6 4.6l1.4 1.4M14 14l1.4 1.4M15.4 4.6 14 6M6 14l-1.4 1.4" />
        </svg>
        <svg className="nv-moon" viewBox="0 0 20 20">
          <path
            d="M15.8 11.9A6.4 6.4 0 0 1 8.1 4.2a6.4 6.4 0 1 0 7.7 7.7Z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      </span>
    </button>
  );
}
