export type Cleanup = () => void;
export type Root = Document | HTMLElement;

/**
 * Делегированный обработчик: один слушатель на корне, работает и для разметки,
 * добавленной позже (htmx, Turbo, innerHTML и т.п.).
 */
export function delegate<K extends keyof HTMLElementEventMap>(
  root: Root,
  type: K,
  selector: string,
  handler: (event: HTMLElementEventMap[K], matched: HTMLElement) => void,
  options?: AddEventListenerOptions,
): Cleanup {
  const listener = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const matched = target.closest<HTMLElement>(selector);
    if (!matched || !root.contains(matched)) return;
    handler(event as HTMLElementEventMap[K], matched);
  };
  root.addEventListener(type, listener, options);
  return () => root.removeEventListener(type, listener, options);
}

export function listen(
  target: EventTarget,
  type: string,
  handler: (event: Event) => void,
  options?: AddEventListenerOptions,
): Cleanup {
  target.addEventListener(type, handler, options);
  return () => target.removeEventListener(type, handler, options);
}

/** Генерирует событие `rose:<name>`. Возвращает false, если его отменили через preventDefault(). */
export function emit<T>(
  target: EventTarget,
  name: string,
  detail?: T,
  cancelable = false,
): boolean {
  return target.dispatchEvent(
    new CustomEvent(`rose:${name}`, { bubbles: true, cancelable, detail }),
  );
}

export function combine(cleanups: Cleanup[]): Cleanup {
  return () => {
    for (const cleanup of cleanups.splice(0)) cleanup();
  };
}

export function isVisible(el: HTMLElement): boolean {
  return !el.hidden && !el.closest('[hidden]');
}

/** Находит элемент по id: принимает "id", "#id" или сам элемент. */
export function resolveById<T extends HTMLElement>(ref: string | T | null | undefined): T | null {
  if (!ref) return null;
  if (typeof ref !== 'string') return ref;
  return document.getElementById(ref.replace(/^#/, '')) as T | null;
}
