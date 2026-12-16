/**
 * Страница «Таблицы»: то, что относится к самой странице, а не к библиотеке.
 * Поиск, фильтры, сортировка, выбор строк и пагинацию большой таблицы ведёт модуль table из @rose-ui/js
 * (data-rose-table*); меню, модальные окна, вкладки и уведомления — его соседи. Здесь — то, чего в модулях нет:
 *   • меню в строках таблицы выпадает поверх обёртки с прокруткой, а не прячется за её краем;
 *   • проекты: «Дублировать» и «Удалить…» (с подтверждением и возвратом) — data-row-action на пунктах меню;
 *   • раскрывающиеся строки: кнопка [data-row-toggle] с aria-expanded и aria-controls, «Развернуть все»;
 *   • редактируемые ячейки: кнопка .cell-edit → поле ввода, Enter — сохранить, Esc — отмена;
 *   • «Повторить» в состоянии ошибки и переключатель вида таблицы/карточек.
 */
import { openModal, selectTab, toast } from '@rose-ui/js';

const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector);

/** Деньги и числа в разрядах — как в разметке: неразрывные пробелы, знак рубля через неразрывный пробел. */
const formatNumber = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, ' ');
const formatMoney = (n: number) => `${formatNumber(n)} ₽`;
const parseNumber = (text: string) => Number(text.replace(/[^\d]/g, ''));

// Меню в строках внутри .table-wrap «всплывает» поверх обёртки — это делает сам модуль dropdown.

// ── Проекты: «Дублировать» и «Удалить…» ──────────────────────────────────────

const projects = $<HTMLTableElement>('[data-projects]');
const projectsBody = projects && $('tbody', projects);
const projectsEmpty = projects && $('[data-projects-empty]', projects);
const projectsCount = $('[data-projects-count]');
const deleteDialog = $<HTMLDialogElement>('#tbl-delete');
// Исходные строки — для «Вернуть примеры» после того, как удалили всё
const projectTemplates = projectsBody
  ? [...projectsBody.querySelectorAll<HTMLElement>('tr[data-project]')].map(
      (row) => row.cloneNode(true) as HTMLElement,
    )
  : [];

const projectRows = () =>
  projectsBody ? [...projectsBody.querySelectorAll<HTMLElement>('tr[data-project]')] : [];
const titleOf = (row: HTMLElement) => $('[data-project-title]', row)?.textContent?.trim() ?? '';

function plural(n: number, one: string, few: string, many: string): string {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  return n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14) ? few : many;
}

function syncProjects(): void {
  const count = projectRows().length;
  if (projectsEmpty) projectsEmpty.hidden = count > 0;
  if (projectsCount) projectsCount.textContent = count ? `Проектов: ${count}` : 'Проектов нет';
}

/** Копия строки: «(копия)», черновик, прогресс с нуля. */
function duplicateProject(row: HTMLElement): HTMLElement {
  const copy = row.cloneNode(true) as HTMLElement;
  const title = `${titleOf(row)} (копия)`;
  const name = $('[data-project-title]', copy);
  if (name) name.textContent = title;

  const sub = $('.cell-sub', copy);
  if (sub) sub.textContent = (sub.textContent ?? '').replace(/(·\s*)\d+(\s+из\s+\d+)/, '$10$2');

  const status = $('.badge', copy);
  if (status) {
    status.className = 'badge badge-dot tone-neutral';
    status.textContent = 'Черновик';
  }
  const bar = $('.progress', copy);
  if (bar) {
    bar.className = bar.className.replace(/tone-\w+/, 'tone-neutral');
    bar.style.setProperty('--value', '0%');
    bar.setAttribute('aria-valuenow', '0');
    const value = bar.nextElementSibling;
    if (value) value.textContent = '0%';
  }
  // Срок — последняя ячейка перед действиями
  const due = $('td.cell-muted', copy);
  if (due) due.textContent = '—';

  const dropdown = $('[data-rose-dropdown]', copy);
  if (dropdown) {
    delete dropdown.dataset.state;
    const trigger = $('[data-rose-dropdown-trigger]', dropdown);
    trigger?.setAttribute('aria-expanded', 'false');
    trigger?.setAttribute('aria-label', `Действия: ${title}`);
    // Копия открытого меню могла унести позицию «всплывшего» меню — сбрасываем
    delete dropdown.dataset.floating;
    dropdown.querySelector<HTMLElement>('.dropdown-menu')?.removeAttribute('style');
  }
  return copy;
}

let pendingDelete: HTMLElement | null = null;

