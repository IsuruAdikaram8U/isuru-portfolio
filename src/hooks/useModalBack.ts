import { useEffect, useRef } from "react";

/**
 * Pushes a lightweight history entry while a full-screen modal/lightbox is open
 * so pressing the mobile hardware/gesture Back button closes the modal cleanly
 * instead of navigating away from the site.
 */
export function useModalBack(onClose: () => void) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const token = `modal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    let pushed = false;
    let closedByBack = false;

    const timer = window.setTimeout(() => {
      window.history.pushState({ ...(window.history.state ?? {}), __modal: token }, "");
      pushed = true;
    }, 0);

    const onPopState = () => {
      if (!pushed) return;
      closedByBack = true;
      onCloseRef.current();
    };
    window.addEventListener("popstate", onPopState);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("popstate", onPopState);
      if (pushed && !closedByBack && window.history.state?.__modal === token) {
        window.history.back();
      }
    };
  }, []);
}
