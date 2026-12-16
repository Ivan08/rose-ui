import { combine, delegate, emit, listen, type Cleanup, type Root } from '../core/dom';
import { DESKTOP_QUERY, matches, mediaQuery } from '../core/media';
import { openModal } from './modal';

const CHAT = '[data-rose-chat]';
const OPEN = '[data-rose-chat-open]';
const PANEL = '[data-rose-chat-panel]';
const LOG = '[data-rose-chat-log]';
const FORM = 'form[data-rose-chat-form]';
const SEARCH = '[data-rose-chat-search]';
const EMPTY = '[data-rose-chat-empty]';
const STATUS = '[data-rose-chat-status]';
const ACTION = '[data-rose-chat-action]';
const NONE = '[data-rose-chat-none]';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
/** Ширина, с которой карточка собеседника стоит рядом с лентой (как в messenger.css); уже — выезжает поверх. */
const PROFILE_QUERY = '(min-width: 90rem)';

const BELL_OFF =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0v4.5l2 3H4l2-3z"/><path d="M10.25 20a1.75 1.75 0 0 0 3.5 0"/><path d="M3 3l18 18"/></svg>';

const CHECK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4.5 12.5 9.5 17.5 19.5 6.5"/></svg>';

/** Что видно на узком экране (< lg): список диалогов или сам диалог. На широком видны оба. */
export type ChatView = 'list' | 'dialog';

export interface ChatMessage {
  text: string;
  /** 'me' (по умолчанию) — своё сообщение справа, 'them' — реплика собеседника слева. */
  from?: 'me' | 'them';
  /** Подпись времени. По умолчанию — текущее; тогда при необходимости добавляется разделитель «Сегодня». */
  time?: string;
  /**
   * Автор над группой реплик («Рельс»); явно заданный попадает и в превью списка («Дмитрий: …»).
   * По умолчанию: «Вы» для своих, у чужих — как у прошлой реплики собеседника.
   */
  author?: string;
  /** Инициалы аватара собеседника; по умолчанию — аватар его прошлой реплики в этом диалоге. */
  avatar?: string;
}

export interface ChatSendDetail {
  text: string;
  key: string;
}

const drafts = new WeakMap<HTMLElement, Map<string, string>>();
const listScroll = new WeakMap<HTMLElement, number>();

const isSinglePane = () => !matches(DESKTOP_QUERY);

// ── История браузера ──
// На телефоне открытый диалог — отдельный «экран»: ему соответствует запись истории, и кнопка «Назад»
// (в том числе системная) возвращает к списку, а не уводит со страницы. Адрес не меняется.

const HISTORY_KEY = 'roseChat';
const historyState = (): Record<string, unknown> =>
  history.state && typeof history.state === 'object' ? { ...history.state } : {};
const atDialogEntry = () => typeof historyState()[HISTORY_KEY] === 'string';

function pushDialogEntry(key: string): void {
  try {
    history.pushState({ ...historyState(), [HISTORY_KEY]: key }, '');
  } catch {
    // песочница или about:blank: история недоступна, остаётся кнопка «К списку»
  }
}

/** Запись истории от прошлой загрузки (перезагрузка на экране диалога) больше ничего не значит. */
function forgetDialogEntry(): void {
  if (!atDialogEntry()) return;
  const { [HISTORY_KEY]: _key, ...rest } = historyState();
  try {
    history.replaceState(Object.keys(rest).length ? rest : null, '');
  } catch {
    // см. выше
  }
}
const items = (chat: HTMLElement) => [...chat.querySelectorAll<HTMLElement>(OPEN)];
const itemOf = (chat: HTMLElement, key: string) =>
  items(chat).find((item) => item.dataset.roseChatOpen === key) ?? null;
const partsOf = (chat: HTMLElement, key: string) =>
  [...chat.querySelectorAll<HTMLElement>(PANEL)].filter((p) => p.dataset.roseChatPanel === key);

function logOf(chat: HTMLElement, key: string): HTMLElement | null {
  for (const part of partsOf(chat, key)) {
    const log = part.matches(LOG) ? part : part.querySelector<HTMLElement>(LOG);
    if (log) return log;
  }
  return null;
}

function fieldOf(chat: HTMLElement): HTMLTextAreaElement | null {
  return chat.querySelector<HTMLTextAreaElement>(`${FORM} textarea`);
}

/** Ключ открытого диалога (data-rose-chat-open выбранного пункта списка). */
export function activeChat(chat: HTMLElement): string | null {
  const active = items(chat).find((item) => item.getAttribute('aria-current') === 'true');
  return active?.dataset.roseChatOpen ?? null;
}

export function chatView(chat: HTMLElement): ChatView {
  return chat.dataset.view === 'dialog' ? 'dialog' : 'list';
}

// ── Непрочитанные ──

function unreadOf(item: HTMLElement): number {
  const count = parseInt(item.querySelector('.badge')?.textContent ?? '', 10);
  if (Number.isFinite(count)) return count;
  return item.hasAttribute('data-unread') ? 1 : 0;
}

/** Сумма непрочитанных по всем диалогам. */
export function chatUnreadCount(chat: HTMLElement): number {
  return items(chat).reduce((sum, item) => sum + unreadOf(item), 0);
}

function setUnread(chat: HTMLElement, item: HTMLElement, count: number): void {
  const before = unreadOf(item);
  let badge = item.querySelector<HTMLElement>('.badge');
  if (count <= 0) {
    item.removeAttribute('data-unread');
    badge?.remove();
  } else {
    item.setAttribute('data-unread', '');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'badge badge-solid';
      ([...item.querySelectorAll('.chat-item-row')].at(-1) ?? item).append(badge);
    }
    badge.textContent = String(count);
    badge.setAttribute('aria-label', `Непрочитанных: ${count}`);
  }
  if (before !== count) emit(chat, 'chat:unread', { count: chatUnreadCount(chat) });
}

/** Отметить прочитанными все диалоги. */
export function readAllChats(chat: HTMLElement): void {
  for (const item of items(chat)) setUnread(chat, item, 0);
}

// ── Поиск по диалогам ──