function removeProject(row: HTMLElement): void {
  const next = row.nextElementSibling;
  const title = titleOf(row);
  // Фокус не должен пропасть вместе со строкой: переносим на соседнюю
  const neighbour = (
    row.nextElementSibling?.matches('tr[data-project]')
      ? row.nextElementSibling
      : row.previousElementSibling
  ) as HTMLElement | null;
  row.remove();
  syncProjects();
  const target = neighbour?.matches('tr[data-project]')
    ? $('[data-rose-dropdown-trigger]', neighbour)
    : $('[data-projects-restore]');
  target?.focus();

  toast({
    title: 'Проект удалён',
    text: `«${title}» исчез из списка.`,
    tone: 'success',
    action: {
      label: 'Вернуть',
      onClick: () => {
        // Возвращаем на прежнее место; если соседа уже нет — в конец списка
        projectsBody?.insertBefore(row, next && projectsBody.contains(next) ? next : projectsEmpty);
        syncProjects();
      },
    },
  });
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;

  const action = event.target.closest<HTMLElement>('[data-row-action]');
  const row = action?.closest<HTMLElement>('tr[data-project]');
  if (action && row) {
    switch (action.dataset.rowAction) {
      case 'open':
        toast({
          title: `Открываем «${titleOf(row)}»`,
          text: 'В приложении здесь откроется страница проекта.',
          tone: 'info',
        });
        break;
      case 'duplicate': {
        const copy = duplicateProject(row);
        row.after(copy);
        syncProjects();
        toast({
          title: 'Проект скопирован',
          text: `«${titleOf(copy)}» добавлен под оригиналом.`,
          tone: 'success',
        });
        break;
      }
      case 'delete':
        pendingDelete = row;
        if (deleteDialog) {
          const name = $('[data-delete-name]', deleteDialog);
          if (name) name.textContent = titleOf(row);
          deleteDialog.returnValue = '';
          openModal(deleteDialog);
        }
        break;
    }
    return;
  }

  if (event.target.closest('[data-projects-restore]') && projectsBody) {
    for (const old of projectRows()) old.remove();
    for (const template of projectTemplates) {
      projectsBody.insertBefore(template.cloneNode(true), projectsEmpty);
    }
    syncProjects();
    $('[data-rose-dropdown-trigger]', projectsBody)?.focus();
  }
});

deleteDialog?.addEventListener('close', () => {
  const row = pendingDelete;
  pendingDelete = null;
  if (row && deleteDialog.returnValue === 'delete' && row.isConnected) removeProject(row);
});

// ── Раскрывающиеся строки ────────────────────────────────────────────────────

function setExpanded(button: HTMLElement, expanded: boolean): void {
  const detail = document.getElementById(button.getAttribute('aria-controls') ?? '');
  if (!detail) return;
  button.setAttribute('aria-expanded', String(expanded));
  detail.hidden = !expanded;
  const label = button.getAttribute('aria-label') ?? '';
  button.setAttribute(
    'aria-label',
    label.replace(/^(Показать|Скрыть)/, expanded ? 'Скрыть' : 'Показать'),
  );
}

function syncExpandAll(card: Element): void {
  const all = $<HTMLButtonElement>('[data-expand-all]', card);
  if (!all) return;
  const toggles = [...card.querySelectorAll<HTMLElement>('[data-row-toggle]')];
  const everyOpen =
    toggles.length > 0 && toggles.every((t) => t.getAttribute('aria-expanded') === 'true');
  all.setAttribute('aria-pressed', String(everyOpen));
  const text = $('span', all);
  if (text) text.textContent = everyOpen ? 'Свернуть все' : 'Развернуть все';
  const icon = $('svg', all);
  if (icon) icon.style.rotate = everyOpen ? '180deg' : '';
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;

  const toggle = event.target.closest<HTMLElement>('[data-row-toggle]');
  if (toggle) {
    setExpanded(toggle, toggle.getAttribute('aria-expanded') !== 'true');
    const card = toggle.closest('.card');
    if (card) syncExpandAll(card);
    return;
  }

  const all = event.target.closest<HTMLElement>('[data-expand-all]');
  const card = all?.closest('.card');
  if (all && card) {
    const open = all.getAttribute('aria-pressed') !== 'true';
    for (const button of card.querySelectorAll<HTMLElement>('[data-row-toggle]'))
      setExpanded(button, open);
    syncExpandAll(card);
  }
});

// ── Редактируемые ячейки ─────────────────────────────────────────────────────

const status = $('[data-edit-status]');
const say = (text: string) => {
  if (status) status.textContent = text;
};

type Parsed = { ok: true; value: string } | { ok: false; error: string };

function parseCell(kind: string, field: string, raw: string): Parsed {
  const text = raw.trim();
  if (kind === 'text') {
    if (!text) return { ok: false, error: 'Название не может быть пустым.' };
    return text.length > 60
      ? { ok: false, error: 'Название длиннее 60 символов.' }
      : { ok: true, value: text };
  }
  if (!/^\d[\d\s ]*(?:₽)?$/.test(text))
    return { ok: false, error: 'Введите целое число, например 1200.' };
  const value = parseNumber(text);
  const max = field === 'price' ? 999_999 : 9_999;
  return value > max
    ? { ok: false, error: `Значение не больше ${formatNumber(max)}.` }
    : { ok: true, value: String(value) };
}

