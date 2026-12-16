/**
 * Страница «Задачи»: то, что относится к самой странице, а не к библиотеке.
 * Перенос карточек, счётчики колонок и лимиты — модуль kanban из @rose-ui/js (data-rose-kanban*);
 * здесь — фильтры и поиск, сортировка, создание задачи из модального окна, виды «Список» / «Таймлайн»
 * и левая панель: проекты (у каждого своя доска) и быстрые фильтры «Мои».
 *
 * Источник правды — карточки на доске: фильтры скрывают их атрибутом hidden, сортировка переставляет,
 * а списки и таймлайн каждый раз строятся заново из карточек. Данные карточки — в data-атрибутах:
 *   data-assignee="anna dmitry" (пусто — не назначена), data-start / data-due / data-closed (ГГГГ-ММ-ДД),
 *   data-priority="low|normal|high|urgent", data-overdue, data-done.
 */
import { icon, type IconName } from '@rose-ui/icons';
import { refreshKanban, toast, type KanbanMoveDetail } from '@rose-ui/js';

/** «Сегодня» в демо зафиксировано: даты задач и просрочка не «уплывают» со временем. */
const TODAY = '2026-12-16';
/** Текущий пользователь (в шапке — «Иван П.»): по нему работает фильтр «Мои». */
const ME = 'ivan';

const PEOPLE: Record<string, { name: string; initials: string; tone: string }> = {
  ivan: {
    name: 'Иван Петров',
    initials: 'ИП',
    tone: 'bg-(--rose-neutral-solid) text-(--rose-neutral-on)',
  },
  anna: { name: 'Анна Ковалёва', initials: 'АК', tone: '' },
  dmitry: {
    name: 'Дмитрий Орлов',
    initials: 'ДО',
    tone: 'bg-(--rose-success-soft) text-(--rose-success-soft-fg)',
  },
  elena: {
    name: 'Елена Белова',
    initials: 'ЕБ',
    tone: 'bg-(--rose-info-soft) text-(--rose-info-soft-fg)',
  },
  mikhail: {
    name: 'Михаил Смирнов',
    initials: 'МС',
    tone: 'bg-(--rose-warning-soft) text-(--rose-warning-soft-fg)',
  },
  alexey: { name: 'Алексей Соколов', initials: 'АС', tone: 'bg-surface-3 text-fg-muted' },
  vera: {
    name: 'Вера Крылова',
    initials: 'ВК',
    tone: 'bg-(--rose-danger-soft) text-(--rose-danger-soft-fg)',
  },
};
const UNASSIGNED_AVATAR =
  'avatar avatar-sm border border-dashed border-(--color-line-strong) bg-transparent text-fg-subtle';

type ColumnKey = 'backlog' | 'progress' | 'review' | 'done';
interface Seed {
  title: string;
  column: ColumnKey;
  /** Исполнители через пробел (ключи PEOPLE); пусто — не назначена. */
  assignee: string;
  priority?: string;
  start?: string;
  due?: string;
  /** Метки: [текст, тон]. */
  labels?: Array<[string, string]>;
}

/**
 * Проекты левой панели. У «Сайта 2.0» доска лежит в разметке страницы, у остальных задачи собираются
 * из этих данных при первом открытии. Карточки проекта хранятся вне доски, пока он не открыт.
 */
