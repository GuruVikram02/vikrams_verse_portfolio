export function formatDuration(totalMonths: number): string {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (months) parts.push(`${months} mo${months > 1 ? 's' : ''}`);
  return parts.join(' ') || '0 mos';
}

export function padIndex(index: number, total: number): string {
  const width = String(total).length < 2 ? 2 : String(total).length;
  return `${String(index + 1).padStart(width, '0')} / ${String(total).padStart(width, '0')}`;
}

/** Reads a CSS custom property from :root (used to theme <canvas> drawing). */
export function readCssVar(name: string, fallback = ''): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}
