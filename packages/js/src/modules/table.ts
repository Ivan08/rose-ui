import { combine, delegate, emit, listen, type Cleanup, type Root } from '../core/dom';
import { mediaQuery } from '../core/media';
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
 * (скрыт, пока ничего нет), а [data-rose-table-filters-clear] сбрасывает только эти поля. Если кнопка
 * счётчика или «Сбросить» стоит вне панели (кнопка открытия шторки), ссылка идёт по id панели:
 * data-rose-table-filter-count="#id", data-rose-table-filters-clear="#id". Панелью может быть и
 * <dialog class="filter-sidebar" data-rose-table-filters>: на экране от 80rem он — колонка рядом с
 * таблицей, на меньших — шторка (открывается обычным data-rose-modal-open; при расширении окна
 * до колонки модуль закрывает открытую шторку, чтобы она не повисла поверх страницы).
 *
 * Диапазоны и текст: <input data-rose-filter-min="поле"> и <input data-rose-filter-max="поле"> —
 * границы числа («от»/«до»; пустая — границы нет) или даты (type="date"; значения строк в ISO,
 * «12 дек 2026» и «12.12.2026» тоже подходят); <input data-rose-filter-text="поле"> — строка
 * содержит все слова (без учёта регистра и «ё»). Значение берётся так же, как при сортировке:
 * data-sort-<поле> (для дат — data-<поле>) строки, затем ячейка столбца с data-rose-sort="поле" или
 * data-col="поле" в th. Строка без значения под границы не подходит. Единица для «токена»
 * («50 000 ₽») — data-rose-filter-unit="₽" на любом предке поля. Диапазон и текст работают
 * вместе с остальными фильтрами по «И».
 *
 * Активные фильтры: [data-rose-table-active] — пустой блок; модуль кладёт в него .filter-token по
 * каждому выбранному значению, диапазону, тексту и поиску («Статус: Активные ×», «Сумма: от 1 000 до
 * 50 000 ₽ ×», «Поиск: “анна” ×») и кнопку «Сбросить всё»; пока фильтров нет, блок скрыт (hidden).
 * Подпись поля — data-rose-filter-label на самом элементе или на группе вокруг него (пустая —
 * без подписи), иначе подпись группы (aria-labelledby, aria-label, legend, .dropdown-label,
 * .filter-group-title), иначе aria-label поля. Крестик снимает ровно один фильтр; после него
 * фокус переходит на соседний токен.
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
 * Несколько уровней: Shift + клик по заголовку добавляет столбец следующим уровнем (повторный
 * Shift + клик — по убыванию, затем убирает уровень); обычный клик сортирует только по этому
 * столбцу. Строки с равным значением главного уровня упорядочивает следующий. У всех th уровней
 * стоят data-sort-level="1…" и data-sort-dir, а при двух и более уровнях в кнопке — номер
 * (.th-sort-level); aria-sort — только у главного столбца.
 *
 * Панель сортировки [data-rose-table-sort-panel] (в выпадающем меню или рядом с таблицей): модуль сам
 * рисует в [data-rose-sort-levels] строки «Сортировать по [поле] [↑/↓]», «Затем по [поле] [↑/↓] [×]».
 * Поля — из th с кнопкой .th-sort (подпись — текст заголовка) или из скрытого
 * <select data-rose-sort-fields> с option value="поле" внутри панели; поле на двух уровнях не
 * повторяется. Готовые кнопки разметки: [data-rose-sort-add] («Добавить уровень»; недоступна без
 * первого уровня и когда полей больше нет) и [data-rose-sort-reset] (возврат к сортировке из разметки);
 * [data-rose-table-sort-count] — число уровней (скрыто, пока их нет).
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
 * В detail: `sorts` — все уровни сортировки по порядку (пусто — исходный порядок); `sort` — только
 * первый из них или null (так было до многоуровневой сортировки; оставлено для совместимости).
 *
 * Скрытие столбцов («Колонки») — отдельный модуль columns: скрытые столбцы помечаются data-col-off,
 * а не hidden, поэтому поиск и фильтры по скрытым столбцам по-прежнему работают.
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
  /** Первый (главный) уровень сортировки; null — строки в исходном порядке. Оставлено для совместимости. */
  sort: TableSort | null;
  /** Все уровни сортировки по порядку: главный, затем «затем по…». Пустой массив — исходный порядок. */
  sorts: TableSort[];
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
const COUNT = '[data-rose-table-count]';
const SORT_SELECT = 'select[data-rose-table-sort]';
const SORT_CONTROL = '.th-sort';
const RANGE_MIN = 'input[data-rose-filter-min]';
const RANGE_MAX = 'input[data-rose-filter-max]';
const TEXT_FILTER = 'input[data-rose-filter-text]';
const ACTIVE = '[data-rose-table-active]';
const LABELED = '[data-rose-filter-label]';
const SORT_PANEL = '[data-rose-table-sort-panel]';
const SORT_LEVELS = '[data-rose-sort-levels]';
const SORT_FIELDS = 'select[data-rose-sort-fields]';
const SIDEBAR = 'dialog.filter-sidebar';
const CHECK = '.cell-check input[type="checkbox"]';
const HEADER_CHECK = 'thead .cell-check input[type="checkbox"]';
// Что не попадает в текст для поиска: меню действий, скрытое для глаз, иконки
const SKIP = '.dropdown-menu, [hidden], .sr-only, svg, script, style, template';
// Для сортировки ячейки ещё и аватары: инициалы — не часть имени; и номер уровня сортировки в заголовке
const SKIP_SORT = `${SKIP}, .avatar, .th-sort-level`;
// Подпись значения фильтра (в «токене»): без счётчиков, которые стоят рядом с названием
const SKIP_LABEL = `${SKIP}, .badge, .nav-meta, .filter-option-count, .filter-chip-count, [data-rose-table-count]`;

const CHEVRON_LEFT =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-icon="chevron-left"><polyline points="14 7 9 12 14 17"/></svg>';
const CHEVRON_RIGHT =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-icon="chevron-right"><polyline points="10 7 15 12 10 17"/></svg>';

/** Диапазон поля: границы так, как они стоят в полях ввода («» — границы нет). */
interface RangeFilter {
  min: string;
  max: string;
  /** Поле даты (<input type="date">): границы и значения строк сравниваются как ISO-дни, а не как числа. */
  date: boolean;
}

