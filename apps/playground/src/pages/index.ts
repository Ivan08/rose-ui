/**
 * Дашборд: то, что принадлежит демонстрации, а не библиотеке, — выгрузка сводки, создание заказа
 * и карточка «Цели декабря» (изменение целей, обновление). Меню, окна и уведомления — модули @rose-ui/js.
 */
import { closeModal, toast } from '@rose-ui/js';
import { site } from '../base';

const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
const text = (node: Element | null | undefined) =>
  node?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

// ── Экспорт ──────────────────────────────────────────────────────────────

/** Ячейка CSV: кавычки удваиваются, значения с разделителем, кавычкой или переводом строки берутся в кавычки. */
const cell = (value: string, delimiter: string) =>
  /["\n\r]/.test(value) || value.includes(delimiter) ? `"${value.replaceAll('"', '""')}"` : value;

/** Цифры со страницы: показатели, последние заказы, цели — то, что человек видит на дашборде. */
function dashboardRows(): string[][] {
  const rows: string[][] = [
    ['Показатели за декабрь 2026'],
    ['Показатель', 'Значение', 'К прошлому месяцу'],
  ];
  for (const stat of document.querySelectorAll('.stat')) {
    rows.push([
      text(stat.querySelector('.stat-label')),
      text(stat.querySelector('.stat-value')),
      text(stat.querySelector('.stat-delta')),
    ]);
  }
  rows.push([], ['Последние заказы'], [...document.querySelectorAll('.table thead th')].map(text));
  for (const tr of document.querySelectorAll('.table tbody tr')) {
    rows.push([...tr.querySelectorAll('td')].map(text));
  }
  rows.push([], ['Цели декабря'], ['Цель', 'Выполнено', 'Факт и план']);
  for (const goal of document.querySelectorAll('[data-goal]')) {
    rows.push([
      text(goal.querySelector('.flex > span')),
      text(goal.querySelector('[data-goal-percent]')),
      text(goal.querySelector('[data-goal-note]')),
    ]);
  }
  return rows;
}

function download(name: string, content: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const FORMATS = {
  csv: { label: 'CSV', delimiter: ',', file: 'rose-dashboard-2026-12.csv' },
  // Русский Excel ждёт «;» и UTF-8 с меткой порядка байтов
  excel: { label: 'Excel', delimiter: ';', file: 'rose-dashboard-2026-12-excel.csv' },
  pdf: { label: 'PDF', delimiter: '', file: '' },
} as const;

document.addEventListener('click', (event) => {
  const item = (event.target as Element).closest<HTMLElement>('[data-export]');
  if (!item) return;
  const format = FORMATS[item.dataset.export as keyof typeof FORMATS];
  if (!format) return;

  toast({
    title: 'Файл формируется…',
    text: `Сводка за декабрь 2026 · ${format.label}`,
    tone: 'info',
    timeout: 1500,
  });
  setTimeout(() => {
    if (!format.file) {
      // PDF — через печать страницы: «Сохранить как PDF» есть в окне любого браузера
      toast({ title: 'Открываем печать', text: 'Выберите «Сохранить как PDF»', tone: 'success' });
      setTimeout(() => window.print(), 300);
      return;
    }
    const csv = dashboardRows()
      .map((row) => row.map((value) => cell(value, format.delimiter)).join(format.delimiter))
      .join('\r\n');
    download(format.file, `﻿${csv}`, 'text/csv;charset=utf-8');
    toast({ title: 'Файл готов', text: format.file, tone: 'success' });
  }, 900);
});

// ── Новый заказ ──────────────────────────────────────────────────────────

const orderDialog = document.querySelector<HTMLDialogElement>('#new-order');
const orderForm = orderDialog?.querySelector('form');
let nextOrder = 1049; // последний на странице — #1048

orderForm?.addEventListener('submit', () => {
  // Форма method="dialog": окно закроется само, а поля проверит браузер (клиент обязателен)
  const client = orderForm.querySelector<HTMLInputElement>('#no-client')?.value.trim();
  const plan = orderForm.querySelector<HTMLSelectElement>('#no-plan')?.value;
  const sum = orderForm.querySelector<HTMLInputElement>('#no-sum')?.value;
  const id = nextOrder++;
  toast({
    title: `Заказ #${id} создан`,
    text: [client, plan && `тариф «${plan}»`, sum && `${sum} ₽`].filter(Boolean).join(' · '),
    tone: 'success',
    action: { label: 'К заказам', onClick: () => (location.href = site('orders.html')) },
  });
  orderForm.reset();
});

// Закрыли окно, не создав заказ, — поля тоже очищаем
orderDialog?.addEventListener('rose:modal:close', () => orderForm?.reset());

// ── Цели декабря ─────────────────────────────────────────────────────────

interface Goal {
  /** Достигнуто сейчас: для выручки и возвратов — рубли, для клиентов — человек, для удержания — процент. */
  fact: number;
  /** Цель; у «Возвратов» — лимит, который расходуется. */
  plan: number;
  /** Подпись под полосой. */
  note: (fact: number, plan: number) => string;
  /** Лимит: вышли за него — полоса становится красной. */
  limit?: boolean;
}

const rub = (value: number) => decimal.format(value);
const GOALS: Record<string, Goal> = {
  revenue: { fact: 2_480_000, plan: 3_000_000, note: (f, p) => `${rub(f)} из ${rub(p)} ₽` },
  clients: { fact: 31, plan: 48, note: (f, p) => `${rub(f)} из ${rub(p)}` },
  retention: { fact: 88.4, plan: 95, note: (f, p) => `${rub(f)}% при цели ${rub(p)}%` },
  refunds: {
    fact: 123_000,
    plan: 300_000,
    note: (f, p) => `${rub(f)} из ${rub(p)} ₽ лимита`,
    limit: true,
  },
};
const DEFAULTS = Object.fromEntries(Object.entries(GOALS).map(([key, goal]) => [key, goal.plan]));

const card = document.querySelector<HTMLElement>('[data-goals]');
const stamp = card?.querySelector<HTMLElement>('[data-goals-stamp]');

/** Выполнение в процентах: 82,7% — это ещё 82, цель достигается, а не округляется. */
const percentOf = (goal: Goal) => Math.floor((goal.fact / goal.plan) * 100);

function renderGoals(): void {
  for (const [key, goal] of Object.entries(GOALS)) {
    const row = card?.querySelector<HTMLElement>(`[data-goal="${key}"]`);
    const bar = row?.querySelector<HTMLElement>('.progress');
    if (!row || !bar) continue;
    const percent = percentOf(goal);
    const shown = Math.min(percent, 100);
    row.querySelector('[data-goal-percent]')!.textContent = `${percent}%`;
    row.querySelector('[data-goal-note]')!.textContent = goal.note(goal.fact, goal.plan);
    bar.style.setProperty('--value', `${shown}%`);
    bar.setAttribute('aria-valuenow', String(shown));
    bar.setAttribute('aria-valuetext', `${percent}%`);
    if (goal.limit) {
      // Лимит возвратов исчерпан — полоса красная, как у любой превышенной нормы
      bar.classList.toggle('tone-danger', percent >= 100);
      bar.classList.toggle('tone-warning', percent < 100);
    }
  }
}

const dialog = document.querySelector<HTMLDialogElement>('#goals-edit');
const form = dialog?.querySelector<HTMLFormElement>('[data-goals-form]');

function fillForm(values: Record<string, number>): void {
  for (const [key, value] of Object.entries(values)) {
    const field = form?.elements.namedItem(key);
    // defaultValue — значение по умолчанию поля (атрибут value): к нему форма вернётся при reset()
    if (field instanceof HTMLInputElement) field.value = field.defaultValue = String(value);
  }
}

// Окно всегда открывается с действующими целями, а не с тем, что набрали и отменили в прошлый раз
dialog?.addEventListener('rose:modal:open', () => {
  fillForm(Object.fromEntries(Object.entries(GOALS).map(([key, goal]) => [key, goal.plan])));
});

form?.querySelector('[data-goals-reset]')?.addEventListener('click', () => fillForm(DEFAULTS));

form?.addEventListener('submit', (event) => {
  event.preventDefault(); // закроем сами, после пересчёта
  for (const key of Object.keys(GOALS)) {
    const field = form.elements.namedItem(key);
    const value = field instanceof HTMLInputElement ? field.valueAsNumber : NaN;
    if (Number.isFinite(value) && value > 0) GOALS[key]!.plan = value;
  }
  renderGoals();
  if (dialog) closeModal(dialog);
  if (stamp) stamp.textContent = 'Цели изменены только что';
  toast({ title: 'Цели обновлены', text: 'Выполнение плана пересчитано', tone: 'success' });
});

// «Обновить»: короткая загрузка (заглушки на месте цифр), затем метка свежести
let refreshing = false;
card?.addEventListener('click', (event) => {
  if (!(event.target as Element).closest('[data-goals-refresh]') || refreshing) return;
  refreshing = true;
  card.setAttribute('aria-busy', 'true');
  setTimeout(() => {
    card.removeAttribute('aria-busy');
    if (stamp) stamp.textContent = 'Обновлено только что';
    refreshing = false;
  }, 600);
});