const normalize = (text: string) =>
  text.toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, ' ').trim();

/** Все слова запроса есть в имени или в последнем сообщении (регистр и «ё» не важны). */
function matchesQuery(item: HTMLElement, words: string[]): boolean {
  const name = item.querySelector('.chat-item-name')?.textContent ?? '';
  const text = item.querySelector('.chat-item-text')?.textContent ?? '';
  const haystack = normalize(`${name} ${text}`);
  return words.every((word) => haystack.includes(word));
}

const searchOf = (chat: HTMLElement) => chat.querySelector<HTMLInputElement>(SEARCH);

/**
 * Скрывает диалоги, не подходящие под запрос из [data-rose-chat-search]; без запроса показывает все.
 * Когда ничего не нашлось, показывается [data-rose-chat-empty], а [data-rose-chat-status]
 * (role="status") сообщает итог скринридеру. Возвращает число найденных диалогов.
 */
export function filterChats(chat: HTMLElement, query?: string): number {
  const field = searchOf(chat);
  if (query !== undefined && field && field.value !== query) field.value = query;
  const words = normalize(query ?? field?.value ?? '')
    .split(' ')
    .filter(Boolean);

  let found = 0;
  for (const item of items(chat)) {
    const show = matchesQuery(item, words);
    (item.closest('li') ?? item).hidden = !show;
    if (show) found++;
  }

  const none = words.length > 0 && found === 0;
  for (const empty of chat.querySelectorAll<HTMLElement>(EMPTY)) empty.hidden = !none;
  const message = !words.length ? '' : found ? `Найдено диалогов: ${found}` : 'Ничего не найдено';
  for (const status of chat.querySelectorAll<HTMLElement>(STATUS)) {
    if (status.textContent !== message) status.textContent = message;
  }
  emit(chat, 'chat:search', { query: words.join(' '), found });
  return found;
}

// ── Новый диалог ──

export interface NewChat {
  /** Ключ диалога: data-rose-chat-open / data-rose-chat-panel. Если такой диалог есть, он не дублируется. */
  key: string;
  name: string;
  /** Инициалы аватара; по умолчанию — первые буквы имени и фамилии. */
  initials?: string;
  /** Классы аватара в списке, шапке и карточке (тон, форма): 'avatar-square bg-(--rose-info-soft) …'. */
  avatarClass?: string;
  /** Подпись в шапке диалога: «в сети», «5 участников». */
  status?: string;
  /** Точка статуса у аватара. */
  presence?: 'online' | 'away' | 'busy';
  /** Должность или роль в карточке собеседника. */
  role?: string;
  /** Строки карточки собеседника: [подпись, значение]. */
  facts?: Array<[string, string]>;
  /** Подпись под превью в списке: по умолчанию «Нет сообщений». */
  preview?: string;
}

/** Первые буквы первых двух слов: «Вера Крылова» → «ВК». */
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word.match(/\p{L}/u)?.[0])
    .filter((letter): letter is string => !!letter)
    .slice(0, 2)
    .join('')
    .toUpperCase();

function avatar(person: NewChat, size = '', status = false): HTMLElement {
  const node = el(
    'span',
    `avatar${size ? ` ${size}` : ''}${person.avatarClass ? ` ${person.avatarClass}` : ''}`,
  );
  node.textContent = person.initials ?? initialsOf(person.name);
  if (status && person.presence) node.dataset.status = person.presence;
  return node;
}

/** Куда вставить новую часть диалога: перед первой существующей того же вида. */
function insertPart(chat: HTMLElement, selector: string, part: HTMLElement): void {
  const sample = chat.querySelector<HTMLElement>(selector);
  if (sample) sample.before(part);
}

/**
 * Создаёт пустой диалог: пункт в начале списка, шапка, лента с подсказкой «Напишите первое сообщение»
 * и карточка собеседника — всё из классов компонента, без шаблонов в разметке. Если диалог с таким
 * ключом уже есть, ничего не создаётся. Диалог не открывается сам: см. openChat(). Возвращает пункт списка.
 * Событие rose:chat:create { key, item }.
 */
export function createChat(chat: HTMLElement, person: NewChat): HTMLElement | null {
  const existing = itemOf(chat, person.key);
  if (existing) return existing;
  if (restoreChat(chat, person.key)) return itemOf(chat, person.key); // диалог был в архиве
  const list = chat.querySelector<HTMLElement>('.chat-list');
  if (!list) return null;

  // Список
  const link = el('a', 'chat-item');
  link.href = '#';
  link.dataset.roseChatOpen = person.key;
  const body = el('span', 'chat-item-body');
  const top = el('span', 'chat-item-row');
  const name = el('span', 'chat-item-name');
  name.textContent = person.name;
  top.append(name);
  const time = el('time', 'chat-item-time');
  time.textContent = currentTime();
  top.append(time);
  const bottom = el('span', 'chat-item-row');
  const preview = el('span', 'chat-item-text');
  preview.textContent = person.preview ?? 'Нет сообщений';
  bottom.append(preview);
  body.append(top, bottom);
  link.append(avatar(person, '', true), body);
  const wrapped = list.tagName === 'UL' || list.tagName === 'OL';
  const row = wrapped ? el('li') : link;
  if (wrapped) row.append(link);
  list.prepend(row);

  // Шапка диалога
  const who = el('div', 'chat-head-who');
  who.dataset.roseChatPanel = person.key;
  who.hidden = true;
  const info = el('div', 'chat-head-info');
  const title = el('h2', 'chat-head-name');
  title.textContent = person.name;
  const status = el('p', 'chat-head-status');
  status.textContent = person.status ?? '';
  if (person.presence === 'online') status.dataset.status = 'online';
  info.append(title, status);
  who.append(avatar(person, '', true), info);
  insertPart(chat, '.chat-head-who[data-rose-chat-panel]', who);

  // Лента: пустая, с подсказкой — её уберёт первое сообщение
  const log = el('div', 'chat-log');
  log.setAttribute('role', 'log');
  log.setAttribute('aria-live', 'polite');
  log.setAttribute('aria-label', `Переписка: ${person.name}`);
  log.tabIndex = 0;
  log.dataset.roseChatLog = '';
  log.dataset.roseChatPanel = person.key;
  log.hidden = true;
  const thread = el('div', 'chat');
  const empty = el('p', 'chat-empty');
  empty.textContent = 'Здесь пока пусто. Напишите первое сообщение.';
  thread.append(empty);
  log.append(thread);
  insertPart(chat, '.chat-log[data-rose-chat-panel]', log);

  // Карточка собеседника
  const pane = el('div', 'chat-profile-pane');
  pane.dataset.roseChatPanel = person.key;
  pane.hidden = true;
  const head = el('div', 'chat-profile-head');
  const profileName = el('h2', 'chat-profile-name');
  profileName.textContent = person.name;
  head.append(avatar(person, 'avatar-xl', true), profileName);
  if (person.role) {
    const role = el('p', 'chat-profile-role');
    role.textContent = person.role;
    head.append(role);
  }
  pane.append(head);
  if (person.facts?.length) {
    const facts = el('dl', 'chat-profile-facts');
    for (const [label, value] of person.facts) {
      const entry = el('div');
      const dt = el('dt');
      dt.textContent = label;
      const dd = el('dd');
      dd.textContent = value;
      entry.append(dt, dd);
      facts.append(entry);
    }
    pane.append(facts);
  }
  insertPart(chat, '.chat-profile-pane[data-rose-chat-panel]', pane);

  if (searchOf(chat)?.value) filterChats(chat); // новый диалог тоже проходит через текущий запрос
  syncEmpty(chat);
  emit(chat, 'chat:create', { key: person.key, item: link });
  return link;
}

