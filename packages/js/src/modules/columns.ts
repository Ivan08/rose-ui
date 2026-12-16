import { combine, delegate, emit, resolveById, type Cleanup, type Root } from '../core/dom';
import { storage } from '../core/storage';

/**
 * Скрытие столбцов таблицы. Работает с любой <table> (data-rose-table не нужен).
 *
 * <table id="orders">
 *   <thead><tr>
 *     <th data-col="id" data-col-required>№</th>      ← столбец с ключом; обязательный не скрыть
 *     <th data-col="client">Клиент</th>
 *     <th data-col="date" data-col-hidden>Дата</th>    ← по умолчанию скрыт
 *   </tr></thead>
 *   <tbody>…</tbody>
 * </table>
 *
 * <div class="dropdown" data-rose-dropdown data-rose-columns="#orders" data-rose-columns-persist="orders">
 *   <button data-rose-dropdown-trigger>Колонки <span data-rose-columns-count hidden>0</span></button>
 *   <div class="dropdown-menu filter-panel" role="dialog" aria-label="Колонки" data-rose-keep-open>
 *     <label class="dropdown-item"><input type="checkbox" class="checkbox" data-rose-column="client"><span>Клиент</span></label>
 *     …
 *     <button data-rose-columns-all>Показать все</button> <button data-rose-columns-reset>По умолчанию</button>
 *   </div>
 * </div>
 *
 * Управляющий блок — любой элемент с [data-rose-columns]: в значении id таблицы («#orders»; можно id
 * обёртки, в которой одна таблица), без значения — ближайшая таблица с th[data-col] внутри общего
 * родителя. В нём флажки input[data-rose-column="ключ"] (отмечен — столбец виден), кнопки
 * [data-rose-columns-all] («Показать все») и [data-rose-columns-reset] («По умолчанию» — как задано
 * data-col-hidden), [data-rose-columns-count] — сколько столбцов скрыто (скрыт, пока ничего не скрыто).
 *
 * Скрытие — атрибут data-col-off на заголовке и ячейках этого столбца во всех строках (display: none
 * задаёт CSS библиотеки); ячейки с colspan (пустая строка «Ничего не найдено», детали строки) сужаются
 * на число скрытых под ними столбцов. Строки, добавленные позже, получают то же состояние сами
 * (MutationObserver), как и ячейки, добавленные в готовую строку. Текст скрытых ячеек остаётся в поиске и сортировке: скрыт вид, а не данные.
 * Обязательный столбец (data-col-required) и последний видимый скрыть нельзя — флажок отключён.
 *
 * Запоминание: data-rose-columns-persist="ключ" на таблице или управляющем блоке — выбор лежит в
 * localStorage под «rose:columns:ключ» (JSON {hidden, visible}; когда он совпал с умолчанием, запись
 * удаляется). Сохранённое состояние применяется при подключении модуля — до первой отрисовки, если
 * скрипт подключён обычным образом. Полностью от мигания защищает только сервер: столбцы, скрытые по
 * умолчанию, нужно отдавать сразу скрытыми (data-col-off на th и ячейках), а сохранённый выбор — класть
 * в cookie и рендерить так же.
 *
 * Событие rose:columns:change на таблице — после каждого изменения (не при подключении).
 */

export interface ColumnsChangeDetail {
  /** Ключи скрытых столбцов в порядке заголовков. */
  hidden: string[];
  /** Ключи видимых столбцов в порядке заголовков. */
  visible: string[];
}

const HEADER = 'th[data-col]';
const CONTROL = '[data-rose-columns]';
const BOX = 'input[data-rose-column]';
const STORAGE_PREFIX = 'rose:columns:';

interface Column {
  key: string;
  /** Номер столбца в строке (с учётом colspan предыдущих ячеек). */
  index: number;
  required: boolean;
  /** Скрыт по умолчанию. */
  initial: boolean;
}

interface State {
  hidden: Set<string>;
}

const states = new WeakMap<HTMLTableElement, State>();
const observers = new WeakMap<HTMLTableElement, MutationObserver>();

/** Исходный colspan ячейки: мы его меняем, поэтому настоящее значение хранится в data-col-span. */
const spanOf = (cell: Element) =>
  Number.parseInt(cell.getAttribute('data-col-span') ?? cell.getAttribute('colspan') ?? '', 10) ||
  1;

function indexOf(th: HTMLElement): number {
  let index = 0;
  for (let prev = th.previousElementSibling; prev; prev = prev.previousElementSibling)
    index += spanOf(prev);
  return index;
}

function columnsOf(table: HTMLTableElement): Column[] {
  const columns: Column[] = [];
  for (const th of table.querySelectorAll<HTMLElement>(HEADER)) {
    const key = (th.getAttribute('data-col') ?? '').trim();
    if (!key || th.closest('table') !== table || columns.some((column) => column.key === key))
      continue;
    const required = th.hasAttribute('data-col-required');
    columns.push({
      key,
      index: indexOf(th),
      required,
      initial: th.hasAttribute('data-col-hidden') && !required,
    });
  }
  return columns;
}

// ── Управляющие блоки ────────────────────────────────────────────────────────

