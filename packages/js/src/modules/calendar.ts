import { combine, delegate, emit, isVisible, listen, type Cleanup, type Root } from '../core/dom';
import { matches } from '../core/media';
import { selectTab } from './tabs';
import { toast } from './toast';

/**
 * Календарь: месяц, неделя и день, мини-календарь, список ближайших событий.
 *
 *   [data-rose-calendar]                      — корень (например, .app-body: в него входят и панель
 *                                               с мини-месяцем, и сама страница)
 *     data-today="2026-12-16[T13:40]"         — «сегодня» (и «сейчас»); без атрибута — текущая дата
 *     data-date="2026-12-16"                  — выбранный день при загрузке (по умолчанию — «сегодня»)
 *     data-hours="9-19"                       — границы шкалы часов; шкала сама растёт под события
 *   <script type="application/json" data-rose-calendar-events> — события (или data-events на корне):
 *     { "calendars": { "team": "neutral" },   — календарь → тон (tone-*); можно и { "tone": "neutral",
 *                                               "name": "Команда" } — имя иначе берётся из фильтра
 *       "events": [{ "date": "2026-12-16", "from": "10:00", "to": "10:30",
 *                    "title": "Ежедневный стендап", "short": "Стендап", "calendar": "team",
 *                    "place": "Кафе", "icon": "map-pin", "attendees": ["Анна Ковалёва"] }] }
 *     — без from событие «на весь день»; допустим и просто массив событий (тогда тон — поле tone)
 *   [data-rose-calendar-view="month|week|day"] — панели видов (это же role="tabpanel" в data-rose-tabs)
 *     внутри: .calendar (месяц) или .calendar-week (неделя/день), [data-rose-calendar-title],
 *     [data-rose-calendar-sub], [data-rose-calendar-count="today"]
 *   [data-rose-calendar-nav="prev|next|today"] — «назад / вперёд / сегодня» для текущего вида
 *   [data-rose-calendar-mini]                  — мини-месяц (.calendar-mini-title, .calendar-mini-grid),
 *   [data-rose-calendar-mini-nav="prev|next"]    его стрелки листают только мини-месяц
 *   [data-rose-calendar-date="YYYY-MM-DD"]     — кнопка «перейти к дню»; data-rose-calendar-show="day"
 *                                                заодно переключает вид
 *   [data-rose-calendar-filter="id"]           — переключатель календаря (aria-pressed, data-rose-toggle);
 *                                                его .nav-meta показывает число событий в месяце
 *   [data-rose-calendar-summary]               — «24 события в декабре · сегодня среда, 16 декабря»
 *   [data-rose-calendar-upcoming="6"]          — список ближайших событий (сколько показывать),
 *                                                [data-rose-calendar-count="upcoming"] — их число
 *   [data-rose-calendar-live]                  — область role="status": туда пишется «период · N событий»
 *   <form data-rose-calendar-form[="id корня"]> — создание события (поля name: title, calendar,
 *                                                date, from, to, place, allDay), обычно внутри <dialog>
 *   [data-rose-calendar-event="id"]            — кнопка-событие (в сетках и в списке ближайших): клик
 *                                                открывает карточку — название, дата и время, место,
 *                                                календарь, участники; «Удалить» (тост «Отменить») и
 *                                                «Закрыть»; Esc и клик вне закрывают, фокус возвращается
 *   [data-rose-calendar-more="Свернуть"]       — «Весь список»: раскрывает список ближайших целиком
 *                                                (aria-expanded; значение — подпись в раскрытом виде)
 *
 * Разметка первого экрана приходит с сервера и модуль её не трогает: перестраивается только то,
 * что изменилось от действия пользователя (навигация, вид, фильтр, новое событие). Поэтому
 * разметка на сервере должна совпадать с тем, что строит модуль, — см. тест «перестройка даёт ту же
 * разметку». Если контейнеры пустые, модуль строит их сам при подключении.
 * События: rose:calendar:change { date, view }, rose:calendar:add { event } и
 * rose:calendar:remove { event } — на корне календаря.
 * Все даты считаются в UTC без часовых поясов: «сегодня» — это просто календарный день.
 */

export type CalendarView = 'month' | 'week' | 'day';

export interface CalendarEvent {
  /** Название — в подсказке, дне и списке ближайших. */
  title: string;
  /** Дата, YYYY-MM-DD. */
  date: string;
  /** Короткая подпись для ячейки месяца и строки «на весь день»; по умолчанию — title. */
  short?: string;
  /** Начало, HH:MM. Без него событие длится весь день. */
  from?: string;
  /** Окончание, HH:MM. */
  to?: string;
  /** Календарь (ключ из calendars) — задаёт тон и участвует в фильтре. */
  calendar?: string;
  /** Тон (tone-*), если календарь не задан. */
  tone?: string;
  /** Место или пометка: показывается в дне и в списке ближайших. */
  place?: string;
  /** Значок рядом с местом: map-pin (по умолчанию), globe, users. */
  icon?: string;
  /** Участники — имена; в карточке события показываются с аватарами. */
  attendees?: string[];
  /** Идентификатор для data-rose-calendar-event; по умолчанию — порядковый номер в данных. */
  id?: string;
}

export interface CalendarChangeDetail {
  /** Выбранный день, YYYY-MM-DD. */
  date: string;
  view: CalendarView;
}

interface Ev {
  raw: CalendarEvent;
  id: string;
  title: string;
  label: string;
  date: string;
  from: number | null;
  to: number | null;
  calendar: string;
  tone: string;
  place: string;
  icon: string;
  attendees: string[];
}

interface State {
  root: HTMLElement;
  events: Ev[];
  tones: Record<string, string>;
  /** Названия календарей из данных; если их нет — берутся из подписей фильтров. */
  names: Record<string, string>;
  /** Счётчик для идентификаторов событий без собственного id. */
  seq: number;
  /** Список ближайших раскрыт целиком («Весь список»). */
  expanded: boolean;
  hidden: Set<string>;
  today: Date;
  /** Часы текущего момента в «сегодня»; null — время неизвестно (линия «сейчас» не рисуется). */
  now: number | null;
  /** Выбранный день: общий для всех видов и мини-месяца. */
  date: Date;
  view: CalendarView;
  /** Первое число месяца, который листает мини-календарь. */
  mini: Date;
  baseHours: [number, number];
}

const ROOT = '[data-rose-calendar]';
const VIEWS: CalendarView[] = ['month', 'week', 'day'];
const MONTH_LIMIT = 3; // больше событий в ячейке — две и «+N ещё»
const DAY = 86_400_000;

const states = new WeakMap<HTMLElement, State>();

/* ── Даты ── */

const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d));
const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
const startOfMonth = (d: Date) => utc(d.getUTCFullYear(), d.getUTCMonth(), 1);
const startOfWeek = (d: Date) => addDays(d, -((d.getUTCDay() + 6) % 7));
const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);

/** Сдвиг на месяцы с сохранением дня, если он есть в новом месяце (31 января + 1 → 28 февраля). */
function addMonths(d: Date, n: number): Date {
  const first = utc(d.getUTCFullYear(), d.getUTCMonth() + n, 1);
  const last = utc(first.getUTCFullYear(), first.getUTCMonth() + 1, 0).getUTCDate();
  return utc(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d.getUTCDate(), last));
}