// ── Переключение диалогов ──

/** Показывает/прячет части диалога и отмечает пункт списка: aria-current, без счётчика. */
function sync(chat: HTMLElement, key: string | null): void {
  for (const item of items(chat)) {
    if (item.dataset.roseChatOpen === key) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  }
  for (const part of chat.querySelectorAll<HTMLElement>(PANEL)) {
    part.hidden = part.dataset.roseChatPanel !== key;
  }
  syncState(chat);
}

/** Черновик у каждого диалога свой: уходя, запоминаем текст в поле, приходя — возвращаем. */
function swapDraft(chat: HTMLElement, from: string | null, to: string): void {
  const field = fieldOf(chat);
  if (!field) return;
  let saved = drafts.get(chat);
  if (!saved) drafts.set(chat, (saved = new Map()));
  if (from) saved.set(from, field.value);
  field.value = saved.get(to) ?? '';
  autosize(field);
}

/**
 * Открывает диалог: показывает его части, отмечает пункт списка (aria-current), снимает счётчик
 * непрочитанных и на узком экране переключает вид «список → диалог».
 * focus — перенести фокус в ленту (нужно, когда кликнутый пункт списка скрылся).
 */
export function openChat(
  chat: HTMLElement,
  key: string,
  { focus = false, history: record = true } = {},
): boolean {
  const item = itemOf(chat, key);
  if (!item && !partsOf(chat, key).length) return false;

  const previous = activeChat(chat);
  if (previous !== key) swapDraft(chat, previous, key);
  sync(chat, key);
  if (item) setUnread(chat, item, 0);

  const single = isSinglePane();
  const fromList = chatView(chat) === 'list';
  if (single && fromList) listScroll.set(chat, window.scrollY);
  chat.dataset.view = 'dialog';
  if (single && fromList && record) pushDialogEntry(key);

  const log = logOf(chat, key);
  if (log) scrollToEnd(log, false);
  if (single) {
    window.scrollTo?.(0, 0);
    if (focus) log?.focus({ preventScroll: true });
  }
  emit(chat, 'chat:open', { key, item, previous });
  return true;
}

/**
 * На узком экране — вернуться от диалога к списку. Если диалог открыт записью истории, она
 * снимается (history.back()), чтобы «Назад» в браузере потом вёл на прежнюю страницу.
 */
export function showChatList(
  chat: HTMLElement,
  { focus = false, history: record = true } = {},
): void {
  if (chatView(chat) === 'list') return;
  chat.dataset.view = 'list';
  if (profileIsSheet(chat)) setChatProfile(chat, false); // шторка принадлежит диалогу, а не списку
  if (record && atDialogEntry()) history.back();
  if (isSinglePane()) window.scrollTo?.(0, listScroll.get(chat) ?? 0);
  if (focus) {
    const key = activeChat(chat);
    (key ? itemOf(chat, key) : items(chat)[0])?.focus({ preventScroll: true });
  }
  emit(chat, 'chat:back', { key: activeChat(chat) });
}

/** Приводит разметку к согласованному начальному состоянию. */
export function initChat(container: Root): void {
  for (const chat of container.querySelectorAll<HTMLElement>(CHAT)) {
    const key = activeChat(chat) ?? items(chat)[0]?.dataset.roseChatOpen;
    if (key) sync(chat, key);
    for (const item of items(chat)) {
      const itemKey = item.dataset.roseChatOpen ?? '';
      if (item.hasAttribute('data-muted') && itemKey) markMuted(chat, itemKey, true);
    }
    syncEmpty(chat);
    syncState(chat);
    chat.dataset.view ||= 'list';
    const field = fieldOf(chat);
    if (field) autosize(field);
  }
}

// ── Действия с диалогом ──
// Меню «…» в шапке и кнопки карточки собеседника: профиль, без звука, архив, удаление.
// Кнопка — [data-rose-chat-action="profile|mute|archive|delete"] где угодно внутри корня; действие
// относится к диалогу, в чьей части (data-rose-chat-panel) кнопка лежит, а у общих кнопок — к открытому.

const flag = (node: Element | undefined, name: string) => node?.hasAttribute(name) ?? false;

/** Диалог без звука: data-muted на пункте списка и на частях диалога. */
export function isChatMuted(chat: HTMLElement, key: string): boolean {
  const item = itemOf(chat, key);
  return item
    ? flag(item, 'data-muted')
    : partsOf(chat, key).some((part) => flag(part, 'data-muted'));
}

