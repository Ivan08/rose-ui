import { combine, delegate, emit, listen, type Cleanup, type Root } from '../core/dom';
import { selectTab } from './tabs';

/**
 * Таблица-список (или сетка карточек) с фильтрами, сортировкой, поиском, пагинацией и выбором строк.
 *
 * <div data-rose-table data-rose-table-page-size="7">            ← корень: всё ниже — внутри него
 *   <button role="tab" data-rose-filter="status:active">…</button> ← фильтр: «поле:значение»
 *   <input type="search" data-rose-table-search>                   ← поиск по тексту строки
 *   <div data-rose-table-bulk hidden>Выбрано: <b data-rose-table-selected>0</b>
 *     <button data-rose-table-clear>Снять выделение</button></div>
 *   <table>
 *     <thead><tr><th class="cell-check"><input type="checkbox" class="checkbox"></th>
 *       <th data-rose-sort="amount"><button class="th-sort">Сумма<i data-icon="arrow-up-down"></i></button></th>…
 *     <tbody><tr data-status="active invited" data-search="…" data-sort-amount="24900">
 *       <td class="cell-check"><input …></td>…
 *       <tr data-rose-table-empty hidden><td colspan="5">Ничего не найдено…</td></tr>
 *   </table>
 *   <p data-rose-table-range>Показано 1–7 из 24</p>
 *   <nav class="pagination" aria-label="Страницы" data-rose-table-pagination></nav>
 * </div>
 *
 * Строки — `tbody tr`; для других списков селектор строк — в значении атрибута:
 * data-rose-table=".product-card". Фильтр сравнивает значение с data-<поле> строки
 * (там может быть несколько слов через пробел). Значение «all» (или пустое) сбрасывает поле.
 * Фильтры — вкладки (role="tab"), кнопки-таблетки (aria-pressed), ссылки меню (aria-current),
 * радио и <select data-rose-filter="поле">: выбирают одно значение поля. Флажки
 * (<input type="checkbox" data-rose-filter="role:admin">) набирают несколько значений одного поля —
 * строка проходит, если у неё есть любое из них («ИЛИ»). Разные поля сочетаются по «И».
 * Кнопка [data-rose-table-reset] сбрасывает фильтры и поиск (например, в заглушке «Ничего не найдено»).
 *
 * Панель фильтров (выпадающая или обычная): элемент с [data-rose-table-filters] вокруг флажков/радио.
 * Внутри него [data-rose-table-filter-count] показывает, сколько значений выбрано в полях панели
 * (скрыт, пока ничего нет), а [data-rose-table-filters-clear] сбрасывает только эти поля.
 *
 * Сортировка: у заголовка <th> внутри — кнопка .th-sort (или сам th.th-sort). Столбец определяет
 * data-rose-sort="поле" на th: значение берётся из data-sort-<поле> (или data-<поле>) строки;
 * без него — из ячейки того же столбца (её data-sort, <time datetime> или текст без аватаров).
 * Значения разбираются сами: числа («24 900 ₽», «−15%», «#1048»), даты («12 дек 2026», «12.12.2026»,
 * ISO), остальное — как строки по правилам русского языка; пустые и «—» всегда в конце.
 * Клик: по возрастанию → по убыванию → исходный порядок (или сортировка, заданная aria-sort в
 * разметке: отдавать строки в этом порядке сразу). th получает aria-sort, иконка меняется.
 * <select data-rose-table-sort> с option value="поле:asc|desc" (пустое значение — исходный порядок)
 * сортирует по data-sort-<поле> и работает вместе с заголовками. Сначала фильтр, затем сортировка,
 * затем страница; смена сортировки возвращает на первую страницу.
 *
 * Выбор всех в шапке отмечает строки текущей страницы (с учётом фильтров). Отфильтрованные
 * строки выбор теряют. Разметку пагинации модуль рисует сам; готовую (с data-rose-table-rendered)
 * не трогает, пока страница не поменялась — поэтому её можно отдавать в HTML сразу.
 * Шаблон текста «Показано…» — в самом атрибуте: data-rose-table-range="{from}–{to} из {total}".
 *
 * Счётчики: элемент с data-rose-table-count="поле:значение" показывает, сколько строк имеют это
 * значение (по всем строкам — фильтры и поиск не учитываются), «all» или пустое значение — сколько
 * строк всего. Числа во вкладках, пунктах меню и заголовке так остаются верными, когда строки
 * добавляют, удаляют или меняют (после refreshTable). Необязательный data-rose-table-count-forms=
 * "{n} позиция|{n} позиции|{n} позиций" ставит слово в нужной форме (1 / 2–4 / 5+); без «{n}» число
 * идёт перед словом.
 *
 * Строки, добавленные из кода, встают в исходном порядке там, где их вставили в DOM; чтобы показать
 * страницу, на которой оказалась такая строка, есть revealTableRow().
 *
 * Событие rose:table:change на корне — после фильтра, поиска, сортировки, смены страницы и выбора.
 */

/** Сортировка: по полю строки (`field`) или по столбцу (`column`, номер ячейки). */
export interface TableSort {
  field?: string;
  column?: number;
  dir: 'asc' | 'desc';
}

export interface TableChangeDetail {
  /** Сколько строк выбрано (по всем страницам). */
  selected: number;
  /** Сколько строк проходит фильтры и поиск (по всем страницам). */
  visible: number;
  /** Сколько строк всего. */
  total: number;
  page: number;
  pages: number;
  selectedRows: HTMLElement[];
  /** Текущая сортировка; null — строки в исходном порядке. */
  sort: TableSort | null;
}

