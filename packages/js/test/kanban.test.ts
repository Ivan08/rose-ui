import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  mountKanban,
  moveKanbanCard,
  refreshKanban,
  type KanbanMoveDetail,
} from '../src/modules/kanban';
import { key, mockMatchMedia, render } from './setup';

const markup = `
  <div class="board" data-rose-kanban>
    <section class="board-column" data-rose-kanban-column="todo" aria-labelledby="h-todo">
      <header class="board-column-header"><h3 id="h-todo">Бэклог</h3><span class="board-column-count">0</span></header>
      <div class="board-cards" data-rose-kanban-cards>
        <article class="board-card" data-rose-kanban-card id="a"><h4 class="board-card-title">Задача А</h4></article>
        <article class="board-card" data-rose-kanban-card id="b"><h4 class="board-card-title">Задача Б</h4></article>
        <article class="board-card" data-rose-kanban-card id="c" hidden><h4 class="board-card-title">Задача В</h4></article>
      </div>
    </section>
    <section class="board-column" data-rose-kanban-column="doing" data-rose-kanban-limit="2" aria-labelledby="h-doing">
      <header class="board-column-header"><h3 id="h-doing">В работе</h3><span class="board-column-count">0<span class="board-column-limit"> / 2</span></span></header>
      <div class="board-cards" data-rose-kanban-cards>
        <article class="board-card" data-rose-kanban-card id="d"><h4 class="board-card-title">Задача Г</h4><a href="#x" id="link">ссылка</a></article>
        <div class="board-drop">Перетащите сюда</div>
      </div>
    </section>
    <section class="board-column" data-rose-kanban-column="done" aria-labelledby="h-done">
      <header class="board-column-header"><h3 id="h-done">Готово</h3></header>
      <div class="board-cards" data-rose-kanban-cards></div>
    </section>
  </div>`;

const $ = (id: string) => document.getElementById(id)!;
const col = (name: string) =>
  document.querySelector<HTMLElement>(`[data-rose-kanban-column="${name}"]`)!;
const ids = (name: string) =>
  [...col(name).querySelectorAll('[data-rose-kanban-card]')].map((el) => el.id);
const counter = (name: string) => col(name).querySelector<HTMLElement>('.board-column-count')!;
const live = () => document.querySelector('[data-rose-kanban-live]')?.textContent ?? '';

/**
 * В happy-dom нет раскладки — рисуем её сами: колонки по 100px слева направо,
 * карточки (и плейсхолдер) в колонке друг под другом по 50px, скрытые не занимают места.
 */
function stubLayout() {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    let left = 0;
    let top = 0;
    let width = 0;
    let height = 0;
    if (this.matches('[data-rose-kanban-column]')) {
      const board = this.closest('[data-rose-kanban]')!;
      left = [...board.querySelectorAll('[data-rose-kanban-column]')].indexOf(this) * 100;
      width = 90;
      height = 500;
    } else if (this.matches('[data-rose-kanban-card], [data-placeholder]')) {
      const column = this.closest<HTMLElement>('[data-rose-kanban-column]')!;
      const siblings = [...this.parentElement!.children].filter(
        (el) =>
          el.matches('[data-rose-kanban-card], [data-placeholder]') &&
          !(el as HTMLElement).hidden &&
          !el.hasAttribute('data-dragging'),
      );
      left =
        [...column.parentElement!.querySelectorAll('[data-rose-kanban-column]')].indexOf(column) *
        100;
      top = siblings.indexOf(this) * 50;
      width = 90;
      height = 40;
    }
    return {
      x: left,
      y: top,
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      toJSON() {},
    };
  });
}

function pointer(
  type: string,
  init: { x: number; y: number; kind?: string; id?: number },
  target: EventTarget = document,
) {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: init.id ?? 1,
      pointerType: init.kind ?? 'mouse',
      button: 0,
      clientX: init.x,
      clientY: init.y,
    }),
  );
}

