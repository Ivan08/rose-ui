import { afterEach, vi } from 'vitest';

export function mockMatchMedia(matching: Record<string, boolean> = {}) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: matching[query] ?? false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

export function render(html: string): HTMLElement {
  document.body.innerHTML = html;
  return document.body;
}

export function click(el: Element | null) {
  el?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
}

export function key(el: Element | null, k: string) {
  el?.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-sidebar');
  document.documentElement.removeAttribute('data-sidebar-open');
  localStorage.clear();
  vi.unstubAllGlobals();
});
