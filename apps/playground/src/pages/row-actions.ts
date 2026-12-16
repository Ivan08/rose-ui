/**
 * Действия над строками таблиц и карточками каталога — общая часть для демо-страниц
 * «Пользователи», «Скидки» и «Товары» (то, что в настоящем приложении делает бэкенд).
 *
 * Пункты меню строки, кнопки панели массовых действий и кнопки внутри окон помечены
 * data-action="имя"; страница передаёт в mountRowActions() обработчики по этим именам:
 *   <button class="dropdown-item" role="menuitem" data-action="duplicate">…</button>
 * Обработчик получает строки, к которым относится действие: свою строку пункта меню,
 * выбранные флажками (кнопка в панели массовых действий) или строки, с которыми открыто окно
 * (bindDialog). После любых изменений страница вызывает refreshTable() — счётчики во вкладках,
 * «Показано a–b из n» и страницы пересчитывает модуль table.
 *
 * Здесь же общие помощники: окно подтверждения (confirmAction), удаление с «Отменить»
 * (removeRows), копия строки (cloneRow), подсветка и показ новой строки (showRow).
 */
import { icon, type IconName } from '@rose-ui/icons';
import {
  openModal,
  refreshTable,
  revealTableRow,
  toast,
  type Cleanup,
  type ToastOptions,
} from '@rose-ui/js';

/** «Сегодня» в демо зафиксировано: сроки акций и даты не «уплывают» со временем. */
export const TODAY = '2026-12-16';

export const esc = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** 12990 → «12 990» (с неразрывными пробелами: сумма не переносится по цифрам). */
export const money = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, ' ');

/** Иконка как в разметке страницы: с data-icon, по нему её узнают и скрипты, и стили. */
export const svg = (name: IconName) => icon(name, { 'data-icon': name });

export const tableOf = (el: Element) => el.closest<HTMLElement>('[data-rose-table]');

// ── Действия по data-action ──────────────────────────────────────────────────

export interface ActionContext {
  /** Строки, к которым относится действие. */
  rows: HTMLElement[];
  /** Кнопка или пункт меню, по которому кликнули. */
  trigger: HTMLElement;
  table: HTMLElement;
}

export type ActionHandler = (context: ActionContext) => void | Promise<void>;

/** С какими строками открыто окно: действия внутри него относятся к ним. */
const dialogRows = new WeakMap<HTMLDialogElement, HTMLElement[]>();

export function bindDialog(dialog: HTMLDialogElement, rows: HTMLElement[]): void {
  dialogRows.set(dialog, rows);
}

/** Строки таблицы или карточки каталога — как их выбирает сам модуль table. */
export const rowSelectorOf = (table: HTMLElement) => table.dataset.roseTable || 'tbody tr';

/** Строки, выбранные флажками: у скрытых фильтром флажок уже снят самим модулем table. */
function selectedRows(table: HTMLElement): HTMLElement[] {
  return [...table.querySelectorAll<HTMLElement>(rowSelectorOf(table))].filter(
    (row) => row.querySelector<HTMLInputElement>('.cell-check input')?.checked,
  );
}

/**
 * Подключает data-action. Обработчик запускается после того, как меню закрылось и вернуло фокус
 * на кнопку «…»: иначе окно, открытое в том же клике, потеряло бы место, куда вернуть фокус.
 */
export function mountRowActions(handlers: Record<string, ActionHandler>): Cleanup {
  const onClick = (event: Event) => {
    const trigger = (event.target as Element | null)?.closest<HTMLElement>('[data-action]');
    const handler = trigger && handlers[trigger.dataset.action ?? ''];
    if (!trigger || !handler || trigger.matches(':disabled')) return;
    event.preventDefault();

    const dialog = trigger.closest('dialog');
    const table = trigger.closest<HTMLElement>('[data-rose-table]');
    let rows: HTMLElement[] = [];
    if (dialog && dialogRows.has(dialog)) rows = dialogRows.get(dialog)!;
    else if (table) {
      const row = trigger.closest<HTMLElement>(rowSelectorOf(table));
      rows = row ? [row] : selectedRows(table);
    }
    const root = table ?? tableOf(rows[0] ?? trigger);
    if (!root || rows.length === 0) return;
    setTimeout(() => void handler({ rows, trigger, table: root }), 0);
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}

// ── Меню строки ──────────────────────────────────────────────────────────────

export interface MenuItem {
  action: string;
  label: string;
  icon: IconName;
  danger?: boolean;
}

/** Пересобирает пункты меню строки по её состоянию (null — разделитель перед «опасным» пунктом). */
export function setMenu(row: HTMLElement, items: (MenuItem | null)[]): void {
  const menu = row.querySelector<HTMLElement>('.dropdown-menu');
  if (!menu) return;
  menu.innerHTML = items
    .map((item) =>
      item
        ? `<button class="dropdown-item${item.danger ? ' dropdown-item-danger' : ''}" role="menuitem" data-action="${item.action}">${svg(item.icon)}${esc(item.label)}</button>`
        : '<div class="dropdown-divider"></div>',
    )
    .join('');
}

/** Подпись кнопки «…» читают скринридеры: она называет строку («Действия: WINTER20»). */
export function labelMenuTrigger(row: HTMLElement, title: string): void {
  row
    .querySelector('[data-rose-dropdown-trigger]')
    ?.setAttribute('aria-label', `Действия: ${title}`);
}

// ── Подтверждение ────────────────────────────────────────────────────────────

export interface ConfirmOptions {
  title: string;
  text: string;
  /** Подпись кнопки подтверждения. */
  ok: string;
  tone?: 'danger' | 'warning' | 'brand';
  icon?: IconName;
}

/** Окно подтверждения из partials/row-confirm.html. Резолвится true, только если нажали «ok». */
export function confirmAction(options: ConfirmOptions): Promise<boolean> {
  const dialog = document.getElementById('row-confirm') as HTMLDialogElement | null;
  if (!dialog) return Promise.resolve(true);
  const tone = options.tone ?? 'danger';
  const tile = dialog.querySelector<HTMLElement>('[data-confirm-icon]')!;
  tile.className = `icon-tile tone-${tone}`;
  tile.innerHTML = svg(options.icon ?? 'trash');
  dialog.querySelector('#row-confirm-title')!.textContent = options.title;
  dialog.querySelector('#row-confirm-text')!.textContent = options.text;
  const ok = dialog.querySelector<HTMLElement>('[data-confirm-ok]')!;
  ok.className = `btn tone-${tone}`;
  ok.textContent = options.ok;

  dialog.returnValue = '';
  openModal(dialog);
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'ok'), { once: true });
  });
}

