import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  addCalendarEvent,
  eventsLabel,
  isoWeekNumber,
  mountCalendar,
  openCalendarEvent,
  removeCalendarEvent,
  showCalendar,
} from '../src/modules/calendar';
import { mountTabs } from '../src/modules/tabs';
import { mountToggle } from '../src/modules/toggle';
import { click, key, render } from './setup';

const EVENTS = {
  calendars: { team: 'neutral', releases: 'success', personal: 'neutral' },
  events: [
    { date: '2026-12-01', title: 'Старт спринта', calendar: 'team' },
    { date: '2026-12-04', from: '10:00', to: '10:30', title: 'Стендап', calendar: 'team' },
    { date: '2026-12-04', from: '12:00', to: '13:00', title: 'Обед', calendar: 'team' },
    { date: '2026-12-04', from: '14:00', to: '15:00', title: 'Ретро', calendar: 'team' },
    { date: '2026-12-14', title: 'Срок: НДС', calendar: 'releases' },
    { date: '2026-12-14', from: '13:00', to: '14:30', title: 'Бриф', calendar: 'team' },
    { date: '2026-12-16', from: '10:00', to: '10:30', title: 'Стендап', calendar: 'team' },
    { date: '2026-12-16', from: '12:30', to: '13:30', title: 'Обед с Верой', calendar: 'team' },
    {
      date: '2026-12-16',
      from: '15:00',
      to: '16:00',
      title: 'Ревью',
      calendar: 'team',
      place: 'Переговорная «Роза»',
      attendees: ['Анна Ковалёва', 'Дмитрий Орлов'],
    },
    { date: '2026-12-16', from: '17:30', to: '18:30', title: 'Синк', calendar: 'releases' },
    { date: '2026-12-18', title: 'Релиз 4.3', calendar: 'releases' },
    { date: '2026-12-20', from: '15:00', title: 'Семейный обед', calendar: 'personal' },
  ],
};

// Всего видимых в декабре: 11 (личный календарь скрыт), в неделе 14–20 декабря: 7, сегодня: 4
const FIXTURE = `
  <div id="cal" data-rose-calendar data-today="2026-12-16T13:40">
    <script type="application/json" data-rose-calendar-events>${JSON.stringify(EVENTS)}</script>
    <aside>
      <div class="calendar-mini" data-rose-calendar-mini aria-label="Декабрь 2026">
        <button type="button" id="mini-prev" data-rose-calendar-mini-nav="prev">‹</button>
        <p class="calendar-mini-title">Декабрь 2026</p>
        <button type="button" id="mini-next" data-rose-calendar-mini-nav="next">›</button>
        <div class="calendar-mini-grid"></div>
      </div>
      <div data-rose-toggle="multiple" id="filters">
        <button aria-pressed="true" data-rose-calendar-filter="team"><span class="nav-text">Команда</span><span class="nav-meta"></span></button>
        <button aria-pressed="true" data-rose-calendar-filter="releases"><span class="nav-text">Релизы</span><span class="nav-meta"></span></button>
        <button aria-pressed="false" data-rose-calendar-filter="personal"><span class="nav-meta"></span></button>
      </div>
    </aside>
    <main>
      <p id="summary" data-rose-calendar-summary></p>
      <p id="live" role="status" data-rose-calendar-live></p>
      <button type="button" id="prev" data-rose-calendar-nav="prev" aria-label="Назад"></button>
      <button type="button" id="today" data-rose-calendar-nav="today">Сегодня</button>
      <button type="button" id="next" data-rose-calendar-nav="next" aria-label="Вперёд"></button>
      <div data-rose-tabs>
        <div role="tablist">
          <button role="tab" id="t-month" aria-controls="v-month" aria-selected="true">Месяц</button>
          <button role="tab" id="t-week" aria-controls="v-week" aria-selected="false">Неделя</button>
          <button role="tab" id="t-day" aria-controls="v-day" aria-selected="false">День</button>
        </div>
      </div>
      <div role="tabpanel" id="v-month" data-rose-calendar-view="month">
        <h2 data-rose-calendar-title></h2>
        <span data-rose-calendar-count="today"></span>
        <div class="calendar"></div>
      </div>
      <div role="tabpanel" id="v-week" data-rose-calendar-view="week" hidden>
        <h2 data-rose-calendar-title></h2>
        <p data-rose-calendar-sub></p>
        <span data-rose-calendar-count="today"></span>
        <div class="calendar-week"></div>
      </div>
      <div role="tabpanel" id="v-day" data-rose-calendar-view="day" hidden>
        <h2 data-rose-calendar-title></h2>
        <p data-rose-calendar-sub></p>
        <div class="calendar-week"></div>
      </div>
      <span data-rose-calendar-count="upcoming"></span>
      <button type="button" data-rose-calendar-more="Свернуть" aria-expanded="false">Весь список</button>
      <div id="upcoming" data-rose-calendar-upcoming="3"></div>
    </main>
  </div>
  <form id="form" data-rose-calendar-form="cal">
    <input name="title" />
    <select name="calendar"><option value="team" selected>Команда</option><option value="personal">Личное</option></select>
    <input name="date" value="2026-12-17" />
    <input name="from" value="11:00" />
    <input name="to" value="12:00" />
    <input name="place" value="Переговорная" />
    <input name="allDay" type="checkbox" />
  </form>`;

