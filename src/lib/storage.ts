/**
 * JSON-safe localStorage wrapper. Storage can throw (private mode, blocked
 * cookies, quota), and the site must keep working without it.
 */
export const storage = {
  get<T>(key: string): T | null {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  },
  set<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* non-critical */
    }
  },
};
