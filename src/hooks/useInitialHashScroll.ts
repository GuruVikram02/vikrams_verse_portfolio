import { useEffect } from 'react';

/**
 * In an SPA the browser tries to jump to `#anchor` before React has rendered
 * the target, so shared deep links (e.g. /#projects) land at the top.
 * Re-apply the hash once after the first render.
 */
export function useInitialHashScroll() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);
}
