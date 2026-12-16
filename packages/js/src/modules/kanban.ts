import { combine, delegate, emit, listen, type Cleanup, type Root } from '../core/dom';

/**
 * Канбан-доска: перенос карточек между колонками и внутри колонки.
 *
 *   <div class="board" data-rose-kanban>
 *     <section class="board-column" data-rose-kanban-column="progress" data-rose-kanban-limit="3">
 *       <header class="board-column-header"><h3>В работе</h3><span class="board-column-count">3</span></header>
 *       <div class="board-cards" data-rose-kanban-cards>
 *         <article class="board-card" data-rose-kanban-card tabindex="0">…</article>
 *       </div>
 *     </section>
 *   </div>
 *
 * Мышь и палец — Pointer Events (без HTML5 drag-and-drop, он плохо работает на тач-экранах):
 * карточка «отрывается» и следует за курсором, на месте вставки стоит плейсхолдер. Палец сначала
 * должен задержаться на карточке (так прокрутка доски не конфликтует с переносом).
 * Клавиатура: фокус на карточке, Пробел/Enter — взять, стрелки — переместить (←/→ — в соседнюю
 * колонку, ↑/↓ — вверх и вниз, Home/End — в начало и конец колонки), Пробел/Enter — положить,
 * Escape — вернуть на место. Шаги озвучиваются через aria-live.
 *
 * Счётчик `.board-column-count` пересчитывается сам (первый текстовый узел); `data-over` на нём
 * ставится, когда карточек больше лимита — из `data-rose-kanban-limit` или из `.board-column-limit`.
 * Считаются все карточки колонки, в том числе скрытые фильтром (`hidden`): лимит — про реальную работу.
 *
 * Событие rose:kanban:move (на карточке, всплывает), detail:
 *   { board, card, from, to, index, fromIndex } — from/to — элементы колонок, index — позиция
 *   среди всех карточек колонки назначения. Не срабатывает, если карточка осталась на месте.
 */
export interface KanbanMoveDetail {
  board: HTMLElement;
  card: HTMLElement;
  from: HTMLElement;
  to: HTMLElement;
  index: number;
  fromIndex: number;
}

const BOARD = '[data-rose-kanban]';
const COLUMN = '[data-rose-kanban-column]';
const LIST = '[data-rose-kanban-cards]';
const CARD = '[data-rose-kanban-card]';
/** Подсказка «перетащите сюда» в конце колонки (но не плейсхолдер): карточки встают перед ней. */
const HINT = '.board-drop:not([data-placeholder])';
const COUNT = '.board-column-count';
const LIMIT = '.board-column-limit';
/** Внутри этих элементов перенос не начинаем: у них своё поведение при нажатии. */
const INTERACTIVE = 'a[href], button, input, select, textarea, summary, label, [contenteditable]';

const MOUSE_SLOP = 4; // px, после которых нажатие мышью превращается в перенос
const TOUCH_SLOP = 8; // px: палец сдвинулся раньше срока — это прокрутка, а не перенос
const HOLD = 250; // мс удержания пальцем до начала переноса
const EDGE = 56; // px у края доски/окна, где включается автопрокрутка
const MAX_SCROLL = 18; // px за кадр

/* ── Разметка ── */

const boardOf = (el: Element) => el.closest<HTMLElement>(BOARD);
const columnOf = (el: Element) => el.closest<HTMLElement>(COLUMN);
const listOf = (column: HTMLElement) => column.querySelector<HTMLElement>(LIST) ?? column;
const isEl = (el: Element): el is HTMLElement => el instanceof HTMLElement;

const columnsOf = (board: HTMLElement) =>
  [...board.querySelectorAll<HTMLElement>(COLUMN)].filter((c) => boardOf(c) === board);

const cardsOf = (column: HTMLElement) =>
  [...listOf(column).children].filter((el): el is HTMLElement => isEl(el) && el.matches(CARD));

/** Карточки, которые видит пользователь (без скрытых фильтром). */
const shownOf = (column: HTMLElement) => cardsOf(column).filter((c) => !c.hidden);

const endAnchor = (column: HTMLElement): HTMLElement | null =>
  [...listOf(column).children].filter(isEl).find((el) => el.matches(HINT)) ?? null;