const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const $$ = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
const text = (sel: string) => $(sel).textContent!.trim();
const days = () => $$('#v-month .calendar-day');
const submit = () => {
  const form = $('#form');
  const event = new Event('submit', { bubbles: true, cancelable: true });
  form.dispatchEvent(event);
  return event;
};

describe('calendar', () => {
  let cleanup = () => {};
  let changes: { date: string; view: string }[] = [];

  beforeEach(() => {
    render(FIXTURE);
    changes = [];
    ($('[name="title"]') as HTMLInputElement).value = 'Планёрка';
    $('#cal').addEventListener('rose:calendar:change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    cleanup = [mountTabs(document), mountToggle(document), mountCalendar(document)].reduce(
      (all, one) => () => {
        all();
        one();
      },
      () => {},
    );
  });
  afterEach(() => cleanup());

  it('строит сетку месяца с понедельника: соседние месяцы приглушены, сегодня отмечено', () => {
    expect($$('#v-month .calendar-head').map((h) => h.textContent)).toEqual([
      'Пн',
      'Вт',
      'Ср',
      'Чт',
      'Пт',
      'Сб',
      'Вс',
    ]);
    const cells = days();
    expect(cells).toHaveLength(35); // 30 ноября … 3 января
    expect(cells[0]!.dataset.date).toBe('2026-11-30');
    expect(cells[0]!.hasAttribute('data-outside')).toBe(true);
    expect(cells[34]!.dataset.date).toBe('2027-01-03');
    expect(cells[34]!.hasAttribute('data-outside')).toBe(true);
    expect(cells[32]!.textContent).toContain('1 янв'); // 1 января: подписан месяцем
    expect(cells[1]!.hasAttribute('data-outside')).toBe(false);

    const current = $$('#v-month [aria-current="date"]');
    expect(current).toHaveLength(1);
    expect(current[0]!.dataset.date).toBe('2026-12-16');
    // суббота и воскресенье декабря
    expect(cells[5]!.hasAttribute('data-weekend')).toBe(true);
    expect(cells[6]!.hasAttribute('data-weekend')).toBe(true);
    expect(cells[4]!.hasAttribute('data-weekend')).toBe(false);
  });

  it('раскладывает события по дням; лишние сворачивает в «+N ещё»', () => {
    const cell = (date: string) => $(`#v-month [data-date="${date}"]`);
    expect(cell('2026-12-04').querySelectorAll('.calendar-event')).toHaveLength(3);
    expect(cell('2026-12-04').textContent).not.toContain('ещё');
    // 16 декабря: 4 события — два видны, остальные за кнопкой
    expect(cell('2026-12-16').querySelectorAll('.calendar-event')).toHaveLength(2);
    expect(cell('2026-12-16').querySelector('.calendar-more')!.textContent).toBe('+2 ещё');
    expect(cell('2026-12-18').querySelector('.calendar-event')!.textContent).toBe('Релиз 4.3');
    expect(cell('2026-12-04').querySelector('.calendar-event')!.textContent).toBe('10:00 Стендап');
    expect(cell('2026-12-18').querySelector('.calendar-event')!.className).toContain(
      'tone-success',
    );
    // событие скрытого календаря не показано
    expect(cell('2026-12-20').querySelector('.calendar-event')).toBeNull();
  });

  it('листает месяц назад, вперёд и возвращает к сегодняшнему дню', () => {
    expect(text('#v-month h2')).toBe('Декабрь 2026');
    click($('#next'));
    expect(text('#v-month h2')).toBe('Январь 2027');
    expect(days()[0]!.dataset.date).toBe('2026-12-28');
    expect(text('.calendar-mini-title')).toBe('Январь 2027');
    expect($('.calendar-mini').getAttribute('aria-label')).toBe('Январь 2027');
    expect($('#v-month .calendar').getAttribute('aria-label')).toBe('Календарь на январь 2027');
    expect($$('#v-month [aria-current="date"]')).toHaveLength(0);

    click($('#prev'));
    click($('#prev'));
    expect(text('#v-month h2')).toBe('Ноябрь 2026');
    click($('#today'));
    expect(text('#v-month h2')).toBe('Декабрь 2026');
    expect(changes.map((c) => c.date)).toEqual([
      '2027-01-16',
      '2026-12-16',
      '2026-11-16',
      '2026-12-16',
    ]);
    expect(changes[0]!.view).toBe('month');
  });

  it('при сдвиге на месяц не вылезает за его длину (31 января → 28 февраля)', () => {
    showCalendar($('#cal'), { date: '2027-01-31' });
    click($('#next'));
    expect(changes.at(-1)!.date).toBe('2027-02-28');
  });

  it('неделя и день: заголовок, номер ISO-недели и навигация', () => {
    click($('#t-week'));
    expect(text('#v-week h2')).toBe('14–20 декабря 2026');
    expect(text('#v-week [data-rose-calendar-sub]')).toBe('51-я неделя года · 7 событий');
    expect($('#prev').getAttribute('aria-label')).toBe('Предыдущая неделя');
    click($('#next'));
    expect(text('#v-week h2')).toBe('21–27 декабря 2026');
    expect(text('#v-week [data-rose-calendar-sub]')).toBe('52-я неделя года · нет событий');
    click($('#next'));
    expect(text('#v-week h2')).toBe('28 декабря 2026 – 3 января 2027');
    expect(text('#v-week [data-rose-calendar-sub]')).toBe('53-я неделя года · нет событий');

    click($('#today'));
    click($('#t-day'));
    expect(text('#v-day h2')).toBe('Среда, 16 декабря 2026');
    expect(text('#v-day [data-rose-calendar-sub]')).toBe('Сегодня · 4 события');
    click($('#next'));
    expect(text('#v-day h2')).toBe('Четверг, 17 декабря 2026');
    expect(text('#v-day [data-rose-calendar-sub]')).toBe('Завтра · нет событий');
    click($('#next'));
    expect(text('#v-day [data-rose-calendar-sub]')).toBe('1 событие'); // 18 декабря
    click($('#next'));
    expect(text('#v-day [data-rose-calendar-sub]')).toBe('Нет событий'); // 19 декабря
    for (let i = 0; i < 4; i++) click($('#prev'));
    expect(text('#v-day h2')).toBe('Вторник, 15 декабря 2026');
    expect(changes.at(-1)).toEqual({ date: '2026-12-15', view: 'day' });
  });

  it('числа в подписях совпадают с содержимым сетки', () => {
    click($('#t-week'));
    const allDay = $$('#v-week .calendar-week-allday .calendar-event').length;
    const timed = $$('#v-week .calendar-week-event').length;
    expect(allDay).toBe(2);
    expect(timed).toBe(5);
    expect(text('#v-week [data-rose-calendar-sub]')).toBe(
      `51-я неделя года · ${eventsLabel(allDay + timed)}`,
    );

    // «Сегодня: N» — по событиям сегодняшнего дня, а не выбранного периода
    expect(text('#v-week [data-rose-calendar-count]')).toBe('Сегодня: 4 события');
    expect($$('#v-week .calendar-week-col[aria-current="date"] .calendar-week-event')).toHaveLength(
      4,
    );
    expect(text('#v-month [data-rose-calendar-count]')).toBe('Сегодня: 4 события');

    // сводка страницы — по событиям месяца, как в мини-календаре и у календарей
    expect(text('#summary')).toBe('11 событий в декабре · сегодня среда, 16 декабря');
    expect($$('.nav-meta').map((m) => m.textContent)).toEqual(['8', '3', '1']);
    expect(text('#live')).toBe('14–20 декабря 2026 · 7 событий');
    click($('#t-month'));
    expect(text('#live')).toBe('Декабрь 2026 · 11 событий');
    click($('#next'));
    expect(text('#summary')).toBe('Нет событий в январе 2027 · сегодня среда, 16 декабря');
    expect($$('.nav-meta').map((m) => m.textContent)).toEqual(['0', '0', '0']);
  });

  it('неделя: события по часам, шкала, линия «сейчас», пересечения по полосам', () => {
    click($('#t-week'));
    const col = $$('#v-week .calendar-week-col')[2]!; // среда
    expect(col.hasAttribute('aria-current')).toBe(true);
    const standup = col.querySelector<HTMLElement>('.calendar-week-event')!;
    expect(standup.style.cssText).toContain('--from: 1');
    expect(standup.style.cssText).toContain('--span: 0.5');
    expect(standup.hasAttribute('data-short')).toBe(true);
    expect(col.querySelector<HTMLElement>('.calendar-week-now')!.style.cssText).toContain(
      '--from: 4.67',
    );
    expect($$('#v-week .calendar-week-hours span').map((s) => s.textContent)).toHaveLength(10);
    expect($('#v-week .calendar-week').getAttribute('style')).toBe('--calendar-hours: 10');

    addCalendarEvent($('#cal'), {
      date: '2026-12-16',
      from: '10:15',
      to: '11:15',
      title: 'Пересечение',
      calendar: 'team',
    });
    const lanes = $$('#v-week .calendar-week-col')[2]!.querySelectorAll<HTMLElement>(
      '.calendar-week-event',
    );
    const crossing = [...lanes].filter((e) => e.style.cssText.includes('--lanes: 2'));
    expect(crossing).toHaveLength(2); // стендап и новое событие делят ширину
    expect(new Set(crossing.map((e) => /--lane: (\d)/.exec(e.style.cssText)![1])).size).toBe(2);

    // событие раньше 9:00 растягивает шкалу
    addCalendarEvent($('#cal'), {
      date: '2026-12-15',
      from: '07:30',
      to: '08:30',
      title: 'Ранний созвон',
    });
    expect($('#v-week .calendar-week').getAttribute('style')).toBe('--calendar-hours: 12');
    expect($$('#v-week .calendar-week-hours span')[0]!.textContent).toBe('07:00');
  });

  it('мини-календарь: клик по дню ведёт к нему, стрелки листают только мини-месяц', () => {
    expect($$('.calendar-mini-day')).toHaveLength(35);
    expect($('.calendar-mini-day[aria-current="date"]').textContent).toBe('16');
    expect($$('.calendar-mini-day[data-events]').map((d) => d.textContent)).toEqual([
      '1',
      '4',
      '14',
      '16',
      '18',
    ]);

    click($('#mini-next'));
    expect(text('.calendar-mini-title')).toBe('Январь 2027');
    expect(text('#v-month h2')).toBe('Декабрь 2026'); // основной вид не тронут
    expect(changes).toHaveLength(0);

    click($('.calendar-mini-day[data-rose-calendar-date="2027-01-05"]'));
    expect(text('#v-month h2')).toBe('Январь 2027');
    expect($('#v-month [data-date="2027-01-05"]').hasAttribute('data-selected')).toBe(true);
    expect(
      $('.calendar-mini-day[data-rose-calendar-date="2027-01-05"]').hasAttribute('data-selected'),
    ).toBe(true);
    expect(changes.at(-1)).toEqual({ date: '2027-01-05', view: 'month' });

    // в виде «Неделя» день ведёт к его неделе, и мини-месяц подсвечивает её
    click($('#t-week'));
    click($('.calendar-mini-day[data-rose-calendar-date="2027-01-12"]'));
    expect(text('#v-week h2')).toBe('11–17 января 2027');
    expect($$('.calendar-mini-day[data-range]').map((d) => d.textContent)).toEqual([
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
    ]);

    // в виде «День» — к самому дню
    click($('#t-day'));
    click($('.calendar-mini-day[data-rose-calendar-date="2027-01-14"]'));
    expect(text('#v-day h2')).toBe('Четверг, 14 января 2027');
    expect($$('.calendar-mini-day[data-range]')).toHaveLength(0);
    expect($$('.calendar-mini-day').find((d) => d.hasAttribute('data-selected'))!.textContent).toBe(
      '14',
    );
  });

  it('«Сегодня» возвращает и мини-месяц, который листали отдельно', () => {
    click($('#mini-next'));
    click($('#mini-next'));
    expect(text('.calendar-mini-title')).toBe('Февраль 2027');
    click($('#today')); // основной вид уже на сегодняшнем дне
    expect(text('.calendar-mini-title')).toBe('Декабрь 2026');
    expect(changes).toHaveLength(0);
  });

  it('фокус остаётся на выбранном дне мини-месяца после перестройки сетки', () => {
    const day = $('.calendar-mini-day[data-rose-calendar-date="2026-12-22"]');
    day.focus();
    click(day);
    expect(document.activeElement).toBe(
      $('.calendar-mini-day[data-rose-calendar-date="2026-12-22"]'),
    );
    expect(document.activeElement).not.toBe(day);
  });

  it('«+N ещё» открывает день', () => {
    click($('#v-month .calendar-more'));
    expect($('#t-day').getAttribute('aria-selected')).toBe('true');
    expect(text('#v-day h2')).toBe('Среда, 16 декабря 2026');
    expect($('#v-day').hidden).toBe(false);
    expect(changes.at(-1)).toEqual({ date: '2026-12-16', view: 'day' });
  });

  it('календари включаются и выключаются; счётчики обновляются', () => {
    expect(text('#summary')).toContain('11 событий');
    click($('[data-rose-calendar-filter="personal"]'));
    expect(text('#summary')).toContain('12 событий');
    expect($('#v-month [data-date="2026-12-20"]').querySelector('.calendar-event')).not.toBeNull();
    click($('[data-rose-calendar-filter="team"]'));
    expect(text('#summary')).toContain('4 события');
    expect($$('#v-month .calendar-event').map((e) => e.textContent)).not.toContain('Старт спринта');
  });

  it('ближайшие события: только будущие, по порядку, с группами и счётчиком', () => {
    const rows = $$('#upcoming .event-title').map((t) => t.textContent);
    // стендап и обед уже прошли (сейчас 13:40), лимит — 3
    expect(rows).toEqual(['Ревью', 'Синк', 'Релиз 4.3']);
    expect(text('[data-rose-calendar-count="upcoming"]')).toBe('3');
    expect($$('#upcoming .event-list-title').map((t) => t.textContent)).toEqual([
      'Сегодня и завтра',
      'Позже на неделе и дальше',
    ]);
    expect($('#upcoming time[aria-current="date"]').getAttribute('datetime')).toBe('2026-12-16');
    expect($$('#upcoming .event-date-dow')[0]!.textContent).toBe('ср');
  });

  describe('создание события', () => {
    it('добавляет событие в данные и сетку, показывает тост и сообщает о нём', () => {
      let added: unknown;
      $('#cal').addEventListener('rose:calendar:add', (e) => (added = (e as CustomEvent).detail));
      const before = $$('#v-month .calendar-event').length;
      const event = submit();

      expect(event.defaultPrevented).toBe(false); // диалог закроется сам
      const cell = $('#v-month [data-date="2026-12-17"]');
      expect(cell.querySelector('.calendar-event')!.textContent).toBe('11:00 Планёрка');
      expect($$('#v-month .calendar-event')).toHaveLength(before + 1);
      expect(cell.querySelector('.calendar-event')!.getAttribute('title')).toBe(
        '11:00–12:00 Планёрка',
      );
      expect(text('#summary')).toContain('12 событий');
      expect($$('.nav-meta')[0]!.textContent).toBe('9');
      expect(added).toMatchObject({
        event: { title: 'Планёрка', date: '2026-12-17', from: '11:00' },
      });

      const toast = $('.toast');
      expect(toast.textContent).toContain('Событие добавлено');
      expect(toast.textContent).toContain('Планёрка · 17 декабря, 11:00\u2060–\u206012:00');
      expect(($('[name="title"]') as HTMLInputElement).value).toBe(''); // форма очищена

      // данные в разметке обновились — страница, пересозданная из них, ничего не потеряет
      const saved = JSON.parse($('script[data-rose-calendar-events]').textContent!);
      expect(saved.events.at(-1)).toMatchObject({
        title: 'Планёрка',
        calendar: 'team',
        place: 'Переговорная',
      });
      expect(saved.calendars.team).toBe('neutral');
    });

    it('попадает в неделю и день и в список ближайших', () => {
      click($('#t-week'));
      submit();
      const col = $$('#v-week .calendar-week-col')[3]!; // четверг
      expect(col.querySelector('.calendar-week-event-title')!.textContent).toBe('Планёрка');
      expect(text('#v-week [data-rose-calendar-sub]')).toBe('51-я неделя года · 8 событий');
      // стало на одно событие больше: «Планёрка» четвёртая по порядку, но лимит списка — 3
      expect($$('#upcoming .event-title').map((t) => t.textContent)).toEqual([
        'Ревью',
        'Синк',
        'Планёрка',
      ]);
    });

    it('событие на весь день и событие вне показанных дней', () => {
      ($('[name="allDay"]') as HTMLInputElement).checked = true;
      ($('[name="date"]') as HTMLInputElement).value = '2027-02-10';
      submit();
      expect($('.toast').textContent).toContain('10 февраля, весь день');
      // февраль не на экране: тост предлагает перейти к событию
      const action = $('.toast-action');
      expect(action.textContent).toBe('Показать');
      click(action);
      expect(text('#v-month h2')).toBe('Февраль 2027');
      const chip = $('#v-month [data-date="2027-02-10"] .calendar-event');
      expect(chip.textContent).toBe('Планёрка'); // без времени
    });

    it('«Весь день» отключает время, а после создания форма возвращается в исходное состояние', () => {
      const allDay = $('[name="allDay"]') as HTMLInputElement;
      allDay.checked = true;
      allDay.dispatchEvent(new Event('change', { bubbles: true }));
      expect(($('[name="from"]') as HTMLInputElement).disabled).toBe(true);
      expect(($('[name="to"]') as HTMLInputElement).disabled).toBe(true);
      submit();
      expect(($('[name="from"]') as HTMLInputElement).disabled).toBe(false);
      expect(allDay.checked).toBe(false);
    });

    it('событие в скрытом календаре включает этот календарь', () => {
      ($('[name="calendar"]') as HTMLSelectElement).value = 'personal';
      submit();
      expect($('[data-rose-calendar-filter="personal"]').getAttribute('aria-pressed')).toBe('true');
      expect($('#v-month [data-date="2026-12-17"] .calendar-event')).not.toBeNull();
    });

    it('не принимает пустое название и неверное время: диалог остаётся, событий не прибавилось', () => {
      const before = $$('#v-month .calendar-event').length;
      ($('[name="title"]') as HTMLInputElement).value = '   ';
      expect(submit().defaultPrevented).toBe(true);
      expect(($('[name="title"]') as HTMLInputElement).validationMessage).toBe('Введите название');

      ($('[name="title"]') as HTMLInputElement).value = 'Планёрка';
      ($('[name="to"]') as HTMLInputElement).value = '10:00';
      expect(submit().defaultPrevented).toBe(true);
      expect(($('[name="to"]') as HTMLInputElement).validationMessage).toBe(
        'Окончание должно быть позже начала',
      );
      expect($$('#v-month .calendar-event')).toHaveLength(before);
      expect(document.querySelector('.toast')).toBeNull();

      // как только поле начали править, сообщение снимается
      ($('[name="to"]') as HTMLInputElement).dispatchEvent(new Event('input', { bubbles: true }));
      expect(($('[name="to"]') as HTMLInputElement).validationMessage).toBe('');
    });
  });

  it('экранирует название события: разметка из данных не исполняется', () => {
    addCalendarEvent($('#cal'), { date: '2026-12-02', title: '<img src=x onerror=alert(1)> "&"' });
    const chip = $('#v-month [data-date="2026-12-02"] .calendar-event');
    expect(chip.querySelector('img')).toBeNull();
    expect(chip.textContent).toBe('<img src=x onerror=alert(1)> "&"');
    expect(document.querySelectorAll('img')).toHaveLength(0);
  });

  describe('карточка события', () => {
    const card = () => document.querySelector<HTMLElement>('.event-card');
    // «Ревью» в сетке месяца свёрнуто в «+N ещё» (в дне четыре события) — открываем из списка ближайших
    const chip = (title: string) =>
      $$('#v-month [data-rose-calendar-event]').find((b) => b.title.includes(title))!;
    const link = (title: string) =>
      $$('#upcoming .event-link').find((b) => b.textContent === title)!;
    const outside = () =>
      document.body.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
    const flush = () => new Promise((resolve) => setTimeout(resolve));

    it('события в сетках и в списке — кнопки, а не ссылки на «#»', () => {
      expect($$('a[href="#"]')).toHaveLength(0);
      const chips = $$('#v-month .calendar-event');
      expect(chips.length).toBeGreaterThan(0);
      for (const el of chips) {
        expect(el.tagName).toBe('BUTTON');
        expect(el.dataset.roseCalendarEvent).toBeTruthy();
      }
      expect($('#upcoming .event-link').dataset.roseCalendarEvent).toBeTruthy();
      click($('#t-week'));
      expect($('#v-week .calendar-week-event').tagName).toBe('BUTTON');
    });

    it('клик по событию открывает карточку: название, дата и время, место, календарь, участники', () => {
      let opened: unknown;
      $('#cal').addEventListener(
        'rose:calendar:card-open',
        (e) => (opened = (e as CustomEvent).detail),
      );
      const click1 = new MouseEvent('click', { bubbles: true, cancelable: true });
      link('Ревью').dispatchEvent(click1);

      expect(click1.defaultPrevented).toBe(true);
      const el = card()!;
      expect(el.getAttribute('role')).toBe('dialog');
      expect(el.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')!.id);
      expect(el.querySelector('h2')!.textContent).toBe('Ревью');
      const facts = el.querySelector('dl')!.textContent!;
      expect(facts).toContain('Среда, 16 декабря 2026');
      expect(facts).toContain('15:00–16:00');
      expect(facts).toContain('Переговорная «Роза»');
      expect(facts).toContain('Команда');
      expect(facts).toContain('Участники (2)');
      expect([...el.querySelectorAll('.event-card-people li')].map((li) => li.textContent)).toEqual(
        ['АКАнна Ковалёва', 'ДОДмитрий Орлов'],
      );
      expect(el.className).toContain('tone-neutral');
      expect(document.activeElement).toBe(el);
      expect(opened).toMatchObject({ event: { title: 'Ревью' } });
    });

    it('событие без места и участников показывает только то, что есть; на весь день — «Весь день»', () => {
      chip('Релиз 4.3').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const text1 = card()!.textContent!;
      expect(text1).toContain('Весь день');
      expect(text1).not.toContain('Участники');
      expect(card()!.querySelector('.event-card-swatch')).not.toBeNull();
    });

    it('карточка открывается и из списка ближайших; повторный клик по событию закрывает её', () => {
      const link = $('#upcoming .event-link');
      click(link);
      expect(card()!.querySelector('h2')!.textContent).toBe('Ревью');
      click(link);
      expect(card()).toBeNull();
    });

    it('Esc закрывает карточку и возвращает фокус на событие', () => {
      const button = link('Ревью');
      button.focus();
      click(button);
      expect(card()).not.toBeNull();
      key(document.body, 'Escape');
      expect(card()).toBeNull();
      expect(document.activeElement).toBe(button);
    });

    it('клик вне карточки закрывает её, фокус возвращается на событие', async () => {
      const button = link('Ревью');
      click(button);
      outside();
      expect(card()).toBeNull();
      await flush();
      expect(document.activeElement).toBe(button);
    });

    it('клик внутри карточки её не закрывает; «Закрыть» закрывает', () => {
      const button = link('Ревью');
      click(button);
      card()!.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      expect(card()).not.toBeNull();
      click(card()!.querySelector('[data-rose-calendar-card-close]'));
      expect(card()).toBeNull();
      expect(document.activeElement).toBe(button);
    });

    it('Tab ходит по кругу внутри карточки', () => {
      click(link('Ревью'));
      const buttons = [...card()!.querySelectorAll<HTMLElement>('button')];
      expect(buttons).toHaveLength(2);
      buttons[1]!.focus();
      const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      document.body.dispatchEvent(tab);
      expect(tab.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(buttons[0]);
      const back = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      });
      document.body.dispatchEvent(back);
      expect(document.activeElement).toBe(buttons[1]);
    });

    it('смена месяца закрывает карточку: кнопка события исчезает вместе с сеткой', () => {
      click(link('Ревью'));
      click($('#next'));
      expect(card()).toBeNull();
    });

    it('«Удалить» убирает событие из данных и из всех видов и показывает тост с «Отменить»', () => {
      let removed: unknown;
      $('#cal').addEventListener(
        'rose:calendar:remove',
        (e) => (removed = (e as CustomEvent).detail),
      );
      const before = text('#summary');
      expect(before).toContain('11 событий');
      click(link('Ревью'));
      click(card()!.querySelector('[data-rose-calendar-card-delete]'));

      expect(card()).toBeNull();
      expect(text('#summary')).toContain('10 событий');
      expect($$('#upcoming .event-title').map((t) => t.textContent)).not.toContain('Ревью');
      const saved = JSON.parse($('script[data-rose-calendar-events]').textContent!);
      expect(saved.events.some((e: { title: string }) => e.title === 'Ревью')).toBe(false);
      expect(saved.events).toHaveLength(EVENTS.events.length - 1);
      expect(removed).toMatchObject({ event: { title: 'Ревью' } });
      expect(text('#live')).toContain('10 событий');

      const toast = $('.toast');
      expect(toast.textContent).toContain('Событие удалено');
      expect(toast.textContent).toContain('Ревью · 16 декабря');
      expect(toast.querySelector('.toast-action')!.textContent).toBe('Отменить');
      // фокус не потерян: он на панели вида
      expect(document.activeElement).toBe($('#v-month'));
    });

    it('«Отменить» возвращает событие на прежнее место в данных и в видах', () => {
      const titles = () => EVENTS.events.map((e) => e.title);
      click(link('Ревью'));
      click(card()!.querySelector('[data-rose-calendar-card-delete]'));
      click($('.toast-action'));

      expect(text('#summary')).toContain('11 событий');
      expect($$('#upcoming .event-title').map((t) => t.textContent)).toContain('Ревью');
      const saved = JSON.parse($('script[data-rose-calendar-events]').textContent!);
      expect(saved.events.map((e: { title: string }) => e.title)).toEqual(titles());
      expect(document.activeElement).toBe(link('Ревью'));
    });

    it('removeCalendarEvent: неизвестный id — null, ничего не меняется', () => {
      expect(removeCalendarEvent($('#cal'), 'нет-такого')).toBeNull();
      expect(text('#summary')).toContain('11 событий');
    });

    it('«Весь список» раскрывает ближайшие целиком и сворачивает обратно', () => {
      const more = $('[data-rose-calendar-more]');
      // ближайших ровно столько, сколько помещается (3): разворачивать нечего
      expect(more.hidden).toBe(true);
      addCalendarEvent($('#cal'), { date: '2026-12-22', title: 'Планирование', calendar: 'team' });
      addCalendarEvent($('#cal'), { date: '2026-12-23', title: 'Подготовка', calendar: 'team' });
      expect(more.hidden).toBe(false);
      expect(more.getAttribute('aria-expanded')).toBe('false');
      expect($$('#upcoming .event-row')).toHaveLength(3);

      click(more);
      expect(more.getAttribute('aria-expanded')).toBe('true');
      expect(more.textContent).toBe('Свернуть');
      expect($$('#upcoming .event-row')).toHaveLength(5);
      expect(text('[data-rose-calendar-count="upcoming"]')).toBe('5');
      expect(text('#live')).toContain('Показаны все ближайшие события: 5');

      click(more);
      expect(more.getAttribute('aria-expanded')).toBe('false');
      expect(more.textContent).toBe('Весь список');
      expect($$('#upcoming .event-row')).toHaveLength(3);
      expect(text('#live')).toContain('свёрнут');
    });

    it('раскрытый список сворачивается сам, когда событий остаётся не больше лимита', () => {
      const more = $('[data-rose-calendar-more]');
      addCalendarEvent($('#cal'), { date: '2026-12-22', title: 'Планирование', calendar: 'team' });
      click(more);
      expect(more.getAttribute('aria-expanded')).toBe('true');
      click($('[data-rose-calendar-filter="team"]')); // остаются релизы: 2 события
      expect(more.hidden).toBe(true);
      expect(more.getAttribute('aria-expanded')).toBe('false');
    });
  });

  it('перестройка даёт ту же разметку, что и первая отрисовка', () => {
    const snapshot = () =>
      [
        '.calendar-mini-grid',
        '#v-month .calendar',
        '#v-week .calendar-week',
        '#v-day .calendar-week',
        '#upcoming',
      ]
        .map((sel) => $(sel).innerHTML)
        .join('\n');
    const first = snapshot();
    click($('#next'));
    expect(snapshot()).not.toBe(first);
    click($('#prev'));
    expect(snapshot()).toBe(first);
  });
});