const PROJECTS: Record<string, { name: string; progress: number; tasks: Seed[] }> = {
  site: { name: 'Сайт 2.0', progress: 62, tasks: [] },
  mobile: {
    name: 'Мобильное приложение',
    progress: 48,
    tasks: [
      {
        title: 'Экран оформления заказа в iOS',
        column: 'backlog',
        assignee: 'dmitry',
        start: '2026-12-18',
        due: '2026-12-26',
        labels: [['iOS', 'info']],
      },
      {
        title: 'Push-уведомления о статусе заказа',
        column: 'backlog',
        assignee: '',
        labels: [['Бэкенд', 'neutral']],
      },
      {
        title: 'Онбординг: три экрана приветствия',
        column: 'progress',
        assignee: 'elena',
        priority: 'high',
        start: '2026-12-10',
        due: '2026-12-19',
        labels: [['Дизайн', 'success']],
      },
      {
        title: 'Оффлайн-режим каталога',
        column: 'progress',
        assignee: 'mikhail',
        start: '2026-12-08',
        due: '2026-12-24',
        labels: [['Android', 'warning']],
      },
      {
        title: 'Исправить вылет при смене темы',
        column: 'review',
        assignee: 'ivan anna',
        priority: 'urgent',
        start: '2026-12-09',
        due: '2026-12-15',
        labels: [['Баг', 'danger']],
      },
      {
        title: 'Обновить иконку приложения',
        column: 'done',
        assignee: 'elena',
        start: '2026-12-02',
        due: '2026-12-09',
        labels: [['Дизайн', 'success']],
      },
    ],
  },
  integrations: {
    name: 'Интеграции',
    progress: 75,
    tasks: [
      {
        title: 'Интеграция со службой доставки',
        column: 'backlog',
        assignee: '',
        labels: [['Интеграции', 'warning']],
      },
      {
        title: 'Выгрузка заказов в 1С',
        column: 'progress',
        assignee: 'mikhail',
        priority: 'high',
        start: '2026-12-07',
        due: '2026-12-22',
        labels: [['Интеграции', 'warning']],
      },
      {
        title: 'Вебхуки оплаты: подпись запросов',
        column: 'review',
        assignee: 'ivan',
        start: '2026-12-11',
        due: '2026-12-17',
        labels: [['Безопасность', 'danger']],
      },
      {
        title: 'Подключить СДЭК',
        column: 'done',
        assignee: 'dmitry',
        start: '2026-12-01',
        due: '2026-12-08',
        labels: [['Интеграции', 'warning']],
      },
    ],
  },
  internal: {
    name: 'Внутренние',
    progress: 33,
    tasks: [
      {
        title: 'Обновить регламент поддержки',
        column: 'backlog',
        assignee: 'vera',
        start: '2026-12-14',
        due: '2026-12-25',
        labels: [['Процессы', 'neutral']],
      },
      {
        title: 'Настроить резервное копирование',
        column: 'progress',
        assignee: 'ivan',
        priority: 'urgent',
        start: '2026-12-05',
        due: '2026-12-15',
        labels: [['Инфраструктура', 'info']],
      },
      {
        title: 'Подготовить отчёт по спринту 23',
        column: 'done',
        assignee: 'anna',
        start: '2026-11-27',
        due: '2026-12-02',
        labels: [['Отчёты', 'success']],
      },
    ],
  },
};

const PRIORITY_RANK: Record<string, number> = { urgent: 3, high: 2, normal: 1, low: 0 };
const PRIORITY_LABEL: Record<string, string> = { urgent: 'Срочный', high: 'Высокий' };
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const MONTHS_FULL = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

type Filter = 'all' | 'mine' | 'overdue' | 'unassigned';
type SortKey = 'due' | 'priority' | 'assignee';
type View = 'board' | 'list' | 'timeline';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector);
const board = $('#view-board');
const listView = $('#view-list');
const timelineView = $('#view-timeline');
const emptyView = $('#board-empty');
const statusLine = $('#board-status');
const searchInput = $<HTMLInputElement>('#board-search');
const dialog = $<HTMLDialogElement>('#new-task');
const form = dialog?.querySelector('form');

if (board && listView && timelineView && emptyView && dialog && form) init(board);

