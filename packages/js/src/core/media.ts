/** Брейкпоинт, с которого сайдбар закреплён (совпадает с `lg` в Tailwind). */
export const DESKTOP_QUERY = '(min-width: 64rem)';
export const DARK_QUERY = '(prefers-color-scheme: dark)';

export function matches(query: string): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

export function mediaQuery(query: string): MediaQueryList | null {
  return typeof window.matchMedia === 'function' ? window.matchMedia(query) : null;
}
