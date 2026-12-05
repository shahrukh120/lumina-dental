import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';

/** True inside the Android/iOS app (Capacitor), false on the website. */
export const isNativeApp = Capacitor.isNativePlatform();

// A stack of "close" callbacks for whatever overlays are currently open
// (modals, sheets, menus, lightboxes). The Android back button closes the
// topmost one first, like a native app.
const stack: Array<() => void> = [];

/** Close the topmost open overlay. Returns false when nothing was open. */
export const closeTopOverlay = (): boolean => {
  const close = stack[stack.length - 1];
  if (!close) return false;
  close();
  return true;
};

/**
 * Register an overlay so the Android back button closes it while `open`.
 * Harmless on the website (nothing ever calls closeTopOverlay there).
 */
export function useBackClose(open: boolean, onClose: () => void) {
  const latest = useRef(onClose);
  latest.current = onClose;

  useEffect(() => {
    if (!open) return;
    const fn = () => latest.current();
    stack.push(fn);
    return () => {
      const i = stack.lastIndexOf(fn);
      if (i >= 0) stack.splice(i, 1);
    };
  }, [open]);
}