const TABLE = '[data-rose-table]';
const FILTER = '[data-rose-filter]';
const SEARCH = '[data-rose-table-search]';
const PAGINATION = '[data-rose-table-pagination]';
const RANGE = '[data-rose-table-range]';
const BULK = '[data-rose-table-bulk]';
const COUNTER = '[data-rose-table-selected]';
const EMPTY = '[data-rose-table-empty]';
const PANEL = '[data-rose-table-filters]';
const PANEL_COUNT = '[data-rose-table-filter-count]';
const PANEL_CLEAR = '[data-rose-table-filters-clear]';
const COUNT = '[data-rose-table-count]';
const SORT_SELECT = 'select[data-rose-table-sort]';
const SORT_CONTROL = '.th-sort';
const CHECK = '.cell-check input[type="checkbox"]';
const HEADER_CHECK = 'thead .cell-check input[type="checkbox"]';
// Что не попадает в текст для поиска: меню действий, скрытое для глаз, иконки
const SKIP = '.dropdown-menu, [hidden], .sr-only, svg, script, style, template';
// Для сортировки ячейки ещё и аватары: инициалы — не часть имени
const SKIP_SORT = `${SKIP}, .avatar`;

const CHEVRON_LEFT =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-icon="chevron-left"><polyline points="14 7 9 12 14 17"/></svg>';
const CHEVRON_RIGHT =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-icon="chevron-right"><polyline points="10 7 15 12 10 17"/></svg>';

interface State {
  /** Выбранные значения по полям: внутри поля — «ИЛИ», между полями — «И». */
  filters: Map<string, Set<string>>;
  query: string;
  page: number;
  sort: TableSort | null;
  /** Сортировка из разметки: к ней возвращает третий клик по заголовкам. */
  initial: TableSort | null;
  /** Исходный порядок строк — для устойчивой сортировки и возврата к «без сортировки». */
  origin: WeakMap<HTMLElement, number>;
  /** Следующий свободный номер для строк, которых в `origin` ещё нет (добавлены из кода). */
  next: number;
  /** Строки уже переставляли: даже без сортировки их надо вернуть на место. */
  moved: boolean;
}

const states = new WeakMap<HTMLElement, State>();
let searchCache = new WeakMap<HTMLElement, string>();

// ── Разбор разметки ──────────────────────────────────────────────────────────

const isReset = (value: string) => value === '' || value === 'all';
const normalize = (text: string) =>
  text.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const checkboxOf = (row: HTMLElement) => row.querySelector<HTMLInputElement>(CHECK);

function rowsOf(table: HTMLElement): HTMLElement[] {
  const selector = table.dataset.roseTable || 'tbody tr';
  return [...table.querySelectorAll<HTMLElement>(selector)].filter(
    (row) => !row.matches(EMPTY) && !row.closest(EMPTY),
  );
}

function pageSizeOf(table: HTMLElement): number {
  const size = Number.parseInt(table.dataset.roseTablePageSize ?? '', 10);
  return size > 0 ? size : 0;
}

/** «status:active» → { key: "status", value: "active" }; у <select> значение — из самого поля. */
function parseFilter(control: HTMLElement): { key: string; value: string } | null {
  const raw = (control.getAttribute('data-rose-filter') ?? '').trim();
  if (control instanceof HTMLSelectElement) return raw ? { key: raw, value: control.value } : null;
  const at = raw.indexOf(':');
  if (at < 1) return null;
  return { key: raw.slice(0, at).trim(), value: raw.slice(at + 1).trim() };
}

function filterControls(scope: HTMLElement, key?: string) {
  return [...scope.querySelectorAll<HTMLElement>(FILTER)]
    .map((control) => ({ control, filter: parseFilter(control) }))
    .filter(
      (item): item is { control: HTMLElement; filter: { key: string; value: string } } =>
        !!item.filter && (key === undefined || item.filter.key === key),
    );
}

/** Флажок набирает несколько значений поля; остальные элементы выбирают ровно одно. */
const isCheckbox = (control: HTMLElement): control is HTMLInputElement =>
  control instanceof HTMLInputElement && control.type === 'checkbox';

function isActive(control: HTMLElement): boolean {
  if (control instanceof HTMLInputElement) return control.checked;
  if (control.getAttribute('role') === 'tab')
    return control.getAttribute('aria-selected') === 'true';
  if (control.hasAttribute('aria-pressed')) return control.getAttribute('aria-pressed') === 'true';
  const current = control.getAttribute('aria-current');
  return current !== null && current !== 'false';
}

function setActive(control: HTMLElement, active: boolean): void {
  if (control instanceof HTMLInputElement) control.checked = active;
  else if (control.getAttribute('role') === 'tab') {
    if (active) selectTab(control);
    // Выбрано несколько значений поля — ни одна вкладка не «её»; tabindex остаётся, список достижим
    else if (control.getAttribute('aria-selected') === 'true')
      control.setAttribute('aria-selected', 'false');
  } else if (control.hasAttribute('aria-pressed')) {
    control.setAttribute('aria-pressed', String(active));
  } else if (active) control.setAttribute('aria-current', 'page');
  else control.removeAttribute('aria-current');
}

