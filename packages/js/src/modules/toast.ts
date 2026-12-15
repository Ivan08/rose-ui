import { delegate, emit, type Cleanup, type Root } from '../core/dom';

export type ToastTone = 'brand' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export interface ToastOptions {
  title?: string;
  text?: string;
  tone?: ToastTone;
  /** Мс до автозакрытия; 0 — не закрывать. По умолчанию 5000 (для danger — 8000). */
  timeout?: number;
  action?: { label: string; onClick?: () => void };
}

// Иконки из набора @rose-ui/icons (встроены, чтобы JS не зависел от пакета иконок).
const ICONS: Record<string, string> = {
  success: '<circle cx="12" cy="12" r="9.5"/><polyline points="8 12.5 10.8 15 16 9.5"/>',
  warning:
    '<path d="M10.3 4.5L2.9 17.6a2 2 0 0 0 1.8 2.9h14.6a2 2 0 0 0 1.8-2.9L13.7 4.5a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4"/><circle cx="12" cy="17" r="0.5" fill="currentColor" stroke="none"/>',
  danger: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9l6 6M15 9l-6 6"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.75" r="0.5" fill="currentColor" stroke="none"/>',
  brand:
    '<path d="M9 3c.4 3 1.5 4.6 4.5 5-3 .4-4.1 2-4.5 5-.4-3-1.5-4.6-4.5-5 3-.4 4.1-2 4.5-5z"/><path d="M18 14c.2 2 1 3 3 3-2 .2-3 1-3 3-.2-2-1-3-3-3 2-.2 3-1 3-3z"/>',
  neutral:
    '<path d="M6 9a6 6 0 0 1 12 0v4.5l2 3H4l2-3z"/><path d="M10.25 20a1.75 1.75 0 0 0 3.5 0"/>',
};
const CLOSE = '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>';
const svg = (inner: string) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

function region(): HTMLElement {
  let el = document.querySelector<HTMLElement>('.toast-region');
  if (!el) {
    el = document.createElement('section');
    el.className = 'toast-region';
    el.setAttribute('aria-label', 'Уведомления');
    document.body.append(el);
  }
  return el;
}

export function dismissToast(toast: HTMLElement): void {
  if (toast.dataset.state === 'closing') return;
  toast.dataset.state = 'closing';
  const remove = () => toast.remove();
  toast.addEventListener('animationend', remove, { once: true });
  setTimeout(remove, 400); // если анимации отключены
  emit(toast, 'toast:close');
}

/** Показывает всплывающее уведомление и возвращает его элемент. */
export function toast(options: ToastOptions | string): HTMLElement {
  const opts: ToastOptions = typeof options === 'string' ? { title: options } : options;
  const tone = opts.tone ?? 'neutral';
  const el = document.createElement('div');
  el.className = `toast tone-${tone}`;
  el.setAttribute('role', tone === 'danger' ? 'alert' : 'status');
  el.innerHTML = svg(ICONS[tone] ?? ICONS.neutral!);

  const content = document.createElement('div');
  content.className = 'toast-content';
  if (opts.title) {
    const title = document.createElement('p');
    title.className = 'toast-title';
    title.textContent = opts.title;
    content.append(title);
  }
  if (opts.text) {
    const text = document.createElement('p');
    text.className = 'toast-text';
    text.textContent = opts.text;
    content.append(text);
  }
  if (opts.action) {
    const { label, onClick } = opts.action;
    const action = document.createElement('button');
    action.type = 'button';
    action.className = 'toast-action';
    action.textContent = label;
    action.addEventListener('click', () => {
      onClick?.();
      dismissToast(el);
    });
    content.append(action);
  }
  el.append(content);

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'toast-close';
  close.setAttribute('aria-label', 'Закрыть');
  close.innerHTML = svg(CLOSE);
  close.addEventListener('click', () => dismissToast(el));
  el.append(close);

  region().append(el);

  const timeout = opts.timeout ?? (tone === 'danger' ? 8000 : 5000);
  if (timeout > 0) {
    let timer = setTimeout(() => dismissToast(el), timeout);
    // Пока курсор над уведомлением — не закрываем.
    el.addEventListener('pointerenter', () => clearTimeout(timer));
    el.addEventListener('pointerleave', () => {
      timer = setTimeout(() => dismissToast(el), 2000);
    });
  }
  emit(el, 'toast:open', opts);
  return el;
}

/** <button data-rose-toast='{"title":"Сохранено","tone":"success"}'> или data-rose-toast="Текст". */
export function mountToast(root: Root): Cleanup {
  return delegate(root, 'click', '[data-rose-toast]', (_event, el) => {
    const raw = el.dataset.roseToast ?? '';
    let options: ToastOptions | string = raw;
    if (raw.trim().startsWith('{')) {
      try {
        options = JSON.parse(raw) as ToastOptions;
      } catch {
        options = raw;
      }
    }
    toast(options);
  });
}
