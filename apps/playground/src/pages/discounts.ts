/**
 * Страница «Скидки»: действия над строками таблицы промокодов (см. row-actions.ts).
 * Меню строки помечено data-action:
 *   edit         — форма «Промокод» (та же, что у «Нового промокода») с данными строки;
 *   duplicate    — копия с кодом «…-COPY» первой строкой списка;
 *   toggle-pause — «Приостановить» / «Возобновить»: меняет статус и сам пункт меню;
 *   remove       — удаление с подтверждением; уведомление с «Отменить» возвращает строку на место.
 *
 * Источник правды — data-атрибуты строки, ячейки рисуются из них заново (renderRow):
 *   data-code, data-kind (percent | amount | shipping), data-amount, data-used, data-limit (пусто — без лимита),
 *   data-from / data-to (ГГГГ-ММ-ДД, пусто — без ограничения), data-paused.
 * Статус (data-status для вкладок) считается по ним: приостановлен → исчерпан лимит → истёк срок →
 * ещё не начался → активен. Завершённые (исчерпан, истёк) получают ещё и «ended».
 */
import { openModal, refreshTable } from '@rose-ui/js';
import {
  TODAY,
  cloneRow,
  confirmAction,
  esc,
  invalid,
  labelMenuTrigger,
  money,
  mountRowActions,
  notify,
  prependRow,
  svg,
  removeRows,
  setMenu,
  showRow,
} from './row-actions';

type Kind = 'percent' | 'amount' | 'shipping';
type Status = 'active' | 'planned' | 'paused' | 'exhausted' | 'expired';

interface Promo {
  code: string;
  kind: Kind;
  amount: number;
  used: number;
  /** null — без лимита. */
  limit: number | null;
  from: string;
  to: string;
  paused: boolean;
}

const KINDS: Record<Kind, string> = { percent: 'Процент', amount: 'Сумма', shipping: 'Доставка' };
const UNITS: Record<Kind, string> = { percent: '%', amount: '₽', shipping: '' };
const STATUSES: Record<Status, { label: string; tone: string; filter: string }> = {
  active: { label: 'Активен', tone: 'success', filter: 'active' },
  planned: { label: 'Запланирован', tone: 'info', filter: 'planned' },
  paused: { label: 'Приостановлен', tone: 'warning', filter: 'paused' },
  exhausted: { label: 'Исчерпан', tone: 'danger', filter: 'exhausted ended' },
  expired: { label: 'Истёк', tone: 'neutral', filter: 'expired ended' },
};
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

// Ячейки: код, тип, значение, использований, срок, статус, действия
const [CODE, KIND, VALUE, USAGE, TERM, STATE] = [0, 1, 2, 3, 4, 5];

const $ = <T extends HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector)!;
const cellOf = (row: HTMLElement, index: number) => row.children[index] as HTMLElement;
const tbody = () => $('tbody');
const rowsOf = () => [...tbody().querySelectorAll<HTMLElement>('tr:not([data-rose-table-empty])')];

// ── Модель строки ────────────────────────────────────────────────────────────

function read(row: HTMLElement): Promo {
  const { code, kind, amount, used, limit, from, to } = row.dataset;
  return {
    code: code ?? '',
    kind: (kind as Kind) ?? 'percent',
    amount: Number(amount) || 0,
    used: Number(used) || 0,
    limit: limit ? Number(limit) : null,
    from: from ?? '',
    to: to ?? '',
    paused: row.hasAttribute('data-paused'),
  };
}

function statusOf(promo: Promo): Status {
  if (promo.paused) return 'paused';
  if (promo.limit !== null && promo.used >= promo.limit) return 'exhausted';
  if (promo.to && promo.to < TODAY) return 'expired';
  if (promo.from && promo.from > TODAY) return 'planned';
  return 'active';
}

/** «2026-12-31» → «31 дек 2026» (day, mon, year). */
function parts(iso: string) {
  const [year, month, day] = iso.split('-').map(Number) as [number, number, number];
  return { day, mon: MONTHS[month - 1]!, year, month };
}

/** Срок так же, как в разметке: «1–31 дек 2026», «1 дек – 31 янв», «до 20 дек 2026», «Бессрочно». */
function termText(from: string, to: string): string {
  if (!from && !to) return 'Бессрочно';
  if (!from) return `до ${parts(to).day} ${parts(to).mon} ${parts(to).year}`;
  const a = parts(from);
  if (!to) return `с ${a.day} ${a.mon} ${a.year}`;
  const b = parts(to);
  return a.year === b.year && a.month === b.month
    ? `${a.day}–${b.day} ${b.mon} ${b.year}`
    : `${a.day} ${a.mon} – ${b.day} ${b.mon}`;
}

const num = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, ' ');

function valueText(promo: Promo): string {
  if (promo.kind === 'shipping') return 'Бесплатно';
  return promo.kind === 'percent' ? `−${num(promo.amount)}%` : `−${money(promo.amount)} ₽`;
}