/** Включён ли элемент при таком наборе значений поля. */
function isOn(control: HTMLElement, value: string, values: Set<string> | undefined): boolean {
  const size = values?.size ?? 0;
  if (isReset(value)) return size === 0;
  if (isCheckbox(control)) return !!values?.has(value);
  return size === 1 && values!.has(value);
}

/** Приводит все элементы управления поля к текущему набору значений. */
function syncControls(table: HTMLElement, key: string, values: Set<string> | undefined): void {
  for (const { control, filter } of filterControls(table, key)) {
    if (control instanceof HTMLSelectElement) {
      // Несколько значений в <select> не показать — оставляем как есть
      if ((values?.size ?? 0) > 1) continue;
      const value = values?.size ? [...values][0]! : 'all';
      control.value = value;
      if (control.value !== value) control.value = '';
    } else {
      setActive(control, isOn(control, filter.value, values));
    }
  }
}

function sameSet(a: Set<string>, b: Set<string>): boolean {
  return a.size === b.size && [...a].every((value) => b.has(value));
}

// ── Сортировка: значения и сравнение ─────────────────────────────────────────

const MONTHS: Record<string, number> = {
  янв: 0,
  фев: 1,
  мар: 2,
  апр: 3,
  мая: 4,
  май: 4,
  июн: 5,
  июл: 6,
  авг: 7,
  сен: 8,
  окт: 9,
  ноя: 10,
  дек: 11,
};
const DATE_WORDS = /^(\d{1,2})\s+([а-яё]{3,})\.?(?:\s+(\d{4}))?(?:,?\s+(\d{1,2}):(\d{2}))?$/i;
const DATE_DOTS = /^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:,?\s+(\d{1,2}):(\d{2}))?$/;
const DATE_ISO =
  /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