function limitOf(column: HTMLElement): number | null {
  const raw =
    column.dataset.roseKanbanLimit ??
    column.querySelector(LIMIT)?.textContent?.match(/\d+/)?.[0] ??
    '';
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : null;
}

/** Сколько карточек в колонке сейчас: взятая карточка в исходной колонке не в счёт, плейсхолдер — в счёт. */
function countOf(column: HTMLElement): number {
  const list = listOf(column);
  const placeholder = [...list.children].some((el) => el.hasAttribute('data-placeholder'));
  return (
    cardsOf(column).filter((c) => !c.hasAttribute('data-dragging')).length + (placeholder ? 1 : 0)
  );
}

function updateColumn(column: HTMLElement): void {
  const counter = column.querySelector<HTMLElement>(COUNT);
  if (!counter) return;
  const n = countOf(column);
  const first = counter.firstChild;
  if (first?.nodeType === Node.TEXT_NODE) {
    if (first.nodeValue !== String(n)) first.nodeValue = String(n);
  } else {
    counter.prepend(String(n));
  }
  const limit = limitOf(column);
  if (limit !== null) counter.toggleAttribute('data-over', n > limit);
}

function boardsIn(scope: Root | HTMLElement): HTMLElement[] {
  const found = [...scope.querySelectorAll<HTMLElement>(BOARD)];
  return scope instanceof HTMLElement && scope.matches(BOARD) ? [scope, ...found] : found;
}

/**
 * Приводит доски в порядок: `tabindex` у карточек (чтобы их можно было взять с клавиатуры)
 * и счётчики колонок. Вызывайте после того, как добавили, убрали или скрыли карточки скриптом.
 */
export function refreshKanban(scope: Root | HTMLElement = document): void {
  for (const board of boardsIn(scope)) {
    for (const column of columnsOf(board)) {
      for (const card of cardsOf(column)) if (!card.hasAttribute('tabindex')) card.tabIndex = 0;
      updateColumn(column);
    }
  }
}

function nameOf(el: HTMLElement, fallback: string): string {
  const labelled = el.getAttribute('aria-labelledby')?.split(/\s+/)[0];
  const text =
    el.getAttribute('aria-label') ||
    (labelled ? document.getElementById(labelled)?.textContent : '') ||
    el.querySelector('h1, h2, h3, h4, h5, h6')?.textContent ||
    '';
  return (text.trim() || fallback).replace(/\s+/g, ' ');
}

const cardName = (card: HTMLElement) =>
  nameOf(card, (card.textContent ?? '').trim().slice(0, 60)).slice(0, 120);
const columnName = (column: HTMLElement) => nameOf(column, column.dataset.roseKanbanColumn ?? '');

/* ── Живая область для озвучивания ── */

function announce(text: string): void {
  let region = document.querySelector<HTMLElement>('[data-rose-kanban-live]');
  if (!region) {
    region = document.createElement('div');
    region.className = 'sr-only';
    region.setAttribute('data-rose-kanban-live', '');
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'assertive');
    region.setAttribute('aria-atomic', 'true');
    document.body.append(region);
  }
  // Одинаковые подряд сообщения экранный диктор не повторяет — добавим неразрывный пробел.
  region.textContent = region.textContent === text ? `${text} ` : text;
}

/* ── Анимация перестановки (FLIP): соседи плавно съезжают на новые места ── */

const FLIP_ID = 'rose-kanban-flip';
const reducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const canAnimate = () => typeof Element.prototype.animate === 'function' && !reducedMotion();

function flip(columns: Array<HTMLElement | null>, mutate: () => void): void {
  if (!canAnimate()) return mutate();
  const items = [...new Set(columns.filter((c): c is HTMLElement => !!c))].flatMap((column) =>
    [...listOf(column).children].filter(
      (el): el is HTMLElement =>
        isEl(el) &&
        !el.hidden &&
        !el.hasAttribute('data-placeholder') &&
        !el.hasAttribute('data-dragging') &&
        (el.matches(CARD) || el.matches(HINT)),
    ),
  );
  const first = items.map((el) => el.getBoundingClientRect());
  // Предыдущая перестановка ещё идёт: её доводим до конца (положение уже измерено вместе со сдвигом)
  for (const el of items) {
    for (const a of el.getAnimations?.() ?? []) if (a.id === FLIP_ID) a.finish();
  }
  mutate();
  items.forEach((el, i) => {
    const from = first[i];
    if (!from) return;
    const to = el.getBoundingClientRect();
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    if (!dx && !dy) return;
    el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
      id: FLIP_ID,
      duration: 180,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    });
  });
}

