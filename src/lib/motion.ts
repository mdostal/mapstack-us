/**
 * Reduced-motion-safe UI motion helpers following the MapStack motion
 * vocabulary (dark-mode wipe via View Transitions API, instant fallback on
 * unsupported browsers or when prefers-reduced-motion: reduce is active).
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function runThemeWipe(apply: () => void, origin?: { x: number; y: number }): void {
  if (typeof document === "undefined" || prefersReducedMotion()) {
    apply();
    return;
  }
  const startTransition = (
    document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    }
  ).startViewTransition;
  if (typeof startTransition !== "function") {
    apply();
    return;
  }
  const x = origin?.x ?? window.innerWidth - 48;
  const y = origin?.y ?? 28;
  const maxRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  document.documentElement.style.setProperty("--wipe-x", `${x}px`);
  document.documentElement.style.setProperty("--wipe-y", `${y}px`);
  document.documentElement.style.setProperty("--wipe-r", `${Math.ceil(maxRadius)}px`);
  document.documentElement.dataset.themeWipe = "active";
  const transition = startTransition.call(document, () => {
    apply();
  });
  transition.finished.finally(() => {
    delete document.documentElement.dataset.themeWipe;
  });
}