const TIME = /^(\d{1,2}):(\d{2})$/;
const NUMBER =
  /^([+\-−–]?)\s*[#№]?\s*(\d[\d ]*(?:[.,]\d+)?)\s*(?:%|[₽$€£¥]|(?:руб|р|шт|кг|г|мл|л|см|мм|м|ч|мин|с|дн|мес)\.?)?$/i;

const collator = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' });

type SortValue = number | string | null;

/**
 * Текст ячейки или значение атрибута → число (числа, суммы, проценты, даты), строка или null (пусто).
 * Даты без года считаются датами текущего года.
 */
function parseValue(raw: string): SortValue {
  const text = raw.replace(/\s+/g, ' ').trim();
  if (!text || /^[—–-]+$/.test(text) || text === '…') return null;

  let match = DATE_WORDS.exec(text);
  const month = match ? MONTHS[match[2]!.slice(0, 3).toLowerCase()] : undefined;
  if (match && month !== undefined) {
    const year = match[3] ? Number(match[3]) : new Date().getFullYear();
    return Date.UTC(year, month, Number(match[1]), Number(match[4] ?? 0), Number(match[5] ?? 0));
  }
  if ((match = DATE_DOTS.exec(text))) {
    return Date.UTC(
      Number(match[3]),
      Number(match[2]) - 1,
      Number(match[1]),
      Number(match[4] ?? 0),
      Number(match[5] ?? 0),
    );
  }
  if (DATE_ISO.test(text)) {
    const time = Date.parse(text);
    if (!Number.isNaN(time)) return time;
  }
  if ((match = TIME.exec(text))) return Number(match[1]) * 60 + Number(match[2]);
  if ((match = NUMBER.exec(text))) {
    const number = Number(match[2]!.replace(/ /g, '').replace(',', '.'));
    if (!Number.isNaN(number)) return match[1] && match[1] !== '+' ? -number : number;
  }
  return text;
}

const compareValues = (a: number | string, b: number | string) =>
  typeof a === 'number' ? a - (b as number) : collator.compare(a, b as string);

/** Столбец заголовка: номер его ячейки в строке. */
const columnOf = (th: HTMLElement) =>
  th.parentElement ? [...th.parentElement.children].indexOf(th) : -1;

/** Элемент заголовка, по которому сортируют: .th-sort внутри th или сам th.th-sort. */
const sortControlOf = (th: HTMLElement): HTMLElement | null =>
  th.matches(SORT_CONTROL) ? th : th.querySelector<HTMLElement>(SORT_CONTROL);

/** Заголовок → ключ сортировки (без направления). */
function headerKey(th: HTMLElement): Omit<TableSort, 'dir'> {
  const field = th.dataset.roseSort?.trim();
  return field ? { field, column: columnOf(th) } : { column: columnOf(th) };
}

function headerMatches(th: HTMLElement, sort: TableSort): boolean {
  const field = th.dataset.roseSort?.trim();
  return field ? sort.field === field : sort.field === undefined && sort.column === columnOf(th);
}

const sortId = (sort: TableSort | null) =>
  sort ? `${sort.dir}:${sort.field ?? `#${sort.column}`}` : 'none';

/** «price:desc» → { field: "price", dir: "desc" }; пустое значение, «none» и «default» — без сортировки. */
function parseSortValue(value: string): TableSort | null {
  const [field = '', dir = 'asc'] = value.trim().split(':');
  if (!field || field === 'none' || field === 'default') return null;
  return { field, dir: dir.trim() === 'desc' ? 'desc' : 'asc' };
}

function readSort(table: HTMLElement): TableSort | null {
  for (const select of table.querySelectorAll<HTMLSelectElement>(SORT_SELECT)) {
    const sort = parseSortValue(select.value);
    if (sort) return sort;
  }
  for (const th of table.querySelectorAll<HTMLElement>('th[aria-sort]')) {
    const dir = th.getAttribute('aria-sort');
    if (!sortControlOf(th) || (dir !== 'ascending' && dir !== 'descending')) continue;
    return { ...headerKey(th), dir: dir === 'ascending' ? 'asc' : 'desc' };
  }
  return null;
}

/** Что будет после клика по заголовку: по возрастанию → по убыванию → сортировка из разметки / исходный порядок. */
function nextSort(state: State, th: HTMLElement): TableSort | null {
  const key = headerKey(th);
  const steps: (TableSort | null)[] = [
    { ...key, dir: 'asc' },
    { ...key, dir: 'desc' },
  ];
  // Если «по умолчанию» уже сортирует этот столбец, третьего шага нет — только туда и обратно
  if (!state.initial || !headerMatches(th, state.initial)) steps.push(state.initial);
  const at = steps.findIndex((step) => sortId(step) === sortId(state.sort));
  return steps[(at + 1) % steps.length] ?? null;
}

function sortValueOf(row: HTMLElement, sort: TableSort): SortValue {
  if (sort.field !== undefined) {
    const raw =
      row.getAttribute(`data-sort-${sort.field}`) ?? row.getAttribute(`data-${sort.field}`);
    if (raw !== null) return parseValue(raw);
  }
  const cell = sort.column === undefined ? undefined : (row.children[sort.column] as HTMLElement);
  if (!cell) return null;
  const attr = cell.getAttribute('data-sort');
  if (attr !== null) return parseValue(attr);
  const time = cell.querySelector('time[datetime]')?.getAttribute('datetime');
  if (time) return parseValue(time);
  const parts: string[] = [];
  collectText(cell, parts, SKIP_SORT);
  return parseValue(parts.join(' '));
}

/**
 * Строки, которых в `origin` ещё нет (добавлены из кода), получают место в исходном порядке там,
 * где их вставили в DOM: вставленная вверху остаётся первой, а не уезжает в конец списка.
 */
function rememberNewRows(state: State, rows: HTMLElement[]): void {
  let start = 0;
  while (start < rows.length) {
    if (state.origin.has(rows[start]!)) {
      start++;
      continue;
    }
    let end = start;
    while (end < rows.length && !state.origin.has(rows[end]!)) end++;
    const before = start > 0 ? state.origin.get(rows[start - 1]!) : undefined;
    const after = end < rows.length ? state.origin.get(rows[end]!) : undefined;
    const count = end - start;
    for (let i = 0; i < count; i++) {
      let value: number;
      if (before !== undefined && after !== undefined)
        value = before + ((after - before) * (i + 1)) / (count + 1);
      else if (after !== undefined) value = after - count + i;
      else value = state.next++;
      state.origin.set(rows[start + i]!, value);
    }
    start = end;
  }
}

/** Строки в порядке сортировки (устойчиво: равные остаются в исходном порядке). Пустые — всегда в конце. */
function sortedRows(state: State, rows: HTMLElement[]): HTMLElement[] {
  rememberNewRows(state, rows);
  const index = (row: HTMLElement) => state.origin.get(row)!;
  const sort = state.sort;
  if (!sort) return [...rows].sort((a, b) => index(a) - index(b));

  const values = new Map(rows.map((row) => [row, sortValueOf(row, sort)] as const));
  const sign = sort.dir === 'desc' ? -1 : 1;
  return [...rows].sort((a, b) => {
    const va = values.get(a)!;
    const vb = values.get(b)!;
    if (va === null || vb === null) {
      return va === vb ? index(a) - index(b) : va === null ? 1 : -1;
    }
    // Числа и даты идут перед текстом в обоих направлениях — как пустые, «исключения» всегда в конце
    if (typeof va !== typeof vb) return typeof va === 'number' ? -1 : 1;
    return compareValues(va, vb) * sign || index(a) - index(b);
  });
}

/** Переставляет строки в DOM (внутри их родителей, на месте первой строки), если порядок изменился. */
function placeRows(rows: HTMLElement[]): boolean {
  const groups = new Map<Element, HTMLElement[]>();
  for (const row of rows) {
    const parent = row.parentElement;
    if (!parent) continue;
    const group = groups.get(parent);
    if (group) group.push(row);
    else groups.set(parent, [row]);
  }
  let moved = false;
  for (const [parent, wanted] of groups) {
    const set = new Set(wanted);
    const current = [...parent.children].filter((child): child is HTMLElement =>
      set.has(child as HTMLElement),
    );
    if (current.every((row, i) => row === wanted[i])) continue;
    const anchor = current.at(-1)!.nextSibling;
    const fragment = document.createDocumentFragment();
    fragment.append(...wanted);
    parent.insertBefore(fragment, anchor);
    moved = true;
  }
  return moved;
}

function stateOf(table: HTMLElement): State {
  let state = states.get(table);
  if (state) return state;

  const filters = new Map<string, Set<string>>();
  for (const { control, filter } of filterControls(table)) {
    const selected = control instanceof HTMLSelectElement || isActive(control);
    if (!selected || isReset(filter.value)) continue;
    const values = isCheckbox(control)
      ? (filters.get(filter.key) ?? new Set<string>())
      : new Set<string>();
    values.add(filter.value);
    filters.set(filter.key, values);
  }
  const current = table
    .querySelector<HTMLElement>(`${PAGINATION} [aria-current="page"]`)
    ?.getAttribute('data-page');
  const sort = readSort(table);
  state = {
    filters,
    query: normalize(table.querySelector<HTMLInputElement>(SEARCH)?.value ?? ''),
    page: Number.parseInt(current ?? '', 10) || 1,
    sort,
    initial: sort,
    origin: new WeakMap(),
    next: 0,
    moved: false,
  };
  for (const row of rowsOf(table)) state.origin.set(row, state.next++);
  states.set(table, state);
  return state;
}

// ── Поиск и фильтрация ───────────────────────────────────────────────────────

function collectText(node: Node, out: string[], skip = SKIP): void {
  for (const child of node.childNodes) {
    if (child.nodeType === 3) out.push(child.nodeValue ?? '');
    else if (child instanceof Element && !child.matches(skip)) collectText(child, out, skip);
  }
}

function searchTextOf(row: HTMLElement): string {
  let text = searchCache.get(row);
  if (text === undefined) {
    const parts: string[] = [];
    if (row.dataset.search) parts.push(row.dataset.search);
    else collectText(row, parts);
    text = normalize(parts.join(' '));
    searchCache.set(row, text);
  }
  return text;
}

function matches(row: HTMLElement, state: State, words: string[]): boolean {
  for (const [key, values] of state.filters) {
    const have = row.getAttribute(`data-${key}`);
    if (!have || !have.split(/\s+/).some((value) => values.has(value))) return false;
  }
  if (!words.length) return true;
  const text = searchTextOf(row);
  return words.every((word) => text.includes(word));
}

// ── Отрисовка ────────────────────────────────────────────────────────────────

/** Номера страниц и «…»: 1 2 3 4 … 12 / 1 … 5 6 7 … 12 / 1 … 9 10 11 12. */
function pageItems(page: number, pages: number): (number | null)[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, null, pages];
  if (page >= pages - 3) return [1, null, pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, null, page - 1, page, page + 1, null, pages];
}