function mutedMark(): HTMLElement {
  const mark = el('span', 'chat-muted');
  mark.setAttribute('role', 'img');
  mark.setAttribute('aria-label', 'Уведомления отключены');
  mark.innerHTML = BELL_OFF;
  return mark;
}

/** Значок «без звука»: в списке — перед временем, в шапке — после имени. Убирается вместе со статусом. */
function markMuted(chat: HTMLElement, key: string, muted: boolean): void {
  const item = itemOf(chat, key);
  const targets: Array<[Element | null | undefined, (host: Element, mark: HTMLElement) => void]> = [
    [
      item?.querySelector('.chat-item-row'),
      (row, mark) => {
        const time = row.querySelector('.chat-item-time');
        if (time) time.before(mark);
        else row.append(mark);
      },
    ],
    ...partsOf(chat, key).map(
      (part): [Element | null, (host: Element, mark: HTMLElement) => void] => [
        part.matches('.chat-head-name') ? part : part.querySelector('.chat-head-name'),
        (name, mark) => name.append(mark),
      ],
    ),
  ];
  for (const [host, place] of targets) {
    if (!host) continue;
    host.querySelector(':scope > .chat-muted')?.remove();
    if (muted) place(host, mutedMark());
  }
}

/**
 * Включает или выключает уведомления диалога (без аргумента — переключает). В списке и в шапке
 * появляется значок «без звука»; счётчик непрочитанных остаётся. Возвращает новое состояние
 * (false и для несуществующего диалога). Событие rose:chat:mute { key, muted }.
 */
export function setChatMuted(chat: HTMLElement, key: string, muted?: boolean): boolean {
  const item = itemOf(chat, key);
  const parts = partsOf(chat, key);
  if (!item && !parts.length) return false;
  const next = muted ?? !isChatMuted(chat, key);
  for (const node of [item, ...parts]) node?.toggleAttribute('data-muted', next);
  markMuted(chat, key, next);
  syncState(chat);
  emit(chat, 'chat:mute', { key, muted: next, item });
  return next;
}

// Профиль: на широком экране (от 90rem) карточка собеседника стоит рядом с лентой и по умолчанию открыта,
// на узком — выезжает шторкой поверх ленты и по умолчанию закрыта. data-profile="open|closed" на корне
// запоминает выбор пользователя; при смене ширины возвращается умолчание.

/** Открыта ли карточка собеседника (на узком экране — шторка). */
export function chatProfileOpen(chat: HTMLElement): boolean {
  const chosen = chat.dataset.profile;
  return chosen ? chosen === 'open' : matches(PROFILE_QUERY);
}

const profileIsSheet = (chat: HTMLElement) => chatProfileOpen(chat) && !matches(PROFILE_QUERY);

/**
 * Показывает или прячет карточку собеседника (без аргумента — переключает). Событие
 * rose:chat:profile { open, sheet }. Возвращает новое состояние.
 */
export function setChatProfile(chat: HTMLElement, open = !chatProfileOpen(chat)): boolean {
  const before = chatProfileOpen(chat);
  chat.dataset.profile = open ? 'open' : 'closed';
  syncState(chat);
  if (before !== open) emit(chat, 'chat:profile', { open, sheet: profileIsSheet(chat) });
  return open;
}

/**
 * Приводит в соответствие с состоянием всё, что от него зависит: [data-rose-chat-if="muted|!muted|profile|!profile"]
 * показывается по условию (так пункт меню меняет подпись и значок), у кнопок «без звука» — aria-pressed,
 * а пока карточка выезжает шторкой, лента позади неё недоступна (inert).
 */
function syncState(chat: HTMLElement): void {
  const key = activeChat(chat);
  const state: Record<string, boolean> = {
    muted: key ? isChatMuted(chat, key) : false,
    profile: chatProfileOpen(chat),
  };
  for (const node of chat.querySelectorAll<HTMLElement>('[data-rose-chat-if]')) {
    const rule = node.dataset.roseChatIf ?? '';
    const negate = rule.startsWith('!');
    const on = state[negate ? rule.slice(1) : rule] ?? false;
    node.hidden = negate ? on : !on;
  }
  for (const button of chat.querySelectorAll<HTMLElement>(ACTION)) {
    const action = button.dataset.roseChatAction;
    if (button.getAttribute('role')?.startsWith('menuitem')) continue;
    if (action === 'mute') button.setAttribute('aria-pressed', String(state.muted));
  }
  const main = chat.querySelector<HTMLElement>('.messenger-main');
  if (main) main.inert = profileIsSheet(chat);
}

/** Нет ни одного диалога: [data-rose-chat-none] показываются, а карточка диалога прячется (data-empty). */
function syncEmpty(chat: HTMLElement): void {
  const none = items(chat).length === 0;
  chat.toggleAttribute('data-empty', none);
  for (const node of chat.querySelectorAll<HTMLElement>(NONE)) node.hidden = !none;
}

// Архив и удаление: пункт уходит из списка. Архивный диалог ждёт в памяти — restoreChat() или createChat()
// с тем же ключом вернёт его на прежнее место; удалённый стирается вместе с перепиской.

interface Parked {
  row: HTMLElement;
  parent: HTMLElement;
  before: Element | null;
}

const parked = new WeakMap<HTMLElement, Map<string, Parked>>();

/** Куда перейти, когда открытый диалог уходит: ближайший видимый ниже, иначе выше. */
function neighbour(chat: HTMLElement, key: string): string | null {
  const all = items(chat);
  const at = all.findIndex((item) => item.dataset.roseChatOpen === key);
  const shown = (item: HTMLElement) => !(item.closest('li') ?? item).hidden;
  const next =
    all.slice(at + 1).find(shown) ??
    all.slice(0, Math.max(at, 0)).reverse().find(shown) ??
    all.find((item) => item.dataset.roseChatOpen !== key);
  return next?.dataset.roseChatOpen ?? null;
}

/**
 * Убирает диалог из списка. Открытый диалог уступает место соседу: на широком экране тот открывается,
 * на узком (где диалог — отдельный экран) показывается список с отмеченным соседом.
 */
