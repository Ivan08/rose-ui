import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COPIED_MS, copyText, mountCopy } from '../src/modules/copy';
import { click, render } from './setup';

describe('copy', () => {
  let cleanup = () => {};
  let written: string[];

  beforeEach(() => {
    written = [];
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: vi.fn(async (text: string) => void written.push(text)) },
    });
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

  it('копирует текст цели по селектору и помечает кнопку', async () => {
    render(
      '<pre id="code"><code>npm i @rose-ui/css</code></pre><button id="b" data-rose-copy="#code"></button>',
    );
    cleanup = mountCopy(document);
    const events: unknown[] = [];
    document.addEventListener('rose:copy', (e) => events.push((e as CustomEvent).detail), {
      once: true,
    });
    click(document.getElementById('b'));
    await flush();
    expect(written).toEqual(['npm i @rose-ui/css']);
    expect(document.getElementById('b')!.hasAttribute('data-copied')).toBe(true);
    expect(events).toEqual([{ text: 'npm i @rose-ui/css' }]);
  });

  it('берёт value у поля и строку из data-rose-copy-text', async () => {
    render(`<input id="f" value="ключ-123" /><button id="a" data-rose-copy="#f"></button>
      <button id="t" data-rose-copy-text="Привет"></button>`);
    cleanup = mountCopy(document);
    click(document.getElementById('a'));
    click(document.getElementById('t'));
    await flush();
    expect(written).toEqual(['ключ-123', 'Привет']);
  });

  it('без селектора копирует ближайший pre', async () => {
    render('<div><pre>echo 1</pre><button id="b" data-rose-copy></button></div>');
    cleanup = mountCopy(document);
    click(document.getElementById('b'));
    await flush();
    expect(written).toEqual(['echo 1']);
  });

  it('снимает отметку через COPIED_MS', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    render('<button id="b" data-rose-copy-text="x"></button>');
    cleanup = mountCopy(document);
    click(document.getElementById('b'));
    await vi.advanceTimersByTimeAsync(0);
    const button = document.getElementById('b')!;
    expect(button.hasAttribute('data-copied')).toBe(true);
    await vi.advanceTimersByTimeAsync(COPIED_MS);
    expect(button.hasAttribute('data-copied')).toBe(false);
  });

  it('сообщает об ошибке, если цели нет', async () => {
    render('<button id="b" data-rose-copy="#none"></button>');
    cleanup = mountCopy(document);
    let error: unknown = null;
    document.addEventListener('rose:copy:error', (e) => (error = (e as CustomEvent).detail), {
      once: true,
    });
    click(document.getElementById('b'));
    await flush();
    expect(error).toEqual({ reason: 'no-target' });
    expect(written).toEqual([]);
  });

  it('copyText возвращает false, если буфер недоступен', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn(async () => Promise.reject(new Error('no'))) },
    });
    document.execCommand = vi.fn(() => false);
    expect(await copyText('x')).toBe(false);
  });
});