function renderPagination(table: HTMLElement, page: number, pages: number): void {
  const signature = `${page}/${pages}`;
  for (const nav of table.querySelectorAll<HTMLElement>(PAGINATION)) {
    nav.hidden = pages <= 1;
    if (nav.dataset.roseTableRendered === signature) continue;

    const focused = nav.contains(document.activeElement)
      ? (document.activeElement as HTMLElement).dataset.key
      : undefined;
    const button = (
      key: string,
      target: number,
      label: string,
      content: string,
      disabled = false,
    ) =>
      `<button type="button" class="page-link" data-key="${key}" data-page="${target}" aria-label="${label}"${
        disabled ? ' aria-disabled="true"' : ''
      }>${content}</button>`;

    let html = button('prev', page - 1, 'Назад', CHEVRON_LEFT, page <= 1);
    for (const item of pageItems(page, pages)) {
      if (item === null) html += '<span class="page-gap" aria-hidden="true">…</span>';
      else {
        const current = item === page ? ' aria-current="page"' : '';
        html += `<button type="button" class="page-link" data-key="${item}" data-page="${item}" aria-label="Страница ${item}"${current}>${item}</button>`;
      }
    }
    html += button('next', page + 1, 'Вперёд', CHEVRON_RIGHT, page >= pages);

    nav.innerHTML = html;
    nav.dataset.roseTableRendered = signature;
    if (focused) nav.querySelector<HTMLElement>(`[data-key="${focused}"]`)?.focus();
  }
}

const format = (n: number) => n.toLocaleString('ru-RU');

function renderRange(table: HTMLElement, from: number, to: number, total: number): void {
  for (const el of table.querySelectorAll<HTMLElement>(RANGE)) {
    if (!el.hasAttribute('aria-live')) el.setAttribute('aria-live', 'polite');
    const template = el.getAttribute('data-rose-table-range') || 'Показано {from}–{to} из {total}';
    el.textContent =
      total === 0
        ? 'Нет результатов'
        : template
            .replace('{from}', format(from))
            .replace('{to}', format(to))
            .replace('{total}', format(total));
  }
}

/** Заглушка «Ничего не найдено»: берём готовую из разметки или рисуем свою для таблицы. */
function emptyOf(table: HTMLElement, rows: HTMLElement[]): HTMLElement | null {
  const existing = table.querySelector<HTMLElement>(EMPTY);
  if (existing || rows[0]?.tagName !== 'TR') return existing;

  const body = rows[0].parentElement!;
  const columns = table.querySelectorAll('thead th').length || rows[0].children.length;
  const row = document.createElement('tr');
  row.setAttribute('data-rose-table-empty', '');
  row.hidden = true;
  row.innerHTML = `<td colspan="${columns}"><div class="empty" role="status"><p class="empty-title">Ничего не найдено</p><p class="empty-text">Измените запрос или сбросьте фильтры.</p><button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-table-reset>Сбросить фильтры</button></div></td>`;
  body.append(row);
  return row;
}

/** Иконка заголовка: стрелка вверх у отсортированного столбца, «вверх-вниз» у остальных. */
const SORT_ICON_NONE =
  '<path d="M8 20V4.5"/><path d="M4.5 8 8 4.5 11.5 8"/><path d="M16 4v15.5"/><path d="M12.5 16 16 19.5 19.5 16"/>';
