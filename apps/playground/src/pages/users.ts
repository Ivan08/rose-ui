/**
 * Страница «Пользователи»: действия над строками таблицы — то, что в настоящем приложении
 * делает бэкенд. Меню строки и панель массовых действий помечены data-action (см. row-actions.ts):
 *   open         — шторка с карточкой пользователя (данные берутся из строки);
 *   change-role  — окно выбора роли: меняет ячейку «Роль» и data-role строки;
 *   block / unblock — блокировка с подтверждением и обратное действие.
 * Данные пользователя — в самой строке: имя и e-mail в .cell-title / .cell-sub, роль, статус и группа —
 * в data-role, data-status и data-group; data-blocked — доступ закрыт (в data-status при этом «disabled»,
 * прежний статус хранится в data-was). «Пригласить» добавляет строку первой в списке.
 */
import { openModal, refreshTable, toast } from '@rose-ui/js';
import {
  TODAY,
  bindDialog,
  cloneRow,
  confirmAction,
  flashRow,
  labelMenuTrigger,
  mountRowActions,
  notify,
  prependRow,
  svg,
  setMenu,
  type ActionContext,
} from './row-actions';

const ROLES: Record<string, string> = {
  admin: 'Администратор',
  editor: 'Редактор',
  viewer: 'Наблюдатель',
};
const GROUPS: Record<string, string> = {
  admin: 'Администраторы',
  sales: 'Продажи',
  warehouse: 'Склад',
  support: 'Поддержка',
};

type State = 'active' | 'invited' | 'disabled' | 'blocked';
const STATES: Record<State, { tone: string; male: string; female: string }> = {
  active: { tone: 'success', male: 'Активен', female: 'Активна' },
  invited: { tone: 'warning', male: 'Приглашён', female: 'Приглашена' },
  disabled: { tone: 'neutral', male: 'Отключён', female: 'Отключена' },
  blocked: { tone: 'danger', male: 'Заблокирован', female: 'Заблокирована' },
};

// Столбцы таблицы: флажок, пользователь, роль, группа, статус, последний вход, добавлен, действия
// (группа и «Добавлен» по умолчанию скрыты кнопкой «Колонки» — ячейки при этом остаются в строке)
const ROLE_CELL = 2;
const GROUP_CELL = 3;
const STATE_CELL = 4;
const LOGIN_CELL = 5;
const ADDED_CELL = 6;

const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

const $ = <T extends HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector)!;

/** «2026-12-16» → «16 дек 2026» — как даты в ячейках таблицы. */
function dayText(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number) as [number, number, number];
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

// ── Данные строки ────────────────────────────────────────────────────────────

const nameOf = (row: HTMLElement) => $('.cell-title', row).textContent!.trim();
const emailOf = (row: HTMLElement) => $('.cell-sub', row).textContent!.trim();
const cellOf = (row: HTMLElement, index: number) => row.children[index] as HTMLElement;
const roleOf = (row: HTMLElement) => row.dataset.role ?? 'viewer';
const stateOf = (row: HTMLElement): State =>
  row.hasAttribute('data-blocked') ? 'blocked' : ((row.dataset.status as State) ?? 'active');

/** Имена на «а» и «я» — женские: от этого зависит окончание в статусе («Активна» / «Активен»). */
const isFemale = (row: HTMLElement) => /[ая]$/i.test(nameOf(row).split(' ')[0] ?? '');

function renderState(row: HTMLElement): void {
  const state = STATES[stateOf(row)];
  const badge = $('.badge', cellOf(row, STATE_CELL));
  badge.className = `badge badge-dot tone-${state.tone}`;
  badge.textContent = isFemale(row) ? state.female : state.male;
}

/** Пункты меню зависят от того, заблокирован ли пользователь. */
function renderMenu(row: HTMLElement): void {
  setMenu(row, [
    { action: 'open', label: 'Открыть', icon: 'eye' },
    { action: 'change-role', label: 'Изменить роль', icon: 'pencil' },
    null,
    stateOf(row) === 'blocked'
      ? { action: 'unblock', label: 'Разблокировать', icon: 'unlock' }
      : { action: 'block', label: 'Заблокировать', icon: 'ban', danger: true },
  ]);
}

function setRole(row: HTMLElement, role: string): void {
  row.dataset.role = role;
  cellOf(row, ROLE_CELL).textContent = ROLES[role] ?? role;
}

function block(row: HTMLElement): void {
  if (stateOf(row) === 'blocked') return;
  row.dataset.was = row.dataset.status ?? 'active';
  row.dataset.status = 'disabled'; // во вкладку «Отключённые»
  row.setAttribute('data-blocked', '');
  $('.avatar', row).removeAttribute('data-status'); // заблокированный не «в сети»
  renderState(row);
  renderMenu(row);
}