/** Ближайший прокручиваемый по вертикали предок (или null — прокручивается окно). */
function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const overflow = getComputedStyle(p).overflowY;
    if ((overflow === 'auto' || overflow === 'scroll') && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

/* ── Общая часть: положить карточку и сообщить об этом ── */

/** Сверяет итог с исходным положением: пересчитывает счётчики и, если карточка сдвинулась, шлёт событие. */
function settle(
  board: HTMLElement,
  card: HTMLElement,
  from: HTMLElement,
  fromIndex: number,
): boolean {
  const to = columnOf(card);
  refreshKanban(board);
  if (!to) return false;
  const index = cardsOf(to).indexOf(card);
  if (to === from && index === fromIndex) return false;
  emit<KanbanMoveDetail>(card, 'kanban:move', { board, card, from, to, index, fromIndex });
  return true;
}

/**
 * Переносит карточку в колонку на позицию `index` (среди всех карточек колонки; по умолчанию — в конец),
 * обновляет счётчики и шлёт `rose:kanban:move`. Возвращает true, если карточка действительно сдвинулась.
 */
export function moveKanbanCard(card: HTMLElement, column: HTMLElement, index?: number): boolean {
  const board = boardOf(column);
  const from = columnOf(card);
  if (!board || !from) return false;
  const fromIndex = cardsOf(from).indexOf(card);
  const others = cardsOf(column).filter((c) => c !== card);
  const before = (index === undefined ? undefined : others[index]) ?? endAnchor(column);
  flip([from, column], () => listOf(column).insertBefore(card, before));
  return settle(board, card, from, fromIndex);
}

/* ── Перенос мышью и пальцем ── */

interface Drag {
  board: HTMLElement;
  card: HTMLElement;
  from: HTMLElement;
  fromIndex: number;
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
  active: boolean;
  timer: ReturnType<typeof setTimeout> | undefined;
  scrollFrame: number;
  ghost: HTMLElement | null;
  placeholder: HTMLElement | null;
  stop: Cleanup;
}

/** Куда бы встала карточка в колонке: перед этим элементом (null — в конец). */
function insertionPoint(column: HTMLElement, y: number, skip: HTMLElement): HTMLElement | null {
  for (const card of shownOf(column)) {
    if (card === skip) continue;
    const r = card.getBoundingClientRect();
    if (y < r.top + r.height / 2) return card;
  }
  return endAnchor(column);
}

function columnAt(board: HTMLElement, x: number): HTMLElement | null {
  let best: HTMLElement | null = null;
  let bestDistance = Infinity;
  for (const column of columnsOf(board)) {
    const r = column.getBoundingClientRect();
    const distance = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
    if (distance < bestDistance) {
      best = column;
      bestDistance = distance;
    }
  }
  return best;
}

/** Первый соседний элемент после плейсхолдера, не считая взятой карточки (она скрыта). */
function nextOf(placeholder: HTMLElement, card: HTMLElement): Element | null {
  const next = placeholder.nextElementSibling;
  return next === card ? card.nextElementSibling : next;
}

function land(ghost: HTMLElement, card: HTMLElement): void {
  const rect = card.getBoundingClientRect();
  const done = () => {
    ghost.remove();
    card.style.removeProperty('visibility');
  };
  if (!canAnimate() || (!rect.width && !rect.height)) return done();
  // Пока «оторванная» копия подлетает к месту, настоящая карточка не видна
  card.style.visibility = 'hidden';
  const animation = ghost.animate(
    [
      { transform: ghost.style.transform, rotate: '2deg', scale: '1.02' },
      { transform: `translate3d(${rect.left}px, ${rect.top}px, 0)`, rotate: '0deg', scale: '1' },
    ],
    { duration: 170, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' },
  );
  animation.onfinish = done;
  animation.oncancel = done;
  setTimeout(done, 500); // на случай, если анимацию остановили (вкладка в фоне)
}

/* ── Клавиатура ── */

interface Grab {
  board: HTMLElement;
  card: HTMLElement;
  from: HTMLElement;
  fromIndex: number;
  /** Идёт перестановка узла: фокус на миг теряется, это не «ушли с карточки». */
  moving: boolean;
}

function position(card: HTMLElement): string {
  const column = columnOf(card);
  if (!column) return '';
  const shown = shownOf(column);
  const limit = limitOf(column);
  const total = countOf(column);
  const over = limit !== null && total > limit ? ` Лимит ${limit} превышен.` : '';
  return `Колонка «${columnName(column)}», позиция ${shown.indexOf(card) + 1} из ${shown.length}.${over}`;
}

export function mountKanban(root: Root): Cleanup {
  let drag: Drag | null = null;
  let grab: Grab | null = null;
  const guarded = new Set<HTMLElement>();

  /**
   * Пока карточка «в руке», страница не должна прокручиваться под пальцем. Слушатель с passive:false
   * вешаем на сами доски заранее — если подписаться уже после касания, iOS и Chrome его не учтут.
   */
  const blockScroll = (event: Event) => {
    if (drag?.active && event.cancelable) event.preventDefault();
  };
  const guard = (board: HTMLElement) => {
    if (guarded.has(board)) return;
    guarded.add(board);
    board.addEventListener('touchmove', blockScroll, { passive: false });
  };

  refreshKanban(root);
  boardsIn(root).forEach(guard);

  /* Мышь и палец */

  const retarget = (d: Drag) => {
    if (!d.placeholder) return;
    const column = columnAt(d.board, d.x);
    if (!column) return;
    const before = insertionPoint(column, d.y, d.card);
    const list = listOf(column);
    const placeholder = d.placeholder;
    if (placeholder.parentElement !== list || nextOf(placeholder, d.card) !== before) {
      flip([columnOf(placeholder), column], () => list.insertBefore(placeholder, before));
    }
    for (const c of columnsOf(d.board)) {
      if (c === column) c.setAttribute('data-dragover', '');
      else c.removeAttribute('data-dragover');
    }
    refreshKanban(d.board);
  };

  const render = (d: Drag) => {
    d.ghost!.style.transform = `translate3d(${d.x - d.offsetX}px, ${d.y - d.offsetY}px, 0)`;
    retarget(d);
  };

  /** Автопрокрутка: доска — по горизонтали, страница — по вертикали, когда карточку подвели к краю. */
  const autoscroll = (d: Drag) => {
    d.scrollFrame = 0;
    if (drag !== d || !d.active) return;
    const rect = d.board.getBoundingClientRect();
    let moved = false;
    if (rect.width || rect.height) {
      const speed = (depth: number) => Math.ceil(Math.min(1, depth / EDGE) * MAX_SCROLL);
      const left = Math.max(rect.left, 0);
      const right = Math.min(rect.right, window.innerWidth);
      let dx = 0;
      if (d.x < left + EDGE) dx = -speed(left + EDGE - d.x);
      else if (d.x > right - EDGE) dx = speed(d.x - (right - EDGE));
      if (dx) {
        const was = d.board.scrollLeft;
        d.board.scrollLeft += dx;
        moved ||= d.board.scrollLeft !== was;
      }
      let dy = 0;
      if (d.y < EDGE) dy = -speed(EDGE - d.y);
      else if (d.y > window.innerHeight - EDGE) dy = speed(d.y - (window.innerHeight - EDGE));
      if (dy) {
        const scroller = scrollParent(d.board);
        if (scroller) {
          const was = scroller.scrollTop;
          scroller.scrollTop += dy;
          moved ||= scroller.scrollTop !== was;
        } else {
          const was = window.scrollY;
          window.scrollBy(0, dy);
          moved ||= window.scrollY !== was;
        }
      }
    }
    if (moved) render(d);
    d.scrollFrame = requestAnimationFrame(() => autoscroll(d));
  };

  const begin = (d: Drag) => {
    clearTimeout(d.timer);
    d.timer = undefined;
    d.active = true;
    const { card } = d;
    const rect = card.getBoundingClientRect();
    d.offsetX = d.x - rect.left;
    d.offsetY = d.y - rect.top;

    // «Оторванная» копия следует за курсором; сама карточка прячется, на её месте — плейсхолдер
    const ghost = card.cloneNode(true) as HTMLElement;
    ghost.removeAttribute('id');
    ghost.removeAttribute('tabindex');
    ghost.removeAttribute('data-rose-kanban-card');
    for (const el of ghost.querySelectorAll('[id]')) el.removeAttribute('id');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.setAttribute('data-ghost', '');
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    document.body.append(ghost);
    ghost.getBoundingClientRect(); // зафиксировать исходное состояние, чтобы «подъём» анимировался
    ghost.setAttribute('data-lifted', '');

    const placeholder = document.createElement('div');
    placeholder.className = 'board-drop';
    placeholder.setAttribute('data-placeholder', '');
    placeholder.setAttribute('aria-hidden', 'true');
    placeholder.style.height = `${rect.height}px`;
    card.before(placeholder);

    d.ghost = ghost;
    d.placeholder = placeholder;
    card.setAttribute('data-dragging', '');
    d.board.setAttribute('data-dragging', '');
    document.documentElement.setAttribute('data-rose-kanban-dragging', '');
    try {
      d.board.setPointerCapture(d.pointerId);
    } catch {
      // указатель уже отпущен — ничего страшного
    }
    window.getSelection()?.removeAllRanges();
    render(d);
    d.scrollFrame = requestAnimationFrame(() => autoscroll(d));
  };

  const finish = (d: Drag, commit: boolean) => {
    d.stop();
    clearTimeout(d.timer);
    cancelAnimationFrame(d.scrollFrame);
    if (drag === d) drag = null;
    if (!d.active) return;

    const { card, ghost, placeholder } = d;
    try {
      d.board.releasePointerCapture(d.pointerId);
    } catch {
      // уже отпущен
    }
    document.documentElement.removeAttribute('data-rose-kanban-dragging');
    d.board.removeAttribute('data-dragging');
    for (const c of columnsOf(d.board)) c.removeAttribute('data-dragover');

    const target = commit && placeholder ? columnOf(placeholder) : null;
    flip([d.from, target, placeholder ? columnOf(placeholder) : null], () => {
      if (target && placeholder) placeholder.replaceWith(card);
      else placeholder?.remove();
      card.removeAttribute('data-dragging');
    });
    if (ghost) land(ghost, card);
    settle(d.board, card, d.from, d.fromIndex);
  };

  const onPointerMove = (event: Event) => {
    const e = event as PointerEvent;
    const d = drag;
    if (!d || e.pointerId !== d.pointerId) return;
    d.x = e.clientX;
    d.y = e.clientY;
    if (!d.active) {
      const moved = Math.hypot(d.x - d.startX, d.y - d.startY);
      if (d.pointerType === 'touch') {
        if (moved > TOUCH_SLOP) finish(d, false); // палец поехал раньше срока — это прокрутка
        return;
      }
      if (moved < MOUSE_SLOP) return;
      begin(d);
      return;
    }
    render(d);
  };

  const onPointerUp = (event: Event) => {
    if (drag && (event as PointerEvent).pointerId === drag.pointerId) finish(drag, true);
  };

  const onPointerCancel = (event: Event) => {
    if (drag && (event as PointerEvent).pointerId === drag.pointerId) finish(drag, false);
  };

  const onDragKey = (event: Event) => {
    if (drag && (event as KeyboardEvent).key === 'Escape') {
      event.preventDefault();
      finish(drag, false);
    }
  };

  const onPointerDown = (event: PointerEvent, card: HTMLElement) => {
    if (drag || grab || card.hidden) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const inner = (event.target as Element).closest(INTERACTIVE);
    if (inner && inner !== card && card.contains(inner)) return;
    const board = boardOf(card);
    const from = columnOf(card);
    if (!board || !from) return;

    const d: Drag = {
      board,
      card,
      from,
      fromIndex: cardsOf(from).indexOf(card),
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      offsetX: 0,
      offsetY: 0,
      active: false,
      timer: undefined,
      scrollFrame: 0,
      ghost: null,
      placeholder: null,
      stop: () => {},
    };
    d.stop = combine([
      listen(document, 'pointermove', onPointerMove),
      listen(document, 'pointerup', onPointerUp),
      listen(document, 'pointercancel', onPointerCancel),
      listen(document, 'keydown', onDragKey),
      // Пока карточка нажата, текст не выделяем и контекстное меню (долгое нажатие) не показываем
      listen(document, 'selectstart', (e) => e.preventDefault()),
      listen(document, 'contextmenu', (e) => {
        if (d.pointerType === 'touch') e.preventDefault();
      }),
    ]);
    drag = d;
    if (event.pointerType === 'touch') {
      guard(board);
      d.timer = setTimeout(() => {
        if (drag === d && !d.active) begin(d);
      }, HOLD);
    }
  };

  /* Клавиатура */

  const endGrab = (commit: boolean) => {
    const g = grab;
    if (!g) return;
    grab = null;
    g.card.removeAttribute('data-grabbed');
    if (!commit) {
      const others = cardsOf(g.from).filter((c) => c !== g.card);
      const before = others[g.fromIndex] ?? endAnchor(g.from);
      flip([columnOf(g.card), g.from], () => listOf(g.from).insertBefore(g.card, before));
      g.card.focus({ preventScroll: true });
    }
    const moved = settle(g.board, g.card, g.from, g.fromIndex);
    const title = `Задача «${cardName(g.card)}»`;
    if (!commit) announce(`Перенос отменён. ${title} на прежнем месте. ${position(g.card)}`);
    else if (moved) announce(`${title} перемещена. ${position(g.card)}`);
    else announce(`${title} положена на место. ${position(g.card)}`);
  };

  /** Переставляет карточку на один шаг; возвращает false, если двигаться некуда. */
  const step = (g: Grab, key: string): boolean => {
    const { card, board } = g;
    const column = columnOf(card);
    if (!column) return false;
    const shown = shownOf(column);
    const i = shown.indexOf(card);
    let target = column;
    let before: HTMLElement | null;

    if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'Home' || key === 'End') {
      const j =
        key === 'ArrowUp'
          ? i - 1
          : key === 'ArrowDown'
            ? i + 1
            : key === 'Home'
              ? 0
              : shown.length - 1;
      if (j < 0 || j >= shown.length || j === i) return false;
      const neighbour = shown[j]!;
      before = j > i ? (neighbour.nextElementSibling as HTMLElement | null) : neighbour;
    } else {
      const columns = columnsOf(board);
      const k = columns.indexOf(column) + (key === 'ArrowRight' ? 1 : -1);
      const next = columns[k];
      if (!next) return false;
      target = next;
      const others = shownOf(next).filter((c) => c !== card);
      before = others[Math.min(i, others.length)] ?? endAnchor(next);
    }
    g.moving = true;
    flip([column, target], () => listOf(target).insertBefore(card, before));
    refreshKanban(board);
    card.focus({ preventScroll: true });
    card.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    g.moving = false;
    return true;
  };

  const onKeydown = (event: KeyboardEvent, card: HTMLElement) => {
    if (event.target !== card || drag?.active) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key;
    const isToggle = key === ' ' || key === 'Enter';

    if (!grab) {
      const board = boardOf(card);
      const from = columnOf(card);
      if (!isToggle || !board || !from || event.repeat) return;
      event.preventDefault();
      grab = { board, card, from, fromIndex: cardsOf(from).indexOf(card), moving: false };
      card.setAttribute('data-grabbed', '');
      announce(
        `Задача «${cardName(card)}» взята. ${position(card)} Стрелки — переместить, Пробел — положить, Escape — отменить.`,
      );
      return;
    }
    if (grab.card !== card) return;

    if (isToggle) {
      event.preventDefault();
      endGrab(true);
    } else if (key === 'Escape') {
      event.preventDefault();
      endGrab(false);
    } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) {
      event.preventDefault();
      step(grab, key);
      announce(position(card));
    }
  };

  return combine([
    delegate(root, 'pointerdown', CARD, onPointerDown),
    delegate(root, 'keydown', CARD, onKeydown),
    // Ушли с карточки (Tab, клик в сторону) — кладём там, где она сейчас
    delegate(root, 'focusout', CARD, (event, card) => {
      if (grab && grab.card === card && !grab.moving && event.relatedTarget !== card) endGrab(true);
    }),
    () => {
      if (drag) finish(drag, false);
      if (grab) endGrab(false);
      for (const board of guarded) board.removeEventListener('touchmove', blockScroll);
      guarded.clear();
    },
  ]);
}