const SORT_ICON_ACTIVE = '<path d="M12 20V4.5"/><path d="M6.5 10 12 4.5 17.5 10"/>';

function setSortIcon(control: HTMLElement, active: boolean): void {
  const icon = control.querySelector<SVGElement | HTMLElement>('svg[data-icon], i[data-icon]');
  const name = icon?.getAttribute('data-icon');
  const next = active ? 'arrow-up' : 'arrow-up-down';
  // Чужие иконки не трогаем: у них поведение задаёт CSS (непрозрачность, поворот)
  if (!icon || name === next || (name !== 'arrow-up' && name !== 'arrow-up-down')) return;
  icon.setAttribute('data-icon', next);
  if (icon instanceof SVGElement) icon.innerHTML = active ? SORT_ICON_ACTIVE : SORT_ICON_NONE;
}

/** aria-sort и иконки заголовков, значение <select data-rose-table-sort> — по текущей сортировке. */
function syncSort(table: HTMLElement, sort: TableSort | null): void {
  for (const th of table.querySelectorAll<HTMLElement>('th')) {
    const control = sortControlOf(th);
    if (!control) continue;
    const active = !!sort && headerMatches(th, sort);
    if (active) th.setAttribute('aria-sort', sort.dir === 'asc' ? 'ascending' : 'descending');
    else th.removeAttribute('aria-sort');
    setSortIcon(control, active);
  }
  for (const select of table.querySelectorAll<HTMLSelectElement>(SORT_SELECT)) {
    const wanted = sort?.field !== undefined ? `${sort.field}:${sort.dir}` : '';
    if (sort && sort.field === undefined) continue; // сортировка по столбцу без поля — в списке её нет
    if ([...select.options].some((option) => option.value === wanted)) select.value = wanted;
  }
}

/** Счётчик и «Сбросить» панелей фильтров: сколько значений выбрано в полях, что есть в панели. */
function syncPanels(table: HTMLElement, state: State): void {
  for (const panel of table.querySelectorAll<HTMLElement>(PANEL)) {
    const keys = new Set(filterControls(panel).map((item) => item.filter.key));
    let count = 0;
    for (const key of keys) count += state.filters.get(key)?.size ?? 0;
    for (const counter of panel.querySelectorAll<HTMLElement>(PANEL_COUNT)) {
      counter.textContent = String(count);
      counter.hidden = count === 0;
    }
    for (const clear of panel.querySelectorAll<HTMLButtonElement>(PANEL_CLEAR)) {
      clear.disabled = count === 0;
    }
  }
}

/** Все строки в порядке показа и те из них, что проходят фильтры и поиск. */
function arrange(table: HTMLElement, state: State) {
  let rows = rowsOf(table);
  // Порядок в DOM: пока ничего не сортировали, строки трогать нельзя (их могли добавить из кода)
  if (state.sort || state.moved) {
    rows = sortedRows(state, rows);
    if (placeRows(rows)) state.moved = true;
  }
  const words = state.query ? state.query.split(' ') : [];
  return { rows, matched: rows.filter((row) => matches(row, state, words)) };
}

/** «Слово» в нужной форме: forms — «одна|две-четыре|пять», в «{n}» подставляется число. */
function plural(n: number, forms: string): string {
  const list = forms.split('|').map((form) => form.trim());
  const mod10 = n % 10;
  const mod100 = n % 100;
  const index =
    mod10 === 1 && mod100 !== 11
      ? 0
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? 1
        : 2;
  const form = list[index] ?? list.at(-1) ?? '';
  return form.includes('{n}') ? form.replace('{n}', format(n)) : `${format(n)} ${form}`.trim();
}

/** Счётчики [data-rose-table-count]: «поле:значение» считает строки с этим значением, «all» — все. */
function renderCounts(table: HTMLElement, rows: HTMLElement[]): void {
  for (const el of table.querySelectorAll<HTMLElement>(COUNT)) {
    const raw = (el.getAttribute('data-rose-table-count') ?? '').trim();
    const at = raw.indexOf(':');
    const key = at > 0 ? raw.slice(0, at).trim() : '';
    const value = at > 0 ? raw.slice(at + 1).trim() : raw;
    const count =
      !key || isReset(value)
        ? rows.length
        : rows.filter((row) => row.getAttribute(`data-${key}`)?.split(/\s+/).includes(value))
            .length;
    const forms = el.getAttribute('data-rose-table-count-forms');
    const text = forms ? plural(count, forms) : format(count);
    if (el.textContent !== text) el.textContent = text;
  }
}