// ── Удаление и возврат ───────────────────────────────────────────────────────

/** Куда вернуть вынутую строку: родитель и тот, кто шёл следом. */
interface Slot {
  row: HTMLElement;
  parent: Element;
  next: Element | null;
}

/** Фокус после удаления — на кнопке «…» ближайшей строки, а не в никуда. */
function focusNeighbour(table: HTMLElement, rows: HTMLElement[]): void {
  const gone = new Set(rows);
  const visible = [...table.querySelectorAll<HTMLElement>(rowSelectorOf(table))].filter(
    (row) => !row.hidden && !row.hasAttribute('data-rose-table-empty'),
  );
  const at = visible.indexOf(rows[0]!);
  const near = [...visible.slice(at + 1), ...visible.slice(0, Math.max(at, 0)).reverse()].find(
    (row) => !gone.has(row),
  );
  near?.querySelector<HTMLElement>('[data-rose-dropdown-trigger]')?.focus();
}

/**
 * Убирает строки из списка и показывает уведомление с «Отменить», которое возвращает их на место.
 * Как и в настоящем приложении, «удалено» — это ещё не окончательно, пока уведомление не пропало.
 */
export function removeRows(
  rows: HTMLElement[],
  message: Pick<ToastOptions, 'title' | 'text'>,
): void {
  const table = tableOf(rows[0]!);
  if (!table) return;
  const slots: Slot[] = rows.map((row) => ({
    row,
    parent: row.parentElement!,
    next: row.nextElementSibling,
  }));
  focusNeighbour(table, rows);
  for (const row of rows) row.remove();
  refreshTable(table);

  toast({
    ...message,
    tone: 'neutral',
    timeout: 8000,
    action: {
      label: 'Отменить',
      onClick: () => {
        // С конца: к моменту возврата строки её «следующая» (если тоже удалена) уже на месте
        for (const { row, parent, next } of [...slots].reverse()) {
          if (next && next.parentElement === parent) parent.insertBefore(row, next);
          else parent.append(row);
        }
        refreshTable(table);
        revealTableRow(rows[0]!);
        flashRow(rows[0]!);
      },
    },
  });
}

// ── Новые строки ─────────────────────────────────────────────────────────────

/** Копия строки без состояния оригинала: выбор, открытое меню, «скрыта страницей». */
export function cloneRow(row: HTMLElement): HTMLElement {
  const copy = row.cloneNode(true) as HTMLElement;
  copy.hidden = false;
  copy.removeAttribute('aria-selected');
  for (const check of copy.querySelectorAll<HTMLInputElement>('.cell-check input'))
    check.checked = false;
  for (const dropdown of copy.querySelectorAll<HTMLElement>('[data-rose-dropdown]')) {
    dropdown.dataset.state = 'closed';
    delete dropdown.dataset.floating; // меню могли «всплыть» над таблицей — у копии оно на месте
    dropdown.querySelector('.dropdown-menu')?.removeAttribute('style');
    dropdown.querySelector('[data-rose-dropdown-trigger]')?.setAttribute('aria-expanded', 'false');
  }
  return copy;
}

/** Ставит строку первой в списке, пересчитывает таблицу и показывает новую строку. */
export function prependRow(row: HTMLElement, list: Element): void {
  const table = tableOf(list)!;
  list.prepend(row);
  refreshTable(table);
  showRow(row);
}

/** Открывает страницу, на которой лежит строка, прокручивает к ней и подсвечивает. */
export function showRow(row: HTMLElement): void {
  revealTableRow(row);
  // Без плавной прокрутки: пока она идёт, меню «…» следующей строки закрывалось бы её событиями scroll
  row.scrollIntoView({ block: 'nearest', behavior: 'auto' });
  flashRow(row);
}

/** Мягкая подсветка на пару секунд: «вот что изменилось». */
export function flashRow(row: HTMLElement): void {
  row.animate?.(
    [
      { backgroundColor: 'var(--rose-brand-soft)' },
      { backgroundColor: 'var(--rose-brand-soft)', offset: 0.35 },
      {},
    ],
    { duration: 2200, easing: 'ease-out' },
  );
}

/** Уведомление об итоге действия: тон success, если не сказано иное. */
export function notify(title: string, text?: string, tone: ToastOptions['tone'] = 'success'): void {
  toast({ title, text, tone });
}

/** Ошибка у поля формы: сообщение браузера у поля и остановка отправки — окно не закроется. */
export function invalid(input: HTMLInputElement, message: string, event: Event): void {
  input.setCustomValidity(message);
  event.preventDefault();
  input.reportValidity();
}
