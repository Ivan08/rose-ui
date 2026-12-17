/**
 * Предпросмотр демо-страниц в рамках устройств (только для плейграунда).
 * Состояние — в адресе: /preview.html?page=table.html&device=phone&landscape=1
 */

import { initRose, setStyle, setTheme, type RoseStyle, type ThemeMode } from '@rose-ui/js';
import { renderIcons } from '@rose-ui/icons';
import { site, sitePath } from './base';

// Иконки страниц уже вставлены при сборке (html-includes.ts); здесь — только добавленные позже
renderIcons(document, { selector: 'i[data-icon]' });
initRose();

type Device = 'desktop' | 'laptop' | 'tablet' | 'phone';

const DEVICES: Record<Device, { w: number; h: number; bezel: number; radius: number } | null> = {
  desktop: null, // вся доступная область
  laptop: { w: 1280, h: 800, bezel: 10, radius: 14 },
  tablet: { w: 820, h: 1180, bezel: 14, radius: 32 },
  phone: { w: 390, h: 844, bezel: 12, radius: 46 },
};

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const stage = $('pv-stage');
const device = $('pv-device');
const frame = $<HTMLIFrameElement>('pv-frame');
const pageSelect = $<HTMLSelectElement>('pv-page');
const sizeLabel = $('pv-size');
const openLink = $<HTMLAnchorElement>('pv-open');
const rotateBtn = $<HTMLButtonElement>('pv-rotate');

const params = new URLSearchParams(location.search);
const state = {
  page: params.get('page') ?? 'index.html',
  device: (params.get('device') as Device) in DEVICES ? (params.get('device') as Device) : 'phone',
  landscape: params.get('landscape') === '1',
};

function syncUrl() {
  const p = new URLSearchParams({ page: state.page, device: state.device });
  if (state.landscape) p.set('landscape', '1');
  history.replaceState(null, '', `?${p}`);
}

function layout() {
  const preset = DEVICES[state.device];
  const sw = stage.clientWidth;
  const sh = stage.clientHeight;
  rotateBtn.disabled = !preset || state.device === 'laptop';

  if (!preset) {
    Object.assign(device.style, {
      width: `${sw}px`,
      height: `${sh}px`,
      transform: 'translate(-50%, -50%)',
      border: '0',
      borderRadius: '0',
      boxShadow: 'none',
    });
    sizeLabel.textContent = `${sw} × ${sh}`;
    return;
  }

  const [w, h] =
    state.landscape && state.device !== 'laptop' ? [preset.h, preset.w] : [preset.w, preset.h];
  const outerW = w + preset.bezel * 2;
  const outerH = h + preset.bezel * 2;
  const scale = Math.min(1, (sw - 48) / outerW, (sh - 48) / outerH);
  Object.assign(device.style, {
    width: `${outerW}px`,
    height: `${outerH}px`,
    transform: `translate(-50%, -50%) scale(${scale})`,
    border: `${preset.bezel}px solid oklch(0.2 0.01 20)`,
    borderRadius: `${preset.radius}px`,
    boxShadow: '0 30px 80px -20px oklch(0 0 0 / 0.45), 0 0 0 1px oklch(1 0 0 / 0.06) inset',
    overflow: 'hidden',
  });
  sizeLabel.textContent = `${w} × ${h} · ${Math.round(scale * 100)}%`;
}

function render() {
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-device]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.device === state.device));
  }
  pageSelect.value = state.page;
  openLink.href = site(state.page);
  const src = site(state.page);
  if (frame.getAttribute('src') !== src) frame.src = src;
  syncUrl();
  layout();
}

document.getElementById('pv-devices')!.addEventListener('click', (e) => {
  const btn = (e.target as Element).closest<HTMLButtonElement>('[data-device]');
  if (!btn) return;
  state.device = btn.dataset.device as Device;
  render();
});
rotateBtn.addEventListener('click', () => {
  state.landscape = !state.landscape;
  render();
});
pageSelect.addEventListener('change', () => {
  state.page = pageSelect.value;
  render();
});
// Тема переключается и внутри рамки (общий localStorage, тот же origin).
document.addEventListener('rose:theme:change', (e) => {
  const theme = (e as CustomEvent<{ theme: string }>).detail.theme;
  const doc = frame.contentDocument;
  if (doc) doc.documentElement.dataset.theme = theme;
});
// Стиль оформления — так же, в обе стороны.
document.addEventListener('rose:style:change', (e) => {
  const style = (e as CustomEvent<{ style: RoseStyle }>).detail.style;
  const doc = frame.contentDocument;
  if (doc) doc.documentElement.dataset.style = style;
});
// Переходы внутри рамки отражаются в селекторе страниц.
frame.addEventListener('load', () => {
  frame.contentDocument?.addEventListener('rose:style:change', (e) => {
    setStyle((e as CustomEvent<{ style: RoseStyle }>).detail.style, { persist: false });
  });
  // И наоборот: тему, переключённую внутри рамки, подхватывает панель.
  frame.contentDocument?.addEventListener('rose:theme:change', (e) => {
    const { mode } = (e as CustomEvent<{ mode: ThemeMode }>).detail;
    setTheme(mode, { persist: false });
  });
  const path = frame.contentWindow ? sitePath(frame.contentWindow.location.pathname) : 'index.html';
  if (path !== state.page) {
    state.page = path;
    pageSelect.value = path;
    openLink.href = site(path);
    syncUrl();
  }
});
new ResizeObserver(layout).observe(stage);
render();