function parseDate(value: string | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((value ?? '').trim());
  if (!m) return null;
  const d = utc(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return iso(d) === m[0] ? d : null; // 2026-02-31 не принимаем
}

function parseTime(value: string | undefined): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec((value ?? '').trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h + min / 60 : null;
}

function fmtTime(hours: number): string {
  const total = Math.round(hours * 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
}

/** Номер недели по ISO 8601: неделя с понедельника, первая — та, где первый четверг года. */
export function isoWeekNumber(d: Date): number {
  const thursdayOf = (x: Date) => addDays(x, 3 - ((x.getUTCDay() + 6) % 7));
  const thursday = thursdayOf(d);
  const firstThursday = thursdayOf(utc(thursday.getUTCFullYear(), 0, 4)); // 4 января всегда в 1-й неделе
  return 1 + Math.round((thursday.getTime() - firstThursday.getTime()) / (7 * DAY));
}

/* ── Подписи на русском ── */

const formatters = new Map<string, Intl.DateTimeFormat>();
function part(d: Date, options: Intl.DateTimeFormatOptions, type: Intl.DateTimeFormatPartTypes) {
  const key = JSON.stringify(options);
  let fmt = formatters.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('ru', { ...options, timeZone: 'UTC' });
    formatters.set(key, fmt);
  }
  return fmt.formatToParts(d).find((p) => p.type === type)?.value ?? '';
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const monthName = (d: Date) => part(d, { month: 'long' }, 'month'); // декабрь
const monthOf = (d: Date) => part(d, { day: 'numeric', month: 'long' }, 'month'); // декабря
const monthShort = (d: Date) =>
  part(d, { day: 'numeric', month: 'short' }, 'month').replace(/\.$/, ''); // янв
const weekdayShort = (d: Date) => part(d, { weekday: 'short' }, 'weekday'); // ср
const weekdayLong = (d: Date) => part(d, { weekday: 'long' }, 'weekday'); // среда
// «в декабре»: предложного падежа в Intl нет
const IN_MONTH = [
  'январе',
  'феврале',
  'марте',
  'апреле',
  'мае',
  'июне',
  'июле',
  'августе',
  'сентябре',
  'октябре',
  'ноябре',
  'декабре',
];

const plural = new Intl.PluralRules('ru');
/** «нет событий», «1 событие», «2 события», «5 событий». */
export function eventsLabel(n: number): string {
  if (!n) return 'нет событий';
  const form = plural.select(n);
  return `${n} ${form === 'one' ? 'событие' : form === 'few' ? 'события' : 'событий'}`;
}

const monthTitle = (d: Date) => `${cap(monthName(d))} ${d.getUTCFullYear()}`;
const dayTitle = (d: Date) =>
  `${cap(weekdayLong(d))}, ${d.getUTCDate()} ${monthOf(d)} ${d.getUTCFullYear()}`;

function weekTitle(a: Date, b: Date): string {
  const ya = a.getUTCFullYear();
  const yb = b.getUTCFullYear();
  if (ya === yb && a.getUTCMonth() === b.getUTCMonth()) {
    return `${a.getUTCDate()}–${b.getUTCDate()} ${monthOf(b)} ${yb}`;
  }
  if (ya === yb) return `${a.getUTCDate()} ${monthOf(a)} – ${b.getUTCDate()} ${monthOf(b)} ${yb}`;
  return `${a.getUTCDate()} ${monthOf(a)} ${ya} – ${b.getUTCDate()} ${monthOf(b)} ${yb}`;
}

/* ── Разметка ── */

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const tone = (value: string) => (/^[a-z][a-z-]*$/.test(value) ? value : 'neutral');

// Значки из @rose-ui/icons (встроены, чтобы JS не зависел от пакета иконок).
const ICONS: Record<string, string> = {
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3.5 2"/>',
  'map-pin':
    '<path d="M12 21.5s-6.5-6.2-6.5-11.25a6.5 6.5 0 0 1 13 0C18.5 15.3 12 21.5 12 21.5z"/><circle cx="12" cy="10.25" r="2.75"/>',
  globe:
    '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19M4 7.5h16M4 16.5h16"/>',
  users:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20.5c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.5c2.4.6 4 2.7 4 6"/>',
  'calendar-check':
    '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18"/><path d="M8 2.5v4"/><path d="M16 2.5v4"/><polyline points="9 15 11 17 15 13.5"/>',
  calendar:
    '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18"/><path d="M8 2.5v4"/><path d="M16 2.5v4"/>',
  trash:
    '<path d="M3.5 6h17"/><path d="M5.5 6l1.2 13a2 2 0 0 0 2 1.8h6.6a2 2 0 0 0 2-1.8L18.5 6"/><path d="M9 6V4.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 4.5V6"/>',
  x: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
};

function svg(name: string): string {
  const body = ICONS[name] ?? ICONS['map-pin'];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-icon="${name in ICONS ? name : 'map-pin'}">${body}</svg>`;
}

/** Атрибуты кнопки-события: по ним клик находит событие в данных и открывает карточку. */
const trigger = (e: Ev) => `data-rose-calendar-event="${esc(e.id)}" aria-haspopup="dialog"`;

const range = (e: Ev) =>
  e.from === null ? '' : e.to === null ? fmtTime(e.from) : `${fmtTime(e.from)}–${fmtTime(e.to)}`;
const tooltip = (e: Ev) => (e.from === null ? e.title : `${range(e)} ${e.title}`);

/** Событие в ячейке месяца и в строке «на весь день». */
function chip(e: Ev): string {
  const text = e.from === null ? e.label : `${fmtTime(e.from)} ${e.label}`;
  return `<button type="button" class="calendar-event tone-${tone(e.tone)}" ${trigger(e)} title="${esc(tooltip(e))}">${esc(text)}</button>`;
}

function compare(a: Ev, b: Ev): number {
  return (a.from ?? -1) - (b.from ?? -1);
}

type Index = Map<string, Ev[]>;
const eventsOn = (index: Index, d: Date) => index.get(iso(d)) ?? [];

function monthGrid(s: State, index: Index): string {
  const first = startOfMonth(s.date);
  const start = startOfWeek(first);
  const last = utc(first.getUTCFullYear(), first.getUTCMonth() + 1, 0);
  const weeks = Math.ceil((daysBetween(start, last) + 1) / 7);
  const today = iso(s.today);
  const selected = iso(s.date);

  let html = '';
  for (let i = 0; i < 7; i++) {
    html += `<div class="calendar-head">${cap(weekdayShort(addDays(start, i)))}</div>`;
  }
  for (let i = 0; i < weeks * 7; i++) {
    const d = addDays(start, i);
    const key = iso(d);
    const outside = d.getUTCMonth() !== first.getUTCMonth();
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
    const attrs =
      (outside ? ' data-outside' : weekend ? ' data-weekend' : '') +
      (key === today ? ' aria-current="date"' : '') +
      (key === selected ? ' data-selected' : '');
    const label = outside && d.getUTCDate() === 1 ? `1 ${monthShort(d)}` : String(d.getUTCDate());
    const list = eventsOn(index, d);
    const shown = list.length > MONTH_LIMIT ? list.slice(0, MONTH_LIMIT - 1) : list;
    html += `<div class="calendar-day"${attrs} data-date="${key}"><span class="calendar-date">${label}</span>`;
    html += shown.map(chip).join('');
    if (shown.length < list.length) {
      const rest = list.length - shown.length;
      html += `<button type="button" class="calendar-more" data-rose-calendar-date="${key}" data-rose-calendar-show="day" aria-label="Открыть день: ещё ${eventsLabel(rest)}">+${rest} ещё</button>`;
    }
    html += '</div>';
  }
  return html;
}

interface Layout {
  lane: number;
  lanes: number;
}

/** Раскладывает пересекающиеся события дня по полосам: каждая группа делит ширину поровну. */
function lanesFor(list: Ev[]): Map<Ev, Layout> {
  const result = new Map<Ev, Layout>();
  const end = (e: Ev) => e.to ?? (e.from ?? 0) + 0.5;
  const timed = list
    .filter((e) => e.from !== null)
    .sort((a, b) => a.from! - b.from! || end(b) - end(a));

  let group: Ev[] = [];
  let groupEnd = 0;
  const flush = () => {
    const ends: number[] = []; // окончание последнего события в каждой полосе
    const lane = new Map<Ev, number>();
    for (const e of group) {
      let i = ends.findIndex((x) => x <= e.from!);
      if (i < 0) i = ends.length;
      ends[i] = end(e);
      lane.set(e, i);
    }
    for (const e of group) result.set(e, { lane: lane.get(e)!, lanes: ends.length });
    group = [];
  };
  for (const e of timed) {
    if (group.length && e.from! >= groupEnd) flush();
    groupEnd = group.length ? Math.max(groupEnd, end(e)) : end(e);
    group.push(e);
  }
  flush();
  return result;
}

const num = (n: number) => String(+n.toFixed(2));

function timeGrid(s: State, index: Index, days: Date[]): { html: string; hours: number } {
  const today = iso(s.today);
  const lists = days.map((d) => eventsOn(index, d));
  const timed = lists.flat().filter((e) => e.from !== null);

  // Шкала растёт под события, которые не умещаются в привычные часы
  let [from, to] = s.baseHours;
  for (const e of timed) {
    from = Math.min(from, Math.floor(e.from!));
    to = Math.max(to, Math.ceil(e.to ?? e.from! + 0.5));
  }
  to = Math.min(24, Math.max(to, from + 1));

  let head = '<span class="calendar-week-gutter"></span>';
  let allday = '<span class="calendar-week-gutter">весь день</span>';
  let cols = '';
  days.forEach((d, i) => {
    const current = iso(d) === today ? ' aria-current="date"' : '';
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6 ? ' data-weekend' : '';
    const list = lists[i]!;
    head += `<div class="calendar-week-day"${current}><span class="calendar-week-dow">${cap(weekdayShort(d))}</span><span class="calendar-week-num">${d.getUTCDate()}</span></div>`;
    allday += `<div class="calendar-week-cell">${list
      .filter((e) => e.from === null)
      .map(chip)
      .join('')}</div>`;

    const layout = lanesFor(list);
    let col = '';
    for (const e of list.filter((x) => x.from !== null)) {
      const span = Math.max(0.5, (e.to ?? e.from! + 0.5) - e.from!);
      const short = span < 1;
      const lane = layout.get(e)!;
      const lanes = lane.lanes > 1 ? `; --lane: ${lane.lane}; --lanes: ${lane.lanes}` : '';
      const meta =
        days.length === 1 && e.place
          ? `<span class="calendar-week-event-meta">${esc(e.place)}</span>`
          : '';
      col += `<button type="button" class="calendar-week-event tone-${tone(e.tone)}"${short ? ' data-short' : ''} ${trigger(e)} style="--from: ${num(e.from! - from)}; --span: ${num(span)}${lanes}" title="${esc(tooltip(e))}"><span class="calendar-week-event-title">${esc(short ? e.label : e.title)}</span><span class="calendar-week-event-time">${short ? fmtTime(e.from!) : range(e)}</span>${meta}</button>`;
    }
    if (iso(d) === today && s.now !== null && s.now >= from && s.now <= to) {
      col += `<span class="calendar-week-now" style="--from: ${num(s.now - from)}" title="Сейчас ${fmtTime(s.now)}"></span>`;
    }
    cols += `<div class="calendar-week-col"${weekend}${current}>${col}</div>`;
  });

  let hours = '';
  for (let h = from; h < to; h++) hours += `<span>${String(h).padStart(2, '0')}:00</span>`;

  return {
    hours: to - from,
    html: `<div class="calendar-week-head">${head}</div><div class="calendar-week-allday">${allday}</div><div class="calendar-week-body"><div class="calendar-week-hours" aria-hidden="true">${hours}</div>${cols}</div>`,
  };
}

function miniGrid(s: State, index: Index): string {
  const first = s.mini;
  const start = startOfWeek(first);
  const last = utc(first.getUTCFullYear(), first.getUTCMonth() + 1, 0);
  const weeks = Math.ceil((daysBetween(start, last) + 1) / 7);
  const today = iso(s.today);
  const selected = iso(s.date);
  const weekStart = startOfWeek(s.date);

  let html = '';
  for (let i = 0; i < 7; i++) {
    html += `<span class="calendar-mini-dow">${cap(weekdayShort(addDays(start, i)))}</span>`;
  }
  for (let i = 0; i < weeks * 7; i++) {
    const d = addDays(start, i);
    const key = iso(d);
    const n = eventsOn(index, d).length;
    const inRange =
      s.view === 'week' && daysBetween(weekStart, d) >= 0 && daysBetween(weekStart, d) < 7;
    const attrs =
      (d.getUTCMonth() !== first.getUTCMonth() ? ' data-outside' : '') +
      (n ? ' data-events' : '') +
      (key === today ? ' aria-current="date"' : '') +
      (key === selected ? ' data-selected' : '') +
      (inRange ? ' data-range' : '');
    const label = `${d.getUTCDate()} ${monthOf(d)} ${d.getUTCFullYear()}${n ? `, ${eventsLabel(n)}` : ''}`;
    html += `<button type="button" class="calendar-mini-day"${attrs} data-rose-calendar-date="${key}" aria-label="${label}">${d.getUTCDate()}</button>`;
  }
  return html;
}

const iconOf = (e: Ev) => (e.icon in ICONS && e.icon !== 'clock' ? e.icon : 'map-pin');

function upcomingRow(s: State, e: Ev): string {
  const d = parseDate(e.date)!;
  const sameMonth =
    d.getUTCMonth() === s.today.getUTCMonth() && d.getUTCFullYear() === s.today.getUTCFullYear();
  const current = e.date === iso(s.today) ? ' aria-current="date"' : '';
  const when =
    e.from === null
      ? `<span>${svg('calendar-check')}весь день</span>`
      : `<span>${svg('clock')}${range(e)}</span>`;
  const place = e.place ? `<span>${svg(iconOf(e))}${esc(e.place)}</span>` : '';
  return `<li class="event-row tone-${tone(e.tone)}"><time class="event-date" datetime="${e.date}"${current}><span class="event-date-day">${d.getUTCDate()}</span><span class="event-date-dow">${sameMonth ? weekdayShort(d) : monthShort(d)}</span></time><div class="event-body"><p class="event-title"><button type="button" class="event-link" ${trigger(e)}>${esc(e.title)}</button></p><p class="event-meta">${when}${place}</p></div></li>`;
}

/* ── Данные ── */

function normalize(raw: unknown, tones: Record<string, string>, id: string): Ev | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<CalendarEvent>;
  const title = typeof r.title === 'string' ? r.title.trim() : '';
  const date = parseDate(r.date);
  if (!title || !date) return null;
  const from = parseTime(r.from);
  let to = from === null ? null : parseTime(r.to);
  if (from !== null && to !== null && to <= from) to = null;
  const calendar = typeof r.calendar === 'string' ? r.calendar : '';
  return {
    raw: r as CalendarEvent,
    id: (typeof r.id === 'string' && r.id.trim()) || id,
    title,
    label: (typeof r.short === 'string' && r.short.trim()) || title,
    date: iso(date),
    from,
    to,
    calendar,
    tone: (calendar && tones[calendar]) || (typeof r.tone === 'string' ? r.tone : 'neutral'),
    place: typeof r.place === 'string' ? r.place.trim() : '',
    icon: typeof r.icon === 'string' ? r.icon : 'map-pin',
    attendees: Array.isArray(r.attendees)
      ? r.attendees
          .filter((n): n is string => typeof n === 'string' && !!n.trim())
          .map((n) => n.trim())
      : [],
  };
}

interface Data {
  tones: Record<string, string>;
  names: Record<string, string>;
  raw: unknown[];
}

function readData(root: HTMLElement): Data {
  const source =
    root.querySelector('script[type="application/json"][data-rose-calendar-events]')?.textContent ??
    root.dataset.events ??
    '';
  let data: unknown = [];
  try {
    data = source.trim() ? JSON.parse(source) : [];
  } catch {
    console.warn('@rose-ui/js calendar: события — неверный JSON');
    data = [];
  }
  if (Array.isArray(data)) return { tones: {}, names: {}, raw: data };
  const object = (data ?? {}) as {
    calendars?: Record<string, string | { tone?: string; name?: string }>;
    events?: unknown;
  };
  const tones: Record<string, string> = {};
  const names: Record<string, string> = {};
  for (const [key, value] of Object.entries(object.calendars ?? {})) {
    if (typeof value === 'string') tones[key] = value;
    else if (value && typeof value === 'object') {
      if (typeof value.tone === 'string') tones[key] = value.tone;
      if (typeof value.name === 'string') names[key] = value.name;
    }
  }
  return { tones, names, raw: Array.isArray(object.events) ? object.events : [] };
}

function readToday(root: HTMLElement): { today: Date; now: number | null } {
  const m = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{1,2}:\d{2}))?/.exec(root.dataset.today ?? '');
  const fixed = m ? parseDate(m[1]) : null;
  if (fixed) return { today: fixed, now: parseTime(m?.[2]) };
  const real = new Date();
  return {
    today: utc(real.getFullYear(), real.getMonth(), real.getDate()),
    now: real.getHours() + real.getMinutes() / 60,
  };
}

/** Идентификатор по порядку: e0, e1… Занятые (в том числе заданные в данных) пропускаются. */
function nextId(s: State): string {
  let id: string;
  do id = `e${s.seq++}`;
  while (s.events.some((e) => e.id === id));
  return id;
}

/** Событие из данных или формы; повторяющийся id заменяется порядковым. */
function ingest(s: State, raw: unknown): Ev | null {
  const e = normalize(raw, s.tones, nextId(s));
  if (e && s.events.some((x) => x.id === e.id)) e.id = nextId(s);
  return e;
}

function viewPanels(s: State): Map<CalendarView, HTMLElement> {
  const panels = new Map<CalendarView, HTMLElement>();
  for (const panel of s.root.querySelectorAll<HTMLElement>('[data-rose-calendar-view]')) {
    const view = panel.dataset.roseCalendarView as CalendarView;
    if (VIEWS.includes(view)) panels.set(view, panel);
  }
  return panels;
}

function stateOf(root: HTMLElement | null): State | null {
  if (!root) return null;
  let s = states.get(root);
  if (s) return s;

  const { today, now } = readToday(root);
  const { tones, names, raw } = readData(root);
  const hours = /^(\d{1,2})-(\d{1,2})$/.exec(root.dataset.hours ?? '');
  const start = hours ? Number(hours[1]) : 9;
  const end = hours ? Number(hours[2]) : 19;

  s = {
    root,
    events: [],
    tones,
    names,
    seq: 0,
    expanded: false,
    hidden: new Set(),
    today,
    now,
    date: parseDate(root.dataset.date) ?? today,
    view: 'month',
    mini: startOfMonth(today),
    baseHours: end > start && end <= 24 ? [start, end] : [9, 19],
  };
  for (const item of raw) {
    const e = ingest(s, item);
    if (e) s.events.push(e);
  }
  const visible = [...viewPanels(s)].find(
    ([, panel]) => !panel.hidden && !panel.closest('[hidden]'),
  );
  if (visible) s.view = visible[0];
  s.mini = startOfMonth(s.date);
  readFilters(s);
  states.set(root, s);
  return s;
}

function readFilters(s: State): void {
  s.hidden.clear();
  for (const button of s.root.querySelectorAll<HTMLElement>('[data-rose-calendar-filter]')) {
    if (button.getAttribute('aria-pressed') === 'false') {
      s.hidden.add(button.dataset.roseCalendarFilter ?? '');
    }
  }
}

function indexOf(s: State): Index {
  const index: Index = new Map();
  for (const e of s.events) {
    if (s.hidden.has(e.calendar)) continue;
    const list = index.get(e.date);
    if (list) list.push(e);
    else index.set(e.date, [e]);
  }
  for (const list of index.values()) list.sort(compare);
  return index;
}

/** Период вида вокруг выбранного дня: месяц, неделя или день. */
function periodOf(date: Date, view: CalendarView): [Date, Date] {
  if (view === 'day') return [date, date];
  if (view === 'week') {
    const start = startOfWeek(date);
    return [start, addDays(start, 6)];
  }
  return [startOfMonth(date), utc(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)];
}

/** Дни, которые вид показывает на экране: у месяца это целые недели с днями соседних месяцев. */
function gridOf(date: Date, view: CalendarView): [Date, Date] {
  const [first, last] = periodOf(date, view);
  if (view !== 'month') return [first, last];
  return [startOfWeek(first), addDays(startOfWeek(last), 6)];
}

function titleOf(date: Date, view: CalendarView): string {
  if (view === 'month') return monthTitle(date);
  if (view === 'day') return dayTitle(date);
  return weekTitle(...periodOf(date, 'week'));
}

const countBetween = (index: Index, [a, b]: [Date, Date]) => {
  let n = 0;
  for (let d = a; d <= b; d = addDays(d, 1)) n += eventsOn(index, d).length;
  return n;
};

/* ── Перестройка DOM ── */

function setText(el: Element | null | undefined, text: string): void {
  if (el && el.textContent !== text) el.textContent = text;
}

function setAttr(el: Element | null | undefined, name: string, value: string): void {
  if (el && el.getAttribute(name) !== value) el.setAttribute(name, value);
}

function renderView(s: State, view: CalendarView, panel: HTMLElement, index: Index): void {
  const count = countBetween(index, periodOf(s.date, view));
  let sub: string | null = null;

  if (view === 'month') {
    const grid = panel.querySelector<HTMLElement>('.calendar');
    if (grid) {
      grid.innerHTML = monthGrid(s, index);
      setAttr(grid, 'aria-label', `Календарь на ${monthName(s.date)} ${s.date.getUTCFullYear()}`);
    }
  } else {
    const [start] = periodOf(s.date, view);
    const days = Array.from({ length: view === 'day' ? 1 : 7 }, (_, i) => addDays(start, i));
    if (view === 'week') {
      sub = `${isoWeekNumber(s.date)}-я неделя года · ${eventsLabel(count)}`;
    } else {
      const name = { '0': 'Сегодня', '1': 'Завтра', '-1': 'Вчера' }[
        String(daysBetween(s.today, s.date))
      ];
      sub = name ? `${name} · ${eventsLabel(count)}` : cap(eventsLabel(count));
    }
    const grid = panel.querySelector<HTMLElement>('.calendar-week');
    if (grid) {
      const { html, hours } = timeGrid(s, index, days);
      grid.innerHTML = html;
      setAttr(
        grid,
        'style',
        `--calendar-hours: ${hours}${view === 'day' ? '; --calendar-days: 1' : ''}`,
      );
      setAttr(
        grid,
        'aria-label',
        view === 'day' ? dayTitle(s.date) : `Неделя ${titleOf(s.date, 'week')}`,
      );
    }
  }

  setText(panel.querySelector('[data-rose-calendar-title]'), titleOf(s.date, view));
  if (sub !== null) setText(panel.querySelector('[data-rose-calendar-sub]'), sub);
  const todayCount = eventsOn(index, s.today).length;
  setText(
    panel.querySelector('[data-rose-calendar-count="today"]'),
    `Сегодня: ${eventsLabel(todayCount)}`,
  );
}

function renderMini(s: State, index: Index): void {
  for (const mini of s.root.querySelectorAll<HTMLElement>('[data-rose-calendar-mini]')) {
    const grid = mini.querySelector<HTMLElement>('.calendar-mini-grid');
    const title = monthTitle(s.mini);
    setText(mini.querySelector('.calendar-mini-title'), title);
    setAttr(mini, 'aria-label', title);
    if (!grid) continue;

    // Кнопки пересоздаются: фокус с нажатого дня переносим на тот же день в новой сетке
    const active = document.activeElement;
    const focused = active instanceof HTMLElement && grid.contains(active) ? active : null;
    const focusDate = focused?.dataset.roseCalendarDate;
    grid.innerHTML = miniGrid(s, index);
    if (focusDate) {
      grid
        .querySelector<HTMLElement>(`[data-rose-calendar-date="${focusDate}"]`)
        ?.focus({ preventScroll: true });
    }
  }
}

const NAV_LABELS: Record<CalendarView, [string, string]> = {
  month: ['Предыдущий месяц', 'Следующий месяц'],
  week: ['Предыдущая неделя', 'Следующая неделя'],
  day: ['Предыдущий день', 'Следующий день'],
};

function renderSide(s: State, index: Index): void {
  const month = s.date.getUTCMonth();
  const year = s.date.getUTCFullYear();
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;

  // Счётчики у календарей: сколько событий в показанном месяце
  for (const filter of s.root.querySelectorAll<HTMLElement>('[data-rose-calendar-filter]')) {
    const id = filter.dataset.roseCalendarFilter;
    const count = s.events.filter((e) => e.calendar === id && e.date.startsWith(prefix)).length;
    setText(filter.querySelector('.nav-meta'), String(count));
  }

  // Подзаголовок страницы: события показанного месяца и сегодняшний день
  const total = countBetween(index, periodOf(s.date, 'month'));
  const where = `в ${IN_MONTH[month]}${year === s.today.getUTCFullYear() ? '' : ` ${year}`}`;
  const today = `сегодня ${weekdayLong(s.today)}, ${s.today.getUTCDate()} ${monthOf(s.today)}`;
  for (const el of s.root.querySelectorAll('[data-rose-calendar-summary]')) {
    setText(el, `${cap(eventsLabel(total))} ${where} · ${today}`);
  }

  // Подписи стрелок «назад / вперёд» зависят от вида
  const [prev, next] = NAV_LABELS[s.view];
  for (const button of s.root.querySelectorAll<HTMLElement>('[data-rose-calendar-nav]')) {
    const dir = button.dataset.roseCalendarNav;
    if (dir === 'prev') setAttr(button, 'aria-label', prev);
    else if (dir === 'next') setAttr(button, 'aria-label', next);
  }

  renderUpcoming(s);
}

function renderUpcoming(s: State): void {
  const today = iso(s.today);
  const tomorrow = iso(addDays(s.today, 1));
  const now = s.now ?? 0;
  const upcoming = s.events
    .filter((e) => !s.hidden.has(e.calendar))
    .filter(
      (e) =>
        e.date > today || (e.date === today && (e.from === null || (e.to ?? e.from + 0.5) > now)),
    )
    .sort((a, b) => a.date.localeCompare(b.date) || compare(a, b));

  const boxes = [...s.root.querySelectorAll<HTMLElement>('[data-rose-calendar-upcoming]')];
  const base = Math.min(...boxes.map((box) => Number(box.dataset.roseCalendarUpcoming) || 6));
  // Событий не больше, чем помещается в свёрнутый список: разворачивать нечего
  if (upcoming.length <= base) s.expanded = false;

  for (const box of boxes) {
    const limit = s.expanded ? Infinity : Number(box.dataset.roseCalendarUpcoming) || 6;
    const list = upcoming.slice(0, limit);
    const group = (title: string, items: Ev[]) =>
      items.length
        ? `<div><p class="event-list-title">${title}</p><ul class="event-list">${items.map((e) => upcomingRow(s, e)).join('')}</ul></div>`
        : '';
    box.innerHTML =
      group(
        'Сегодня и завтра',
        list.filter((e) => e.date <= tomorrow),
      ) +
        group(
          'Позже на неделе и дальше',
          list.filter((e) => e.date > tomorrow),
        ) || '<p class="hint">Ближайших событий нет</p>';
    for (const badge of s.root.querySelectorAll('[data-rose-calendar-count="upcoming"]')) {
      setText(badge, String(list.length));
    }
  }

  for (const more of s.root.querySelectorAll<HTMLElement>('[data-rose-calendar-more]')) {
    more.hidden = upcoming.length <= base;
    setAttr(more, 'aria-expanded', String(s.expanded));
    // Подпись — первый текстовый узел (за ним может стоять значок); исходную запоминаем
    const label = [...more.childNodes].find(
      (n) => n.nodeType === Node.TEXT_NODE && n.nodeValue?.trim(),
    );
    if (label) {
      more.dataset.roseLabel ??= label.nodeValue!.trim();
      const text = (s.expanded && more.dataset.roseCalendarMore) || more.dataset.roseLabel;
      if (label.nodeValue !== text) label.nodeValue = text;
    }
  }
}

/** Область role="status": скринридер услышит новый период и число событий в нём. */
function announce(s: State, index: Index): void {
  const text = `${titleOf(s.date, s.view)} · ${eventsLabel(countBetween(index, periodOf(s.date, s.view)))}`;
  for (const live of s.root.querySelectorAll('[data-rose-calendar-live]')) setText(live, text);
}

function update(s: State, notify = true): void {
  closeCard(s); // сетка пересоздаётся: кнопка, у которой открыта карточка, исчезнет
  const index = indexOf(s);
  for (const [view, panel] of viewPanels(s)) renderView(s, view, panel, index);
  renderMini(s, index);
  renderSide(s, index);
  announce(s, index);
  if (notify) {
    emit<CalendarChangeDetail>(s.root, 'calendar:change', { date: iso(s.date), view: s.view });
  }
}

/* ── Навигация ── */

function tabFor(s: State, view: CalendarView): HTMLElement | null {
  const panel = viewPanels(s).get(view);
  if (!panel?.id) return null;
  const tabs = s.root.querySelectorAll<HTMLElement>('[role="tab"]');
  return [...tabs].find((tab) => tab.getAttribute('aria-controls') === panel.id) ?? null;
}

function go(s: State, target: { date?: Date; view?: CalendarView }): void {
  const date = target.date ?? s.date;
  const view = target.view ?? s.view;
  const mini = startOfMonth(date); // мини-календарь следует за основным
  if (iso(date) === iso(s.date) && view === s.view) {
    // «Сегодня» на том же дне: основной вид не меняется, но мини-месяц, который листали, возвращается
    if (mini.getTime() !== s.mini.getTime()) {
      s.mini = mini;
      renderMini(s, indexOf(s));
    }
    return;
  }
  s.date = date;
  s.mini = mini;
  if (view === s.view) return update(s);

  const tab = tabFor(s, view);
  if (tab) {
    selectTab(tab); // смену панели подхватит слушатель rose:tabs:change: он сменит вид и перестроит
    return;
  }
  // Вкладок нет — переключаем панели сами
  s.view = view;
  for (const [v, panel] of viewPanels(s)) panel.hidden = v !== view;
  update(s);
}

function step(s: State, direction: 1 | -1): Date {
  if (s.view === 'month') return addMonths(s.date, direction);
  return addDays(s.date, direction * (s.view === 'week' ? 7 : 1));
}

/** Показывает день (и, если нужно, вид) в календаре. */
export function showCalendar(
  root: HTMLElement,
  target: { date?: string | Date; view?: CalendarView },
): void {
  const s = stateOf(root);
  if (!s) return;
  const date = typeof target.date === 'string' ? parseDate(target.date) : target.date;
  go(s, { date: date ?? undefined, view: target.view });
}

/* ── Карточка события ── */

interface OpenCard {
  s: State;
  id: string;
  anchor: HTMLElement;
  el: HTMLElement;
  stop: Cleanup;
}

// Открытой может быть одна карточка на всей странице
let openCard: OpenCard | null = null;
let cardSeq = 0;

const PEOPLE_TONES = ['neutral', 'success', 'info', 'warning', 'danger'];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join('');
}

/** Название календаря: из данных, иначе — подпись его переключателя в панели. */
function calendarName(s: State, e: Ev): string {
  if (!e.calendar) return '';
  if (s.names[e.calendar]) return s.names[e.calendar]!;
  for (const filter of s.root.querySelectorAll<HTMLElement>('[data-rose-calendar-filter]')) {
    if (filter.dataset.roseCalendarFilter === e.calendar) {
      return filter.querySelector('.nav-text')?.textContent?.trim() ?? '';
    }
  }
  return '';
}

function cardHtml(s: State, e: Ev, titleId: string): string {
  const row = (label: string, icon: string, body: string) =>
    `<div class="event-card-row"><dt class="event-card-label">${label}</dt><dd>${icon}${body}</dd></div>`;
  const text = (main: string, sub = '') =>
    `<span class="event-card-text"><span>${esc(main)}</span>${sub ? `<span class="event-card-sub">${esc(sub)}</span>` : ''}</span>`;

  const date = parseDate(e.date)!;
  const name = calendarName(s, e);
  const rows = [
    row('Когда', svg('clock'), text(dayTitle(date), e.from === null ? 'Весь день' : range(e))),
    e.place ? row('Место', svg(iconOf(e)), text(e.place)) : '',
    name
      ? row('Календарь', '<span class="event-card-swatch" aria-hidden="true"></span>', text(name))
      : '',
    e.attendees.length
      ? row(
          `Участники (${e.attendees.length})`,
          svg('users'),
          `<ul class="event-card-people">${e.attendees
            .map(
              (who, i) =>
                `<li><span class="avatar avatar-sm tone-${PEOPLE_TONES[i % PEOPLE_TONES.length]}" aria-hidden="true">${esc(initials(who))}</span>${esc(who)}</li>`,
            )
            .join('')}</ul>`,
        )
      : '',
  ];
  return `<h2 class="event-card-title" id="${titleId}">${esc(e.title)}</h2><dl class="event-card-facts">${rows.join('')}</dl><div class="event-card-foot"><button type="button" class="btn btn-ghost btn-sm tone-danger" data-rose-calendar-card-delete>${svg('trash')}Удалить</button><button type="button" class="btn btn-outline btn-sm tone-neutral" data-rose-calendar-card-close>Закрыть</button></div>`;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** Рядом с кнопкой: справа, если не помещается — слева, иначе под ней или над ней; на телефоне — снизу. */
function placeCard({ el, anchor }: OpenCard): void {
  const sheet = matches('(width < 40rem)');
  el.toggleAttribute('data-sheet', sheet);
  if (sheet) {
    el.style.left = el.style.top = '';
    return;
  }
  const gap = 8;
  const margin = 12;
  const a = anchor.getBoundingClientRect();
  const { offsetWidth: w, offsetHeight: h } = el;
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  let left: number;
  let top: number;
  if (a.right + gap + w + margin <= vw) {
    left = a.right + gap;
    top = a.top;
  } else if (a.left - gap - w >= margin) {
    left = a.left - gap - w;
    top = a.top;
  } else {
    left = a.left + a.width / 2 - w / 2;
    top = a.bottom + gap;
    if (top + h + margin > vh) top = a.top - gap - h;
  }
  el.style.left = `${clamp(left, margin, Math.max(margin, vw - w - margin))}px`;
  el.style.top = `${clamp(top, margin, Math.max(margin, vh - h - margin))}px`;
}

const eventButton = (s: State, id: string) =>
  [...s.root.querySelectorAll<HTMLElement>('[data-rose-calendar-event]')].find(
    (button) => button.dataset.roseCalendarEvent === id && isVisible(button),
  ) ?? null;

/** Закрывает карточку (если она открыта у этого календаря; без аргумента — любую). */
function closeCard(s?: State, { restore = false }: { restore?: boolean } = {}): void {
  const card = openCard;
  if (!card || (s && card.s !== s)) return;
  openCard = null;
  card.stop();
  card.el.remove();
  // Кнопку могли пересоздать вместе с сеткой: ищем ту же в новой
  if (restore) (card.anchor.isConnected ? card.anchor : eventButton(card.s, card.id))?.focus();
  emit(card.s.root, 'calendar:card-close', { id: card.id });
}

function removeFromCard(card: OpenCard): void {
  const { s, id } = card;
  const index = s.events.findIndex((e) => e.id === id);
  const event = s.events[index];
  if (!event) return;
  closeCard(s);
  removeCalendarEvent(s.root, id);

  // Кнопка исчезла вместе с событием: фокус — на панель вида
  const panel = viewPanels(s).get(s.view);
  if (panel) {
    if (!panel.hasAttribute('tabindex')) panel.tabIndex = -1;
    panel.focus({ preventScroll: true });
  }

  const day = parseDate(event.date)!;
  toast({
    title: 'Событие удалено',
    text: `${event.title} · ${day.getUTCDate()} ${monthOf(day)}`,
    tone: 'neutral',
    timeout: 8000,
    action: {
      label: 'Отменить',
      onClick: () => {
        if (s.events.some((e) => e.id === event.id)) return;
        s.events.splice(Math.min(index, s.events.length), 0, event);
        publish(s, event);
        eventButton(s, event.id)?.focus({ preventScroll: true });
      },
    },
  });
}

/** Открывает карточку события у кнопки. Возвращает false, если такого события нет. */
function showCard(s: State, anchor: HTMLElement): boolean {
  const id = anchor.dataset.roseCalendarEvent ?? '';
  const event = s.events.find((e) => e.id === id);
  if (!event) return false;
  closeCard();

  const titleId = `rose-event-card-${++cardSeq}`;
  const el = document.createElement('div');
  el.className = `event-card tone-${tone(event.tone)}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-labelledby', titleId);
  el.tabIndex = -1;
  el.innerHTML = cardHtml(s, event, titleId);
  document.body.append(el);

  const card: OpenCard = { s, id, anchor, el, stop: () => {} };
  placeCard(card);

  let frame = 0;
  const reposition = () => {
    if (!anchor.isConnected || !isVisible(anchor)) return closeCard(s);
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => placeCard(card));
  };
  const onKey = (event: Event) => {
    const key = event as KeyboardEvent;
    if (key.key === 'Escape') {
      key.preventDefault();
      closeCard(s, { restore: true });
    } else if (key.key === 'Tab') {
      // Фокус не уходит из карточки, пока она открыта: Tab ходит по кругу
      const items = [...el.querySelectorAll<HTMLElement>('button')];
      const first = items[0];
      const last = items.at(-1);
      const active = document.activeElement;
      if (!first || !last) return;
      if (key.shiftKey && (active === first || active === el)) {
        key.preventDefault();
        last.focus();
      } else if (!key.shiftKey && active === last) {
        key.preventDefault();
        first.focus();
      }
    }
  };
  const onPointerDown = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element) || el.contains(target) || anchor.contains(target)) return;
    closeCard(s);
    // Клик по пустому месту ничего не фокусирует: возвращаем фокус на событие, а по кнопке — оставляем
    setTimeout(() => {
      const active = document.activeElement;
      if (!active || active === document.body) {
        (anchor.isConnected ? anchor : eventButton(s, id))?.focus({ preventScroll: true });
      }
    });
  };
  card.stop = combine([
    listen(document, 'keydown', onKey),
    listen(document, 'pointerdown', onPointerDown, { capture: true }),
    listen(window, 'resize', reposition),
    listen(document, 'scroll', reposition, { capture: true, passive: true }),
    listen(el, 'click', (click) => {
      const target = click.target as Element;
      if (target.closest('[data-rose-calendar-card-close]')) closeCard(s, { restore: true });
      else if (target.closest('[data-rose-calendar-card-delete]')) removeFromCard(card);
    }),
    () => cancelAnimationFrame(frame),
  ]);
  openCard = card;

  el.focus({ preventScroll: true });
  emit(s.root, 'calendar:card-open', { id, event: event.raw });
  return true;
}