function usageHtml(promo: Promo): string {
  if (promo.limit === null) {
    return `<span class="numeric">${num(promo.used)} <span class="text-fg-subtle">/ без лимита</span></span>`;
  }
  const percent = Math.min(100, Math.round((promo.used / promo.limit) * 100));
  const tone = promo.used >= promo.limit ? ' tone-danger' : '';
  return `<div class="grid min-w-32 gap-1.5"><span class="numeric">${num(promo.used)} <span class="text-fg-subtle">/ ${num(promo.limit)}</span></span><div class="progress progress-sm${tone}" style="--value: ${percent}%"><div class="progress-bar"></div></div></div>`;
}

function codeHtml(code: string): string {
  const toast = JSON.stringify({
    title: 'Код скопирован',
    text: `${code} — вставьте его в корзине`,
    tone: 'success',
    timeout: 3000,
  });
  return `<span class="promo-code"><code>${esc(code)}</code><button type="button" class="promo-code-copy" data-copy="${esc(code)}" data-rose-toast='${toast}' aria-label="Скопировать код ${esc(code)}">${svg('copy')}</button></span>`;
}

/** Записывает модель в data-атрибуты строки и перерисовывает по ним ячейки, статус и меню. */
function write(row: HTMLElement, promo: Promo): void {
  Object.assign(row.dataset, {
    code: promo.code,
    kind: promo.kind,
    amount: String(promo.amount),
    used: String(promo.used),
    limit: promo.limit === null ? '' : String(promo.limit),
    from: promo.from,
    to: promo.to,
  });
  row.toggleAttribute('data-paused', promo.paused);

  const status = statusOf(promo);
  row.dataset.status = STATUSES[status].filter;
  cellOf(row, CODE).innerHTML = codeHtml(promo.code);
  cellOf(row, KIND).textContent = KINDS[promo.kind];
  const value = cellOf(row, VALUE);
  value.textContent = valueText(promo);
  value.dataset.sort = promo.kind === 'shipping' ? '0' : String(promo.amount);
  const usage = cellOf(row, USAGE);
  usage.innerHTML = usageHtml(promo);
  usage.dataset.sort = String(promo.used);
  const term = cellOf(row, TERM);
  term.textContent = termText(promo.from, promo.to);
  term.dataset.sort = promo.to;
  const badge = $('.badge', cellOf(row, STATE));
  badge.className = `badge badge-dot tone-${STATUSES[status].tone}`;
  badge.textContent = STATUSES[status].label;

  // Завершённому промокоду приостанавливать нечего
  setMenu(row, [
    { action: 'edit', label: 'Изменить', icon: 'pencil' },
    { action: 'duplicate', label: 'Дублировать', icon: 'copy' },
    ...(status === 'exhausted' || status === 'expired'
      ? []
      : [
          promo.paused
            ? { action: 'toggle-pause', label: 'Возобновить', icon: 'refresh' as const }
            : { action: 'toggle-pause', label: 'Приостановить', icon: 'clock' as const },
        ]),
    null,
    { action: 'remove', label: 'Удалить', icon: 'trash', danger: true },
  ]);
  labelMenuTrigger(row, promo.code);
}

const codeTaken = (code: string, except?: HTMLElement) =>
  rowsOf().some((row) => row !== except && read(row).code.toLowerCase() === code.toLowerCase());

// ── Форма «Промокод» ─────────────────────────────────────────────────────────

const dialog = $<HTMLDialogElement>('#new-promo');
const form = $<HTMLFormElement>('form', dialog);
const field = (id: string) => $<HTMLInputElement>(`#promo-${id}`);
const unit = $('#promo-unit');
const radios = () => [...form.querySelectorAll<HTMLInputElement>('input[name="promo-type"]')];
const kindOf = () => (radios().find((radio) => radio.checked)?.value as Kind) ?? 'percent';
let editing: HTMLElement | null = null;

/** Единица значения зависит от типа скидки; у «Доставки» значения нет. */
function syncKind(): void {
  const kind = kindOf();
  unit.textContent = UNITS[kind];
  unit.hidden = kind === 'shipping';
  field('value').disabled = kind === 'shipping';
  field('value').required = kind !== 'shipping';
}

function fillForm(row: HTMLElement | null): void {
  const promo = row ? read(row) : null;
  $('#new-promo-title').textContent = promo ? 'Изменить промокод' : 'Новый промокод';
  $('#promo-description').textContent = promo
    ? 'Изменения применятся сразу после сохранения.'
    : 'Покупатель вводит код в корзине — скидка применится к заказу.';
  $('#promo-submit').textContent = promo ? 'Сохранить' : 'Создать';
  field('code').value = promo?.code ?? '';
  for (const radio of radios()) radio.checked = radio.value === (promo?.kind ?? 'percent');
  field('value').value =
    promo && promo.kind !== 'shipping' ? String(promo.amount).replace('.', ',') : '';
  field('limit').value = promo?.limit ? String(promo.limit) : '';
  field('from').value = promo ? promo.from : field('from').defaultValue;
  field('to').value = promo?.to ?? '';
  field('new-only').checked = row?.dataset.newOnly === 'true';
  for (const input of form.querySelectorAll<HTMLInputElement>('input')) input.setCustomValidity('');
  syncKind();
}