function unblock(row: HTMLElement): void {
  if (stateOf(row) !== 'blocked') return;
  row.dataset.status = row.dataset.was || 'active';
  delete row.dataset.was;
  row.removeAttribute('data-blocked');
  renderState(row);
  renderMenu(row);
}

// ── Шторка с карточкой ───────────────────────────────────────────────────────

const card = $<HTMLDialogElement>('#user-view');
let cardRow: HTMLElement | null = null;

function fillCard(row: HTMLElement): void {
  cardRow = row;
  bindDialog(card, [row]);
  const avatar = $('.avatar', row).cloneNode(true) as HTMLElement;
  avatar.classList.replace('avatar-sm', 'avatar-lg');
  $('[data-uv="avatar"]', card).replaceChildren(avatar);
  $('[data-uv="name"]', card).textContent = nameOf(row);
  $('[data-uv="email"]', card).textContent = emailOf(row);
  const status = $('[data-uv="status"]', card);
  status.className = $('.badge', cellOf(row, STATE_CELL)).className;
  status.textContent = $('.badge', cellOf(row, STATE_CELL)).textContent;
  $('[data-uv="role"]', card).textContent = ROLES[roleOf(row)] ?? roleOf(row);
  $('[data-uv="group"]', card).textContent = GROUPS[row.dataset.group ?? ''] ?? '—';
  $('[data-uv="login"]', card).textContent = cellOf(row, LOGIN_CELL).textContent!.trim();
  $<HTMLAnchorElement>('[data-uv="mail"]', card).href = `mailto:${emailOf(row)}`;
  const toggle = $('[data-uv="block"]', card);
  const blocked = stateOf(row) === 'blocked';
  toggle.dataset.action = blocked ? 'unblock' : 'block';
  toggle.className = `btn btn-outline col-span-2 ${blocked ? 'tone-neutral' : 'tone-danger'}`;
  toggle.innerHTML = `${svg(blocked ? 'unlock' : 'ban')}${blocked ? 'Разблокировать' : 'Заблокировать'}`;
}

/** Строка изменилась (роль, статус) — открытая карточка показывает свежие данные. */
function syncCard(rows: HTMLElement[]): void {
  if (card.open && cardRow && rows.includes(cardRow)) fillCard(cardRow);
}

// ── Смена роли ───────────────────────────────────────────────────────────────

const roleDialog = $<HTMLDialogElement>('#user-role');
const roleForm = $<HTMLFormElement>('form', roleDialog);
const roleSave = $<HTMLButtonElement>('[data-ur="save"]', roleDialog);
let roleRows: HTMLElement[] = [];

const chosenRole = () =>
  roleForm.querySelector<HTMLInputElement>('input[name="user-role"]:checked')?.value ?? '';

/** «Сохранить» доступно, когда выбрана роль, которой есть что менять. */
function syncRoleSave(): void {
  const role = chosenRole();
  roleSave.disabled = !role || roleRows.every((row) => roleOf(row) === role);
}

function askRole({ rows }: ActionContext): void {
  roleRows = rows;
  const roles = new Set(rows.map(roleOf));
  for (const radio of roleForm.querySelectorAll<HTMLInputElement>('input[name="user-role"]')) {
    radio.checked = roles.size === 1 && roles.has(radio.value);
  }
  $('[data-ur="who"]', roleDialog).textContent =
    rows.length === 1
      ? `${nameOf(rows[0]!)} · сейчас: ${ROLES[roleOf(rows[0]!)]}`
      : `Новая роль применится к выбранным: ${rows.length}`;
  syncRoleSave();
  openModal(roleDialog);
}

roleForm.addEventListener('change', syncRoleSave);
roleForm.addEventListener('submit', () => {
  const role = chosenRole();
  const changed = roleRows.filter((row) => roleOf(row) !== role);
  if (!role || changed.length === 0) return;
  const before = new Map(changed.map((row) => [row, roleOf(row)]));
  for (const row of changed) setRole(row, role);
  refreshTable($('[data-rose-table]'));
  syncCard(changed);
  for (const row of changed) flashRow(row);
  toast({
    title: 'Роль изменена',
    text:
      changed.length === 1
        ? `${nameOf(changed[0]!)} — ${ROLES[role]}`
        : `Новая роль «${ROLES[role]}» у выбранных: ${changed.length}`,
    tone: 'success',
    action: {
      label: 'Отменить',
      onClick: () => {
        for (const [row, was] of before) setRole(row, was);
        refreshTable($('[data-rose-table]'));
        syncCard(changed);
      },
    },
  });
});