/** Открывает карточку события по его идентификатору (если оно есть в видимом виде). */
export function openCalendarEvent(root: HTMLElement, id: string): boolean {
  const s = stateOf(root);
  const anchor = s ? eventButton(s, id) : null;
  return !!s && !!anchor && showCard(s, anchor);
}

/** Закрывает карточку события, если она открыта. */
export function closeCalendarEvent(): void {
  closeCard(undefined, { restore: true });
}

/* ── Создание события ── */

const field = (form: HTMLFormElement, name: string) =>
  form.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);

function fail(el: HTMLInputElement | HTMLSelectElement | null, message: string): void {
  el?.setCustomValidity(message);
  el?.reportValidity();
}

/** Данные в разметке остаются источником правды: при замене страницы изменения не потеряются. */
function persist(s: State): void {
  const script = s.root.querySelector('script[type="application/json"][data-rose-calendar-events]');
  const calendars = Object.keys(s.tones).length
    ? Object.fromEntries(
        Object.entries(s.tones).map(([key, toneName]) => [
          key,
          s.names[key] ? { tone: toneName, name: s.names[key] } : toneName,
        ]),
      )
    : undefined;
  const payload = JSON.stringify(
    calendars ? { calendars, events: s.events.map((x) => x.raw) } : s.events.map((x) => x.raw),
  );
  if (script) script.textContent = payload;
  else if (s.root.dataset.events !== undefined) s.root.dataset.events = payload;
}