/** Таблица, которой управляет блок: по id из значения или ближайшая таблица с заголовками data-col. */
function tableOfControl(control: HTMLElement): HTMLTableElement | null {
  const ref = (control.getAttribute('data-rose-columns') ?? '').trim();
  if (ref) {
    const el = resolveById<HTMLElement>(ref);
    if (!el) return null;
    return el instanceof HTMLTableElement ? el : el.querySelector('table');
  }
  for (let el = control.parentElement; el; el = el.parentElement) {
    const th = el.querySelector(HEADER);
    if (th) return th.closest('table');
  }
  return null;
}

function controlsOf(table: HTMLTableElement): HTMLElement[] {
  return [...table.ownerDocument.querySelectorAll<HTMLElement>(CONTROL)].filter(
    (control) => tableOfControl(control) === table,
  );
}

// ── Состояние и запоминание ──────────────────────────────────────────────────

function persistKeyOf(table: HTMLTableElement): string {
  const own = (table.getAttribute('data-rose-columns-persist') ?? '').trim();
  if (own) return own;
  for (const control of controlsOf(table)) {
    const key = (control.getAttribute('data-rose-columns-persist') ?? '').trim();
    if (key) return key;
  }
  return '';
}

/** Выбранное раньше: какие столбцы скрыты и какие показаны явно (остальные — по умолчанию). */
function readSaved(table: HTMLTableElement): { hidden: string[]; visible: string[] } | null {
  const key = persistKeyOf(table);
  const raw = key ? storage.get(STORAGE_PREFIX + key) : null;
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as { hidden?: unknown; visible?: unknown };
    const list = (value: unknown) =>
      Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
    return { hidden: list(data.hidden), visible: list(data.visible) };
  } catch {
    return null;
  }
}

/** Обязательные столбцы видны всегда, и хотя бы один столбец должен остаться на виду. */
function fix(columns: Column[], hidden: Set<string>): Set<string> {
  const known = new Set(columns.map((column) => column.key));
  for (const key of hidden) if (!known.has(key)) hidden.delete(key);
  for (const column of columns) if (column.required) hidden.delete(column.key);
  if (columns.length && columns.every((column) => hidden.has(column.key)))
    hidden.delete(columns[0]!.key);
  return hidden;
}

const defaultsOf = (columns: Column[]) =>
  new Set(columns.filter((column) => column.initial).map((column) => column.key));

const sameSet = (a: Set<string>, b: Set<string>) =>
  a.size === b.size && [...a].every((item) => b.has(item));

function stateOf(table: HTMLTableElement): State {
  let state = states.get(table);
  if (state) return state;
  const columns = columnsOf(table);
  const hidden = defaultsOf(columns);
  const saved = readSaved(table);
  if (saved) {
    for (const key of saved.hidden) hidden.add(key);
    for (const key of saved.visible) hidden.delete(key);
  }
  state = { hidden: fix(columns, hidden) };
  states.set(table, state);
  return state;
}

function save(table: HTMLTableElement, columns: Column[], hidden: Set<string>): void {
  const key = persistKeyOf(table);
  if (!key) return;
  if (sameSet(hidden, fix(columns, defaultsOf(columns)))) {
    storage.set(STORAGE_PREFIX + key, null);
    return;
  }
  storage.set(
    STORAGE_PREFIX + key,
    JSON.stringify({
      hidden: columns.filter((column) => hidden.has(column.key)).map((column) => column.key),
      visible: columns.filter((column) => !hidden.has(column.key)).map((column) => column.key),
    }),
  );
}

// ── Применение к DOM ─────────────────────────────────────────────────────────

/** Прячет и показывает ячейки строки; ячейка на несколько столбцов сужается или прячется целиком. */
function applyRow(row: Element, off: Set<number>): void {
  let at = 0;
  for (const cell of row.children) {
    if (cell.tagName !== 'TD' && cell.tagName !== 'TH') continue;
    const span = spanOf(cell);
    let under = 0;
    for (let i = 0; i < span; i++) if (off.has(at + i)) under++;
    if (span > 1 && (under > 0 || cell.hasAttribute('data-col-span'))) {
      cell.setAttribute('data-col-span', String(span));
      cell.setAttribute('colspan', String(Math.max(1, span - under)));
    }
    cell.toggleAttribute('data-col-off', under === span);
    at += span;
  }
}

function offOf(columns: Column[], hidden: Set<string>): Set<number> {
  return new Set(columns.filter((column) => hidden.has(column.key)).map((column) => column.index));
}