function leaveChat(chat: HTMLElement, key: string, forever: boolean): HTMLElement | null {
  const item = itemOf(chat, key);
  if (!item) return null;
  const wasActive = activeChat(chat) === key;
  const next = wasActive ? neighbour(chat, key) : null;
  const row = item.closest<HTMLElement>('li') ?? item;
  const parent = row.parentElement;
  if (!parent) return null;
  const unread = unreadOf(item);

  const field = fieldOf(chat);
  if (field && wasActive && !forever) {
    // Черновик архивного диалога дождётся его возвращения
    let saved = drafts.get(chat);
    if (!saved) drafts.set(chat, (saved = new Map()));
    saved.set(key, field.value);
  }
  if (forever) {
    for (const part of partsOf(chat, key)) part.remove();
    drafts.get(chat)?.delete(key);
    parked.get(chat)?.delete(key);
  } else {
    let own = parked.get(chat);
    if (!own) parked.set(chat, (own = new Map()));
    own.set(key, { row, parent, before: row.nextElementSibling });
  }
  item.removeAttribute('aria-current'); // пункт вернётся неоткрытым, иначе их станет два
  row.remove();

  if (wasActive) {
    if (next && isSinglePane()) {
      swapDraft(chat, null, next);
      sync(chat, next);
      showChatList(chat, { focus: true });
    } else if (next) {
      openChat(chat, next, { focus: false });
    } else {
      sync(chat, null);
      if (chatView(chat) === 'dialog') showChatList(chat, { focus: true });
    }
  }
  syncEmpty(chat);
  if (unread) emit(chat, 'chat:unread', { count: chatUnreadCount(chat) });
  return item;
}

/**
 * Отправляет диалог в архив: пункт пропадает из списка, переписка сохраняется. Открытый диалог
 * заменяет сосед. Событие rose:chat:archive { key, item }; вернуть диалог — restoreChat().
 */
export function archiveChat(chat: HTMLElement, key: string): boolean {
  const item = leaveChat(chat, key, false);
  if (item) emit(chat, 'chat:archive', { key, item });
  return !!item;
}

/** Возвращает диалог из архива на прежнее место (open — и открывает его, на узком экране остаётся список). Событие rose:chat:restore { key, item }. */
export function restoreChat(chat: HTMLElement, key: string, { open = false } = {}): boolean {
  const entry = parked.get(chat)?.get(key);
  if (!entry) return false;
  parked.get(chat)?.delete(key);
  const { row, parent, before } = entry;
  parent.insertBefore(row, before?.parentElement === parent ? before : null);
  const item = itemOf(chat, key);
  if (!item) return false;
  if (searchOf(chat)?.value) filterChats(chat);
  syncEmpty(chat);
  if (open && !isSinglePane())
    openChat(chat, key, { focus: false }); // на узком экране остаётся список
  else if (!activeChat(chat)) sync(chat, key);
  const unread = unreadOf(item);
  if (unread) emit(chat, 'chat:unread', { count: chatUnreadCount(chat) });
  emit(chat, 'chat:restore', { key, item });
  return true;
}

/**
 * Удаляет диалог (в том числе архивный) вместе с перепиской и карточкой собеседника.
 * Событие rose:chat:delete { key, item } (пункт уже вне списка).
 */
export function deleteChat(chat: HTMLElement, key: string): boolean {
  const archived = parked.get(chat)?.get(key);
  if (archived && !itemOf(chat, key)) {
    const item = archived.row.matches(OPEN)
      ? archived.row
      : archived.row.querySelector<HTMLElement>(OPEN);
    parked.get(chat)?.delete(key);
    drafts.get(chat)?.delete(key);
    for (const part of partsOf(chat, key)) part.remove();
    if (item) emit(chat, 'chat:delete', { key, item });
    return !!item;
  }
  const item = leaveChat(chat, key, true);
  if (item) emit(chat, 'chat:delete', { key, item });
  return !!item;
}

/** Окно подтверждения удаления: кто ждёт ответа. Подтверждение — кнопка с data-rose-modal-close="delete". */
const deletions = new WeakMap<HTMLElement, { chat: HTMLElement; key: string }>();

function askDelete(chat: HTMLElement, key: string, dialogId: string): void {
  const dialog = document.getElementById(dialogId);
  if (!(dialog instanceof HTMLDialogElement)) {
    deleteChat(chat, key);
    return;
  }
  deletions.set(dialog, { chat, key });
  const name = itemOf(chat, key)?.querySelector('.chat-item-name')?.textContent?.trim() ?? '';
  for (const slot of dialog.querySelectorAll('[data-rose-chat-name]')) slot.textContent = name;
  openModal(dialog);
}

/** Диалог, к которому относится кнопка: по её части, иначе открытый. */
function keyOfAction(chat: HTMLElement, button: HTMLElement): string | null {
  return button.closest<HTMLElement>(PANEL)?.dataset.roseChatPanel ?? activeChat(chat);
}

/** Кто открыл шторку профиля: ему вернётся фокус, когда она закроется. */
const sheetOpener = new WeakMap<HTMLElement, HTMLElement>();

/** Закрывает шторку профиля (на широком экране карточка стоит рядом и остаётся) и возвращает фокус. */
function closeSheet(chat: HTMLElement): boolean {
  if (!profileIsSheet(chat)) return false;
  setChatProfile(chat, false);
  sheetOpener.get(chat)?.focus({ preventScroll: true });
  return true;
}

function runAction(chat: HTMLElement, button: HTMLElement): void {
  const action = button.dataset.roseChatAction;

  if (action === 'profile') {
    if (button.closest('.chat-profile') && closeSheet(chat)) return; // кнопка «Закрыть» в самой шторке
    if (!setChatProfile(chat) || !profileIsSheet(chat)) return;
    // Шторка открыта из меню: после пункта фокус вернулся бы на кнопку меню, а нужен внутри шторки
    const menu = button.closest('[data-rose-dropdown]');
    sheetOpener.set(
      chat,
      menu?.querySelector<HTMLElement>('[data-rose-dropdown-trigger]') ?? button,
    );
    queueMicrotask(() =>
      chat
        .querySelector<HTMLElement>('.chat-profile [data-rose-chat-action="profile"]')
        ?.focus({ preventScroll: true }),
    );
    return;
  }

  const key = keyOfAction(chat, button);
  if (!key) return;
  if (action === 'mute') setChatMuted(chat, key);
  else if (action === 'archive') archiveChat(chat, key);
  else if (action === 'delete') {
    const confirm = button.dataset.roseChatConfirm;
    if (confirm) askDelete(chat, key, confirm);
    else deleteChat(chat, key);
  }
}