/** Добавляет событие в данные и в текущий вид. Возвращает событие или null, если данные неверны. */
export function addCalendarEvent(root: HTMLElement, event: CalendarEvent): CalendarEvent | null {
  const s = stateOf(root);
  if (!s) return null;
  const e = ingest(s, event);
  if (!e) return null;
  s.events.push(e);
  return publish(s, e);
}

/** Показывает событие, которое уже лежит в данных: включает его календарь, пишет JSON, шлёт событие. */
function publish(s: State, e: Ev): CalendarEvent {
  // Событие в скрытом календаре не было бы видно — включаем календарь
  if (s.hidden.has(e.calendar)) {
    for (const button of s.root.querySelectorAll<HTMLElement>('[data-rose-calendar-filter]')) {
      if (button.dataset.roseCalendarFilter === e.calendar)
        button.setAttribute('aria-pressed', 'true');
    }
    readFilters(s);
  }
  persist(s);
  update(s, false);
  emit(s.root, 'calendar:add', { event: e.raw });
  return e.raw;
}

/** Удаляет событие из данных и из всех видов. Возвращает его данные или null, если такого нет. */
export function removeCalendarEvent(root: HTMLElement, id: string): CalendarEvent | null {
  const s = stateOf(root);
  const index = s ? s.events.findIndex((e) => e.id === id) : -1;
  if (!s || index < 0) return null;
  const [removed] = s.events.splice(index, 1);
  persist(s);
  update(s, false);
  emit(s.root, 'calendar:remove', { event: removed!.raw });
  return removed!.raw;
}

