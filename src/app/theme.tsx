import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { storage } from '../lib/storage';
import { ThemeContext, type Theme } from './themeContext';

const STORAGE_KEY = 'gv:theme';
const META_COLORS: Record<Theme, string> = { dark: '#05070f', light: '#f3f4fb' };

/** The inline script in index.html sets data-theme before paint; we read it back to avoid a flash. */
function readInitialTheme(): Theme {
  const fromDom = document.documentElement.dataset.theme;
  if (fromDom === 'light' || fromDom === 'dark') return fromDom;
  return storage.get<Theme>(STORAGE_KEY) ?? 'dark';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);

  /*
   * useLayoutEffect, not useEffect: layout effects run before ANY passive effect,
   * so by the time children (e.g. the starfield) re-read CSS variables, the new
   * data-theme is already applied. With useEffect, React runs child effects
   * first, so they read the previous theme's colours.
   */
  useLayoutEffect(() => {
    const root = document.documentElement;
    // Switch every element in one frame: no half-transitioned colours.
    root.classList.add('theme-switching');
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLORS[theme]);
    storage.set(STORAGE_KEY, theme);

    void root.offsetHeight; // flush styles while transitions are disabled
    const frame = requestAnimationFrame(() => root.classList.remove('theme-switching'));
    return () => cancelAnimationFrame(frame);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
