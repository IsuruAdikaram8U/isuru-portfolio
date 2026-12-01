"use client";

import { useEffect } from "react";

const PROTECTED_SELECTOR =
  "img, picture, canvas, .hm-visual, .aw-photo, .bc-card, .bc-spot-media, .ce-modal-body, .ce-badge, .ui-lb-stage, .pj-view, .ed-logo";

/**
 * Global client-side image protection:
 * - Blocks right-click ("Save image as...", "Open image in new tab") on all photos and visual frames.
 * - Blocks drag-to-desktop saving on all images.
 * - Blocks Ctrl/Cmd+S page saving so assets aren't dumped via browser save shortcut.
 * Explicit CV download links (<a download>) continue to work normally.
 */
export default function MediaGuard() {
  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      const target = e.target;
      if (target instanceof Element && target.closest(PROTECTED_SELECTOR)) {
        e.preventDefault();
      }
    };

    const onDragStart = (e: DragEvent) => {
      const target = e.target;
      if (target instanceof Element && target.closest("img, picture, canvas")) {
        e.preventDefault();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", onContextMenu, true);
    document.addEventListener("dragstart", onDragStart, true);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("contextmenu", onContextMenu, true);
      document.removeEventListener("dragstart", onDragStart, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return null;
}