function onScreen(s: State, date: string): boolean {
  const [a, b] = gridOf(s.date, s.view);
  return date >= iso(a) && date <= iso(b);
}

type Field = HTMLInputElement | HTMLSelectElement | null;

/** Первое неверное поле формы и сообщение о нём. */
function problem(form: HTMLFormElement): [Field, string] | null {
  const title = field(form, 'title');
  const date = field(form, 'date');
  const from = field(form, 'from');
  const to = field(form, 'to');
  const allDay = (field(form, 'allDay') as HTMLInputElement | null)?.checked ?? false;

  if (!title?.value.trim()) return [title, 'Введите название'];
  if (!parseDate(date?.value)) return [date, 'Укажите дату'];
  if (allDay) return null;
  const start = parseTime(from?.value);
  if (start === null) return [from, 'Укажите время начала'];
  if (to?.value && (parseTime(to.value) ?? 0) <= start)
    return [to, 'Окончание должно быть позже начала'];
  return null;
}

function createFromForm(form: HTMLFormElement, event: Event): void {
  const id = form.dataset.roseCalendarForm;
  const root =
    (id ? document.getElementById(id) : null) ?? document.querySelector<HTMLElement>(ROOT);
  const s = stateOf(root);
  if (!s) return;

  const bad = problem(form);
  if (bad) {
    event.preventDefault(); // диалог остаётся открытым, пока поле не исправят
    fail(bad[0], bad[1]);
    return;
  }

  const value = (name: string) => field(form, name)?.value.trim() ?? '';
  const allDay = (field(form, 'allDay') as HTMLInputElement | null)?.checked ?? false;
  const created = addCalendarEvent(s.root, {
    title: value('title'),
    date: value('date'),
    ...(allDay ? {} : { from: value('from'), ...(value('to') ? { to: value('to') } : {}) }),
    ...(value('calendar') ? { calendar: value('calendar') } : {}),
    ...(value('place') ? { place: value('place') } : {}),
  });
  if (!created) return;

  const day = parseDate(created.date)!;
  // word joiner (U+2060): тире не отрывает конец диапазона на новую строку
  const when = created.from
    ? `${created.from}${created.to ? `\u2060–\u2060${created.to}` : ''}`
    : 'весь день';
  toast({
    title: 'Событие добавлено',
    text: `${created.title} · ${day.getUTCDate()} ${monthOf(day)}, ${when}`,
    tone: 'success',
    // Событие вне показанных дней не видно — предлагаем перейти к нему
    ...(onScreen(s, created.date)
      ? {}
      : { action: { label: 'Показать', onClick: () => go(s, { date: day }) } }),
  });

  form.reset();
  syncAllDay(form);
}

