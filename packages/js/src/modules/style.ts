import { delegate, emit, type Cleanup, type Root } from '../core/dom';
import { storage } from '../core/storage';

/**
 * Стиль оформления: petal («Лепесток», по умолчанию) или rail («Рельс»).
 *
 * Базовый выбор — атрибут <html data-style="rail">, его ставит сервер из конфигурации
 * приложения. Если пользователю разрешено выбирать, кнопки
 *   <button data-rose-style-set="petal">…</button>
 * переключают стиль и запоминают выбор (localStorage rose:style); headScript применяет
 * его до первой отрисовки. data-rose-style-set="" сбрасывает выбор к значению из конфигурации.
 */
export const STYLE_STORAGE_KEY = 'rose:style';
export const STYLES = ['petal', 'rail'] as const;
export type RoseStyle = (typeof STYLES)[number];

const html = () => document.documentElement;

/** Значение из конфигурации (атрибут, который пришёл с сервера), до пользовательского выбора. */
let configured: RoseStyle | null = null;

export function isRoseStyle(value: unknown): value is RoseStyle {
  return typeof value === 'string' && (STYLES as readonly string[]).includes(value);
}

export function getStyle(): RoseStyle {
  const value = html().dataset.style;
  return isRoseStyle(value) ? value : 'petal';
}

function syncControls(style: RoseStyle): void {
  for (const el of document.querySelectorAll<HTMLElement>('[data-rose-style-set]')) {
    el.setAttribute('aria-pressed', String(el.dataset.roseStyleSet === style));
  }
}

/** Переключает стиль. persist: false — только на эту страницу, без запоминания. */
export function setStyle(style: RoseStyle | null, { persist = true } = {}): RoseStyle {
  const next = style ?? configured ?? 'petal';
  const changed = getStyle() !== next;
  html().dataset.style = next;
  if (persist) storage.set(STYLE_STORAGE_KEY, style);
  syncControls(next);
  if (changed) emit(document, 'style:change', { style: next });
  return next;
}

export function mountStyle(root: Root): Cleanup {
  const attr = html().getAttribute('data-style-config') ?? html().dataset.style;
  configured = isRoseStyle(attr) ? attr : null;
  const saved = storage.get(STYLE_STORAGE_KEY);
  if (isRoseStyle(saved) && saved !== getStyle()) setStyle(saved, { persist: false });
  syncControls(getStyle());

  return delegate(root, 'click', '[data-rose-style-set]', (event, el) => {
    event.preventDefault();
    const value = el.dataset.roseStyleSet;
    setStyle(isRoseStyle(value) ? value : null);
  });
}
