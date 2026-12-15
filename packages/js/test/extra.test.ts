import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountCommand, filterCommand } from '../src/modules/command';
import { mountModal } from '../src/modules/modal';
import { mountRange } from '../src/modules/range';
import { dismissToast, mountToast, toast } from '../src/modules/toast';
import { click, key, render } from './setup';

describe('toast', () => {
  let cleanup = () => {};
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('создаёт регион и уведомление с безопасным текстом', () => {
    const el = toast({ title: '<b>Сохранено</b>', text: 'Готово', tone: 'success' });
    expect(document.querySelector('.toast-region')?.contains(el)).toBe(true);
    expect(el.className).toBe('toast tone-success');
    expect(el.getAttribute('role')).toBe('status');
    expect(el.querySelector('.toast-title')!.textContent).toBe('<b>Сохранено</b>');
    expect(el.querySelector('b')).toBeNull();
  });

  it('danger — role=alert; автозакрытие по таймеру', () => {
    vi.useFakeTimers();
    const el = toast({ title: 'Ошибка', tone: 'danger', timeout: 1000 });
    expect(el.getAttribute('role')).toBe('alert');
    vi.advanceTimersByTime(1000);
    expect(el.dataset.state).toBe('closing');
    vi.advanceTimersByTime(500);
    expect(el.isConnected).toBe(false);
  });

  it('кнопка data-rose-toast принимает JSON и строку', () => {
    render(`<button id="a" data-rose-toast='{"title":"JSON","tone":"info"}'></button>
            <button id="b" data-rose-toast="Просто текст"></button>`);
    cleanup = mountToast(document);
    click(document.getElementById('a'));
    click(document.getElementById('b'));
    const titles = [...document.querySelectorAll('.toast-title')].map((t) => t.textContent);
    expect(titles).toEqual(['JSON', 'Просто текст']);
    document.querySelectorAll<HTMLElement>('.toast').forEach(dismissToast);
  });
});

describe('command', () => {
  let cleanup = () => {};
  afterEach(() => cleanup());

  const markup = `
    <dialog id="cmd" data-rose-command>
      <input class="command-input">
      <div class="command-list">
        <p class="command-group" id="g1">Переходы</p>
        <a class="command-item" id="i1" href="#a">Дашборд</a>
        <a class="command-item" id="i2" href="#b" data-keywords="users люди">Пользователи</a>
        <p class="command-group" id="g2">Действия</p>
        <button class="command-item" id="i3">Новый заказ</button>
      </div>
      <p class="command-empty" hidden>Пусто</p>
    </dialog>`;

  it('фильтрует по тексту и ключевым словам, скрывает пустые группы', () => {
    render(markup);
    const dialog = document.getElementById('cmd')!;
    expect(filterCommand(dialog, 'люди')).toBe(1);
    expect(document.getElementById('i1')!.hidden).toBe(true);
    expect(document.getElementById('i2')!.getAttribute('aria-selected')).toBe('true');
    expect(document.getElementById('g2')!.hidden).toBe(true);
    expect(filterCommand(dialog, 'zzz')).toBe(0);
    expect(dialog.querySelector<HTMLElement>('.command-empty')!.hidden).toBe(false);
  });

  it('Ctrl+K открывает, стрелки выбирают, Enter активирует и закрывает', () => {
    render(markup);
    cleanup = (() => {
      const a = mountModal(document);
      const b = mountCommand(document);
      return () => (a(), b());
    })();
    const dialog = document.getElementById('cmd') as HTMLDialogElement;
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }),
    );
    expect(dialog.open).toBe(true);
    expect(document.getElementById('i1')!.getAttribute('aria-selected')).toBe('true');

    key(dialog, 'ArrowDown');
    key(dialog, 'ArrowDown');
    expect(document.getElementById('i3')!.getAttribute('aria-selected')).toBe('true');
    const onClick = vi.fn();
    document.getElementById('i3')!.addEventListener('click', onClick);
    key(dialog, 'Enter');
    expect(onClick).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(false);
  });
});

describe('range', () => {
  it('выставляет --value и обновляет <output>', () => {
    render(
      `<input type="range" class="range" id="r" min="0" max="200" value="50"><output for="r"></output>`,
    );
    const cleanup = mountRange(document);
    const input = document.getElementById('r') as HTMLInputElement;
    expect(input.style.getPropertyValue('--value')).toBe('25%');
    input.value = '100';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(input.style.getPropertyValue('--value')).toBe('50%');
    expect(document.querySelector('output')!.value).toBe('100');
    cleanup();
  });
});

describe('chips', () => {
  let cleanup = () => {};
  afterEach(() => cleanup());

  it('Enter добавляет чип со скрытым полем, Backspace убирает последний', async () => {
    const { mountChips } = await import('../src/modules/chips');
    render(
      `<div class="chip-input" data-rose-chips="tags"><span class="chip" data-value="a">a</span><input id="i" /></div>`,
    );
    cleanup = mountChips(document);
    const input = document.getElementById('i') as HTMLInputElement;
    input.value = 'Москва';
    key(input, 'Enter');
    const chips = document.querySelectorAll('.chip');
    expect(chips).toHaveLength(2);
    expect(chips[1]!.querySelector<HTMLInputElement>('input[type=hidden]')!.value).toBe('Москва');
    expect(input.value).toBe('');
    input.value = 'москва';
    key(input, 'Enter');
    expect(document.querySelectorAll('.chip')).toHaveLength(2);
    input.value = '';
    key(input, 'Backspace');
    expect(document.querySelectorAll('.chip')).toHaveLength(1);
  });

  it('кнопка .chip-remove убирает свой чип', async () => {
    const { mountChips } = await import('../src/modules/chips');
    render(
      `<div data-rose-chips><span class="chip">x<button class="chip-remove" id="r"></button></span><input /></div>`,
    );
    cleanup = mountChips(document);
    click(document.getElementById('r'));
    expect(document.querySelector('.chip')).toBeNull();
  });
});

describe('dropzone', () => {
  it('describeFiles', async () => {
    const { describeFiles } = await import('../src/modules/dropzone');
    const f = (n: string) => new File(['x'], n);
    expect(describeFiles([])).toBe('');
    expect(describeFiles([f('a.png')])).toBe('a.png');
    expect(describeFiles([f('a.png'), f('b.png'), f('c.png')])).toBe('a.png и ещё 2');
  });
});

describe('toggle', () => {
  it('одиночный и множественный выбор', async () => {
    const { mountToggle } = await import('../src/modules/toggle');
    render(`<div data-rose-toggle><button id="a" aria-pressed="true"></button><button id="b"></button></div>
            <div data-rose-toggle="multiple"><button id="c"></button><button id="d"></button></div>`);
    const cleanup = mountToggle(document);
    const $ = (id: string) => document.getElementById(id)!;
    click($('b'));
    expect([$('a').getAttribute('aria-pressed'), $('b').getAttribute('aria-pressed')]).toEqual([
      'false',
      'true',
    ]);
    click($('c'));
    click($('d'));
    click($('c'));
    expect([$('c').getAttribute('aria-pressed'), $('d').getAttribute('aria-pressed')]).toEqual([
      'false',
      'true',
    ]);
    cleanup();
  });
});