function syncAllDay(form: HTMLFormElement): void {
  const checked = (field(form, 'allDay') as HTMLInputElement | null)?.checked ?? false;
  for (const name of ['from', 'to']) {
    const input = field(form, name);
    if (input) (input as HTMLInputElement).disabled = checked;
  }
}

/* ── Подключение ── */

export function mountCalendar(root: Root): Cleanup {
  // Готовую разметку с сервера не трогаем: строим только пустые контейнеры и случай, когда
  // вкладку открыли по якорю (сервер отдаёт месяц, а мини-месяцу нужно выделить неделю)
  for (const el of root.querySelectorAll<HTMLElement>(ROOT)) {
    const s = stateOf(el);
    const empty = !el.querySelector('.calendar-day, .calendar-week-col, .calendar-mini-day');
    if (s && (empty || s.view !== 'month')) update(s, false);
  }

  const stateAt = (el: Element) => stateOf(el.closest<HTMLElement>(ROOT));

  return combine([
    () => closeCard(),

    // Событие в сетке или в списке: клик открывает карточку, повторный — закрывает
    delegate(root, 'click', '[data-rose-calendar-event]', (event, button) => {
      const s = stateAt(button);
      if (!s) return;
      event.preventDefault();
      if (openCard?.anchor === button) closeCard(s, { restore: true });
      else showCard(s, button);
    }),

    // «Весь список»: ближайшие события целиком и обратно
    delegate(root, 'click', '[data-rose-calendar-more]', (event, button) => {
      const s = stateAt(button);
      if (!s) return;
      event.preventDefault();
      closeCard(s);
      s.expanded = !s.expanded;
      renderUpcoming(s);
      const shown = s.root.querySelector('[data-rose-calendar-count="upcoming"]')?.textContent;
      for (const live of s.root.querySelectorAll('[data-rose-calendar-live]')) {
        setText(
          live,
          s.expanded
            ? `Показаны все ближайшие события: ${shown}`
            : `Список ближайших событий свёрнут: ${shown}`,
        );
      }
    }),

    delegate(root, 'click', '[data-rose-calendar-nav]', (event, button) => {
      const s = stateAt(button);
      if (!s) return;
      event.preventDefault();
      const dir = button.dataset.roseCalendarNav;
      go(s, { date: dir === 'today' ? s.today : step(s, dir === 'next' ? 1 : -1) });
    }),

    delegate(root, 'click', '[data-rose-calendar-mini-nav]', (event, button) => {
      const s = stateAt(button);
      if (!s) return;
      event.preventDefault();
      s.mini = addMonths(s.mini, button.dataset.roseCalendarMiniNav === 'next' ? 1 : -1);
      renderMini(s, indexOf(s));
    }),

    delegate(root, 'click', '[data-rose-calendar-date]', (event, button) => {
      const s = stateAt(button);
      const date = parseDate(button.dataset.roseCalendarDate);
      if (!s || !date) return;
      event.preventDefault();
      const view = button.dataset.roseCalendarShow as CalendarView | undefined;
      const wasView = s.view;
      go(s, { date, view: view && VIEWS.includes(view) ? view : undefined });
      // Нажатая кнопка исчезла вместе со старой сеткой: фокус — на новую панель
      if (s.view !== wasView) viewPanels(s).get(s.view)?.focus({ preventScroll: true });
    }),

    // Вкладки «Месяц / Неделя / День» переключает модуль tabs; мы подхватываем смену панели
    listen(root, 'rose:tabs:change', (event) => {
      const panel = (event as CustomEvent<{ panel: HTMLElement | null }>).detail.panel;
      const view = panel?.dataset.roseCalendarView as CalendarView | undefined;
      const s = panel ? stateAt(panel) : null;
      if (!s || !view || !VIEWS.includes(view) || view === s.view) return;
      s.view = view;
      update(s);
    }),

    // Календари включают и выключают модулем toggle: перечитываем их состояние
    listen(root, 'rose:toggle:change', (event) => {
      const target = event.target;
      const s = target instanceof Element ? stateAt(target) : null;
      if (!s || !(target as Element).querySelector('[data-rose-calendar-filter]')) return;
      readFilters(s);
      update(s, false);
    }),

    // Новое событие по умолчанию — на выбранный день
    listen(root, 'rose:modal:open', (event) => {
      const form = (event.target as Element).querySelector<HTMLFormElement>(
        'form[data-rose-calendar-form]',
      );
      if (!form) return;
      const id = form.dataset.roseCalendarForm;
      const s = stateOf(
        (id ? document.getElementById(id) : null) ?? document.querySelector<HTMLElement>(ROOT),
      );
      const date = field(form, 'date');
      if (s && date) date.value = iso(s.date);
    }),

    delegate(root, 'submit', 'form[data-rose-calendar-form]', (event, form) => {
      createFromForm(form as HTMLFormElement, event);
    }),

    // Сообщение о неверном поле снимаем, как только его начали править
    delegate(root, 'input', 'form[data-rose-calendar-form] [name]', (_event, input) => {
      (input as HTMLInputElement).setCustomValidity('');
    }),

    delegate(root, 'change', 'form[data-rose-calendar-form] [name="allDay"]', (_event, input) => {
      syncAllDay(input.closest('form')!);
    }),
  ]);
}