/** Пересчёт сумм строк и итога по значениям ячеек. */
function recalc(table: HTMLElement): void {
  let qtyTotal = 0;
  let sumTotal = 0;
  for (const row of table.querySelectorAll<HTMLElement>('tr[data-price-row]')) {
    const qty = Number($('[data-field="qty"]', row)?.dataset.value ?? 0);
    const price = Number($('[data-field="price"]', row)?.dataset.value ?? 0);
    const cell = $('[data-row-sum]', row);
    if (cell) cell.textContent = formatMoney(qty * price);
    qtyTotal += qty;
    sumTotal += qty * price;
  }
  const qtyCell = $('[data-total-qty]', table);
  const sumCell = $('[data-total-sum]', table);
  if (qtyCell) qtyCell.textContent = formatNumber(qtyTotal);
  if (sumCell) sumCell.textContent = formatMoney(sumTotal);
}

function startEdit(button: HTMLElement): void {
  const kind = button.dataset.kind ?? 'text';
  const field = button.dataset.field ?? '';
  const what = button.dataset.what ?? '';
  const textEl = $('[data-cell-text]', button);
  if (!textEl) return;

  const input = document.createElement('input');
  input.className = 'input input-sm cell-input';
  input.type = 'text';
  if (kind !== 'text') input.inputMode = 'numeric';
  input.value = button.dataset.value ?? '';
  input.setAttribute('aria-label', `Изменить: ${what}`);
  button.hidden = true;
  button.after(input);
  input.focus();
  input.select();

  let finished = false;
  const finish = (refocus: boolean) => {
    finished = true;
    input.remove();
    button.hidden = false;
    if (refocus) button.focus();
  };

  const commit = (byEnter: boolean) => {
    const parsed = parseCell(kind, field, input.value);
    if (!parsed.ok) {
      // Enter с ошибкой — остаёмся в поле; уход из поля с ошибкой — возвращаем прежнее значение
      if (byEnter) {
        input.setAttribute('aria-invalid', 'true');
        say(`Не сохранено: ${parsed.error}`);
      } else {
        finish(false);
        say(`Значение не принято, оставлено прежнее. ${parsed.error}`);
      }
      return;
    }
    const changed = parsed.value !== button.dataset.value;
    if (changed) {
      button.dataset.value = parsed.value;
      const shown =
        field === 'price'
          ? formatMoney(Number(parsed.value))
          : kind === 'int'
            ? formatNumber(Number(parsed.value))
            : parsed.value;
      textEl.textContent = shown;
      button.setAttribute('aria-label', `${shown} — изменить: ${what}`);
      const table = button.closest<HTMLElement>('table');
      if (table) recalc(table);
      say(`Сохранено: ${what} — ${shown}.`);
    } else {
      say('Без изменений.');
    }
    finish(byEnter);
  };

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commit(true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      finish(true);
      say('Изменение отменено.');
    }
  });
  input.addEventListener('input', () => input.removeAttribute('aria-invalid'));
  input.addEventListener('blur', () => {
    if (!finished) commit(false);
  });
}

document.addEventListener('click', (event) => {
  const button =
    event.target instanceof Element ? event.target.closest<HTMLElement>('.cell-edit') : null;
  if (button && !button.hidden) startEdit(button);
});

// ── Состояния: «Повторить» ───────────────────────────────────────────────────

let retrying = false;

document.addEventListener('click', (event) => {
  const retry =
    event.target instanceof Element
      ? event.target.closest<HTMLButtonElement>('[data-state-retry]')
      : null;
  const card = retry?.closest('.card');
  if (!retry || !card || retrying) return;

  const loading = $('#st-tab-loading', card);
  const data = $('#st-tab-data', card);
  if (!loading || !data) return;

  retrying = true;
  selectTab(loading, { focus: true });
  setTimeout(() => {
    retrying = false;
    selectTab(data, { focus: true });
    const rows = [...card.querySelectorAll<HTMLElement>('#st-panel-data tbody tr')];
    const sum = rows.reduce(
      (acc, row) => acc + parseNumber($('td.cell-num', row)?.textContent ?? ''),
      0,
    );
    toast({
      title: 'Заказы загружены',
      text: `${rows.length} ${plural(rows.length, 'заказ', 'заказа', 'заказов')} на сумму ${formatMoney(sum)}.`,
      tone: 'success',
    });
  }, 1200);
});

// ── Вид таблицы: авто / таблица / карточки ───────────────────────────────────

document.addEventListener('rose:toggle:change', (event) => {
  const group = event.target as HTMLElement;
  if (!group.matches('[data-cards-view]')) return;
  const table = $('[data-cards-table]');
  const value = (event as CustomEvent<{ value?: string }>).detail?.value;
  if (!table) return;
  if (value === 'cards' || value === 'table') table.dataset.view = value;
  else delete table.dataset.view;
});