form.addEventListener('change', (event) => {
  if ((event.target as HTMLInputElement).name === 'promo-type') syncKind();
});
form.addEventListener('input', (event) => (event.target as HTMLInputElement).setCustomValidity(''));
// Открыли кнопкой «Новый промокод» (data-rose-modal-open) — это создание; правку открывает askEdit()
dialog.addEventListener('rose:modal:open', () => {
  if (!editing) fillForm(null);
});
dialog.addEventListener('close', () => {
  editing = null;
});

form.addEventListener('submit', (event) => {
  const code = field('code').value.trim().toUpperCase();
  const kind = kindOf();
  const amount = Number(field('value').value.replace(',', '.'));
  const limit = field('limit').value.trim()
    ? Number(field('limit').value.replace(/\s/g, ''))
    : null;
  const from = field('from').value;
  const to = field('to').value;
  const old = editing ? read(editing) : null;

  if (codeTaken(code, editing ?? undefined)) {
    return invalid(field('code'), 'Такой код уже есть в списке', event);
  }
  if (kind === 'percent' && !(amount >= 1 && amount <= 100)) {
    return invalid(field('value'), 'Процент — от 1 до 100', event);
  }
  if (kind === 'amount' && !(amount > 0)) {
    return invalid(field('value'), 'Укажите сумму скидки', event);
  }
  if (limit !== null && !(limit >= 1)) {
    return invalid(field('limit'), 'Лимит — целое число от 1', event);
  }
  if (limit !== null && old && limit < old.used) {
    return invalid(
      field('limit'),
      `Уже использовано ${num(old.used)} — лимит не может быть меньше`,
      event,
    );
  }
  if (from && to && to < from) {
    return invalid(field('to'), 'Срок заканчивается раньше, чем начинается', event);
  }

  const next: Promo = {
    code,
    kind,
    amount: kind === 'shipping' ? 0 : amount,
    used: old?.used ?? 0,
    limit,
    from,
    to,
    paused: old?.paused ?? false,
  };
  const row = editing ?? cloneRow(rowsOf()[0]!);
  row.toggleAttribute('data-paused', next.paused);
  write(row, next);
  row.dataset.newOnly = String(field('new-only').checked);
  if (editing) {
    refreshTable(row.closest('[data-rose-table]')!);
    showRow(row);
    notify('Промокод обновлён', `${code} · ${STATUSES[statusOf(next)].label}`);
  } else {
    prependRow(row, tbody());
    notify('Промокод создан', `${code} · ${STATUSES[statusOf(next)].label.toLowerCase()}`);
  }
});

// ── Действия строки ──────────────────────────────────────────────────────────

mountRowActions({
  edit: ({ rows }) => {
    editing = rows[0]!;
    fillForm(editing);
    openModal(dialog);
  },

  duplicate: ({ rows }) => {
    const promo = read(rows[0]!);
    let code = `${promo.code}-COPY`;
    for (let n = 2; codeTaken(code); n++) code = `${promo.code}-COPY${n}`;
    const copy = cloneRow(rows[0]!);
    write(copy, { ...promo, code, used: 0 }); // у копии использований ещё нет
    prependRow(copy, rows[0]!.parentElement!);
    notify('Копия создана', `${code} — первая в списке`);
  },

  'toggle-pause': ({ rows, table }) => {
    const row = rows[0]!;
    const promo = read(row);
    write(row, { ...promo, paused: !promo.paused });
    refreshTable(table);
    notify(
      promo.paused ? 'Промокод возобновлён' : 'Промокод приостановлен',
      promo.paused
        ? `${promo.code} снова можно применить в корзине`
        : `${promo.code} не применяется, пока его не возобновят`,
      promo.paused ? 'success' : 'warning',
    );
  },

  remove: async ({ rows }) => {
    const { code } = read(rows[0]!);
    const ok = await confirmAction({
      title: 'Удалить промокод?',
      text: `Покупатели больше не смогут применить код ${code}. Сразу после удаления его можно вернуть.`,
      ok: 'Удалить',
    });
    if (ok) removeRows(rows, { title: 'Промокод удалён', text: code });
  },
});

// Копирование промокода: кнопка хранит текст в data-copy, всплывающее уведомление даёт data-rose-toast
document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-copy]');
  if (button && navigator.clipboard)
    navigator.clipboard.writeText(button.dataset.copy ?? '').catch(() => {});
});
