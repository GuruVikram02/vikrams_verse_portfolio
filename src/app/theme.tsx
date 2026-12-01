import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { storage } from '../lib/storage';
import { ThemeContext, type Theme } from './themeContext';

const STORAGE_KEY = 'gv:theme';

/** The inline script in index.html sets data-theme before paint; we read it back to avoid a flash. */
function readInitialTheme(): Theme {
  const fromDom = document.documentElement.dataset.theme;
  if (fromDom === 'light' || fromDom === 'dark') return fromDom;
  return storage.get<Theme>(STORAGE_KEY) ?? 'dark';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#05070f' : '#f3f4fb');
    storage.set(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