// ── Блокировка ───────────────────────────────────────────────────────────────

async function askBlock({ rows, table }: ActionContext): Promise<void> {
  const todo = rows.filter((row) => stateOf(row) !== 'blocked');
  if (todo.length === 0)
    return notify('Уже заблокированы', 'У выбранных доступ и так закрыт.', 'info');
  const one = todo.length === 1 ? todo[0]! : null;
  const ok = await confirmAction({
    title: one ? 'Заблокировать пользователя?' : 'Заблокировать выбранных?',
    text: one
      ? `${nameOf(one)} потеряет доступ к Rose. Разблокировать можно в любой момент.`
      : `Выбранные пользователи (${todo.length}) потеряют доступ к Rose. Разблокировать можно в любой момент.`,
    ok: 'Заблокировать',
    icon: 'ban',
  });
  if (!ok) return;
  for (const row of todo) block(row);
  refreshTable(table);
  syncCard(todo);
  toast({
    title: one ? 'Пользователь заблокирован' : 'Пользователи заблокированы',
    text: one ? nameOf(one) : `Заблокировано: ${todo.length}`,
    tone: 'warning',
    action: {
      label: 'Отменить',
      onClick: () => {
        for (const row of todo) unblock(row);
        refreshTable(table);
        syncCard(todo);
      },
    },
  });
}

function askUnblock({ rows, table }: ActionContext): void {
  const todo = rows.filter((row) => stateOf(row) === 'blocked');
  for (const row of todo) unblock(row);
  refreshTable(table);
  syncCard(todo);
  notify(
    todo.length === 1 ? 'Доступ восстановлен' : 'Доступ восстановлен у выбранных',
    todo.length === 1 ? nameOf(todo[0]!) : `Разблокировано: ${todo.length}`,
  );
}

// ── Приглашение ──────────────────────────────────────────────────────────────

const inviteDialog = $<HTMLDialogElement>('#user-invite');
const inviteForm = $<HTMLFormElement>('form', inviteDialog);

/** Инициалы для аватара: по имени, а без имени — по началу e-mail. */
function initials(name: string, email: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  const letters =
    words.length > 1 ? words[0]![0]! + words[1]![0]! : (words[0] ?? email).slice(0, 2);
  return letters.toUpperCase();
}

inviteForm.addEventListener('submit', () => {
  const data = new FormData(inviteForm);
  const email = String(data.get('email') ?? '').trim();
  const name = String(data.get('name') ?? '').trim();
  const role = String(data.get('role') ?? 'viewer');
  const group = String(data.get('group') ?? 'sales');

  const body = $('tbody');
  const template = body.querySelector<HTMLElement>('tr:not([data-rose-table-empty])')!;
  const row = cloneRow(template);
  for (const attr of ['data-flags', 'data-blocked', 'data-was']) row.removeAttribute(attr);
  Object.assign(row.dataset, { status: 'invited', role, group, search: `${name} ${email}`.trim() });

  const title = name || email;
  $('.cell-title', row).textContent = title;
  $('.cell-sub', row).textContent = name ? email : 'Приглашение отправлено';
  const avatar = $('.avatar', row);
  avatar.className = 'avatar avatar-sm bg-(--rose-warning-soft) text-(--rose-warning-soft-fg)';
  avatar.removeAttribute('data-status');
  avatar.textContent = initials(name, email);
  $('.cell-check input', row).setAttribute('aria-label', `Выбрать ${title}`);
  setRole(row, role);
  cellOf(row, GROUP_CELL).textContent = GROUPS[group] ?? group;
  cellOf(row, LOGIN_CELL).textContent = '—';
  cellOf(row, ADDED_CELL).textContent = dayText(TODAY);
  renderState(row);
  renderMenu(row);
  labelMenuTrigger(row, title);

  prependRow(row, body);
  inviteForm.reset();
  notify('Приглашение отправлено', `${email} · ${ROLES[role]}`);
});

// ── Подключение ──────────────────────────────────────────────────────────────

mountRowActions({
  open: ({ rows }) => {
    fillCard(rows[0]!);
    openModal(card);
  },
  'change-role': askRole,
  block: askBlock,
  unblock: askUnblock,
});

// Закрытое окно «Роль» не должно помнить строки: при следующем открытии их назначает askRole
roleDialog.addEventListener('close', () => {
  roleRows = [];
});
card.addEventListener('close', () => {
  cardRow = null;
});
