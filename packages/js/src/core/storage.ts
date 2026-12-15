/** localStorage, который не падает в приватном режиме и при отключённых cookies. */
export const storage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string | null): void {
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch {
      /* хранилище недоступно — состояние просто не сохранится */
    }
  },
};