// ── Лента ──

function distanceFromBottom(log: HTMLElement): number {
  // Лента на column-reverse: нулевая прокрутка — у самого низа, вверх — отрицательная
  if (getComputedStyle(log).flexDirection === 'column-reverse') return Math.abs(log.scrollTop);
  return log.scrollHeight - log.clientHeight - log.scrollTop;
}

function scrollToEnd(log: HTMLElement, smooth: boolean): void {
  if (smooth && typeof log.scrollTo === 'function' && !matches(REDUCED_MOTION)) {
    log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
  } else {
    log.scrollTop = log.scrollHeight; // дальше предела не уйдёт: прокрутка упрётся в низ
  }
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
};

const currentTime = () =>
  new Date().toLocaleTimeString(document.documentElement.lang || 'ru', {
    hour: '2-digit',
    minute: '2-digit',
  });

/** Текст с переносами строк (Shift+Enter) без white-space: pre — для остальной разметки он не нужен. */
function setText(target: HTMLElement, text: string): void {
  text.split('\n').forEach((line, index) => {
    if (index) target.append(document.createElement('br'));
    target.append(line);
  });
}

function setMetaTime(meta: HTMLElement, time: string): void {
  const stamp = [...meta.childNodes]
    .reverse()
    .find((node) => node.nodeType === Node.TEXT_NODE && /\d/.test(node.textContent ?? ''));
  if (stamp) stamp.textContent = time;
  else meta.append(time);
}

function avatarFor(container: HTMLElement, initials?: string): HTMLElement | null {
  if (initials) {
    const avatar = el('span', 'avatar avatar-sm');
    avatar.textContent = initials;
    return avatar;
  }
  const last = [...container.querySelectorAll('.chat-msg:not([data-from="me"]) > .avatar')].at(-1);
  return (last?.cloneNode(true) as HTMLElement | undefined) ?? null;
}

const tailOf = (container: HTMLElement) =>
  [...container.children].filter((child) => !child.hasAttribute('data-typing')).at(-1);

/**
 * Добавляет сообщение в конец ленты диалога: подряд идущие реплики одного автора склеиваются
 * в одну группу, при необходимости появляется разделитель «Сегодня». Обновляются превью и время
 * в списке, чужая реплика в невидимом диалоге увеличивает счётчик непрочитанных.
 * Лента прокручивается вниз (для чужих реплик — только если читатель и так был внизу).
 * Возвращает пузырь сообщения.
 */
export function appendChatMessage(
  chat: HTMLElement,
  key: string,
  message: ChatMessage,
): HTMLElement | null {
  const log = logOf(chat, key);
  if (!log) return null;
  const container = log.querySelector<HTMLElement>('.chat') ?? log;
  const own = message.from !== 'them';
  const time = message.time ?? currentTime();
  // Без явного автора подпись берём у прошлой реплики собеседника: в личной переписке он один
  const peer = [...container.querySelectorAll('.chat-msg:not([data-from="me"]) .chat-author')].at(
    -1,
  );
  const author = message.author ?? (own ? 'Вы' : peer?.textContent?.trim());
  const follow = own || distanceFromBottom(log) < 96;

  container.querySelector(':scope > .chat-empty')?.remove(); // подсказка пустого диалога
  if (!own) setChatTyping(chat, key, false);
  const typing = [...container.children].find((child) => child.hasAttribute('data-typing')) ?? null;

  // Новый день: последний разделитель в ленте — не «Сегодня»
  if (message.time === undefined) {
    const dividers = [...container.children].filter((child) =>
      child.classList.contains('chat-divider'),
    );
    const today = chat.dataset.roseChatToday ?? 'Сегодня';
    const first = !dividers.length && !container.querySelector('.chat-msg'); // начало переписки
    if (first || (dividers.length && dividers.at(-1)!.textContent?.trim() !== today)) {
      const divider = el('div', 'chat-divider');
      divider.textContent = today;
      container.insertBefore(divider, typing);
    }
  }

  const bubble = el('p', 'chat-bubble');
  setText(bubble, message.text);

  const tail = tailOf(container);
  const lastAuthor = tail?.querySelector('.chat-author')?.textContent?.trim();
  const group =
    tail instanceof HTMLElement &&
    tail.classList.contains('chat-msg') &&
    (tail.dataset.from === 'me') === own &&
    (message.author === undefined || message.author === lastAuthor)
      ? tail
      : null;

  const stack = group?.querySelector<HTMLElement>('.chat-stack');
  if (group && stack) {
    const meta = stack.querySelector<HTMLElement>('.chat-meta');
    stack.insertBefore(bubble, meta);
    if (meta) {
      setMetaTime(meta, time);
      if (own) meta.querySelector('svg')?.replaceWith(...svgNodes(CHECK));
    }
  } else {
    const msg = el('div', 'chat-msg');
    if (own) msg.dataset.from = 'me';
    else {
      const avatar = avatarFor(container, message.avatar);
      if (avatar) msg.append(avatar);
    }
    const newStack = el('div', 'chat-stack');
    const meta = el('span', 'chat-meta');
    if (author) {
      const name = el('b', 'chat-author');
      name.textContent = author;
      meta.append(name);
    }
    meta.append(time);
    if (own) meta.insertAdjacentHTML('beforeend', CHECK);
    newStack.append(bubble, meta);
    msg.append(newStack);
    container.insertBefore(msg, typing);
  }

  // Превью и время в списке диалогов
  const item = itemOf(chat, key);
  if (item) {
    const prefix = own ? 'Вы: ' : message.author ? `${message.author}: ` : '';
    const preview = item.querySelector('.chat-item-text');
    if (preview) preview.textContent = prefix + message.text.replace(/\s+/g, ' ');
    const stamp = item.querySelector('.chat-item-time');
    if (stamp) stamp.textContent = time;
    const visible = key === activeChat(chat) && (chatView(chat) === 'dialog' || !isSinglePane());
    if (!own && !visible) setUnread(chat, item, unreadOf(item) + 1);
  }

  if (follow) scrollToEnd(log, true);
  emit(chat, 'chat:message', { key, bubble, from: own ? 'me' : 'them' });
  return bubble;
}

