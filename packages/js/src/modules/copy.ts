import { delegate, emit, type Cleanup, type Root } from '../core/dom';

/**
 * Кнопка «Скопировать»:
 *   <button type="button" class="btn btn-ghost btn-sm tone-neutral copy-btn" data-rose-copy="#code-1"
 *           aria-label="Скопировать"><i data-icon="copy"></i><i data-icon="check"></i></button>
 *
 * data-rose-copy="#селектор" — копирует текст цели: value у input/textarea, иначе textContent
 *   (у <template> — содержимое шаблона). Пустое значение — ближайший <pre> вокруг кнопки.
 * data-rose-copy-text="строка" — копирует саму строку.
 * После копирования кнопка на 2 с получает data-copied (CSS .copy-btn меняет значок на галочку),
 * скринридер слышит «Скопировано». События: rose:copy (detail: { text }), rose:copy:error.
 */
export const COPIED_MS = 2000;

/** Копирует строку в буфер обмена. Возвращает true, если получилось. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Нет прав или не безопасный контекст (http) — пробуем старый способ
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.cssText = 'position:fixed;inset:0 auto auto 0;opacity:0;pointer-events:none';
  document.body.append(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function textOf(button: HTMLElement): string | null {
  const literal = button.dataset.roseCopyText;
  if (literal !== undefined) return literal;
  const ref = button.dataset.roseCopy;
  const target = ref
    ? document.querySelector<HTMLElement>(ref)
    : (button.closest('pre') ?? button.parentElement?.querySelector('pre') ?? null);
  if (!target) return null;
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)
    return target.value;
  if (target instanceof HTMLTemplateElement) return target.innerHTML;
  return target.textContent ?? '';
}

let live: HTMLElement | null = null;
function announce(message: string): void {
  if (!live || !live.isConnected) {
    live = document.createElement('div');
    live.className = 'sr-only';
    live.setAttribute('aria-live', 'polite');
    document.body.append(live);
  }
  live.textContent = '';
  // Новый текст в следующем кадре — иначе одинаковое сообщение подряд не зачитывается
  requestAnimationFrame(() => {
    if (live) live.textContent = message;
  });
}

const timers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

export function mountCopy(root: Root): Cleanup {
  return delegate(root, 'click', '[data-rose-copy], [data-rose-copy-text]', (event, button) => {
    if (button.matches(':disabled')) return;
    event.preventDefault();
    const text = textOf(button);
    if (text === null) {
      emit(button, 'copy:error', { reason: 'no-target' });
      return;
    }
    void copyText(text).then((ok) => {
      if (!ok) {
        emit(button, 'copy:error', { reason: 'denied' });
        return;
      }
      button.setAttribute('data-copied', '');
      clearTimeout(timers.get(button));
      timers.set(
        button,
        setTimeout(() => button.removeAttribute('data-copied'), COPIED_MS),
      );
      announce('Скопировано');
      emit(button, 'copy', { text });
    });
  });
}