function update(table: HTMLElement, notify: boolean): void {
  const state = stateOf(table);
  const { rows, matched } = arrange(table, state);
  const matchedSet = new Set(matched);

  const size = pageSizeOf(table);
  const pages = size ? Math.max(1, Math.ceil(matched.length / size)) : 1;
  state.page = Math.min(Math.max(1, state.page), pages);
  const start = size ? (state.page - 1) * size : 0;
  const onPage = matched.slice(start, size ? start + size : undefined);
  const shown = new Set(onPage);

  for (const row of rows) {
    row.hidden = !shown.has(row);
    const check = checkboxOf(row);
    if (!check) continue;
    // Отфильтрованная строка выпадает из выбора, чтобы массовое действие не задело невидимое
    if (!matchedSet.has(row)) check.checked = false;
    if (check.checked) row.setAttribute('aria-selected', 'true');
    else row.removeAttribute('aria-selected');
  }

  // Выбор: шапка показывает состояние текущей страницы, панель — всего выбранного
  const selectedRows = matched.filter((row) => checkboxOf(row)?.checked);
  const header = table.querySelector<HTMLInputElement>(HEADER_CHECK);
  if (header) {
    const selectable = onPage.filter((row) => {
      const check = checkboxOf(row);
      return check && !check.disabled;
    });
    const checked = selectable.filter((row) => checkboxOf(row)!.checked).length;
    header.disabled = selectable.length === 0;
    header.checked = selectable.length > 0 && checked === selectable.length;
    header.indeterminate = checked > 0 && checked < selectable.length;
  }
  for (const bulk of table.querySelectorAll<HTMLElement>(BULK))
    bulk.hidden = selectedRows.length === 0;
  for (const counter of table.querySelectorAll<HTMLElement>(COUNTER)) {
    counter.textContent = String(selectedRows.length);
  }

  if (matched.length === 0 && rows.length > 0) emptyOf(table, rows);
  const empty = table.querySelector<HTMLElement>(EMPTY);
  if (empty) empty.hidden = matched.length > 0 || rows.length === 0;

  syncSort(table, state.sort);
  syncPanels(table, state);
  renderCounts(table, rows);
  renderRange(table, start + 1, start + onPage.length, matched.length);
  renderPagination(table, state.page, pages);

  if (notify) {
    emit<TableChangeDetail>(table, 'table:change', {
      selected: selectedRows.length,
      visible: matched.length,
      total: rows.length,
      page: state.page,
      pages,
      selectedRows,
      sort: state.sort && { ...state.sort },
    });
  }
}

// ── Действия ─────────────────────────────────────────────────────────────────

/** Заменяет набор значений поля; пустой набор снимает фильтр. */
function setFilter(table: HTMLElement, key: string, values: Iterable<string>): void {
  const state = stateOf(table);
  const next = new Set(values);
  if (sameSet(state.filters.get(key) ?? new Set(), next)) return;
  if (next.size) state.filters.set(key, next);
  else state.filters.delete(key);
  state.page = 1;
  syncControls(table, key, next);
  update(table, true);
}

function applyControl(table: HTMLElement, control: HTMLElement): void {
  const filter = parseFilter(control);
  if (!filter) return;
  const current = stateOf(table).filters.get(filter.key);

  if (isCheckbox(control)) {
    const next = new Set(isReset(filter.value) ? [] : current);
    if (!isReset(filter.value)) {
      if (control.checked) next.add(filter.value);
      else next.delete(filter.value);
    }
    setFilter(table, filter.key, next);
    return;
  }
  if (control instanceof HTMLSelectElement) {
    setFilter(table, filter.key, isReset(filter.value) ? [] : [filter.value]);
    return;
  }
  if (isReset(filter.value)) {
    setFilter(table, filter.key, []);
    return;
  }
  // У поля без кнопки «Все» (например, сохранённый фильтр в меню) повторный клик снимает его.
  // Вкладка так не умеет: в списке вкладок всегда должна быть выбрана одна. Радио — тоже.
  const hasReset = filterControls(table, filter.key).some((item) => isReset(item.filter.value));
  const toggle =
    !hasReset &&
    control.getAttribute('role') !== 'tab' &&
    !(control instanceof HTMLInputElement) &&
    current?.size === 1 &&
    current.has(filter.value);
  setFilter(table, filter.key, toggle ? [] : [filter.value]);
}

function setPage(table: HTMLElement, page: number): void {
  const state = stateOf(table);
  if (state.page === page) return;
  state.page = page;
  update(table, true);
}

function setSort(table: HTMLElement, sort: TableSort | null): void {
  const state = stateOf(table);
  if (sortId(state.sort) === sortId(sort)) {
    syncSort(table, state.sort); // <select> мог разойтись с состоянием
    return;
  }
  state.sort = sort;
  state.page = 1;
  update(table, true);
}

function resetTable(table: HTMLElement): void {
  const state = stateOf(table);
  const keys = new Set(filterControls(table).map((item) => item.filter.key));
  state.filters.clear();
  state.query = '';
  state.page = 1;
  for (const input of table.querySelectorAll<HTMLInputElement>(SEARCH)) input.value = '';
  for (const key of keys) syncControls(table, key, undefined);
  update(table, true);
}

/** Сбрасывает поля, представленные в панели фильтров; поиск и остальные поля остаются. */
function clearPanel(table: HTMLElement, panel: HTMLElement): void {
  const state = stateOf(table);
  const keys = new Set(filterControls(panel).map((item) => item.filter.key));
  for (const key of keys) {
    state.filters.delete(key);
    syncControls(table, key, undefined);
  }
  state.page = 1;
  update(table, true);
}

function clearSelection(table: HTMLElement): void {
  for (const row of rowsOf(table)) {
    const check = checkboxOf(row);
    if (check) check.checked = false;
  }
  update(table, true);
}

/** Перечитывает строки и фильтры — после того как строки добавили или убрали из разметки. */
export function refreshTable(table: HTMLElement): void {
  const old = states.get(table);
  searchCache = new WeakMap();
  states.delete(table);
  if (old) {
    // Исходный порядок и «сортировку по умолчанию» помним: иначе третий клик вернул бы не туда
    const state = stateOf(table);
    state.initial = old.initial;
    state.origin = old.origin;
    state.next = old.next;
    state.moved = old.moved;
  }
  update(table, false);
}