/** Флажки, кнопки и счётчик управляющих блоков — по состоянию таблицы. */
function syncControls(table: HTMLTableElement, columns: Column[], hidden: Set<string>): void {
  const visible = columns.filter((column) => !hidden.has(column.key)).length;
  const isDefault = sameSet(hidden, fix(columns, defaultsOf(columns)));
  for (const control of controlsOf(table)) {
    for (const box of control.querySelectorAll<HTMLInputElement>(BOX)) {
      const key = (box.getAttribute('data-rose-column') ?? '').trim();
      const column = columns.find((item) => item.key === key);
      if (!column) {
        box.disabled = true;
        continue;
      }
      const shown = !hidden.has(key);
      box.checked = shown;
      // Обязательный и последний видимый скрыть нельзя
      box.disabled = column.required || (shown && visible <= 1);
    }
    for (const counter of control.querySelectorAll<HTMLElement>('[data-rose-columns-count]')) {
      counter.textContent = String(hidden.size);
      counter.hidden = hidden.size === 0;
    }
    for (const button of control.querySelectorAll<HTMLButtonElement>('[data-rose-columns-all]'))
      button.disabled = hidden.size === 0;
    for (const button of control.querySelectorAll<HTMLButtonElement>('[data-rose-columns-reset]'))
      button.disabled = isDefault;
  }
}

function apply(table: HTMLTableElement): void {
  const columns = columnsOf(table);
  const hidden = stateOf(table).hidden;
  const off = offOf(columns, hidden);
  for (const row of table.querySelectorAll('tr')) {
    if (row.closest('table') === table) applyRow(row, off);
  }
  syncControls(table, columns, hidden);
}

function commit(table: HTMLTableElement, next: Iterable<string>): void {
  const state = stateOf(table);
  const columns = columnsOf(table);
  const hidden = fix(columns, new Set(next));
  if (sameSet(hidden, state.hidden)) {
    apply(table); // флажок мог разойтись с состоянием
    return;
  }
  state.hidden = hidden;
  apply(table);
  save(table, columns, hidden);
  emit<ColumnsChangeDetail>(table, 'columns:change', {
    hidden: columns.filter((column) => hidden.has(column.key)).map((column) => column.key),
    visible: columns.filter((column) => !hidden.has(column.key)).map((column) => column.key),
  });
}

// ── Публичный API ────────────────────────────────────────────────────────────

/** Ключи скрытых сейчас столбцов. */
export function getHiddenColumns(table: HTMLTableElement): string[] {
  const hidden = stateOf(table).hidden;
  return columnsOf(table)
    .filter((column) => hidden.has(column.key))
    .map((column) => column.key);
}

/** Задаёт скрытые столбцы (остальные показываются); обязательные и последний видимый остаются на виду. */
export function setHiddenColumns(table: HTMLTableElement, hidden: Iterable<string>): void {
  commit(table, hidden);
}

/** Возвращает столбцы к тем, что скрыты по умолчанию (data-col-hidden). */
export function resetColumns(table: HTMLTableElement): void {
  commit(table, defaultsOf(columnsOf(table)));
}

/** Подхватывает таблицы корня: применяет сохранённое состояние и следит за новыми строками. */
export function refreshColumns(root: Root = document): Cleanup {
  const tables = new Set<HTMLTableElement>();
  if (root instanceof HTMLTableElement && root.querySelector(HEADER)) tables.add(root);
  for (const th of root.querySelectorAll(HEADER)) {
    const table = th.closest('table');
    if (table) tables.add(table);
  }
  const created: HTMLTableElement[] = [];
  for (const table of tables) {
    apply(table);
    if (observers.has(table) || typeof MutationObserver !== 'function') continue;
    // Строки, добавленные позже (или переставленные сортировкой), получают то же состояние;
    // так же — готовая строка, в которую добавили ячейки (row.innerHTML = …, append)
    const observer = new MutationObserver((records) => {
      const off = offOf(columnsOf(table), stateOf(table).hidden);
      if (!off.size && !table.querySelector('[data-col-off], [data-col-span]')) return;
      const rows = new Set<Element>();
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.tagName === 'TD' || node.tagName === 'TH') {
            if (node.parentElement?.tagName === 'TR') rows.add(node.parentElement);
          } else if (node.tagName === 'TR') rows.add(node);
          else for (const row of node.querySelectorAll('tr')) rows.add(row);
        }
      }
      for (const row of rows) if (row.closest('table') === table) applyRow(row, off);
    });
    observer.observe(table, { childList: true, subtree: true });
    observers.set(table, observer);
    created.push(table);
  }
  return () => {
    for (const table of created) {
      observers.get(table)?.disconnect();
      observers.delete(table);
    }
  };
}

export function mountColumns(root: Root): Cleanup {
  const stop = refreshColumns(root);

  const tableOf = (el: HTMLElement) => {
    const control = el.closest<HTMLElement>(CONTROL);
    return control ? tableOfControl(control) : null;
  };

  return combine([
    stop,
    delegate(root, 'change', BOX, (_event, el) => {
      const box = el as HTMLInputElement;
      const table = tableOf(box);
      const key = (box.getAttribute('data-rose-column') ?? '').trim();
      if (!table || !key) return;
      const next = new Set(stateOf(table).hidden);
      if (box.checked) next.delete(key);
      else next.add(key);
      commit(table, next);
    }),
    delegate(root, 'click', '[data-rose-columns-all]', (_event, button) => {
      const table = tableOf(button);
      if (table) commit(table, []);
    }),
    delegate(root, 'click', '[data-rose-columns-reset]', (_event, button) => {
      const table = tableOf(button);
      if (table) resetColumns(table);
    }),
  ]);
}