function init(board: HTMLElement) {
  let filter: Filter = 'all';
  let query = '';
  let sort: SortKey | null = null;
  let view: View = 'board';

  const columns = () => [...board.querySelectorAll<HTMLElement>('[data-rose-kanban-column]')];
  const cards = () => [...board.querySelectorAll<HTMLElement>('[data-rose-kanban-card]')];
  const columnCards = (column: HTMLElement) => [
    ...column.querySelectorAll<HTMLElement>('[data-rose-kanban-card]'),
  ];

  /* ── Данные карточки ── */

  const peopleOf = (card: HTMLElement) =>
    (card.dataset.assignee ?? '').split(/\s+/).filter(Boolean);
  const titleOf = (card: HTMLElement) =>
    card.querySelector('.board-card-title')?.textContent?.trim() ?? '';
  const norm = (text: string) => text.toLowerCase().replaceAll('ё', 'е');

  function haystack(card: HTMLElement): string {
    const labels = [...card.querySelectorAll('.board-label')].map((l) => l.textContent);
    const names = peopleOf(card).map((id) => PEOPLE[id]?.name);
    return norm(
      [
        titleOf(card),
        card.querySelector('.board-card-text')?.textContent,
        ...labels,
        ...names,
      ].join(' '),
    );
  }

  function matches(card: HTMLElement): boolean {
    const people = peopleOf(card);
    if (filter === 'mine' && !people.includes(ME)) return false;
    if (filter === 'overdue' && !card.hasAttribute('data-overdue')) return false;
    if (filter === 'unassigned' && people.length) return false;
    const text = haystack(card);
    return norm(query)
      .split(/\s+/)
      .filter(Boolean)
      .every((word) => text.includes(word));
  }

  /* ── Даты ── */

  const day = (iso: string) =>
    Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86_400_000;
  const dayToIso = (n: number) => new Date(n * 86_400_000).toISOString().slice(0, 10);
  const shortDate = (iso: string) => `${+iso.slice(8, 10)} ${MONTHS[+iso.slice(5, 7) - 1]}`;

  function plural(n: number, forms: [string, string, string]): string {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
    return forms[2];
  }

  const esc = (text: string) =>
    text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

  /** Как показывать срок карточки: значок, подпись и оформление (просрочена, готова). */
  function dueView(card: HTMLElement): { cls: string; icon: IconName; text: string } {
    const { due, closed } = card.dataset;
    if (card.hasAttribute('data-done')) {
      return {
        cls: 'text-(--rose-success-soft-fg)',
        icon: 'circle-check',
        text: shortDate(closed ?? due ?? TODAY),
      };
    }
    if (!due) return { cls: '', icon: 'hourglass', text: 'Без срока' };
    if (due < TODAY) {
      const days = day(TODAY) - day(due);
      return {
        cls: 'font-medium text-(--rose-danger-soft-fg)',
        icon: 'clock',
        text: `Просрочено на ${days} ${plural(days, ['день', 'дня', 'дней'])}`,
      };
    }
    return { cls: '', icon: 'calendar', text: shortDate(due) };
  }

  /** Пересчитывает «просрочена» и подпись срока — после переноса в «Готово» и обратно, после создания. */
  function syncDue(card: HTMLElement) {
    const done = card.hasAttribute('data-done');
    const overdue = !done && !!card.dataset.due && card.dataset.due < TODAY;
    card.toggleAttribute('data-overdue', overdue);
    const slot = card.querySelector<HTMLElement>('[data-card-due]');
    if (!slot) return;
    const v = dueView(card);
    slot.className = v.cls;
    slot.innerHTML = `${icon(v.icon)}${esc(v.text)}`;
  }

  /* ── Счётчики на странице ── */

  function updateTotals() {
    const all = cards();
    const total = all.length;
    for (const el of document.querySelectorAll('[data-board-total]')) {
      el.textContent = `${total} ${plural(total, ['задача', 'задачи', 'задач'])}`;
    }
    for (const el of document.querySelectorAll('[data-board-count]'))
      el.textContent = String(total);
    const set = (key: string, n: number) => {
      for (const el of document.querySelectorAll(`[data-filter-count="${key}"]`))
        el.textContent = String(n);
    };
    set('all', total);
    set('overdue', all.filter((c) => c.hasAttribute('data-overdue')).length);
    syncNav();
  }

  const announce = (text: string) => {
    if (statusLine) statusLine.textContent = statusLine.textContent === text ? `${text} ` : text;
  };

  /* ── Фильтры, поиск, виды ── */

  function applyFilters(announceResult = true) {
    for (const card of cards()) card.hidden = !matches(card);
    refreshKanban(board);
    render();
    if (announceResult) {
      const total = cards().length;
      const shown = total - cards().filter((c) => c.hidden).length;
      announce(
        shown === total
          ? `Показаны все задачи: ${total}.`
          : `Показано ${shown} из ${total} ${plural(total, ['задачи', 'задач', 'задач'])}.`,
      );
    }
  }

  /**
   * Показывает выбранный вид (или «ничего не найдено») и перестраивает список/таймлайн.
   * fresh — вид только что открыли: шкалу таймлайна выравниваем по «сегодня».
   */
  function render(fresh = false) {
    const empty = cards().every((c) => c.hidden);
    board!.hidden = empty || view !== 'board';
    listView!.hidden = empty || view !== 'list';
    timelineView!.hidden = empty || view !== 'timeline';
    emptyView!.hidden = !empty;
    if (!empty && view === 'list') renderList();
    if (!empty && view === 'timeline') renderTimeline(fresh);
  }

  /* ── Сортировка ── */

  const dueRank = (card: HTMLElement) => (card.dataset.due ? day(card.dataset.due) : Infinity);
  const nameRank = (card: HTMLElement) => PEOPLE[peopleOf(card)[0] ?? '']?.name ?? '￿';
  const comparators: Record<SortKey, (a: HTMLElement, b: HTMLElement) => number> = {
    due: (a, b) => dueRank(a) - dueRank(b) || 0,
    priority: (a, b) =>
      (PRIORITY_RANK[b.dataset.priority ?? 'normal'] ?? 1) -
      (PRIORITY_RANK[a.dataset.priority ?? 'normal'] ?? 1),
    assignee: (a, b) => nameRank(a).localeCompare(nameRank(b), 'ru'),
  };

  /** Плавная перестановка: карточки съезжают на новые места (FLIP). */
  function animateReorder(mutate: () => void) {
    const all = cards().filter((c) => !c.hidden);
    const first = all.map((c) => c.getBoundingClientRect());
    mutate();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    all.forEach((card, i) => {
      const from = first[i]!;
      const to = card.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (dx || dy) {
        card.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
          duration: 220,
          easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
        });
      }
    });
  }

  function sortColumn(column: HTMLElement, key: SortKey) {
    const list = column.querySelector<HTMLElement>('[data-rose-kanban-cards]');
    if (!list) return;
    const hint = list.querySelector('.board-drop:not([data-placeholder])');
    // sort() устойчив: одинаковые по ключу карточки остаются в прежнем порядке
    for (const card of columnCards(column).sort(comparators[key])) list.insertBefore(card, hint);
  }

  function setSort(key: SortKey | null) {
    sort = key;
    for (const item of document.querySelectorAll<HTMLElement>('[data-sort]')) {
      item.setAttribute('aria-checked', String(item.dataset.sort === key));
    }
  }

  /* ── Создание задачи ── */

  function buildCard(task: {
    title: string;
    assignee: string;
    priority: string;
    due: string;
    done: boolean;
    /** Дата начала и закрытия; по умолчанию — «сегодня» (задача создана только что). */
    start?: string;
    closed?: string;
    labels?: Array<[string, string]>;
  }): HTMLElement {
    const card = document.createElement('article');
    card.className = 'board-card';
    card.setAttribute('data-rose-kanban-card', '');
    card.tabIndex = 0;
    card.dataset.assignee = task.assignee;
    card.dataset.start = task.start ?? TODAY;
    card.dataset.priority = task.priority;
    if (task.due) card.dataset.due = task.due;
    if (task.done) {
      card.dataset.done = '';
      card.dataset.closed = task.closed ?? TODAY;
    }

    const tags = (task.labels ?? []).map(
      ([text, tone]) => `<span class="board-label tone-${tone}">${esc(text)}</span>`,
    );
    if (PRIORITY_LABEL[task.priority]) {
      tags.push(
        `<span class="board-label tone-${task.priority === 'urgent' ? 'danger' : 'warning'}">${icon('flag')}${PRIORITY_LABEL[task.priority]}</span>`,
      );
    }
    if (tags.length) {
      const labels = document.createElement('div');
      labels.className = 'board-labels';
      labels.innerHTML = tags.join('');
      card.append(labels);
    }

    const title = document.createElement('h4');
    title.className = 'board-card-title';
    title.textContent = task.title;

    const ids = task.assignee.split(/\s+/).filter((id) => PEOPLE[id]);
    const avatar = ids.length
      ? ids
          .map((id) => {
            const person = PEOPLE[id]!;
            return `<span class="avatar avatar-sm ${person.tone}" title="${esc(person.name)}">${person.initials}</span>`;
          })
          .join('')
      : `<span class="${UNASSIGNED_AVATAR}" title="Не назначена" data-unassigned>${icon('user', { class: 'size-3.5' })}</span>`;
    const meta = document.createElement('div');
    meta.className = 'board-card-meta';
    meta.innerHTML = `<span data-card-due></span><div class="avatar-group">${avatar}</div>`;

    card.append(title, meta);
    syncDue(card);
    return card;
  }

  function createTask(data: FormData) {
    const title = String(data.get('title') ?? '').trim();
    const column = columns().find((c) => c.dataset.roseKanbanColumn === data.get('column'));
    const list = column?.querySelector<HTMLElement>('[data-rose-kanban-cards]');
    if (!title || !column || !list) return;

    const card = buildCard({
      title,
      assignee: String(data.get('assignee') ?? ''),
      priority: String(data.get('priority') ?? 'normal'),
      due: String(data.get('due') ?? ''),
      done: column.dataset.roseKanbanColumn === 'done',
    });
    list.insertBefore(card, list.querySelector('.board-drop'));
    if (sort) sortColumn(column, sort);
    updateTotals();
    applyFilters(false);

    const name = column.querySelector('h3')?.textContent?.trim() ?? '';
    const hidden = card.hidden;
    toast({
      title: 'Задача создана',
      text: hidden
        ? `«${title}» добавлена в «${name}», но скрыта текущим фильтром.`
        : `«${title}» добавлена в «${name}».`,
      tone: 'success',
      action: hidden ? { label: 'Показать все', onClick: resetFilters } : undefined,
    });
    announce(`Задача «${title}» создана в колонке «${name}».`);
    if (!hidden && view === 'board') {
      card.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      card.animate?.(
        [
          { opacity: 0, transform: 'scale(0.94)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      );
    }
  }

  function resetFilters() {
    const wasAll = filter === 'all';
    query = '';
    if (searchInput) searchInput.value = '';
    // Через клик: вкладками управляет модуль tabs (aria-selected, tabindex), он же сообщит об изменении
    $<HTMLElement>('[data-filter="all"]')?.click();
    if (wasAll) applyFilters();
  }

  /* ── Вид «Список» ── */

  /** Колонки с видимыми карточками: тон точки, название и сами карточки. */
  function groups() {
    return columns()
      .map((column) => ({
        column,
        name: column.querySelector('h3')?.textContent?.trim() ?? '',
        tone:
          [...(column.querySelector('.board-column-dot')?.classList ?? [])].find((c) =>
            c.startsWith('tone-'),
          ) ?? 'tone-neutral',
        cards: columnCards(column).filter((c) => !c.hidden),
      }))
      .filter((g) => g.cards.length);
  }

  const avatarsOf = (card: HTMLElement) => card.querySelector('.avatar-group')?.outerHTML ?? '';

  function renderList() {
    const rows = groups()
      .map(({ name, tone, cards: items, column }) => {
        const head = `<tr><th colspan="4" scope="colgroup" class="bg-surface-2 font-semibold"><span class="inline-flex items-center gap-2"><span class="task-dot ${tone}"></span>${esc(name)}<span class="font-normal text-fg-subtle">${columnCards(column).length}</span></span></th></tr>`;
        const body = items
          .map((card) => {
            const due = dueView(card);
            const labels = card.querySelector('.board-labels')?.outerHTML ?? '';
            const progress = card.querySelector('.board-progress');
            const count = progress?.querySelector('.numeric')?.textContent ?? '';
            const bar = progress?.querySelector('.progress')?.outerHTML ?? '';
            const names = peopleOf(card)
              .map((id) => PEOPLE[id]?.name.split(' ')[0])
              .join(', ');
            const dueHtml = `<span class="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-fg-muted ${due.cls}">${icon(due.icon, { class: 'size-3.5' })}${esc(due.text)}</span>`;
            // В узкой таблице исполнитель и срок уходят под название — отдельные столбцы не помещаются
            return `<tr>
              <td class="w-full max-w-0">
                <p class="cell-title @min-[36rem]:truncate">${esc(titleOf(card))}</p>
                ${labels ? `<div class="mt-1">${labels}</div>` : ''}
                <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 @min-[36rem]:hidden">${avatarsOf(card)}${dueHtml}</div>
              </td>
              <td class="hidden @min-[36rem]:table-cell"><div class="cell-user">${avatarsOf(card)}<span class="hidden whitespace-nowrap text-fg-muted @min-[44rem]:inline">${esc(names || 'Не назначена')}</span></div></td>
              <td class="hidden whitespace-nowrap @min-[36rem]:table-cell">${dueHtml}</td>
              <td class="hidden @min-[52rem]:table-cell">${bar ? `<div class="flex w-36 items-center gap-2"><div class="min-w-0 flex-1">${bar}</div><span class="numeric text-xs text-fg-muted">${esc(count)}</span></div>` : '<span class="text-fg-subtle">—</span>'}</td>
            </tr>`;
          })
          .join('');
        return `<tbody>${head}${body}</tbody>`;
      })
      .join('');

    listView!.innerHTML = `<div class="table-wrap @container">
      <table class="table [--cell-px:0.875rem]">
        <caption class="sr-only">Задачи спринта по статусам</caption>
        <thead><tr>
          <th>Задача</th><th class="hidden @min-[36rem]:table-cell">Исполнитель</th><th class="hidden @min-[36rem]:table-cell">Срок</th>
          <th class="hidden @min-[52rem]:table-cell">Чек-лист</th>
        </tr></thead>
        ${rows}
      </table>
    </div>`;
  }

  /* ── Вид «Таймлайн» ── */

  function renderTimeline(fresh: boolean) {
    const items = groups();
    const all = items.flatMap((g) => g.cards);
    // Шкала — декабрь, при необходимости шире; но не больше четырёх месяцев, чтобы схема не растягивалась
    const base = day('2026-12-01');
    const dates = all.flatMap((c) =>
      [c.dataset.start, c.dataset.due].filter(Boolean).map((d) => day(d!)),
    );
    const first = Math.min(base, day(TODAY), ...dates);
    const last = Math.min(Math.max(base + 30, ...dates), first + 120);
    const days = last - first + 1;
    const col = (iso: string) => Math.min(Math.max(day(iso), first), last) - first + 1;

    const header = Array.from({ length: days }, (_, i) => {
      const iso = dayToIso(first + i);
      const dow = new Date((first + i) * 86_400_000).getUTCDay();
      const month =
        i === 0 || iso.endsWith('-01')
          ? `<span class="gantt-month">${MONTHS[+iso.slice(5, 7) - 1]}</span>`
          : '';
      const flags = `${dow === 0 || dow === 6 ? ' data-weekend' : ''}${iso === TODAY ? ' data-today' : ''}`;
      return `<div class="gantt-day"${flags} aria-hidden="true">${month}<span>${+iso.slice(8, 10)}</span></div>`;
    }).join('');

    const stripes = Array.from({ length: days }, (_, i) => {
      const iso = dayToIso(first + i);
      const dow = new Date((first + i) * 86_400_000).getUTCDay();
      return `<span${dow === 0 || dow === 6 ? ' data-weekend' : ''}${iso === TODAY ? ' data-today' : ''}></span>`;
    }).join('');

    const rows = items
      .map(({ name, tone, cards: list }) => {
        const body = list
          .map((card) => {
            const { due, closed } = card.dataset;
            const start =
              due && (card.dataset.start ?? TODAY) > due ? due : (card.dataset.start ?? TODAY);
            const done = card.hasAttribute('data-done');
            const progress = done
              ? '100'
              : (card.querySelector('.progress')?.getAttribute('aria-valuenow') ?? '0');
            const span = due ? `${shortDate(start)} — ${shortDate(due)}` : 'Без срока';
            const track = due
              ? `<span class="gantt-bar ${card.hasAttribute('data-overdue') ? 'tone-danger' : tone}" style="--from: ${col(start)}; --span: ${col(due) - col(start) + 1}; --progress: ${progress}%" title="${esc(`${titleOf(card)} · ${span}`)}"><span class="sr-only">${esc(span)}</span></span>`
              : `<span class="gantt-nodue">Без срока</span>`;
            return `<div class="gantt-label"><span class="gantt-label-title">${esc(titleOf(card))}</span><span class="gantt-label-meta">${esc(done && closed ? `Готово ${shortDate(closed)}` : span)}</span></div><div class="gantt-track">${track}</div>`;
          })
          .join('');
        return `<div class="gantt-group"><span><span class="task-dot ${tone}"></span>${esc(name)}</span></div>${body}`;
      })
      .join('');

    const scrolled = timelineView!.querySelector<HTMLElement>('.gantt')?.scrollLeft ?? 0;
    timelineView!.innerHTML = `<div class="gantt" role="group" aria-label="Таймлайн задач" tabindex="0">
      <div class="gantt-grid" style="--days: ${days}">
        <div class="gantt-columns" aria-hidden="true">${stripes}</div>
        <div class="gantt-corner">${MONTHS_FULL[new Date(first * 86_400_000).getUTCMonth()]} ${new Date(first * 86_400_000).getUTCFullYear()}</div>
        ${header}
        ${rows}
      </div>
    </div>`;

    // При открытии вида шкала выровнена так, чтобы «сегодня» было на виду; при фильтрации прокрутка сохраняется
    const scroller = timelineView!.querySelector<HTMLElement>('.gantt');
    const today = timelineView!.querySelector<HTMLElement>('.gantt-day[data-today]');
    if (!scroller) return;
    if (fresh && today)
      scroller.scrollLeft = Math.max(0, today.offsetLeft - scroller.clientWidth * 0.35);
    else scroller.scrollLeft = scrolled;
  }

  /* ── Проекты и быстрые фильтры в левой панели ── */

  let project = 'site';
  /** Карточки закрытых на время проектов: проект → колонка → карточки. */
  const parked = new Map<string, Map<string, HTMLElement[]>>();

  const projectLinks = () => [...document.querySelectorAll<HTMLElement>('[data-project]')];
  const scopeLinks = () => [...document.querySelectorAll<HTMLElement>('[data-scope]')];

  /** Карточки проекта из данных (при первом открытии). */
  function seedCards(id: string): Map<string, HTMLElement[]> {
    const byColumn = new Map<string, HTMLElement[]>();
    for (const task of PROJECTS[id]?.tasks ?? []) {
      const done = task.column === 'done';
      const card = buildCard({
        title: task.title,
        assignee: task.assignee,
        priority: task.priority ?? 'normal',
        due: task.due ?? '',
        done,
        start: task.start,
        closed: done ? task.due : undefined,
        labels: task.labels,
      });
      byColumn.set(task.column, [...(byColumn.get(task.column) ?? []), card]);
    }
    return byColumn;
  }

  /** Число карточек проекта: открытого — с доски, остальных — из отложенных или из данных. */
  function projectSize(id: string): number {
    if (id === project) return cards().length;
    const saved = parked.get(id);
    if (saved) return [...saved.values()].reduce((sum, list) => sum + list.length, 0);
    return PROJECTS[id]?.tasks.length ?? 0;
  }

  /** Подсветка пунктов панели и их счётчики — по тому, что сейчас на доске. */
  function syncNav() {
    for (const link of projectLinks()) {
      const current = link.dataset.project === project;
      if (current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
      const counter = link.querySelector('.nav-meta');
      if (counter) counter.textContent = String(projectSize(link.dataset.project ?? ''));
    }
    const all = cards();
    const counts: Record<string, number> = {
      mine: all.filter((c) => peopleOf(c).includes(ME)).length,
      unassigned: all.filter((c) => !peopleOf(c).length).length,
      overdue: all.filter((c) => c.hasAttribute('data-overdue')).length,
    };
    for (const link of scopeLinks()) {
      const scope = link.dataset.scope ?? '';
      if (scope === filter) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
      const counter = link.querySelector('.nav-meta');
      if (counter) counter.textContent = String(counts[scope] ?? 0);
    }
  }

  /** Адрес отражает открытый проект и фильтр, чтобы им можно было поделиться; записей в истории не плодим. */
  function syncUrl() {
    const params = new URLSearchParams();
    if (project !== 'site') params.set('project', project);
    if (filter !== 'all') params.set('filter', filter);
    const query = params.toString();
    history.replaceState(history.state, '', `${location.pathname}${query ? `?${query}` : ''}`);
  }

  /** Меняет доску на доску другого проекта: карточки прежнего откладываются, выбранного — встают в колонки. */
  function openProject(next: string, announceResult = true) {
    if (next === project || !PROJECTS[next]) return;
    const saved = new Map<string, HTMLElement[]>();
    for (const column of columns()) {
      const list = columnCards(column);
      saved.set(column.dataset.roseKanbanColumn ?? '', list);
      for (const card of list) card.remove();
    }
    parked.set(project, saved);

    project = next;
    const incoming = parked.get(next) ?? seedCards(next);
    parked.delete(next);
    for (const column of columns()) {
      const list = column.querySelector<HTMLElement>('[data-rose-kanban-cards]');
      const hint = list?.querySelector('.board-drop');
      for (const card of incoming.get(column.dataset.roseKanbanColumn ?? '') ?? []) {
        list?.insertBefore(card, hint ?? null);
      }
    }
    if (sort) for (const column of columns()) sortColumn(column, sort);

    const meta = PROJECTS[next]!;
    for (const el of document.querySelectorAll('[data-board-project]')) el.textContent = meta.name;
    const bar = $('[data-board-progress]');
    bar?.setAttribute('aria-valuenow', String(meta.progress));
    bar?.style.setProperty('--value', `${meta.progress}%`);
    const barText = $('[data-board-progress-text]');
    if (barText) barText.textContent = `${meta.progress}%`;

    updateTotals();
    applyFilters(false);
    syncNav();
    syncUrl();
    if (announceResult) {
      const total = cards().length;
      announce(
        `Открыт проект «${meta.name}»: ${total} ${plural(total, ['задача', 'задачи', 'задач'])}.`,
      );
    }
  }

  /** Быстрый фильтр панели = вкладка над доской: повторный клик по активному возвращает «Все». */
  function selectScope(scope: Filter) {
    const target = filter === scope ? 'all' : scope;
    $<HTMLElement>(`[data-filter="${target}"]`)?.click();
  }

  for (const link of projectLinks()) {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button) return; // «в новой вкладке» остаётся ссылкой
      event.preventDefault();
      openProject(link.dataset.project ?? 'site');
    });
  }
  for (const link of scopeLinks()) {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
      event.preventDefault();
      selectScope(link.dataset.scope as Filter);
    });
  }

  /* ── Подключение ── */

  document.addEventListener('rose:tabs:change', (event) => {
    const tab = (event as CustomEvent<{ tab: HTMLElement }>).detail.tab;
    if (!tab.dataset.filter || !tab.closest('.toolbar')) return;
    filter = tab.dataset.filter as Filter;
    applyFilters();
    syncNav();
    syncUrl();
  });

  searchInput?.addEventListener('input', () => {
    query = searchInput.value;
    applyFilters();
  });

  for (const item of document.querySelectorAll<HTMLElement>('[data-sort]')) {
    item.addEventListener('click', () => {
      const key = item.dataset.sort as SortKey;
      animateReorder(() => columns().forEach((column) => sortColumn(column, key)));
      setSort(key);
      render();
      announce(`Задачи отсортированы: ${item.textContent?.trim().toLowerCase()}.`);
    });
  }

  $('#board-views')?.addEventListener('rose:toggle:change', (event) => {
    view = (event as CustomEvent<{ value: View }>).detail.value;
    render(true);
  });

  document.querySelector('[data-board-reset]')?.addEventListener('click', resetFilters);

  // Перенос карточки: «Готово» закрывает задачу, остальные колонки открывают; порядок теперь ручной
  document.addEventListener('rose:kanban:move', (event) => {
    const { card, to } = (event as CustomEvent<KanbanMoveDetail>).detail;
    const done = to.dataset.roseKanbanColumn === 'done';
    if (done !== card.hasAttribute('data-done')) {
      card.toggleAttribute('data-done', done);
      if (done) card.dataset.closed = TODAY;
      else delete card.dataset.closed;
      syncDue(card);
      updateTotals();
    }
    setSort(null);
  });

  // «+» в шапке колонки открывает форму сразу с этой колонкой
  document.addEventListener('click', (event) => {
    const opener = (event.target as Element).closest('[data-rose-modal-open="new-task"]');
    const select = form!.elements.namedItem('column');
    if (!opener || !(select instanceof HTMLSelectElement)) return;
    select.value =
      opener.closest<HTMLElement>('[data-rose-kanban-column]')?.dataset.roseKanbanColumn ??
      'backlog';
  });

  const titleField = form!.elements.namedItem('title') as HTMLInputElement;
  titleField.addEventListener('input', () => titleField.setCustomValidity(''));
  form!.addEventListener('submit', (event) => {
    // required пропускает «пробелы» — ловим их сами и не даём окну закрыться
    if (titleField.value.trim()) return;
    event.preventDefault();
    titleField.setCustomValidity('Введите название задачи');
    titleField.reportValidity();
  });

  dialog!.addEventListener('rose:modal:close', () => {
    // Esc и «Отмена» не сбрасывают returnValue — без этого закрытие окна снова создало бы задачу
    const created = dialog!.returnValue === 'create';
    dialog!.returnValue = '';
    if (created) createTask(new FormData(form!));
    form!.reset();
  });

  // Страница могла прийти с запросом в поле поиска (восстановление формы браузером)
  if (searchInput?.value) {
    query = searchInput.value;
    applyFilters(false);
  }
  updateTotals();

  // Ссылка на проект или фильтр: /kanban.html?project=mobile&filter=mine
  const params = new URLSearchParams(location.search);
  const wanted = params.get('project');
  if (wanted && PROJECTS[wanted]) openProject(wanted, false);
  const scope = params.get('filter');
  if (scope && ['mine', 'overdue', 'unassigned'].includes(scope)) selectScope(scope as Filter);
}