describe('calendar: разметка с сервера', () => {
  it('готовую разметку при подключении не трогает, пока пользователь ничего не нажал', () => {
    render(`
      <div id="cal" data-rose-calendar data-today="2026-12-16">
        <div role="tabpanel" id="v-month" data-rose-calendar-view="month">
          <h2 data-rose-calendar-title>Декабрь 2026</h2>
          <div class="calendar"><div class="calendar-day" id="keep"><span class="calendar-date">1</span></div></div>
        </div>
      </div>`);
    const keep = document.getElementById('keep');
    const cleanup = mountCalendar(document);
    expect(document.getElementById('keep')).toBe(keep);
    cleanup();
  });

  it('читает события из data-events, «сегодня» — из атрибута, массив без календарей', () => {
    render(`
      <div id="cal" data-rose-calendar data-today="2027-03-09"
        data-events='[{"date":"2027-03-09","title":"Тест","tone":"danger"}]'>
        <div role="tabpanel" id="v-month" data-rose-calendar-view="month">
          <h2 data-rose-calendar-title></h2><div class="calendar"></div>
        </div>
      </div>`);
    const cleanup = mountCalendar(document);
    expect(text('h2')).toBe('Март 2027');
    expect(document.querySelector('[aria-current="date"]')!.getAttribute('data-date')).toBe(
      '2027-03-09',
    );
    expect(document.querySelector('.calendar-event')!.className).toContain('tone-danger');
    cleanup();
  });

  it('без атрибута «сегодня» берёт текущую дату', () => {
    render(`
      <div id="cal" data-rose-calendar>
        <div role="tabpanel" id="v-month" data-rose-calendar-view="month"><div class="calendar"></div></div>
      </div>`);
    const cleanup = mountCalendar(document);
    const now = new Date();
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    expect(document.querySelector('[aria-current="date"]')!.getAttribute('data-date')).toBe(key);
    cleanup();
  });
});