describe('kanban', () => {
  let cleanup = () => {};
  beforeEach(() => {
    // Без анимаций — результат сразу, без ожидания кадров
    mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    render(markup);
    stubLayout();
    cleanup = mountKanban(document);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    document.querySelector('[data-rose-kanban-live]')?.remove();
  });

  describe('счётчики и лимит', () => {
    it('при подключении считает карточки колонки, включая скрытые, и проставляет tabindex', () => {
      expect(counter('todo').textContent).toBe('3');
      expect(counter('doing').firstChild?.nodeValue).toBe('1');
      expect(counter('doing').querySelector('.board-column-limit')?.textContent).toBe(' / 2');
      expect($('a').tabIndex).toBe(0);
    });

    it('data-over появляется, когда карточек больше лимита (из data-rose-kanban-limit)', () => {
      expect(counter('doing').hasAttribute('data-over')).toBe(false);
      moveKanbanCard($('a'), col('doing'));
      expect(counter('doing').hasAttribute('data-over')).toBe(false); // 2 из 2
      moveKanbanCard($('b'), col('doing'));
      expect(counter('doing').firstChild?.nodeValue).toBe('3');
      expect(counter('doing').hasAttribute('data-over')).toBe(true);
      expect(counter('todo').textContent).toBe('1');
    });

    it('лимит берётся и из .board-column-limit, если атрибута нет', () => {
      col('doing').removeAttribute('data-rose-kanban-limit');
      moveKanbanCard($('a'), col('doing'));
      moveKanbanCard($('b'), col('doing'));
      expect(counter('doing').hasAttribute('data-over')).toBe(true);
    });

    it('refreshKanban пересчитывает после ручных изменений разметки', () => {
      $('c').remove();
      refreshKanban();
      expect(counter('todo').textContent).toBe('2');
    });
  });

  describe('moveKanbanCard', () => {
    it('переносит карточку, держит подсказку в конце и шлёт rose:kanban:move', () => {
      const seen: KanbanMoveDetail[] = [];
      document.addEventListener('rose:kanban:move', (e) =>
        seen.push((e as CustomEvent<KanbanMoveDetail>).detail),
      );

      expect(moveKanbanCard($('a'), col('doing'))).toBe(true);
      expect(ids('doing')).toEqual(['d', 'a']);
      expect(col('doing').querySelector('.board-cards')!.lastElementChild!.className).toBe(
        'board-drop',
      );
      expect(seen).toHaveLength(1);
      expect(seen[0]).toMatchObject({
        card: $('a'),
        from: col('todo'),
        to: col('doing'),
        index: 1,
        fromIndex: 0,
      });
    });

    it('учитывает позицию и не шлёт событие, если карточка осталась на месте', () => {
      const spy = vi.fn();
      document.addEventListener('rose:kanban:move', spy);
      expect(moveKanbanCard($('a'), col('doing'), 0)).toBe(true);
      expect(ids('doing')).toEqual(['a', 'd']);
      expect(moveKanbanCard($('a'), col('doing'), 0)).toBe(false);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('перенос мышью', () => {
    it('карточка отрывается после порога, на её месте плейсхолдер, при отпускании встаёт в колонку', () => {
      const seen: KanbanMoveDetail[] = [];
      document.addEventListener('rose:kanban:move', (e) =>
        seen.push((e as CustomEvent<KanbanMoveDetail>).detail),
      );

      pointer('pointerdown', { x: 20, y: 10 }, $('a'));
      pointer('pointermove', { x: 22, y: 12 });
      expect(document.querySelector('[data-ghost]')).toBeNull(); // порог ещё не пройден

      pointer('pointermove', { x: 130, y: 10 }); // над колонкой «В работе», выше первой карточки
      const ghost = document.querySelector<HTMLElement>('[data-ghost]')!;
      expect(ghost).not.toBeNull();
      expect(ghost.hasAttribute('data-rose-kanban-card')).toBe(false);
      expect(ghost.hasAttribute('id')).toBe(false);
      expect($('a').hasAttribute('data-dragging')).toBe(true);
      expect(document.documentElement.hasAttribute('data-rose-kanban-dragging')).toBe(true);
      expect(col('doing').hasAttribute('data-dragover')).toBe(true);
      const placeholder = col('doing').querySelector('[data-placeholder]')!;
      expect(placeholder.nextElementSibling).toBe($('d'));
      // счётчики показывают, что будет после броска
      expect(counter('todo').textContent).toBe('2');
      expect(counter('doing').firstChild?.nodeValue).toBe('2');

      pointer('pointerup', { x: 130, y: 10 });
      expect(ids('doing')).toEqual(['a', 'd']);
      expect(document.querySelector('[data-ghost]')).toBeNull();
      expect(document.querySelector('[data-placeholder]')).toBeNull();
      expect($('a').hasAttribute('data-dragging')).toBe(false);
      expect(document.documentElement.hasAttribute('data-rose-kanban-dragging')).toBe(false);
      expect(col('doing').hasAttribute('data-dragover')).toBe(false);
      expect(seen).toEqual([
        expect.objectContaining({
          card: $('a'),
          from: col('todo'),
          to: col('doing'),
          index: 0,
          fromIndex: 0,
        }),
      ]);
      expect(counter('todo').textContent).toBe('2');
    });

    it('в пределах колонки: ниже середины последней видимой карточки — в конец', () => {
      pointer('pointerdown', { x: 20, y: 10 }, $('a'));
      pointer('pointermove', { x: 20, y: 80 }); // карточка Б (50–90): середина 70 → ниже
      pointer('pointerup', { x: 20, y: 80 });
      // скрытая «В» в данных стоит последней — «конец» значит после неё
      expect(ids('todo')).toEqual(['b', 'c', 'a']);
    });

    it('бросок на то же место ничего не меняет и не шлёт событие; скрытые карточки не считаются', () => {
      const spy = vi.fn();
      document.addEventListener('rose:kanban:move', spy);
      pointer('pointerdown', { x: 20, y: 10 }, $('a'));
      pointer('pointermove', { x: 20, y: 60 }); // выше середины Б — перед ней, то есть там же
      pointer('pointerup', { x: 20, y: 60 });
      expect(ids('todo')).toEqual(['a', 'b', 'c']);
      expect(spy).not.toHaveBeenCalled();
    });

    it('в пустую колонку', () => {
      pointer('pointerdown', { x: 20, y: 10 }, $('a'));
      pointer('pointermove', { x: 230, y: 40 });
      pointer('pointerup', { x: 230, y: 40 });
      expect(ids('done')).toEqual(['a']);
      expect(counter('todo').textContent).toBe('2');
    });

    it('Escape возвращает карточку и не шлёт событие', () => {
      const spy = vi.fn();
      document.addEventListener('rose:kanban:move', spy);
      pointer('pointerdown', { x: 20, y: 10 }, $('a'));
      pointer('pointermove', { x: 130, y: 10 });
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      );
      expect(ids('todo')).toEqual(['a', 'b', 'c']);
      expect(ids('doing')).toEqual(['d']);
      expect(document.querySelector('[data-ghost]')).toBeNull();
      expect(document.querySelector('[data-placeholder]')).toBeNull();
      expect(counter('todo').textContent).toBe('3');
      expect(spy).not.toHaveBeenCalled();
    });

    it('pointercancel тоже отменяет перенос', () => {
      pointer('pointerdown', { x: 20, y: 10 }, $('a'));
      pointer('pointermove', { x: 130, y: 10 });
      pointer('pointercancel', { x: 130, y: 10 });
      expect(ids('todo')).toEqual(['a', 'b', 'c']);
      expect(document.querySelector('[data-ghost]')).toBeNull();
    });

    it('простое нажатие без сдвига и нажатие на ссылку внутри карточки перенос не начинают', () => {
      pointer('pointerdown', { x: 20, y: 10 }, $('a'));
      pointer('pointerup', { x: 20, y: 10 });
      expect(document.querySelector('[data-ghost]')).toBeNull();

      pointer('pointerdown', { x: 120, y: 10 }, $('link'));
      pointer('pointermove', { x: 230, y: 10 });
      expect(document.querySelector('[data-ghost]')).toBeNull();
      pointer('pointerup', { x: 230, y: 10 });
      expect(ids('doing')).toEqual(['d']);
    });

    it('правая кнопка мыши перенос не начинает', () => {
      $('a').dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          pointerId: 1,
          pointerType: 'mouse',
          button: 2,
          clientX: 20,
          clientY: 10,
        }),
      );
      pointer('pointermove', { x: 130, y: 10 });
      expect(document.querySelector('[data-ghost]')).toBeNull();
    });

    it('снимает обработчики при cleanup и убирает перенос на середине', () => {
      pointer('pointerdown', { x: 20, y: 10 }, $('a'));
      pointer('pointermove', { x: 130, y: 10 });
      cleanup();
      expect(document.querySelector('[data-ghost]')).toBeNull();
      expect(ids('todo')).toEqual(['a', 'b', 'c']);
      pointer('pointerdown', { x: 20, y: 10 }, $('b'));
      pointer('pointermove', { x: 130, y: 10 });
      expect(document.querySelector('[data-ghost]')).toBeNull();
    });
  });

  describe('перенос пальцем', () => {
    it('сначала нужно задержаться: через 250 мс карточка берётся, прокрутка не блокируется до этого', () => {
      vi.useFakeTimers();
      pointer('pointerdown', { x: 20, y: 10, kind: 'touch', id: 7 }, $('a'));
      pointer('pointermove', { x: 20, y: 12, kind: 'touch', id: 7 });
      vi.advanceTimersByTime(200);
      expect(document.querySelector('[data-ghost]')).toBeNull();
      vi.advanceTimersByTime(60);
      expect(document.querySelector('[data-ghost]')).not.toBeNull();

      pointer('pointermove', { x: 230, y: 20, kind: 'touch', id: 7 });
      pointer('pointerup', { x: 230, y: 20, kind: 'touch', id: 7 });
      expect(ids('done')).toEqual(['a']);
    });

    it('палец сдвинулся раньше срока — это прокрутка, перенос не начинается', () => {
      vi.useFakeTimers();
      pointer('pointerdown', { x: 20, y: 10, kind: 'touch' }, $('a'));
      pointer('pointermove', { x: 20, y: 60, kind: 'touch' });
      vi.advanceTimersByTime(500);
      expect(document.querySelector('[data-ghost]')).toBeNull();
      expect(ids('todo')).toEqual(['a', 'b', 'c']);
    });

    it('чужой указатель во время переноса игнорируется', () => {
      vi.useFakeTimers();
      pointer('pointerdown', { x: 20, y: 10, kind: 'touch', id: 1 }, $('a'));
      vi.advanceTimersByTime(300);
      pointer('pointermove', { x: 230, y: 20, kind: 'touch', id: 2 });
      pointer('pointerup', { x: 230, y: 20, kind: 'touch', id: 2 });
      expect(document.querySelector('[data-ghost]')).not.toBeNull();
      pointer('pointerup', { x: 20, y: 10, kind: 'touch', id: 1 });
      expect(ids('todo')).toEqual(['a', 'b', 'c']);
    });

    it('блокирует прокрутку доски только пока карточка в руке', () => {
      vi.useFakeTimers();
      const board = document.querySelector('[data-rose-kanban]')!;
      const move = () => {
        const e = new Event('touchmove', { bubbles: true, cancelable: true });
        board.dispatchEvent(e);
        return e.defaultPrevented;
      };
      expect(move()).toBe(false);
      pointer('pointerdown', { x: 20, y: 10, kind: 'touch' }, $('a'));
      vi.advanceTimersByTime(300);
      expect(move()).toBe(true);
      pointer('pointerup', { x: 20, y: 10, kind: 'touch' });
      expect(move()).toBe(false);
    });
  });

  describe('перенос с клавиатуры', () => {
    it('Пробел берёт, стрелки двигают, Пробел кладёт; шаги озвучиваются', () => {
      const seen: KanbanMoveDetail[] = [];
      document.addEventListener('rose:kanban:move', (e) =>
        seen.push((e as CustomEvent<KanbanMoveDetail>).detail),
      );
      $('a').focus();

      key($('a'), ' ');
      expect($('a').hasAttribute('data-grabbed')).toBe(true);
      expect(live()).toContain('Задача «Задача А» взята');
      expect(live()).toContain('Колонка «Бэклог», позиция 1 из 2'); // скрытая «В» не считается

      key($('a'), 'ArrowDown');
      expect(ids('todo')).toEqual(['b', 'a', 'c']);
      expect(live()).toBe('Колонка «Бэклог», позиция 2 из 2.');

      key($('a'), 'ArrowRight');
      expect(ids('doing')).toEqual(['d', 'a']);
      expect(live()).toBe('Колонка «В работе», позиция 2 из 2.');
      expect(document.activeElement).toBe($('a'));
      expect(seen).toHaveLength(0); // событие — один раз, при броске

      key($('a'), 'Enter');
      expect($('a').hasAttribute('data-grabbed')).toBe(false);
      expect(live()).toContain('перемещена');
      expect(seen).toHaveLength(1);
      expect(seen[0]).toMatchObject({
        from: col('todo'),
        to: col('doing'),
        index: 1,
        fromIndex: 0,
      });
      expect(counter('todo').textContent).toBe('2');
      expect(col('doing').lastElementChild!.lastElementChild!.className).toBe('board-drop');
    });

    it('предупреждает о превышении лимита', () => {
      key($('a'), ' ');
      key($('a'), 'ArrowRight'); // в «В работе»: 2 из 2
      expect(live()).not.toContain('Лимит');
      key($('a'), 'ArrowLeft');
      key($('b'), ' '); // чужая карточка не реагирует на клавиши взятой
      key($('a'), 'ArrowRight');
      key($('a'), ' ');
      key($('b'), ' ');
      key($('b'), 'ArrowRight');
      expect(live()).toContain('Лимит 2 превышен');
      expect(counter('doing').hasAttribute('data-over')).toBe(true);
    });

    it('Escape возвращает карточку на прежнее место без события', () => {
      const spy = vi.fn();
      document.addEventListener('rose:kanban:move', spy);
      key($('b'), ' ');
      key($('b'), 'ArrowRight');
      key($('b'), 'ArrowRight');
      expect(ids('done')).toEqual(['b']);
      key($('b'), 'Escape');
      expect(ids('todo')).toEqual(['a', 'b', 'c']);
      expect(ids('done')).toEqual([]);
      expect($('b').hasAttribute('data-grabbed')).toBe(false);
      expect(live()).toContain('Перенос отменён');
      expect(spy).not.toHaveBeenCalled();
      expect(counter('todo').textContent).toBe('3');
    });

    it('Home и End — в начало и конец колонки; на краю двигаться некуда', () => {
      key($('a'), ' ');
      key($('a'), 'ArrowUp');
      expect(ids('todo')).toEqual(['a', 'b', 'c']);
      key($('a'), 'End');
      expect(ids('todo')).toEqual(['b', 'a', 'c']); // «В» скрыта — «в конце» видимых
      key($('a'), 'Home');
      expect(ids('todo')).toEqual(['a', 'b', 'c']);
      key($('a'), 'ArrowLeft'); // левее первой колонки колонок нет
      expect(ids('todo')).toEqual(['a', 'b', 'c']);
    });

    it('уход фокуса с карточки кладёт её там, где она сейчас', () => {
      const spy = vi.fn();
      document.addEventListener('rose:kanban:move', spy);
      $('a').focus();
      key($('a'), ' ');
      key($('a'), 'ArrowRight');
      $('d').focus();
      expect($('a').hasAttribute('data-grabbed')).toBe(false);
      expect(ids('doing')).toEqual(['a', 'd']);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('клавиши внутри интерактивного элемента карточки не перехватываются', () => {
      key($('link'), ' ');
      expect($('d').hasAttribute('data-grabbed')).toBe(false);
      expect(live()).toBe('');
    });

    it('живая область создаётся один раз и помечена aria-live', () => {
      key($('a'), ' ');
      key($('a'), 'Escape');
      key($('b'), ' ');
      const regions = document.querySelectorAll('[data-rose-kanban-live]');
      expect(regions).toHaveLength(1);
      expect(regions[0]!.getAttribute('aria-live')).toBe('assertive');
    });
  });
});

describe('kanban с анимациями', () => {
  it('не падает, когда браузер умеет animate (happy-dom отдаёт заглушку)', () => {
    mockMatchMedia();
    render(markup);
    stubLayout();
    const cleanup = mountKanban(document);
    expect(() => {
      pointer('pointerdown', { x: 20, y: 10 }, $('a'));
      pointer('pointermove', { x: 130, y: 10 });
      pointer('pointerup', { x: 130, y: 10 });
      moveKanbanCard($('b'), col('done'));
    }).not.toThrow();
    expect(ids('doing')).toEqual(['a', 'd']);
    cleanup();
  });
});