/**
 * Открывает страницу, на которой лежит строка (с учётом фильтров и сортировки) — например, после
 * того как её добавили или изменили. false — строки нет в списке или фильтры/поиск её скрывают.
 */
export function revealTableRow(row: HTMLElement): boolean {
  const table = row.closest<HTMLElement>(TABLE);
  if (!table) return false;
  const state = stateOf(table);
  const at = arrange(table, state).matched.indexOf(row);
  if (at < 0) return false;
  const size = pageSizeOf(table);
  setPage(table, size ? Math.floor(at / size) + 1 : 1);
  return true;
}

export function mountTable(root: Root): Cleanup {
  const tables =
    root instanceof HTMLElement && root.matches(TABLE)
      ? [root]
      : [...root.querySelectorAll<HTMLElement>(TABLE)];
  for (const table of tables) {
    // Заголовок-не-кнопка (th.th-sort) должен получать фокус, иначе с клавиатуры его не отсортировать
    for (const th of table.querySelectorAll<HTMLElement>(`th${SORT_CONTROL}`)) {
      if (!th.hasAttribute('tabindex') && !th.querySelector('button, a[href]')) th.tabIndex = 0;
    }
    update(table, false);
  }

  const tableOf = (el: Element) => el.closest<HTMLElement>(TABLE);
  const sortBy = (table: HTMLElement, th: HTMLElement) =>
    setSort(table, nextSort(stateOf(table), th));

  return combine([
    delegate(root, 'click', FILTER, (event, control) => {
      const table = tableOf(control);
      // Поля и флажки обрабатывает «change»: по клику на подпись значение ещё не поменялось
      if (!table || control instanceof HTMLSelectElement || control instanceof HTMLInputElement)
        return;
      if (control.matches(':disabled')) return;
      if (control instanceof HTMLAnchorElement) {
        // Ctrl/⌘/Shift + клик по ссылке — открыть её как обычно, а не фильтровать
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
      }
      applyControl(table, control);
    }),
    delegate(root, 'change', 'select[data-rose-filter]', (_event, select) => {
      const table = tableOf(select);
      if (table) applyControl(table, select);
    }),
    delegate(
      root,
      'change',
      'input[type="checkbox"][data-rose-filter], input[type="radio"][data-rose-filter]',
      (_event, input) => {
        const table = tableOf(input);
        // Радио шлёт «change» только тому, кого выбрали, но на всякий случай не реагируем на снятие
        if (table && (isCheckbox(input) || (input as HTMLInputElement).checked)) {
          applyControl(table, input);
        }
      },
    ),
    // Стрелками во вкладках выбор меняется без клика — ловим событие модуля вкладок
    listen(root, 'rose:tabs:change', (event) => {
      const tab = (event as CustomEvent<{ tab: HTMLElement }>).detail?.tab;
      const table = tab && tableOf(tab);
      if (table && tab.matches(FILTER)) applyControl(table, tab);
    }),
    delegate(root, 'click', SORT_CONTROL, (_event, control) => {
      const th = control.closest<HTMLElement>('th');
      const table = tableOf(control);
      if (th && table) sortBy(table, th);
    }),
    // Кнопка в заголовке нажимается сама; Enter и Пробел нужны, только если сортирует сам <th>
    delegate(root, 'keydown', `th${SORT_CONTROL}`, (event, th) => {
      const table = tableOf(th);
      if (!table || event.target !== th || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      sortBy(table, th);
    }),
    delegate(root, 'change', SORT_SELECT, (_event, select) => {
      const table = tableOf(select);
      if (table) setSort(table, parseSortValue((select as HTMLSelectElement).value));
    }),
    delegate(root, 'input', SEARCH, (_event, input) => {
      const table = tableOf(input);
      if (!table) return;
      const state = stateOf(table);
      const query = normalize((input as HTMLInputElement).value);
      if (query === state.query) return;
      state.query = query;
      state.page = 1;
      update(table, true);
    }),
    delegate(root, 'change', CHECK, (_event, input) => {
      const table = tableOf(input);
      if (!table) return;
      if (input.closest('thead')) {
        const checked = (input as HTMLInputElement).checked;
        for (const row of rowsOf(table)) {
          const check = checkboxOf(row);
          if (!row.hidden && check && !check.disabled) check.checked = checked;
        }
      }
      update(table, true);
    }),
    delegate(root, 'click', `${PAGINATION} [data-page]`, (_event, button) => {
      const table = tableOf(button);
      const page = Number.parseInt(button.dataset.page ?? '', 10);
      if (!table || !page || button.getAttribute('aria-disabled') === 'true') return;
      setPage(table, page);
    }),
    delegate(root, 'click', '[data-rose-table-reset]', (_event, button) => {
      const table = tableOf(button);
      if (table) resetTable(table);
    }),
    delegate(root, 'click', PANEL_CLEAR, (_event, button) => {
      const table = tableOf(button);
      const panel = button.closest<HTMLElement>(PANEL);
      if (table && panel) clearPanel(table, panel);
    }),
    delegate(root, 'click', '[data-rose-table-clear]', (_event, button) => {
      const table = tableOf(button);
      if (table) clearSelection(table);
    }),
  ]);
}