describe('calendar: карточка события из данных', () => {
  it('название календаря и тон берутся из данных, если они там заданы', () => {
    render(`
      <div id="cal" data-rose-calendar data-today="2026-12-16"
        data-events='{"calendars":{"team":{"tone":"success","name":"Рабочий"}},"events":[{"date":"2026-12-16","title":"Задача","calendar":"team","id":"task-1"}]}'>
        <div role="tabpanel" id="v-month" data-rose-calendar-view="month"><div class="calendar"></div></div>
      </div>`);
    const cleanup = mountCalendar(document);
    const button = document.querySelector<HTMLElement>('[data-rose-calendar-event="task-1"]')!;
    click(button);
    const card = document.querySelector<HTMLElement>('.event-card')!;
    expect(card.textContent).toContain('Рабочий');
    expect(card.className).toContain('tone-success');
    expect(openCalendarEvent(document.getElementById('cal')!, 'task-1')).toBe(true);
    cleanup();
    expect(document.querySelector('.event-card')).toBeNull(); // при отключении карточка закрывается
  });
});

describe('вспомогательные функции', () => {
  it('номер недели по ISO 8601', () => {
    const week = (s: string) => isoWeekNumber(new Date(`${s}T00:00:00Z`));
    expect(week('2026-12-16')).toBe(51);
    expect(week('2026-01-01')).toBe(1);
    expect(week('2026-12-31')).toBe(53);
    expect(week('2027-01-01')).toBe(53); // пятница: ещё последняя неделя 2026
    expect(week('2027-01-04')).toBe(1);
    expect(week('2024-12-30')).toBe(1);
    expect(week('2021-01-03')).toBe(53);
  });

  it('склонение «событие»', () => {
    expect(eventsLabel(0)).toBe('нет событий');
    expect(eventsLabel(1)).toBe('1 событие');
    expect(eventsLabel(2)).toBe('2 события');
    expect(eventsLabel(5)).toBe('5 событий');
    expect(eventsLabel(11)).toBe('11 событий');
    expect(eventsLabel(21)).toBe('21 событие');
    expect(eventsLabel(24)).toBe('24 события');
  });
});