function svgNodes(markup: string): Node[] {
  const template = el('template');
  template.innerHTML = markup;
  return [...template.content.childNodes];
}

/**
 * Индикатор «печатает…»: пузырь с точками в конце ленты (с текстом для скринридера)
 * и подпись в шапке диалога. Реплика через appendChatMessage() убирает его сама.
 */
export function setChatTyping(
  chat: HTMLElement,
  key: string,
  typing: boolean,
  author?: string,
): void {
  const label = `${author ? `${author} ` : ''}печатает…`;

  for (const part of partsOf(chat, key)) {
    const statuses = part.matches('.chat-head-status')
      ? [part]
      : [...part.querySelectorAll<HTMLElement>('.chat-head-status')];
    for (const status of statuses) {
      if (typing) {
        status.dataset.roseChatStatus ??= status.textContent ?? '';
        status.textContent = label;
      } else if (status.dataset.roseChatStatus !== undefined) {
        status.textContent = status.dataset.roseChatStatus;
        delete status.dataset.roseChatStatus;
      }
    }
  }

  const log = logOf(chat, key);
  if (!log) return;
  const container = log.querySelector<HTMLElement>('.chat') ?? log;
  const existing = [...container.children].find((child) => child.hasAttribute('data-typing'));
  if (!typing) {
    existing?.remove();
    return;
  }
  if (existing) return;

  const follow = distanceFromBottom(log) < 96;
  const msg = el('div', 'chat-msg');
  msg.dataset.typing = '';
  const avatar = avatarFor(container);
  if (avatar) msg.append(avatar);
  const stack = el('div', 'chat-stack');
  const bubble = el('p', 'chat-bubble chat-typing');
  const hidden = el('span', 'chat-typing-label');
  hidden.textContent = label;
  bubble.append(hidden);
  for (let i = 0; i < 3; i++) bubble.append(el('span', 'chat-typing-dot'));
  stack.append(bubble);
  msg.append(stack);
  container.append(msg);
  if (follow) scrollToEnd(log, true);
}

// ── Композер ──