interface State {
  /** Выбранные значения по полям: внутри поля — «ИЛИ», между полями — «И». */
  filters: Map<string, Set<string>>;
  /** Диапазоны чисел и дат по полям. */
  ranges: Map<string, RangeFilter>;
  /** Текстовые фильтры по полям: подстрока в data-<поле> или в тексте ячейки столбца. */
  texts: Map<string, string>;
  query: string;
  /** Запрос так, как его набрали (для «токена» активного фильтра); `query` — нормализованный. */
  queryText: string;
  page: number;
  /** Уровни сортировки по порядку: главный, затем «затем по…». */
  sorts: TableSort[];
  /** Сортировка из разметки: к ней возвращает третий клик по заголовкам и «Сбросить» в панели. */
  initial: TableSort[];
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
/** Пробелы схлопнуты, края обрезаны — для подписей и значений, которые показывают человеку. */
const clean = (text: string) => text.replace(/\s+/g, ' ').trim();
const checkboxOf = (row: HTMLElement) => row.querySelector<HTMLInputElement>(CHECK);

function rowsOf(table: HTMLElement): HTMLElement[] {
  // JSX пишет булев атрибут как "true" — это не селектор, а «включено»
  const own = table.dataset.roseTable;
  const selector = own && own !== 'true' ? own : 'tbody tr';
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

const sortId = (sort: TableSort) => `${sort.dir}:${sort.field ?? `#${sort.column}`}`;
const sortsId = (sorts: TableSort[]) => sorts.map(sortId).join('|');

/** «price:desc» → { field: "price", dir: "desc" }; пустое значение, «none» и «default» — без сортировки. */
function parseSortValue(value: string): TableSort | null {
  const [field = '', dir = 'asc'] = value.trim().split(':');
  if (!field || field === 'none' || field === 'default') return null;
  return { field, dir: dir.trim() === 'desc' ? 'desc' : 'asc' };
}

/** Сортировка из разметки: <select>, затем заголовки с aria-sort (главный) и data-sort-level / data-sort-dir. */
function readSorts(table: HTMLElement): TableSort[] {
  for (const select of table.querySelectorAll<HTMLSelectElement>(SORT_SELECT)) {
    const sort = parseSortValue(select.value);
    if (sort) return [sort];
  }
  const levels: { level: number; sort: TableSort }[] = [];
  for (const th of table.querySelectorAll<HTMLElement>('th')) {
    if (!sortControlOf(th)) continue;
    const aria = th.getAttribute('aria-sort');
    const dir =
      aria === 'ascending' || th.getAttribute('data-sort-dir') === 'asc'
        ? 'asc'
        : aria === 'descending' || th.getAttribute('data-sort-dir') === 'desc'
          ? 'desc'
          : null;
    if (!dir) continue;
    const level = Number.parseInt(th.getAttribute('data-sort-level') ?? '', 10) || 1;
    levels.push({ level, sort: { ...headerKey(th), dir } });
  }
  return levels.sort((a, b) => a.level - b.level).map((item) => item.sort);
}

/** Что будет после клика по заголовку: по возрастанию → по убыванию → сортировка из разметки / исходный порядок. */
function nextSort(state: State, th: HTMLElement): TableSort[] {
  const key = headerKey(th);
  const steps: TableSort[][] = [[{ ...key, dir: 'asc' }], [{ ...key, dir: 'desc' }]];
  // Если «по умолчанию» уже сортирует этот столбец, третьего шага нет — только туда и обратно
  if (!state.initial.length || !headerMatches(th, state.initial[0]!)) steps.push(state.initial);
  const at = steps.findIndex((step) => sortsId(step) === sortsId(state.sorts));
  return steps[(at + 1) % steps.length] ?? [];
}

/** Shift+клик: столбец добавляется следующим уровнем; повторный — меняет направление; ещё один — убирает уровень. */
function addSortLevel(state: State, th: HTMLElement): TableSort[] {
  const at = state.sorts.findIndex((sort) => headerMatches(th, sort));
  if (at < 0) return [...state.sorts, { ...headerKey(th), dir: 'asc' }];
  if (state.sorts[at]!.dir === 'asc')
    return state.sorts.map((sort, i) => (i === at ? { ...sort, dir: 'desc' } : sort));
  return state.sorts.filter((_, i) => i !== at);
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

/**
 * Строки в порядке сортировки (устойчиво: равные по всем уровням остаются в исходном порядке).
 * Пустые — всегда в конце, числа и даты — перед текстом: при любом направлении.
 */
function sortedRows(state: State, rows: HTMLElement[]): HTMLElement[] {
  rememberNewRows(state, rows);
  const index = (row: HTMLElement) => state.origin.get(row)!;
  const levels = state.sorts.map((sort) => ({
    sign: sort.dir === 'desc' ? -1 : 1,
    values: new Map(rows.map((row) => [row, sortValueOf(row, sort)] as const)),
  }));
  return [...rows].sort((a, b) => {
    for (const { sign, values } of levels) {
      const va = values.get(a)!;
      const vb = values.get(b)!;
      let result: number;
      if (va === null || vb === null) result = va === vb ? 0 : va === null ? 1 : -1;
      else if (typeof va !== typeof vb) result = typeof va === 'number' ? -1 : 1;
      else result = compareValues(va, vb) * sign;
      if (result) return result;
    }
    return index(a) - index(b);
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
  const sorts = readSorts(table);
  const queryText = clean(table.querySelector<HTMLInputElement>(SEARCH)?.value ?? '');
  state = {
    filters,
    ranges: readRanges(table),
    texts: readTexts(table),
    query: normalize(queryText),
    queryText,
    page: Number.parseInt(current ?? '', 10) || 1,
    sorts,
    initial: sorts,
    origin: new WeakMap(),
    next: 0,
    moved: false,
  };
  for (const row of rowsOf(table)) state.origin.set(row, state.next++);
  states.set(table, state);
  return state;
}

// ── Диапазоны и текстовые фильтры ────────────────────────────────────────────

const ISO_DAY = /^(\d{4}-\d{2}-\d{2})(?:$|[T ])/;
const MONTH_NAMES = [
  'янв',
  'фев',
  'мар',
  'апр',
  'мая',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
];

/** Строка → день «ГГГГ-ММ-ДД» (ISO, «12 дек 2026», «12.12.2026») или null; часовой пояс не участвует. */
function dayOf(raw: string): string | null {
  const text = clean(raw);
  const iso = ISO_DAY.exec(text);
  if (iso) return iso[1]!;
  const day = (year: number, month: number, date: number) =>
    new Date(Date.UTC(year, month, date)).toISOString().slice(0, 10);
  const word = DATE_WORDS.exec(text);
  const month = word ? MONTHS[word[2]!.slice(0, 3).toLowerCase()] : undefined;
  if (word && month !== undefined)
    return day(word[3] ? Number(word[3]) : new Date().getFullYear(), month, Number(word[1]));
  const dots = DATE_DOTS.exec(text);
  return dots ? day(Number(dots[3]), Number(dots[2]) - 1, Number(dots[1])) : null;
}

/** Граница диапазона из поля: число или ISO-день; пустое и неразборчивое — границы нет. */
function boundOf(raw: string, date: boolean): number | string | null {
  const text = raw.trim();
  if (!text) return null;
  if (date) return dayOf(text);
  const number = Number(text.replace(/[\s\u00a0]/g, '').replace(',', '.'));
  return Number.isNaN(number) ? null : number;
}

const isRangeActive = (range: RangeFilter) =>
  boundOf(range.min, range.date) !== null || boundOf(range.max, range.date) !== null;

/** Поля диапазонов: input[data-rose-filter-min|max="поле"]. */
function rangeInputs(scope: ParentNode, field?: string) {
  return [...scope.querySelectorAll<HTMLInputElement>(`${RANGE_MIN}, ${RANGE_MAX}`)]
    .map((input) => {
      const min = input.hasAttribute('data-rose-filter-min');
      const name = (
        input.getAttribute(min ? 'data-rose-filter-min' : 'data-rose-filter-max') ?? ''
      ).trim();
      return { input, field: name, bound: min ? ('min' as const) : ('max' as const) };
    })
    .filter((item) => item.field && (field === undefined || item.field === field));
}

function textInputs(scope: ParentNode, field?: string) {
  return [...scope.querySelectorAll<HTMLInputElement>(TEXT_FILTER)]
    .map((input) => ({ input, field: (input.getAttribute('data-rose-filter-text') ?? '').trim() }))
    .filter((item) => item.field && (field === undefined || item.field === field));
}

function readRanges(table: HTMLElement): Map<string, RangeFilter> {
  const ranges = new Map<string, RangeFilter>();
  for (const { input, field, bound } of rangeInputs(table)) {
    const range = ranges.get(field) ?? { min: '', max: '', date: false };
    range[bound] = input.value.trim();
    range.date ||= input.type === 'date';
    ranges.set(field, range);
  }
  for (const [field, range] of ranges) if (!isRangeActive(range)) ranges.delete(field);
  return ranges;
}

function readTexts(table: HTMLElement): Map<string, string> {
  const texts = new Map<string, string>();
  for (const { input, field } of textInputs(table)) {
    const value = clean(input.value);
    if (value && !texts.has(field)) texts.set(field, value);
  }
  return texts;
}

/** Поля ввода приводятся к состоянию (кроме того, где печатают, — у него каретку трогать нельзя). */
function syncInputs(table: HTMLElement, state: State, except?: HTMLElement): void {
  for (const { input, field, bound } of rangeInputs(table)) {
    const value = state.ranges.get(field)?.[bound] ?? '';
    if (input !== except && input.value !== value) input.value = value;
  }
  for (const { input, field } of textInputs(table)) {
    const value = state.texts.get(field) ?? '';
    if (input !== except && clean(input.value) !== value) input.value = value;
  }
}

/** Номер столбца поля: заголовок с data-rose-sort="поле" или data-col="поле"; -1 — такого столбца нет. */
function fieldColumn(table: HTMLElement, field: string): number {
  for (const th of table.querySelectorAll<HTMLElement>('thead th')) {
    if (th.dataset.roseSort?.trim() === field || th.dataset.col?.trim() === field)
      return columnOf(th);
  }
  return -1;
}

/**
 * Значения поля строки по порядку важности: атрибуты строки, затем ячейка столбца
 * (её data-sort, <time datetime>, текст). Для дат data-<поле> важнее data-sort-<поле>, для чисел — наоборот.
 */
function rawValues(row: HTMLElement, field: string, column: number, date: boolean): string[] {
  const names = date
    ? [`data-${field}`, `data-sort-${field}`]
    : [`data-sort-${field}`, `data-${field}`];
  const out: string[] = [];
  for (const name of names) {
    const value = row.getAttribute(name);
    if (value !== null) out.push(value);
  }
  const cell = column >= 0 ? (row.children[column] as HTMLElement | undefined) : undefined;
  if (cell) {
    const sort = cell.getAttribute('data-sort');
    if (sort !== null) out.push(sort);
    const time = cell.querySelector('time[datetime]')?.getAttribute('datetime');
    if (time) out.push(time);
    const parts: string[] = [];
    collectText(cell, parts, SKIP_SORT);
    out.push(parts.join(' '));
  }
  return out;
}

interface Prepared {
  words: string[];
  ranges: {
    field: string;
    column: number;
    date: boolean;
    lo: number | string | null;
    hi: number | string | null;
  }[];
  texts: { field: string; column: number; words: string[] }[];
}

function prepare(table: HTMLElement, state: State): Prepared {
  return {
    words: state.query ? state.query.split(' ') : [],
    ranges: [...state.ranges]
      .filter(([, range]) => isRangeActive(range))
      .map(([field, range]) => ({
        field,
        column: fieldColumn(table, field),
        date: range.date,
        lo: boundOf(range.min, range.date),
        hi: boundOf(range.max, range.date),
      })),
    texts: [...state.texts].map(([field, text]) => ({
      field,
      column: fieldColumn(table, field),
      words: normalize(text).split(' '),
    })),
  };
}

function inRange(row: HTMLElement, range: Prepared['ranges'][number]): boolean {
  let value: number | string | null = null;
  for (const raw of rawValues(row, range.field, range.column, range.date)) {
    if (range.date) value = dayOf(raw);
    else {
      const parsed = parseValue(raw);
      value = typeof parsed === 'number' ? parsed : null;
    }
    if (value !== null) break;
  }
  // У строки нет значения — под границы она не подходит
  if (value === null) return false;
  return (range.lo === null || value >= range.lo) && (range.hi === null || value <= range.hi);
}

function hasText(row: HTMLElement, filter: Prepared['texts'][number]): boolean {
  const parts = [row.getAttribute(`data-${filter.field}`) ?? ''];
  const cell =
    filter.column >= 0 ? (row.children[filter.column] as HTMLElement | undefined) : undefined;
  if (cell) collectText(cell, parts);
  const text = normalize(parts.join(' '));
  return filter.words.every((word) => text.includes(word));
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

function matches(row: HTMLElement, state: State, prepared: Prepared): boolean {
  for (const [key, values] of state.filters) {
    const have = row.getAttribute(`data-${key}`);
    if (!have || !have.split(/\s+/).some((value) => values.has(value))) return false;
  }
  if (!prepared.ranges.every((range) => inRange(row, range))) return false;
  if (!prepared.texts.every((filter) => hasText(row, filter))) return false;
  if (!prepared.words.length) return true;
  const text = searchTextOf(row);
  return prepared.words.every((word) => text.includes(word));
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

/** Номер уровня сортировки у заголовка: виден, только когда уровней больше одного. */
function setSortLevel(control: HTMLElement, level: number, dir: TableSort['dir']): void {
  let badge = control.querySelector<HTMLElement>(':scope > .th-sort-level');
  if (!level) {
    badge?.remove();
    return;
  }
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'th-sort-level';
    control.append(badge);
  }
  const text = `${level}`;
  const hint = `уровень сортировки ${level}, ${dir === 'asc' ? 'по возрастанию' : 'по убыванию'}`;
  if (badge.dataset.level === `${text}:${dir}`) return;
  badge.dataset.level = `${text}:${dir}`;
  badge.innerHTML = `<span aria-hidden="true">${text}</span><span class="sr-only">, ${hint}</span>`;
}

/**
 * aria-sort (только у главного уровня — так велит ARIA), data-sort-level / data-sort-dir, иконки и номера
 * уровней заголовков; значение <select data-rose-table-sort> — по текущей сортировке.
 */
function syncSort(table: HTMLElement, sorts: TableSort[]): void {
  for (const th of table.querySelectorAll<HTMLElement>('th')) {
    const control = sortControlOf(th);
    if (!control) continue;
    const at = sorts.findIndex((sort) => headerMatches(th, sort));
    const sort = sorts[at];
    if (at === 0 && sort)
      th.setAttribute('aria-sort', sort.dir === 'asc' ? 'ascending' : 'descending');
    else th.removeAttribute('aria-sort');
    if (sort) {
      th.setAttribute('data-sort-level', String(at + 1));
      th.setAttribute('data-sort-dir', sort.dir);
    } else {
      th.removeAttribute('data-sort-level');
      th.removeAttribute('data-sort-dir');
    }
    setSortIcon(control, !!sort);
    setSortLevel(control, sort && sorts.length > 1 ? at + 1 : 0, sort?.dir ?? 'asc');
  }
  const [first] = sorts;
  for (const select of table.querySelectorAll<HTMLSelectElement>(SORT_SELECT)) {
    // Сортировка по столбцу без поля или в несколько уровней в списке не представлена
    if (first && (first.field === undefined || sorts.length > 1)) continue;
    const wanted = first ? `${first.field}:${first.dir}` : '';
    if ([...select.options].some((option) => option.value === wanted)) select.value = wanted;
  }
}

// ── Панель сортировки ────────────────────────────────────────────────────────

interface SortField {
  value: string;
  label: string;
}

let sortPanelUid = 0;
/** Что сфокусировать после ближайшей перерисовки панели: «field:1», «dir:0», «remove:2». */
let sortFocus: string | null = null;

const sortValue = (sort: TableSort) => sort.field ?? `#${sort.column}`;

/** Поля панели сортировки: <option> внутри панели или заголовки th[data-rose-sort] (подпись — текст заголовка). */
function sortFieldsOf(table: HTMLElement, panel: HTMLElement): SortField[] {
  const own = panel.querySelector<HTMLSelectElement>(SORT_FIELDS);
  if (own)
    return [...own.options]
      .filter((option) => option.value)
      .map((option) => ({ value: option.value, label: clean(option.textContent ?? '') }));
  const fields: SortField[] = [];
  for (const th of table.querySelectorAll<HTMLElement>('thead th')) {
    if (!sortControlOf(th)) continue;
    const parts: string[] = [];
    collectText(th, parts, SKIP_SORT);
    const key = headerKey(th);
    const value = sortValue({ ...key, dir: 'asc' });
    if (!fields.some((field) => field.value === value))
      fields.push({ value, label: clean(parts.join(' ')) || value });
  }
  return fields;
}

/** «amount» или «#2» + направление → уровень сортировки (с номером столбца, если есть такой заголовок). */
function sortFromValue(table: HTMLElement, value: string, dir: TableSort['dir']): TableSort {
  if (value.startsWith('#')) return { column: Number(value.slice(1)), dir };
  const th = [...table.querySelectorAll<HTMLElement>('thead th')].find(
    (item) => item.dataset.roseSort?.trim() === value,
  );
  return th ? { ...headerKey(th), dir } : { field: value, dir };
}

const ARROW_UP =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-icon="arrow-up"><path d="M12 20V4.5"/><path d="M6.5 10 12 4.5 17.5 10"/></svg>';
const ARROW_DOWN =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-icon="arrow-down"><path d="M12 4v15.5"/><path d="M6.5 14 12 19.5 17.5 14"/></svg>';
const CROSS =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-icon="x"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>';

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function sortLevelHtml(
  index: number,
  sorts: TableSort[],
  fields: SortField[],
  uid: string,
): string {
  const sort = sorts[index];
  const used = new Set(sorts.filter((_, i) => i !== index).map(sortValue));
  const current = sort ? sortValue(sort) : '';
  const known = !current || fields.some((field) => field.value === current);
  // Первый уровень можно снять выбором пустого пункта; следующие — кнопкой «убрать»
  const options =
    (index === 0
      ? `<option value=""${sort ? '' : ' selected'}>${sorts.length ? 'Без сортировки' : 'Не выбрано'}</option>`
      : '') +
    (known
      ? ''
      : `<option value="${escapeHtml(current)}" selected>${escapeHtml(current)}</option>`) +
    fields
      .map(
        (field) =>
          `<option value="${escapeHtml(field.value)}"${field.value === current ? ' selected' : ''}${
            used.has(field.value) ? ' disabled' : ''
          }>${escapeHtml(field.label)}</option>`,
      )
      .join('');
  const dir = sort?.dir ?? 'asc';
  const dirLabel = sort
    ? dir === 'asc'
      ? 'По возрастанию. Нажмите, чтобы сортировать по убыванию'
      : 'По убыванию. Нажмите, чтобы сортировать по возрастанию'
    : 'Направление (сначала выберите поле)';
  const title = dir === 'asc' ? 'По возрастанию' : 'По убыванию';
  const level = index + 1;
  return `<div class="sort-level" data-level="${index}">
<label class="sort-level-label" for="${uid}-${index}">${index === 0 ? 'Сортировать по' : 'Затем по'}</label>
<select class="select input-sm" id="${uid}-${index}" data-rose-sort-field aria-label="${index === 0 ? 'Сортировать по' : 'Затем по'}, уровень ${level}">${options}</select>
<button type="button" class="btn btn-outline btn-icon btn-sm tone-neutral" data-rose-sort-dir aria-label="${dirLabel}" title="${title}"${sort ? '' : ' disabled'}>${dir === 'asc' ? ARROW_UP : ARROW_DOWN}</button>
${sorts.length > 1 ? `<button type="button" class="btn btn-ghost btn-icon btn-sm tone-neutral" data-rose-sort-remove aria-label="Убрать уровень ${level}" title="Убрать уровень">${CROSS}</button>` : ''}
</div>`;
}

/** Панели сортировки: строки уровней рисует модуль, «Добавить» и «Сбросить» — из разметки; счётчик уровней на кнопке. */
function syncSortPanels(table: HTMLElement, state: State): void {
  for (const panel of table.querySelectorAll<HTMLElement>(SORT_PANEL)) {
    const fields = sortFieldsOf(table, panel);
    const count = state.sorts.length;
    for (const counter of panel.querySelectorAll<HTMLElement>('[data-rose-table-sort-count]')) {
      counter.textContent = String(count);
      counter.hidden = count === 0;
    }
    const add = panel.querySelector<HTMLButtonElement>('[data-rose-sort-add]');
    if (add) add.disabled = count === 0 || count >= fields.length;
    const reset = panel.querySelector<HTMLButtonElement>('[data-rose-sort-reset]');
    if (reset) reset.disabled = sortsId(state.sorts) === sortsId(state.initial);

    const container = panel.querySelector<HTMLElement>(SORT_LEVELS);
    if (!container) continue;
    const signature = JSON.stringify([state.sorts.map(sortId), fields.map((field) => field.value)]);
    if (container.dataset.roseTableRendered === signature && !sortFocus) continue;

    // Перерисовка отнимает у поля фокус — вернём его на то же место
    const active = document.activeElement as HTMLElement | null;
    const row =
      active && container.contains(active) ? active.closest<HTMLElement>('.sort-level') : null;
    const kind = ['field', 'dir', 'remove'].find((name) =>
      active?.hasAttribute(`data-rose-sort-${name}`),
    );
    const focus = sortFocus ?? (row && kind ? `${kind}:${row.dataset.level}` : null);
    sortFocus = null;

    const uid = container.dataset.uid ?? (container.dataset.uid = `rose-sort-${++sortPanelUid}`);
    const levels = Math.max(1, state.sorts.length);
    if (container.dataset.roseTableRendered !== signature) {
      container.innerHTML = Array.from({ length: levels }, (_, i) =>
        sortLevelHtml(i, state.sorts, fields, uid),
      ).join('');
      container.dataset.roseTableRendered = signature;
      // Выбранное значение ставим явно: `selected` в разметке не везде учитывается при подмене содержимого
      container
        .querySelectorAll<HTMLSelectElement>('[data-rose-sort-field]')
        .forEach((select, i) => {
          select.value = state.sorts[i] ? sortValue(state.sorts[i]!) : '';
        });
    }
    if (focus) {
      const [name, level] = focus.split(':');
      const at = Math.min(Number(level), levels - 1);
      (
        container.querySelector<HTMLElement>(`[data-level="${at}"] [data-rose-sort-${name}]`) ??
        container.querySelector<HTMLElement>(`[data-level="${at}"] [data-rose-sort-field]`)
      )?.focus();
    }
  }
}

// ── Активные фильтры ─────────────────────────────────────────────────────────

/** Один «токен» активного фильтра: что снимает крестик. */
interface Token {
  kind: 'filter' | 'range' | 'text' | 'query';
  key: string;
  value: string;
  label: string;
  /** Что показано в токене (без подписи поля). */
  text: string;
}

const tokenText = (token: Token) => (token.label ? `${token.label}: ${token.text}` : token.text);

/** Подпись значения: текст вкладки, пункта, подписи флажка или выбранного <option> — без счётчиков. */
function controlText(control: HTMLElement): string {
  if (control instanceof HTMLSelectElement)
    return clean(control.selectedOptions[0]?.textContent ?? '');
  const holder =
    control instanceof HTMLInputElement
      ? (control.closest('label') ?? control.labels?.[0] ?? null)
      : control;
  const parts: string[] = [];
  if (holder) collectText(holder, parts, SKIP_LABEL);
  return clean(parts.join(' ')) || clean(control.getAttribute('aria-label') ?? '');
}

/** Подпись группы, в которой лежит элемент: aria-labelledby, aria-label, legend или заголовок группы. */
function groupLabel(control: HTMLElement): string {
  const group = control.closest<HTMLElement>('[role="group"], fieldset, .filter-group');
  if (!group) return '';
  const ids = (group.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean);
  const named = clean(ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' '));
  if (named) return named;
  const aria = clean(group.getAttribute('aria-label') ?? '');
  if (aria) return aria;
  return clean(
    group.querySelector('legend, .dropdown-label, .filter-group-title')?.textContent ?? '',
  );
}

/**
 * Подпись поля для токена: data-rose-filter-label на самом элементе или на группе вокруг него
 * (пустое значение — «без подписи»), иначе подпись группы, иначе aria-label поля ввода.
 */
function labelOf(control: HTMLElement): string {
  const own = control.closest<HTMLElement>(LABELED);
  if (own) return clean(own.getAttribute('data-rose-filter-label') ?? '');
  const group = groupLabel(control);
  if (group) return group;
  return control instanceof HTMLInputElement || control instanceof HTMLSelectElement
    ? clean(control.getAttribute('aria-label') ?? '')
    : '';
}

function dayText(day: string): string {
  const [year, month, date] = day.split('-');
  return `${Number(date)} ${MONTH_NAMES[Number(month) - 1] ?? month} ${year}`;
}

function rangeText(range: RangeFilter, unit: string): string {
  const lo = boundOf(range.min, range.date);
  const hi = boundOf(range.max, range.date);
  const show = (bound: number | string) =>
    typeof bound === 'number' ? format(bound) : dayText(bound);
  // Единица — один раз, в конце: «от 1 000 до 50 000 ₽»
  const tail = !range.date && unit ? ` ${unit}` : '';
  const from = range.date ? 'с' : 'от';
  const to = range.date ? 'по' : 'до';
  if (lo !== null && hi !== null) return `${from} ${show(lo)} ${to} ${show(hi)}${tail}`;
  return lo !== null ? `${from} ${show(lo)}${tail}` : `${to} ${show(hi!)}${tail}`;
}

function buildTokens(table: HTMLElement, state: State): Token[] {
  const tokens: Token[] = [];
  for (const [key, values] of state.filters) {
    const controls = filterControls(table, key);
    const label = controls.map((item) => labelOf(item.control)).find(Boolean) ?? '';
    // Подпись значения берём у первого элемента, который это значение выбирает
    for (const value of values) {
      const holder = controls.find((item) => item.filter.value === value)?.control;
      tokens.push({
        kind: 'filter',
        key,
        value,
        label,
        text: (holder && controlText(holder)) || value,
      });
    }
  }
  for (const [field, range] of state.ranges) {
    if (!isRangeActive(range)) continue;
    const inputs = rangeInputs(table, field).map((item) => item.input);
    const unit =
      inputs
        .map((input) =>
          input.closest('[data-rose-filter-unit]')?.getAttribute('data-rose-filter-unit'),
        )
        .find(Boolean) ?? '';
    const label = inputs.map(labelOf).find(Boolean) ?? field;
    tokens.push({ kind: 'range', key: field, value: '', label, text: rangeText(range, unit) });
  }
  for (const [field, text] of state.texts) {
    const label =
      textInputs(table, field)
        .map((item) => labelOf(item.input))
        .find(Boolean) ?? field;
    tokens.push({ kind: 'text', key: field, value: '', label, text: `“${text}”` });
  }
  if (state.query) {
    const input = table.querySelector<HTMLInputElement>(SEARCH);
    const own = input?.closest<HTMLElement>(LABELED);
    const label = own ? clean(own.getAttribute('data-rose-filter-label') ?? '') : 'Поиск';
    tokens.push({ kind: 'query', key: '', value: '', label, text: `“${state.queryText}”` });
  }
  return tokens;
}

const renderedTokens = new WeakMap<HTMLElement, string>();

/** [data-rose-table-active]: токены активных фильтров с крестиками и «Сбросить всё»; пуст и скрыт, когда фильтров нет. */
function renderActive(table: HTMLElement, state: State): void {
  const blocks = table.querySelectorAll<HTMLElement>(ACTIVE);
  if (!blocks.length) return;
  const tokens = buildTokens(table, state);
  const signature = JSON.stringify(tokens);
  for (const block of blocks) {
    block.hidden = tokens.length === 0;
    if (renderedTokens.get(block) === signature) continue;
    renderedTokens.set(block, signature);
    if (!block.hasAttribute('role')) block.setAttribute('role', 'group');
    if (!block.hasAttribute('aria-label')) block.setAttribute('aria-label', 'Активные фильтры');
    block.innerHTML =
      tokens
        .map(
          (token) =>
            `<span class="filter-token"><span class="filter-token-text">${
              token.label
                ? `<span class="filter-token-label">${escapeHtml(token.label)}:</span> `
                : ''
            }${escapeHtml(token.text)}</span><button type="button" class="filter-token-remove" data-rose-token-remove data-token-kind="${token.kind}" data-token-key="${escapeHtml(token.key)}" data-token-value="${escapeHtml(token.value)}" aria-label="Убрать фильтр: ${escapeHtml(tokenText(token))}">${CROSS}</button></span>`,
        )
        .join('') +
      (tokens.length
        ? '<button type="button" class="btn btn-ghost btn-sm tone-neutral filter-tokens-clear" data-rose-table-reset>Сбросить всё</button>'
        : '');
  }
}

/** Поля, которые есть в панели: значения фильтров, диапазоны и текстовые поля. */
function panelFields(panel: HTMLElement) {
  return {
    keys: new Set(filterControls(panel).map((item) => item.filter.key)),
    ranges: new Set(rangeInputs(panel).map((item) => item.field)),
    texts: new Set(textInputs(panel).map((item) => item.field)),
  };
}

/** Сколько значений, диапазонов и текстовых фильтров выбрано в полях панели. */
function panelCount(panel: HTMLElement, state: State): number {
  const fields = panelFields(panel);
  let count = 0;
  for (const key of fields.keys) count += state.filters.get(key)?.size ?? 0;
  for (const field of fields.ranges) {
    const range = state.ranges.get(field);
    if (range && isRangeActive(range)) count++;
  }
  for (const field of fields.texts) if (state.texts.has(field)) count++;
  return count;
}

/** Всё, что относится к панели: внутри неё и снаружи по ссылке data-…="#id панели" (кнопка шторки). */
function panelParts<T extends HTMLElement>(
  table: HTMLElement,
  panel: HTMLElement,
  name: string,
): T[] {
  const outside = panel.id ? [...table.querySelectorAll<T>(`[${name}="#${panel.id}"]`)] : [];
  return [...new Set([...panel.querySelectorAll<T>(`[${name}]`), ...outside])];
}

/** Счётчик и «Сбросить» панелей фильтров: сколько значений выбрано в полях, что есть в панели. */
function syncPanels(table: HTMLElement, state: State): void {
  for (const panel of table.querySelectorAll<HTMLElement>(PANEL)) {
    const count = panelCount(panel, state);
    for (const counter of panelParts(table, panel, 'data-rose-table-filter-count')) {
      counter.textContent = String(count);
      counter.hidden = count === 0;
    }
    for (const clear of panelParts<HTMLButtonElement>(
      table,
      panel,
      'data-rose-table-filters-clear',
    ))
      clear.disabled = count === 0;
  }
}

/** Все строки в порядке показа и те из них, что проходят фильтры и поиск. */
function arrange(table: HTMLElement, state: State) {
  let rows = rowsOf(table);
  // Порядок в DOM: пока ничего не сортировали, строки трогать нельзя (их могли добавить из кода)
  if (state.sorts.length || state.moved) {
    rows = sortedRows(state, rows);
    if (placeRows(rows)) state.moved = true;
  }
  const prepared = prepare(table, state);
  return { rows, matched: rows.filter((row) => matches(row, state, prepared)) };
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

  syncSort(table, state.sorts);
  syncSortPanels(table, state);
  syncPanels(table, state);
  renderActive(table, state);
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
      sort: state.sorts[0] ? { ...state.sorts[0] } : null,
      sorts: state.sorts.map((sort) => ({ ...sort })),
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

/** Заменяет уровни сортировки; `focus` — что сфокусировать в панели сортировки после перерисовки. */
function setSorts(table: HTMLElement, sorts: TableSort[], focus?: string): void {
  const state = stateOf(table);
  if (focus) sortFocus = focus;
  if (sortsId(state.sorts) === sortsId(sorts)) {
    syncSort(table, state.sorts); // <select> мог разойтись с состоянием
    if (focus) syncSortPanels(table, state);
    return;
  }
  state.sorts = sorts;
  state.page = 1;
  update(table, true);
}

/** Диапазон поля: меняется одна граница, остальное — как есть. */
function setRange(
  table: HTMLElement,
  field: string,
  bound: 'min' | 'max',
  input: HTMLInputElement,
): void {
  const state = stateOf(table);
  const range = state.ranges.get(field) ?? { min: '', max: '', date: false };
  const value = input.value.trim();
  if (range[bound] === value) return;
  range[bound] = value;
  range.date ||= input.type === 'date';
  if (isRangeActive(range)) state.ranges.set(field, range);
  else state.ranges.delete(field);
  state.page = 1;
  syncInputs(table, state, input);
  update(table, true);
}

function setText(table: HTMLElement, field: string, input: HTMLInputElement): void {
  const state = stateOf(table);
  const value = clean(input.value);
  if ((state.texts.get(field) ?? '') === value) return;
  if (value) state.texts.set(field, value);
  else state.texts.delete(field);
  state.page = 1;
  syncInputs(table, state, input);
  update(table, true);
}

function setQuery(table: HTMLElement, text: string, source?: HTMLInputElement): void {
  const state = stateOf(table);
  const value = clean(text);
  if (normalize(value) === state.query) return;
  state.query = normalize(value);
  state.queryText = value;
  state.page = 1;
  for (const input of table.querySelectorAll<HTMLInputElement>(SEARCH))
    if (input !== source) input.value = text;
  update(table, true);
}

function resetTable(table: HTMLElement): void {
  const state = stateOf(table);
  const keys = new Set(filterControls(table).map((item) => item.filter.key));
  state.filters.clear();
  state.ranges.clear();
  state.texts.clear();
  state.query = '';
  state.queryText = '';
  state.page = 1;
  for (const input of table.querySelectorAll<HTMLInputElement>(SEARCH)) input.value = '';
  for (const key of keys) syncControls(table, key, undefined);
  syncInputs(table, state);
  update(table, true);
}

/** Сбрасывает поля, представленные в панели фильтров; поиск и остальные поля остаются. */
function clearPanel(table: HTMLElement, panel: HTMLElement): void {
  const state = stateOf(table);
  const fields = panelFields(panel);
  for (const key of fields.keys) {
    state.filters.delete(key);
    syncControls(table, key, undefined);
  }
  for (const field of fields.ranges) state.ranges.delete(field);
  for (const field of fields.texts) state.texts.delete(field);
  syncInputs(table, state);
  state.page = 1;
  update(table, true);
}

/** Крестик токена: снимает один фильтр и ставит фокус на соседний токен (или на поле, которое его задавало). */
function removeToken(table: HTMLElement, button: HTMLElement): void {
  const state = stateOf(table);
  const block = button.closest<HTMLElement>(ACTIVE);
  const buttons = block ? [...block.querySelectorAll<HTMLElement>('[data-rose-token-remove]')] : [];
  const at = buttons.indexOf(button);
  const kind = button.dataset.tokenKind;
  const key = button.dataset.tokenKey ?? '';
  const value = button.dataset.tokenValue ?? '';

  if (kind === 'filter') {
    const next = new Set(state.filters.get(key));
    next.delete(value);
    setFilter(table, key, next);
  } else if (kind === 'range') {
    state.ranges.delete(key);
    state.page = 1;
    syncInputs(table, state);
    update(table, true);
  } else if (kind === 'text') {
    state.texts.delete(key);
    state.page = 1;
    syncInputs(table, state);
    update(table, true);
  } else if (kind === 'query') {
    setQuery(table, '');
  }

  const rest = block ? [...block.querySelectorAll<HTMLElement>('[data-rose-token-remove]')] : [];
  if (rest.length) {
    rest[Math.min(Math.max(at, 0), rest.length - 1)]!.focus();
    return;
  }
  // Токенов не осталось — вернём фокус полю, которое задавало фильтр (если оно на виду)
  const origin =
    kind === 'range'
      ? rangeInputs(table, key).map((item) => item.input)
      : kind === 'text'
        ? textInputs(table, key).map((item) => item.input)
        : kind === 'query'
          ? [...table.querySelectorAll<HTMLElement>(SEARCH)]
          : filterControls(table, key).map((item) => item.control);
  const visible = (el: Element | null | undefined): el is HTMLElement =>
    !!el && el.getClientRects().length > 0;
  // Поле в закрытой панели недоступно — тогда кнопка, которая её открывает (меню или шторка)
  const opener = (el: HTMLElement): HTMLElement | null => {
    const menu = el.closest<HTMLElement>('.dropdown');
    if (menu) return menu.querySelector<HTMLElement>('[data-rose-dropdown-trigger]');
    const sidebar = el.closest<HTMLElement>(SIDEBAR);
    return sidebar?.id
      ? ([...table.querySelectorAll<HTMLElement>('[data-rose-modal-open]')].find(
          (button) => button.getAttribute('data-rose-modal-open') === sidebar.id,
        ) ?? null)
      : null;
  };
  (
    origin.find(visible) ??
    origin.map(opener).find(visible) ??
    table.querySelector<HTMLElement>(SEARCH)
  )?.focus();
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
    state.sorts = old.sorts;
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

/** С этой ширины панель фильтров стоит в странице колонкой (xl в Tailwind), уже — выезжает шторкой. */
const SIDEBAR_QUERY = '(min-width: 80rem)';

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
  const sortBy = (table: HTMLElement, th: HTMLElement, event: { shiftKey: boolean }) => {
    const state = stateOf(table);
    setSorts(table, event.shiftKey ? addSortLevel(state, th) : nextSort(state, th));
  };
  /** Уровень, у которого нажали кнопку или сменили поле в панели сортировки. */
  const levelOf = (el: HTMLElement) =>
    Number(el.closest<HTMLElement>('.sort-level')?.dataset.level);
  const sortPanelFields = (table: HTMLElement, el: HTMLElement) => {
    const panel = el.closest<HTMLElement>(SORT_PANEL);
    return panel ? sortFieldsOf(table, panel) : [];
  };

  // Шторка фильтров (<dialog class="filter-sidebar">) на широком экране — колонка страницы: открытую закрываем
  const wide = mediaQuery(SIDEBAR_QUERY);
  const onWide = (event: MediaQueryListEvent) => {
    if (!event.matches) return;
    for (const dialog of root.querySelectorAll<HTMLDialogElement>(SIDEBAR))
      if (dialog.open) dialog.close();
  };
  wide?.addEventListener('change', onWide);

  return combine([
    () => wide?.removeEventListener('change', onWide),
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
    // Диапазоны и текстовые фильтры реагируют на каждую букву; «change» — на случай, когда «input» не пришёл
    ...(['input', 'change'] as const).flatMap((type) => [
      delegate(root, type, `${RANGE_MIN}, ${RANGE_MAX}`, (_event, el) => {
        const table = tableOf(el);
        const input = el as HTMLInputElement;
        const min = input.hasAttribute('data-rose-filter-min');
        const field = (
          input.getAttribute(min ? 'data-rose-filter-min' : 'data-rose-filter-max') ?? ''
        ).trim();
        if (table && field) setRange(table, field, min ? 'min' : 'max', input);
      }),
      delegate(root, type, TEXT_FILTER, (_event, el) => {
        const table = tableOf(el);
        const field = (el.getAttribute('data-rose-filter-text') ?? '').trim();
        if (table && field) setText(table, field, el as HTMLInputElement);
      }),
    ]),
    delegate(root, 'click', SORT_CONTROL, (event, control) => {
      const th = control.closest<HTMLElement>('th');
      const table = tableOf(control);
      if (th && table) sortBy(table, th, event);
    }),
    // Кнопка в заголовке нажимается сама; Enter и Пробел нужны, только если сортирует сам <th>
    delegate(root, 'keydown', `th${SORT_CONTROL}`, (event, th) => {
      const table = tableOf(th);
      if (!table || event.target !== th || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      sortBy(table, th, event);
    }),
    delegate(root, 'change', SORT_SELECT, (_event, select) => {
      const table = tableOf(select);
      const sort = table && parseSortValue((select as HTMLSelectElement).value);
      if (table) setSorts(table, sort ? [sort] : []);
    }),
    // Панель сортировки: поле уровня, направление, «убрать», «добавить», «сбросить»
    delegate(root, 'change', '[data-rose-sort-field]', (_event, el) => {
      const table = tableOf(el);
      if (!table) return;
      const at = levelOf(el);
      const state = stateOf(table);
      const value = (el as HTMLSelectElement).value;
      const sorts = [...state.sorts];
      if (!value) sorts.splice(at, 1);
      else sorts[at] = sortFromValue(table, value, sorts[at]?.dir ?? 'asc');
      setSorts(table, sorts, `field:${at}`);
    }),
    delegate(root, 'click', '[data-rose-sort-dir]', (_event, el) => {
      const table = tableOf(el);
      const at = levelOf(el);
      const sort = table && stateOf(table).sorts[at];
      if (!table || !sort) return;
      const sorts = stateOf(table).sorts.map((item, i) =>
        i === at
          ? { ...item, dir: item.dir === 'asc' ? ('desc' as const) : ('asc' as const) }
          : item,
      );
      setSorts(table, sorts, `dir:${at}`);
    }),
    delegate(root, 'click', '[data-rose-sort-remove]', (_event, el) => {
      const table = tableOf(el);
      if (!table) return;
      const at = levelOf(el);
      setSorts(
        table,
        stateOf(table).sorts.filter((_, i) => i !== at),
        `field:${at}`,
      );
    }),
    delegate(root, 'click', '[data-rose-sort-add]', (_event, el) => {
      const table = tableOf(el);
      if (!table) return;
      const sorts = stateOf(table).sorts;
      const used = new Set(sorts.map(sortValue));
      const free = sortPanelFields(table, el).find((field) => !used.has(field.value));
      if (free)
        setSorts(
          table,
          [...sorts, sortFromValue(table, free.value, 'asc')],
          `field:${sorts.length}`,
        );
    }),
    delegate(root, 'click', '[data-rose-sort-reset]', (_event, el) => {
      const table = tableOf(el);
      if (table) setSorts(table, [...stateOf(table).initial], 'field:0');
    }),
    delegate(root, 'input', SEARCH, (_event, input) => {
      const table = tableOf(input);
      if (table) setQuery(table, (input as HTMLInputElement).value, input as HTMLInputElement);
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
    delegate(root, 'click', '[data-rose-token-remove]', (_event, button) => {
      const table = tableOf(button);
      if (table) removeToken(table, button);
    }),
    delegate(root, 'click', '[data-rose-table-reset]', (_event, button) => {
      const table = tableOf(button);
      if (table) resetTable(table);
    }),
    delegate(root, 'click', '[data-rose-table-filters-clear]', (_event, button) => {
      const table = tableOf(button);
      const target = button.getAttribute('data-rose-table-filters-clear');
      // «Сбросить» внутри панели относится к ней, снаружи — к панели с id из значения («#id»)
      const panel = target?.startsWith('#')
        ? table?.querySelector<HTMLElement>(`${PANEL}${target}`)
        : button.closest<HTMLElement>(PANEL);
      if (table && panel) clearPanel(table, panel);
    }),
    delegate(root, 'click', '[data-rose-table-clear]', (_event, button) => {
      const table = tableOf(button);
      if (table) clearSelection(table);
    }),
  ]);
}
