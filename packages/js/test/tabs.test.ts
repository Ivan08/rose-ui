import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mountTabs } from '../src/modules/tabs';
import { click, key, render } from './setup';

describe('tabs', () => {
  let cleanup = () => {};
  beforeEach(() => {
    render(`
      <div data-rose-tabs>
        <div role="tablist">
          <button role="tab" id="t1" aria-controls="p1">Один</button>
          <button role="tab" id="t2" aria-controls="p2" aria-selected="true">Два</button>
          <button role="tab" id="t3" aria-controls="p3" disabled>Три</button>
        </div>
        <div role="tabpanel" id="p1">1</div>
        <div role="tabpanel" id="p2">2</div>
        <div role="tabpanel" id="p3">3</div>
      </div>`);
    cleanup = mountTabs(document);
  });
  afterEach(() => cleanup());

  const $ = (id: string) => document.getElementById(id)!;

  it('нормализует начальное состояние', () => {
    expect($('p1').hidden).toBe(true);
    expect($('p2').hidden).toBe(false);
    expect($('t2').tabIndex).toBe(0);
    expect($('t1').tabIndex).toBe(-1);
    expect($('p2').getAttribute('aria-labelledby')).toBe('t2');
  });

  it('переключает по клику и шлёт событие', () => {
    let detail: { tab: HTMLElement } | undefined;
    document.addEventListener('rose:tabs:change', (e) => (detail = (e as CustomEvent).detail), {
      once: true,
    });
    click($('t1'));
    expect($('t1').getAttribute('aria-selected')).toBe('true');
    expect($('p1').hidden).toBe(false);
    expect($('p2').hidden).toBe(true);
    expect(detail?.tab).toBe($('t1'));
  });

  it('стрелки пропускают отключённые вкладки и ходят по кругу', () => {
    key($('t2'), 'ArrowRight');
    expect(document.activeElement).toBe($('t1'));
    expect($('p1').hidden).toBe(false);
    key($('t1'), 'ArrowLeft');
    expect(document.activeElement).toBe($('t2'));
  });

  it('открывает вкладку по якорю адреса — #id панели или вкладки', () => {
    location.hash = '#p1';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect($('t1').getAttribute('aria-selected')).toBe('true');
    expect($('p2').hidden).toBe(true);
    location.hash = '#t2';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect($('p2').hidden).toBe(false);
    location.hash = '#p3'; // отключённая вкладка не открывается
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect($('p2').hidden).toBe(false);
    history.replaceState(null, '', location.pathname);
  });
});