/** Резервная авто-высота для браузеров без field-sizing: content (в остальных поле растёт само). */
function autosize(field: HTMLTextAreaElement): void {
  if (typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content')) return;
  field.style.height = '';
  if (field.value) field.style.height = `${field.scrollHeight}px`;
}

function submit(form: HTMLFormElement): void {
  const chat = form.closest<HTMLElement>(CHAT);
  const field = form.querySelector<HTMLTextAreaElement>('textarea');
  const key = chat && activeChat(chat);
  const text = field?.value.trim();
  if (!chat || !field || !key || !text) return;

  // Приложение может отменить событие и показать сообщение сам (например, после ответа сервера)
  const append = emit<ChatSendDetail>(form, 'chat:send', { text, key }, true);
  field.value = '';
  drafts.get(chat)?.delete(key);
  autosize(field);
  if (append) appendChatMessage(chat, key, { text, from: 'me' });
  field.focus({ preventScroll: true });
}

/**
 * Переписка: список диалогов, их содержимое и композер. Корень — [data-rose-chat] (обычно .app-body,
 * в нём список и страница с лентой); на нём же data-view="list|dialog" — что показывать на узком экране.
 *
 *   <div class="app-body" data-rose-chat data-view="list">
 *     <aside class="subnav"><ul class="chat-list">
 *       <li><a class="chat-item" href="#" data-rose-chat-open="anna" aria-current="true">…</a></li>
 *     </ul></aside>
 *     <main class="page">
 *       <input type="search" data-rose-chat-search>                 — поиск по именам и превью диалогов
 *       <div data-rose-chat-empty hidden>Ничего не найдено</div>    — пустой результат поиска
 *       <p role="status" data-rose-chat-status></p>                 — итог поиска для скринридера
 *       <button data-rose-chat-read-all>Прочитать все</button>
 *       <button data-rose-chat-back>К списку</button>               — только на узком экране
 *       <div data-rose-chat-panel="anna">шапка диалога</div>        — частей у диалога может быть
 *       <div data-rose-chat-panel="anna" data-rose-chat-log class="chat-log">…</div>   несколько
 *       <div data-rose-chat-panel="anna" hidden>карточка собеседника</div>
 *       <form data-rose-chat-form><textarea></textarea><button type="submit">…</button></form>
 *     </main>
 *   </div>
 *
 * Клик по [data-rose-chat-open] открывает диалог: части с тем же ключом показываются, остальные
 * скрываются, пункт получает aria-current="true", счётчик непрочитанных снимается; на узком экране
 * вместо списка показывается диалог, [data-rose-chat-back] возвращает к списку.
 * Форма: Enter — отправить, Shift+Enter — перенос строки, пустое не отправляется. Сообщение
 * добавляется в конец ленты открытого диалога, поле очищается; у каждого диалога свой черновик.
 * Поиск: слова запроса ищутся в имени и в последнем сообщении, лишние диалоги скрываются, Enter
 * открывает первый найденный, Esc очищает запрос. Новый диалог: createChat(chat, { key, name, … }).
 * История: на узком экране открытый диалог — запись истории (адрес не меняется), «Назад» в браузере
 * возвращает к списку, «Вперёд» — к диалогу.
 * Действия: [data-rose-chat-action="profile|mute|archive|delete"] — кнопка меню диалога или карточки
 * собеседника. profile — показать/скрыть карточку собеседника (от 90rem она стоит рядом с лентой, уже —
 * выезжает шторкой с затемнением, Escape и клик за ней закрывают; выбор пользователя — data-profile на корне);
 * mute — уведомления диалога (data-muted, значок «без звука» в списке и шапке); archive — диалог уходит из
 * списка, открывается соседний (restoreChat() возвращает); delete — удаляет диалог с перепиской, а при
 * data-rose-chat-confirm="id окна" сначала спрашивает в <dialog> (подтверждение — кнопка
 * data-rose-modal-close="delete", имя собеседника подставляется в [data-rose-chat-name]).
 * [data-rose-chat-if="muted|!muted|profile|!profile"] — элемент виден только в этом состоянии (пункт меню
 * меняет подпись и значок); [data-rose-chat-none] — виден, когда диалогов не осталось.
 * События: rose:chat:open { key, item, previous }, rose:chat:back, rose:chat:send { text, key }
 * (отменяемое: тогда сообщение в ленту не добавляется), rose:chat:message { key, bubble, from },
 * rose:chat:unread { count }, rose:chat:search { query, found }, rose:chat:create { key, item },
 * rose:chat:mute { key, muted }, rose:chat:archive / rose:chat:restore { key, item }, rose:chat:delete { key, item },
 * rose:chat:profile { open, sheet }.
 */
export function mountChat(root: Root): Cleanup {
  initChat(root);
  forgetDialogEntry();
  for (const chat of root.querySelectorAll<HTMLElement>(CHAT)) {
    if (searchOf(chat)?.value) filterChats(chat); // браузер мог вернуть запрос в поле
  }

  /** «Назад» и «Вперёд» в браузере: экран диалога ↔ список (только на узком экране). */
  const onPopState = (event: Event) => {
    if (!isSinglePane()) return;
    const state = (event as PopStateEvent).state as Record<string, unknown> | null;
    const key = state?.[HISTORY_KEY];
    for (const chat of root.querySelectorAll<HTMLElement>(CHAT)) {
      if (typeof key === 'string' && chatView(chat) === 'list') {
        openChat(chat, key, { focus: true, history: false });
      } else if (typeof key !== 'string' && chatView(chat) === 'dialog') {
        showChatList(chat, { focus: true, history: false });
      }
    }
  };

  /** Ширина сменилась: выбор «открыть/скрыть профиль» относится к прежней раскладке, возвращаем умолчание. */
  const wide = mediaQuery(PROFILE_QUERY);
  const onWidth = () => {
    for (const chat of root.querySelectorAll<HTMLElement>(CHAT)) {
      delete chat.dataset.profile;
      syncState(chat);
    }
  };
  wide?.addEventListener('change', onWidth);

  return combine([
    () => wide?.removeEventListener('change', onWidth),
    listen(window, 'popstate', onPopState),
    delegate(root, 'click', ACTION, (event, button) => {
      const chat = button.closest<HTMLElement>(CHAT);
      if (!chat) return;
      event.preventDefault();
      runAction(chat, button);
    }),
    // Затемнение за шторкой профиля — псевдоэлемент .messenger: клик по нему приходит на сам .messenger
    listen(root, 'click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.matches('.messenger')) return;
      const chat = target.closest<HTMLElement>(CHAT);
      if (chat) closeSheet(chat);
    }),
    listen(root, 'keydown', (event) => {
      if ((event as KeyboardEvent).key !== 'Escape' || event.defaultPrevented) return;
      if (document.querySelector('dialog[open]')) return; // Escape принадлежит окну
      for (const chat of root.querySelectorAll<HTMLElement>(CHAT)) {
        if (closeSheet(chat)) event.preventDefault();
      }
    }),
    // Окно подтверждения удаления закрыли кнопкой «Удалить» (data-rose-modal-close="delete")
    listen(root, 'rose:modal:close', (event) => {
      const dialog = event.target;
      const pending = dialog instanceof HTMLElement ? deletions.get(dialog) : undefined;
      if (!dialog || !pending) return;
      deletions.delete(dialog as HTMLElement);
      if ((event as CustomEvent<{ returnValue?: string }>).detail?.returnValue === 'delete') {
        deleteChat(pending.chat, pending.key);
      }
    }),
    delegate(root, 'input', SEARCH, (_event, field) => {
      const chat = field.closest<HTMLElement>(CHAT);
      if (chat) filterChats(chat);
    }),
    delegate(root, 'keydown', SEARCH, (event, field) => {
      const chat = field.closest<HTMLElement>(CHAT);
      if (!chat || event.isComposing) return;
      if (event.key === 'Escape' && (field as HTMLInputElement).value) {
        event.preventDefault();
        filterChats(chat, '');
      } else if (event.key === 'Enter') {
        // Enter открывает первый из найденных
        const first = items(chat).find((item) => !(item.closest('li') ?? item).hidden);
        if (first) {
          event.preventDefault();
          openChat(chat, first.dataset.roseChatOpen ?? '', { focus: isSinglePane() });
        }
      }
    }),
    delegate(root, 'click', OPEN, (event, item) => {
      const chat = item.closest<HTMLElement>(CHAT);
      if (!chat) return;
      event.preventDefault();
      openChat(chat, item.dataset.roseChatOpen ?? '', { focus: isSinglePane() });
    }),
    delegate(root, 'click', '[data-rose-chat-back]', (event, button) => {
      const chat = button.closest<HTMLElement>(CHAT);
      if (!chat) return;
      event.preventDefault();
      showChatList(chat, { focus: true });
    }),
    delegate(root, 'click', '[data-rose-chat-read-all]', (_event, button) => {
      const chat = button.closest<HTMLElement>(CHAT);
      if (chat) readAllChats(chat);
    }),
    delegate(root, 'keydown', `${FORM} textarea`, (event, field) => {
      // keyCode 229 — Enter, которым Safari завершает ввод через IME уже после compositionend
      if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229)
        return;
      event.preventDefault();
      const form = field.closest('form');
      if (form) submit(form);
    }),
    delegate(root, 'input', `${FORM} textarea`, (_event, field) =>
      autosize(field as HTMLTextAreaElement),
    ),
    delegate(root, 'submit', FORM, (event, form) => {
      event.preventDefault();
      submit(form as HTMLFormElement);
    }),
  ]);
}
