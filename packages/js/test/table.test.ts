import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  mountTable,
  refreshTable,
  revealTableRow,
  type TableChangeDetail,
} from '../src/modules/table';
import { mountTabs } from '../src/modules/tabs';
import { click, key, render } from './setup';

const USERS = [
  ['Анна Ковалёва', 'anna@rose.ru', 'active', 'admin'],
  ['Дмитрий Орлов', 'orlov@rose.ru', 'active', 'sales'],
  ['Елена Белова', 'belova@partner.ru', 'invited', 'sales'],
  ['Алексей Смирнов', 'smirnov@rose.ru', 'disabled', 'sales'],
  ['Мария Соколова', 'sokolova@rose.ru', 'active', 'admin'],
  ['Павел Никитин', 'nikitin@vector.ru', 'disabled', 'support'],
  ['Ольга Фёдорова', 'fedorova@rose.ru', 'active', 'sales'],
] as const;

function markup(pageSize = 3) {
  const rows = USERS.map(
    ([name, mail, status, group], i) => `
      <tr data-status="${status}" data-group="${group}"${status === 'disabled' ? ' data-tag="old"' : ''}${
        i >= pageSize ? ' hidden' : ''
      }>
        <td class="cell-check"><input type="checkbox" class="checkbox" aria-label="Выбрать ${name}" /></td>
        <td><p>${name}</p><p>${mail}</p><div class="dropdown-menu"><button>Заблокировать</button></div></td>
        <td>${status}</td>
      </tr>`,
  ).join('');
  return `
    <div data-rose-table data-rose-table-page-size="${pageSize}" id="t">
      <div data-rose-tabs>
        <div role="tablist">
          <button role="tab" id="all" aria-selected="true" data-rose-filter="status:all">Все</button>
          <button role="tab" id="active" data-rose-filter="status:active">Активные</button>
          <button role="tab" id="invited" data-rose-filter="status:invited">Приглашённые</button>
        </div>
      </div>
      <ul>
        <li><a id="g-all" href="#" aria-current="page" data-rose-filter="group:all">Все</a></li>
        <li><a id="g-admin" href="#" data-rose-filter="group:admin">Админы</a></li>
        <li><a id="saved" href="#" data-rose-filter="tag:old">Старые</a></li>
      </ul>
      <input type="search" data-rose-table-search />
      <div data-rose-table-bulk hidden>Выбрано: <b data-rose-table-selected>0</b>
        <button id="clear" data-rose-table-clear>Снять</button></div>
      <table>
        <thead><tr>
          <th class="cell-check"><input type="checkbox" id="head" aria-label="Выбрать все" /></th>
          <th>Имя</th><th>Статус</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p data-rose-table-range></p>
      <nav data-rose-table-pagination></nav>
    </div>`;
}

describe('table', () => {
  let cleanup = () => {};
  let events: TableChangeDetail[] = [];
  const listener = (e: Event) => events.push((e as CustomEvent<TableChangeDetail>).detail);

  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
  const rows = () => [...document.querySelectorAll<HTMLElement>('tbody tr')];
  const shown = () =>
    rows()
      .filter((r) => !r.hidden && !r.hasAttribute('data-rose-table-empty'))
      .map((r) => r.querySelector('p')!.textContent);
  const search = (value: string) => {
    const input = $<HTMLInputElement>('[data-rose-table-search]');
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const check = (row: HTMLElement) => {
    const box = row.querySelector<HTMLInputElement>('input')!;
    box.checked = !box.checked;
    box.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const pageButtons = () => [
    ...document.querySelectorAll<HTMLElement>('[data-rose-table-pagination] button'),
  ];

  beforeEach(() => {
    events = [];
    document.addEventListener('rose:table:change', listener);
  });
  afterEach(() => {
    document.removeEventListener('rose:table:change', listener);
    cleanup();
  });

  function mount(pageSize?: number) {
    render(markup(pageSize));
    cleanup = combineMounts();
  }
  const combineMounts = () => {
    const a = mountTabs(document);
    const b = mountTable(document);
    return () => (a(), b());
  };

  describe('пагинация', () => {
    it('показывает первую страницу, текст «Показано» и номера страниц', () => {
      mount(3);
      expect(shown()).toEqual(['Анна Ковалёва', 'Дмитрий Орлов', 'Елена Белова']);
      expect($('[data-rose-table-range]').textContent).toBe('Показано 1–3 из 7');
      expect($('[data-rose-table-range]').getAttribute('aria-live')).toBe('polite');
      const labels = pageButtons().map((b) => b.getAttribute('aria-label'));
      expect(labels).toEqual(['Назад', 'Страница 1', 'Страница 2', 'Страница 3', 'Вперёд']);
      expect($('[data-key="1"]').getAttribute('aria-current')).toBe('page');
      expect($('[data-key="prev"]').getAttribute('aria-disabled')).toBe('true');
    });

    it('переключает страницы, обновляет текст и aria-current', () => {
      mount(3);
      click($('[data-key="2"]'));
      expect(shown()).toEqual(['Алексей Смирнов', 'Мария Соколова', 'Павел Никитин']);
      expect($('[data-rose-table-range]').textContent).toBe('Показано 4–6 из 7');
      expect($('[data-key="2"]').getAttribute('aria-current')).toBe('page');
      expect($('[data-key="1"]').hasAttribute('aria-current')).toBe(false);
      click($('[data-key="next"]'));
      expect(shown()).toEqual(['Ольга Фёдорова']);
      expect($('[data-rose-table-range]').textContent).toBe('Показано 7–7 из 7');
      expect($('[data-key="next"]').getAttribute('aria-disabled')).toBe('true');
      click($('[data-key="next"]')); // последняя — дальше некуда
      expect(events.at(-1)?.page).toBe(3);
      click($('[data-key="prev"]'));
      expect(events.at(-1)?.page).toBe(2);
    });

    it('ставит многоточие только когда страниц много', () => {
      render(`<div data-rose-table data-rose-table-page-size="1">
        <table><tbody>${'<tr data-a="1"><td>x</td></tr>'.repeat(12)}</tbody></table>
        <nav data-rose-table-pagination></nav></div>`);
      cleanup = mountTable(document);
      const text = () => [...document.querySelectorAll('nav > *')].map((n) => n.textContent);
      expect(text()).toEqual(['', '1', '2', '3', '4', '5', '…', '12', '']);
      click($('[data-key="12"]'));
      expect(text()).toEqual(['', '1', '…', '8', '9', '10', '11', '12', '']);
      click($('[data-key="8"]'));
      expect(text()).toEqual(['', '1', '…', '7', '8', '9', '…', '12', '']);
    });

    it('не перерисовывает готовую разметку и скрывает пагинацию при одной странице', () => {
      mount(3);
      const nav = $('nav');
      const first = nav.firstElementChild;
      search(''); // ничего не изменилось
      expect(nav.firstElementChild).toBe(first);
      click($('#invited'));
      expect(nav.hidden).toBe(true);
    });

    it('возвращает фокус на кнопку, по которой кликнули', () => {
      mount(3);
      $('[data-key="2"]').focus();
      click($('[data-key="2"]'));
      expect(document.activeElement).toBe($('[data-key="2"]'));
    });

    it('учитывает aria-current страницы, отданной в HTML', () => {
      render(`<div data-rose-table data-rose-table-page-size="2">
        <table><tbody>${'<tr><td>x</td></tr>'.repeat(5)}</tbody></table>
        <nav data-rose-table-pagination><button data-page="2" aria-current="page"></button></nav></div>`);
      cleanup = mountTable(document);
      expect($('[data-key="2"]').getAttribute('aria-current')).toBe('page');
    });
  });

  describe('фильтры', () => {
    it('вкладка фильтрует строки и сбрасывает страницу', () => {
      mount(3);
      click($('[data-key="2"]'));
      click($('#active'));
      expect(shown()).toEqual(['Анна Ковалёва', 'Дмитрий Орлов', 'Мария Соколова']);
      expect($('[data-rose-table-range]').textContent).toBe('Показано 1–3 из 4');
      expect(pageButtons().length).toBe(4);
      expect($('#active').getAttribute('aria-selected')).toBe('true');
      expect(events.at(-1)).toMatchObject({ visible: 4, total: 7, page: 1 });
      click($('#all'));
      expect($('[data-rose-table-range]').textContent).toBe('Показано 1–3 из 7');
    });

    it('стрелки во вкладках тоже фильтруют', () => {
      mount(7);
      $('#all').focus();
      key($('#all'), 'ArrowRight');
      expect($('#active').getAttribute('aria-selected')).toBe('true');
      expect(shown().length).toBe(4);
    });

    it('разные поля сочетаются, значения читаются из data-<поле> строки', () => {
      mount(7);
      click($('#active'));
      click($('#g-admin'));
      expect(shown()).toEqual(['Анна Ковалёва', 'Мария Соколова']);
      expect($('#g-admin').getAttribute('aria-current')).toBe('page');
      expect($('#g-all').hasAttribute('aria-current')).toBe(false);
      click($('#g-all'));
      expect(shown().length).toBe(4);
      expect($('#g-all').getAttribute('aria-current')).toBe('page');
    });

    it('фильтр без кнопки «Все» снимается повторным кликом', () => {
      mount(7);
      click($('#saved'));
      expect(shown()).toEqual(['Алексей Смирнов', 'Павел Никитин']);
      expect($('#saved').getAttribute('aria-current')).toBe('page');
      click($('#saved'));
      expect(shown().length).toBe(7);
      expect($('#saved').hasAttribute('aria-current')).toBe(false);
    });

    it('вкладка повторным кликом не снимается; элементы одного поля синхронизируются', () => {
      render(`<div data-rose-table><div data-rose-tabs><div role="tablist">
          <button role="tab" id="a" aria-selected="true" data-rose-filter="s:all">Все</button>
          <button role="tab" id="b" data-rose-filter="s:x">X</button></div></div>
        <a href="#" id="link" data-rose-filter="s:x">X</a>
        <table><tbody><tr data-s="x"><td>1</td></tr><tr data-s="y"><td>2</td></tr></tbody></table></div>`);
      cleanup = combineMounts();
      click($('#link'));
      expect($('#b').getAttribute('aria-selected')).toBe('true');
      expect($('#a').getAttribute('aria-selected')).toBe('false');
      click($('#b'));
      expect(rows().filter((r) => !r.hidden).length).toBe(1);
      expect($('#b').getAttribute('aria-selected')).toBe('true');
    });

    it('Ctrl-клик по ссылке-фильтру не фильтрует и не отменяется', () => {
      mount(7);
      const link = $('#g-admin');
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true });
      link.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      expect(shown().length).toBe(7);
      const plain = new MouseEvent('click', { bubbles: true, cancelable: true });
      link.dispatchEvent(plain);
      expect(plain.defaultPrevented).toBe(true);
      expect(shown().length).toBe(2);
    });

    it('читает выбранный фильтр из разметки при подключении', () => {
      render(
        markup(7)
          .replace(
            'aria-selected="true" data-rose-filter="status:all"',
            'data-rose-filter="status:all"',
          )
          .replace('id="invited"', 'id="invited" aria-selected="true"'),
      );
      cleanup = combineMounts();
      expect(shown()).toEqual(['Елена Белова']);
    });

    it('<select data-rose-filter="поле"> работает как фильтр', () => {
      render(`<div data-rose-table><select data-rose-filter="group">
          <option value="all">Все</option><option value="admin">Админы</option></select>
        <table><tbody><tr data-group="admin"><td>a</td></tr><tr data-group="sales"><td>b</td></tr></tbody></table></div>`);
      cleanup = mountTable(document);
      const select = $<HTMLSelectElement>('select');
      select.value = 'admin';
      select.dispatchEvent(new Event('change', { bubbles: true }));
      expect(rows().filter((r) => !r.hidden).length).toBe(1);
      select.value = 'all';
      select.dispatchEvent(new Event('change', { bubbles: true }));
      expect(rows().filter((r) => !r.hidden).length).toBe(2);
    });
  });

  describe('поиск', () => {
    it('ищет по тексту строки без учёта регистра и ё, все слова сразу', () => {
      mount(7);
      search('фёдорова');
      expect(shown()).toEqual(['Ольга Фёдорова']);
      search('ФЕДОРОВА ольга');
      expect(shown()).toEqual(['Ольга Фёдорова']);
      search('rose.ru соколова');
      expect(shown()).toEqual(['Мария Соколова']);
    });

    it('не ищет по меню действий', () => {
      mount(7);
      search('заблокировать');
      expect(shown()).toEqual([]);
    });

    it('учитывает фильтр и сбрасывает страницу', () => {
      mount(3);
      click($('[data-key="3"]'));
      search('rose.ru');
      expect(events.at(-1)?.page).toBe(1);
      click($('#invited'));
      expect(shown()).toEqual([]);
    });

    it('data-search заменяет текст строки', () => {
      render(`<div data-rose-table><table><tbody>
        <tr data-search="секрет"><td>видимый текст</td></tr><tr><td>другое</td></tr></tbody></table>
        <input type="search" data-rose-table-search /></div>`);
      cleanup = mountTable(document);
      const visible = () =>
        rows().filter((r) => !r.hidden && !r.hasAttribute('data-rose-table-empty'));
      search('секрет');
      expect(visible().length).toBe(1);
      search('видимый');
      expect(visible().length).toBe(0);
    });
  });

  describe('пустой результат', () => {
    it('рисует строку «Ничего не найдено» с кнопкой сброса', () => {
      mount(3);
      search('такого нет');
      const empty = $('[data-rose-table-empty]');
      expect(empty.hidden).toBe(false);
      expect(empty.textContent).toContain('Ничего не найдено');
      expect(empty.querySelector('td')!.getAttribute('colspan')).toBe('3');
      expect($('[data-rose-table-range]').textContent).toBe('Нет результатов');
      expect($('nav').hidden).toBe(true);
      click(empty.querySelector('[data-rose-table-reset]'));
      expect($<HTMLInputElement>('[data-rose-table-search]').value).toBe('');
      expect(empty.hidden).toBe(true);
      expect(shown().length).toBe(3);
    });

    it('использует заглушку из разметки', () => {
      render(`<div data-rose-table><table><tbody><tr data-s="a"><td>x</td></tr>
        <tr data-rose-table-empty hidden><td>Пусто!</td></tr></tbody></table>
        <button data-rose-filter="s:zzz">z</button></div>`);
      cleanup = mountTable(document);
      click($('button'));
      expect($('[data-rose-table-empty]').hidden).toBe(false);
      expect(document.querySelectorAll('[data-rose-table-empty]').length).toBe(1);
    });

    it('сброс возвращает фильтры и вкладки', () => {
      mount(7);
      click($('#active'));
      click($('#g-admin'));
      search('нет');
      click($('[data-rose-table-reset]'));
      expect(shown().length).toBe(7);
      expect($('#all').getAttribute('aria-selected')).toBe('true');
      expect($('#g-all').getAttribute('aria-current')).toBe('page');
    });
  });

  describe('выбор строк', () => {
    it('«Выбрать все» отмечает только строки текущей страницы', () => {
      mount(3);
      const head = $<HTMLInputElement>('#head');
      head.checked = true;
      head.dispatchEvent(new Event('change', { bubbles: true }));
      const checked = rows().filter((r) => r.querySelector<HTMLInputElement>('input')!.checked);
      expect(checked.length).toBe(3);
      expect(checked.every((r) => !r.hidden && r.getAttribute('aria-selected') === 'true')).toBe(
        true,
      );
      expect(head.checked).toBe(true);
      expect(head.indeterminate).toBe(false);
      expect($('[data-rose-table-selected]').textContent).toBe('3');
      expect($('[data-rose-table-bulk]').hidden).toBe(false);
      expect(events.at(-1)).toMatchObject({ selected: 3, visible: 7 });
    });

    it('«Выбрать все» учитывает фильтр', () => {
      mount(7);
      click($('#active'));
      const head = $<HTMLInputElement>('#head');
      head.checked = true;
      head.dispatchEvent(new Event('change', { bubbles: true }));
      expect($('[data-rose-table-selected]').textContent).toBe('4');
      click($('#all'));
      // выбранные остаются выбранными, пока они проходят фильтр
      expect($('[data-rose-table-selected]').textContent).toBe('4');
      expect(head.indeterminate).toBe(true);
    });

    it('шапка: отмечена, неопределённая, пустая; панель скрыта при 0', () => {
      mount(7);
      const head = $<HTMLInputElement>('#head');
      expect($('[data-rose-table-bulk]').hidden).toBe(true);
      check(rows()[0]!);
      expect(head.indeterminate).toBe(true);
      expect(head.checked).toBe(false);
      expect($('[data-rose-table-bulk]').hidden).toBe(false);
      expect($('[data-rose-table-selected]').textContent).toBe('1');
      expect(rows()[0]!.getAttribute('aria-selected')).toBe('true');
      for (const row of rows().slice(1)) check(row);
      expect(head.checked).toBe(true);
      expect(head.indeterminate).toBe(false);
      for (const row of rows()) check(row);
      expect(head.checked).toBe(false);
      expect(head.indeterminate).toBe(false);
      expect($('[data-rose-table-bulk]').hidden).toBe(true);
      expect(rows()[0]!.hasAttribute('aria-selected')).toBe(false);
    });

    it('строка, ушедшая из выдачи, теряет выбор', () => {
      mount(7);
      check(rows()[3]!); // Алексей, отключён
      check(rows()[0]!);
      expect($('[data-rose-table-selected]').textContent).toBe('2');
      click($('#active'));
      expect($('[data-rose-table-selected]').textContent).toBe('1');
      expect(rows()[3]!.querySelector<HTMLInputElement>('input')!.checked).toBe(false);
    });

    it('«Снять выделение» очищает выбор', () => {
      mount(3);
      check(rows()[0]!);
      click($('#clear'));
      expect($('[data-rose-table-bulk]').hidden).toBe(true);
      expect($<HTMLInputElement>('#head').indeterminate).toBe(false);
    });

    it('шапка отключается, когда выбирать нечего', () => {
      mount(7);
      search('нет такого');
      expect($<HTMLInputElement>('#head').disabled).toBe(true);
    });
  });

  describe('события и обновление', () => {
    it('шлёт rose:table:change с выбранным, видимым и страницей', () => {
      mount(3);
      expect(events.length).toBe(0); // при подключении событий нет
      click($('[data-key="2"]'));
      expect(events.at(-1)).toMatchObject({ selected: 0, visible: 7, total: 7, page: 2, pages: 3 });
    });

    it('refreshTable подхватывает добавленные строки', () => {
      mount(3);
      const copy = rows()[0]!.cloneNode(true) as HTMLElement;
      copy.querySelector('p')!.textContent = 'Новый';
      $('tbody').append(copy);
      refreshTable($('#t'));
      expect($('[data-rose-table-range]').textContent).toBe('Показано 1–3 из 8');
      expect(pageButtons().length).toBe(5);
    });

    it('без data-rose-table-page-size показывает все строки; корень-карточки через селектор', () => {
      render(`<div data-rose-table=".card"><div class="card" data-k="a">A</div><div class="card" data-k="b">B</div>
        <button data-rose-filter="k:a">a</button><p data-rose-table-range="{from}–{to} из {total}"></p></div>`);
      cleanup = mountTable(document);
      expect($('[data-rose-table-range]').textContent).toBe('1–2 из 2');
      click($('button'));
      expect([...document.querySelectorAll<HTMLElement>('.card')].map((c) => c.hidden)).toEqual([
        false,
        true,
      ]);
      expect($('[data-rose-table-range]').textContent).toBe('1–1 из 1');
    });
  });

  describe('сортировка', () => {
    /** Таблица с заголовками-кнопками: значения — в тексте ячеек, в data-sort и в data-sort-<поле> строки. */
    const SORTABLE = [
      // имя, сумма (текст), дата (текст), срок (data-sort ячейки), рейтинг (data-sort-score строки)
      ['Борис', '12 500 ₽', '3 дек 2026', '2026-12-30', '4,5'],
      ['анна', '900 ₽', '12 ноя 2026', '2027-01-15', '4,8'],
      ['Ёлка', '1 200,50 ₽', '—', '', ''],
      ['Виктор', '−15%', '01.12.2026', '2026-11-01', '3'],
      ['Елена', '12 500 ₽', '3 дек 2026', '2026-12-30', '4,5'],
    ];
    function sortable(extra = '', head = '') {
      const rows = SORTABLE.map(
        ([name, sum, date, term, score], i) => `
        <tr data-i="${i}" data-sort-score="${score}">
          <td><span class="avatar">ZZ</span> ${name}</td><td>${sum}</td><td>${date}</td>
          <td data-sort="${term}">${term ? 'до ' + term : 'бессрочно'}</td></tr>`,
      ).join('');
      render(`<div data-rose-table ${extra} id="t">
        <select data-rose-table-sort id="sel">
          <option value="">По умолчанию</option><option value="score:desc">Рейтинг ↓</option>
          <option value="score:asc">Рейтинг ↑</option></select>
        <table><thead><tr>
          <th id="h-name"><button class="th-sort" id="b-name">Имя<svg data-icon="arrow-up-down"><path d="M0 0"/></svg></button></th>
          <th id="h-sum" class="cell-num"><button class="th-sort" id="b-sum">Сумма</button></th>
          <th id="h-date"${head}><button class="th-sort" id="b-date">Дата</button></th>
          <th id="h-term"><button class="th-sort" id="b-term">Срок</button></th>
          <th id="h-score" data-rose-sort="score"><button class="th-sort" id="b-score">Рейтинг</button></th>
          <th id="h-plain">Просто</th>
        </tr></thead><tbody>${rows}</tbody></table>
        <p data-rose-table-range></p><nav data-rose-table-pagination></nav></div>`);
      cleanup = mountTable(document);
    }
    const order = () => rows().map((r) => r.dataset.i);
    const aria = () => [...document.querySelectorAll('th')].map((h) => h.getAttribute('aria-sort'));

    it('клик по заголовку: по возрастанию → по убыванию → исходный порядок', () => {
      sortable();
      expect(order()).toEqual(['0', '1', '2', '3', '4']);
      click($('#b-sum'));
      expect(order()).toEqual(['3', '1', '2', '0', '4']); // −15, 900, 1 200,5, 12 500 (устойчиво)
      expect($('#h-sum').getAttribute('aria-sort')).toBe('ascending');
      click($('#b-sum'));
      expect(order()).toEqual(['0', '4', '2', '1', '3']);
      expect($('#h-sum').getAttribute('aria-sort')).toBe('descending');
      click($('#b-sum'));
      expect(order()).toEqual(['0', '1', '2', '3', '4']);
      expect(aria()).toEqual([null, null, null, null, null, null]);
    });

    it('aria-sort стоит только у одного заголовка, иконка меняется и возвращается', () => {
      sortable();
      const icon = () => $('#b-name').querySelector('svg')!;
      expect(icon().getAttribute('data-icon')).toBe('arrow-up-down');
      click($('#b-name'));
      expect(aria()).toEqual(['ascending', null, null, null, null, null]);
      expect(icon().getAttribute('data-icon')).toBe('arrow-up');
      click($('#b-sum'));
      expect(aria()).toEqual([null, 'ascending', null, null, null, null]);
      expect(icon().getAttribute('data-icon')).toBe('arrow-up-down');
    });

    it('строки сравниваются по-русски: без учёта регистра и «ё», аватар не в счёт', () => {
      sortable();
      click($('#b-name'));
      // анна, Борис, Виктор, Елена, Ёлка («ё» равна «е» на первой букве, дальше решает «е» < «к»)
      expect(order()).toEqual(['1', '0', '3', '4', '2']);
      click($('#b-name'));
      expect(order()).toEqual(['2', '4', '3', '0', '1']);
    });

    it('даты («3 дек 2026», «01.12.2026») и пустое: пустые всегда в конце', () => {
      sortable();
      click($('#b-date'));
      expect(order()).toEqual(['1', '3', '0', '4', '2']);
      click($('#b-date'));
      expect(order()).toEqual(['0', '4', '3', '1', '2']);
    });

    it('data-sort ячейки важнее текста; пустое data-sort — в конец', () => {
      sortable();
      click($('#b-term'));
      expect(order()).toEqual(['3', '0', '4', '1', '2']);
      click($('#b-term'));
      expect(order()).toEqual(['1', '0', '4', '3', '2']);
    });

    it('data-rose-sort="поле" берёт значение из data-sort-<поле> строки', () => {
      sortable();
      click($('#b-score'));
      expect(order()).toEqual(['3', '0', '4', '1', '2']);
      expect($('#h-score').getAttribute('aria-sort')).toBe('ascending');
    });

    it('сортирует вместе с фильтром и пагинацией: фильтр → сортировка → страница', () => {
      render(`<div data-rose-table data-rose-table-page-size="2">
        <button data-rose-filter="k:a" id="fa">a</button>
        <table><thead><tr><th><button class="th-sort" id="b">N</button></th></tr></thead><tbody>
          <tr data-k="a"><td>5</td></tr><tr data-k="b"><td>1</td></tr><tr data-k="a"><td>3</td></tr>
          <tr data-k="a"><td>9</td></tr><tr data-k="a"><td>7</td></tr></tbody></table>
        <p data-rose-table-range></p><nav data-rose-table-pagination></nav></div>`);
      cleanup = mountTable(document);
      const visible = () =>
        rows()
          .filter((r) => !r.hidden && !r.hasAttribute('data-rose-table-empty'))
          .map((r) => r.textContent);
      click($('#fa'));
      click($('#b'));
      expect(visible()).toEqual(['3', '5']);
      click($('[data-key="2"]'));
      expect(visible()).toEqual(['7', '9']);
      click($('#b')); // по убыванию — снова первая страница
      expect(events.at(-1)).toMatchObject({ page: 1, sort: { dir: 'desc', column: 0 } });
      expect(visible()).toEqual(['9', '7']);
      expect($('[data-rose-table-range]').textContent).toBe('Показано 1–2 из 4');
    });

    it('в смешанном столбце числа и даты идут перед текстом при любом направлении', () => {
      render(`<div data-rose-table><table><thead><tr><th><button class="th-sort" id="b">V</button></th></tr></thead><tbody>
        ${['Бесплатно', '10', '2', '—', 'Акция'].map((v) => `<tr data-v="${v}"><td>${v}</td></tr>`).join('')}
      </tbody></table></div>`);
      cleanup = mountTable(document);
      const vals = () => rows().map((r) => r.dataset.v);
      click($('#b'));
      expect(vals()).toEqual(['2', '10', 'Акция', 'Бесплатно', '—']);
      click($('#b'));
      expect(vals()).toEqual(['10', '2', 'Бесплатно', 'Акция', '—']);
    });

    it('разбирает даты: «5 января 2026», «05.01.2026», ISO со временем, время суток', () => {
      const cases: [string[], string[]][] = [
        [
          ['5 января 2026', '04.01.2026', '2026-01-03T10:00', '12 дек 2025'],
          ['12 дек 2025', '2026-01-03T10:00', '04.01.2026', '5 января 2026'],
        ],
        [
          ['14:30', '9:05', '23:59'],
          ['9:05', '14:30', '23:59'],
        ],
      ];
      for (const [values, sorted] of cases) {
        render(`<div data-rose-table><table><thead><tr><th><button class="th-sort" id="b">D</button></th></tr></thead><tbody>
          ${values.map((v) => `<tr data-v="${v}"><td>${v}</td></tr>`).join('')}</tbody></table></div>`);
        cleanup = mountTable(document);
        click($('#b'));
        expect(rows().map((r) => r.dataset.v)).toEqual(sorted);
        cleanup();
      }
    });

    it('заголовок «по умолчанию» из aria-sort читается из разметки: он и есть начальное состояние', () => {
      // строки отданы уже по возрастанию даты — при монтировании ничего не прыгает
      render(`<div data-rose-table><table><thead><tr>
        <th aria-sort="ascending"><button class="th-sort" id="d">Дата</button></th>
        <th><button class="th-sort" id="n">№</button></th></tr></thead><tbody>
        <tr data-i="a"><td>1 дек</td><td>2</td></tr><tr data-i="b"><td>2 дек</td><td>1</td></tr>
        <tr data-i="c"><td>2 дек</td><td>3</td></tr></tbody></table></div>`);
      const before = rows();
      cleanup = mountTable(document);
      expect(rows()).toEqual(before);
      click($('#d')); // «по умолчанию» уже сортирует этот столбец — клик переворачивает
      expect(rows().map((r) => r.dataset.i)).toEqual(['b', 'c', 'a']);
      click($('#d'));
      expect(rows().map((r) => r.dataset.i)).toEqual(['a', 'b', 'c']);
      click($('#n')); // по другому столбцу
      expect(rows().map((r) => r.dataset.i)).toEqual(['b', 'a', 'c']);
      expect(document.querySelector('th[aria-sort]')!.textContent).toBe('№');
      click($('#n'));
      click($('#n')); // третий клик — к сортировке из разметки
      expect(document.querySelector('th[aria-sort]')!.textContent).toBe('Дата');
      expect(rows().map((r) => r.dataset.i)).toEqual(['a', 'b', 'c']);
    });

    it('заголовок th.th-sort без кнопки получает фокус и сортирует по Enter и Пробелу', () => {
      render(`<div data-rose-table><table><thead><tr><th class="th-sort" id="h">N</th></tr></thead>
        <tbody><tr data-i="1"><td>2</td></tr><tr data-i="2"><td>1</td></tr></tbody></table></div>`);
      cleanup = mountTable(document);
      expect($('#h').tabIndex).toBe(0);
      key($('#h'), 'Enter');
      expect(rows().map((r) => r.dataset.i)).toEqual(['2', '1']);
      expect($('#h').getAttribute('aria-sort')).toBe('ascending');
      key($('#h'), ' ');
      expect(rows().map((r) => r.dataset.i)).toEqual(['1', '2']);
      key($('#h'), 'a'); // посторонняя клавиша ничего не делает
      expect($('#h').getAttribute('aria-sort')).toBe('descending');
    });

    it('<select data-rose-table-sort> сортирует по полю и синхронизируется с заголовками', () => {
      sortable();
      const sel = $<HTMLSelectElement>('#sel');
      sel.value = 'score:desc';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      expect(order()).toEqual(['1', '0', '4', '3', '2']);
      expect($('#h-score').getAttribute('aria-sort')).toBe('descending');
      click($('#b-score')); // третий шаг цикла — исходный порядок: в списке это пункт «По умолчанию»
      expect(sel.value).toBe('');
      click($('#b-score'));
      expect(sel.value).toBe('score:asc');
      click($('#b-name'));
      expect(sel.value).toBe('score:asc'); // у сортировки по столбцу без поля пункта нет — не трогаем
      sel.value = '';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      expect(order()).toEqual(['0', '1', '2', '3', '4']);
      expect(aria()).toEqual([null, null, null, null, null, null]);
    });

    it('читает выбранное значение <select> как сортировку при подключении', () => {
      render(`<div data-rose-table><select data-rose-table-sort>
          <option value="">—</option><option value="n:desc" selected>n</option></select>
        <table><tbody><tr data-i="1" data-sort-n="1"><td>x</td></tr><tr data-i="2" data-sort-n="2"><td>y</td></tr></tbody></table></div>`);
      cleanup = mountTable(document);
      expect(rows().map((r) => r.dataset.i)).toEqual(['2', '1']);
    });

    it('сортирует карточки не в таблице и не трогает чужие узлы между ними', () => {
      render(`<div data-rose-table=".card" id="t"><div id="grid">
        <div class="card" data-sort-p="30">c</div><div class="card" data-sort-p="10">a</div>
        <div class="card" data-sort-p="20">b</div><p id="after">после</p></div>
        <select data-rose-table-sort><option value="">—</option><option value="p:asc">p</option></select></div>`);
      cleanup = mountTable(document);
      const sel = $<HTMLSelectElement>('select');
      sel.value = 'p:asc';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      expect([...document.querySelectorAll('.card')].map((c) => c.textContent)).toEqual([
        'a',
        'b',
        'c',
      ]);
      expect($('#grid').lastElementChild!.id).toBe('after');
    });

    it('число с пробелами, ₽, % и № сравнивается как число, а не как текст', () => {
      render(`<div data-rose-table><table><thead><tr><th><button class="th-sort" id="b">N</button></th></tr></thead><tbody>
        ${['#10', '#9', '1 000 ₽', '15%', '2,5'].map((v) => `<tr data-v="${v}"><td>${v}</td></tr>`).join('')}
      </tbody></table></div>`);
      cleanup = mountTable(document);
      click($('#b'));
      expect(rows().map((r) => r.dataset.v)).toEqual(['2,5', '#9', '#10', '15%', '1 000 ₽']);
    });

    it('rose:table:change сообщает сортировку', () => {
      sortable();
      click($('#b-sum'));
      expect(events.at(-1)?.sort).toEqual({ column: 1, dir: 'asc' });
      click($('#b-score'));
      expect(events.at(-1)?.sort).toEqual({ field: 'score', column: 4, dir: 'asc' });
    });

    it('refreshTable: новая строка встаёт по сортировке, а «исходный порядок» остаётся прежним', () => {
      sortable();
      click($('#b-sum'));
      const copy = rows()[0]!.cloneNode(true) as HTMLElement;
      copy.dataset.i = '9';
      copy.children[1]!.textContent = '1 ₽';
      $('tbody').append(copy);
      refreshTable($('#t'));
      expect(order()).toEqual(['3', '9', '1', '2', '0', '4']);
      click($('#b-sum'));
      click($('#b-sum')); // третий клик — снова исходный порядок, а добавленная строка — в конце
      expect(order()).toEqual(['0', '1', '2', '3', '4', '9']);
    });

    it('refreshTable сохраняет сортировку', () => {
      sortable();
      click($('#b-sum'));
      refreshTable($('#t'));
      expect(order()).toEqual(['3', '1', '2', '0', '4']);
      expect($('#h-sum').getAttribute('aria-sort')).toBe('ascending');
    });
  });

  describe('флажки и панель фильтров', () => {
    function panelMarkup() {
      render(`<div data-rose-table id="t">
        <ul>
          <li><a href="#" id="all" data-rose-filter="role:all" aria-current="page">Все</a></li>
          <li><a href="#" id="only-admin" data-rose-filter="role:admin">Админы</a></li>
        </ul>
        <div data-rose-table-filters id="panel">
          <button type="button" id="trigger">Фильтры <span data-rose-table-filter-count hidden>0</span></button>
          <label><input type="checkbox" id="c-admin" data-rose-filter="role:admin" /> Админ</label>
          <label><input type="checkbox" id="c-sales" data-rose-filter="role:sales" /> Продажи</label>
          <label><input type="checkbox" id="c-on" data-rose-filter="status:on" /> Активные</label>
          <label><input type="radio" name="g" id="r-all" data-rose-filter="group:all" checked /> Любая</label>
          <label><input type="radio" name="g" id="r-a" data-rose-filter="group:a" /> А</label>
          <label><input type="radio" name="g" id="r-b" data-rose-filter="group:b" /> Б</label>
          <button type="button" id="clear" data-rose-table-filters-clear disabled>Сбросить</button>
        </div>
        <input type="search" data-rose-table-search />
        <table><tbody>
          <tr data-role="admin" data-status="on" data-group="a"><td>1</td></tr>
          <tr data-role="sales" data-status="on" data-group="b"><td>2</td></tr>
          <tr data-role="sales" data-status="off" data-group="a"><td>3</td></tr>
          <tr data-role="support" data-status="on" data-group="a"><td>4</td></tr>
        </tbody></table></div>`);
      cleanup = mountTable(document);
    }
    const flip = (selector: string) => {
      const box = $<HTMLInputElement>(selector);
      box.checked = !box.checked;
      box.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const texts = () =>
      rows()
        .filter((r) => !r.hidden && !r.hasAttribute('data-rose-table-empty'))
        .map((r) => r.textContent);

    it('несколько флажков одного поля — «ИЛИ», разные поля — «И»', () => {
      panelMarkup();
      flip('#c-admin');
      expect(texts()).toEqual(['1']);
      flip('#c-sales');
      expect(texts()).toEqual(['1', '2', '3']);
      flip('#c-on');
      expect(texts()).toEqual(['1', '2']);
      flip('#c-admin'); // снятие флажка убирает только его значение
      expect(texts()).toEqual(['2']);
      flip('#c-sales');
      flip('#c-on');
      expect(texts().length).toBe(4);
    });

    it('счётчик на кнопке показывает число выбранных значений и скрывается при нуле', () => {
      panelMarkup();
      const count = $('[data-rose-table-filter-count]');
      expect(count.hidden).toBe(true);
      flip('#c-admin');
      flip('#c-sales');
      flip('#c-on');
      expect(count.textContent).toBe('3');
      expect(count.hidden).toBe(false);
      click($('#r-a'));
      expect(count.textContent).toBe('4');
      flip('#c-on');
      expect(count.textContent).toBe('3');
    });

    it('«Сбросить» в панели снимает только её поля, а не поиск и чужие фильтры', () => {
      panelMarkup();
      const clear = $<HTMLButtonElement>('#clear');
      expect(clear.disabled).toBe(true); // пока ничего не выбрано, сбрасывать нечего
      flip('#c-admin');
      flip('#c-on');
      click($('#r-b'));
      expect(clear.disabled).toBe(false);
      click(clear);
      expect(texts().length).toBe(4);
      expect($<HTMLInputElement>('#c-admin').checked).toBe(false);
      expect($<HTMLInputElement>('#r-all').checked).toBe(true);
      expect($('[data-rose-table-filter-count]').hidden).toBe(true);
      expect(clear.disabled).toBe(true);
    });

    it('радио выбирает одно значение поля, «Любая» сбрасывает', () => {
      panelMarkup();
      click($('#r-a'));
      expect(texts()).toEqual(['1', '3', '4']);
      click($('#r-b'));
      expect(texts()).toEqual(['2']);
      click($('#r-all'));
      expect(texts().length).toBe(4);
    });

    it('флажки и ссылки одного поля синхронизируются в обе стороны', () => {
      panelMarkup();
      click($('#only-admin'));
      expect($<HTMLInputElement>('#c-admin').checked).toBe(true);
      expect($('#all').hasAttribute('aria-current')).toBe(false);
      flip('#c-sales'); // два значения: ни одна ссылка не «её»
      expect($('#only-admin').hasAttribute('aria-current')).toBe(false);
      expect($('#all').hasAttribute('aria-current')).toBe(false);
      flip('#c-sales');
      expect($('#only-admin').getAttribute('aria-current')).toBe('page');
      flip('#c-admin');
      expect($('#all').getAttribute('aria-current')).toBe('page');
      click($('#only-admin'));
      click($('#all')); // «Все» снимает и флажки
      expect($<HTMLInputElement>('#c-admin').checked).toBe(false);
    });

    it('читает отмеченные флажки из разметки при подключении', () => {
      render(`<div data-rose-table><input type="checkbox" checked data-rose-filter="k:a" />
        <input type="checkbox" checked data-rose-filter="k:b" /><input type="checkbox" data-rose-filter="k:c" />
        <table><tbody><tr data-k="a"><td>a</td></tr><tr data-k="b"><td>b</td></tr><tr data-k="c"><td>c</td></tr></tbody></table></div>`);
      cleanup = mountTable(document);
      expect(rows().map((r) => r.hidden)).toEqual([false, false, true]);
    });

    it('при нескольких значениях вкладка поля теряет выбор, но остаётся достижимой', () => {
      render(`<div data-rose-table><div data-rose-tabs><div role="tablist">
          <button role="tab" id="t-all" aria-selected="true" data-rose-filter="s:all">Все</button>
          <button role="tab" id="t-a" data-rose-filter="s:a">A</button></div></div>
        <input type="checkbox" id="cb" data-rose-filter="s:a" /><input type="checkbox" id="cc" data-rose-filter="s:b" />
        <table><tbody><tr data-s="a"><td>a</td></tr><tr data-s="b"><td>b</td></tr></tbody></table></div>`);
      cleanup = combineMounts();
      flip('#cb');
      expect($('#t-a').getAttribute('aria-selected')).toBe('true');
      flip('#cc');
      expect($('#t-a').getAttribute('aria-selected')).toBe('false');
      expect($('#t-all').getAttribute('aria-selected')).toBe('false');
      expect(rows().filter((r) => !r.hidden).length).toBe(2);
      click($('#t-all'));
      expect($<HTMLInputElement>('#cb').checked).toBe(false);
      expect($<HTMLInputElement>('#cc').checked).toBe(false);
    });
  });

  describe('счётчики и добавленные строки', () => {
    const count = (id: string) => document.getElementById(id)!.textContent;

    it('data-rose-table-count считает строки по значению поля, а не по фильтрам', () => {
      render(`<div data-rose-table>
        <span id="all" data-rose-table-count="all">0</span>
        <span id="empty" data-rose-table-count>0</span>
        <span id="active" data-rose-table-count="status:active">0</span>
        <span id="ended" data-rose-table-count="status:ended">0</span>
        <span id="none" data-rose-table-count="status:nope">9</span>
        <button role="tab" id="tab" data-rose-filter="status:active">A</button>
        <table><tbody>
          <tr data-status="active"><td>a</td></tr>
          <tr data-status="expired ended"><td>b</td></tr>
          <tr data-status="exhausted ended"><td>c</td></tr>
          <tr data-status="active"><td>d</td></tr>
        </tbody></table></div>`);
      cleanup = mountTable(document);
      expect([
        count('all'),
        count('empty'),
        count('active'),
        count('ended'),
        count('none'),
      ]).toEqual(['4', '4', '2', '2', '0']);
      click($('#tab')); // фильтр счётчики не меняет
      expect([count('all'), count('active')]).toEqual(['4', '2']);
    });

    it('счётчики пересчитываются после refreshTable и ставят слово в нужной форме', () => {
      render(`<div data-rose-table>
        <b id="n" data-rose-table-count="all" data-rose-table-count-forms="{n} позиция|{n} позиции|{n} позиций">0</b>
        <i id="m" data-rose-table-count="k:a" data-rose-table-count-forms="товар|товара|товаров">0</i>
        <table><tbody id="b"><tr data-k="a"><td>1</td></tr></tbody></table></div>`);
      cleanup = mountTable(document);
      const forms = () => [count('n'), count('m')];
      expect(forms()).toEqual(['1 позиция', '1 товар']);
      const add = (n: number) => {
        for (let i = 0; i < n; i++) $('#b').append($('#b tr').cloneNode(true));
        refreshTable($('[data-rose-table]'));
      };
      add(1);
      expect(forms()).toEqual(['2 позиции', '2 товара']);
      add(3);
      expect(forms()).toEqual(['5 позиций', '5 товаров']);
      add(6); // 11 — «позиций», не «позиция»
      expect(count('n')).toBe('11 позиций');
      add(10); // 21 — снова «позиция»
      expect(forms()).toEqual(['21 позиция', '21 товар']);
      $('#b tr:last-child').remove();
      refreshTable($('[data-rose-table]'));
      expect(count('n')).toBe('20 позиций');
    });

    it('удалённую строку можно вернуть на то же место', () => {
      mount(3);
      const second = rows()[1]!;
      const parent = second.parentElement!;
      const next = second.nextElementSibling;
      second.remove();
      refreshTable($('#t'));
      expect($('[data-rose-table-range]').textContent).toBe('Показано 1–3 из 6');
      expect(shown()).toEqual(['Анна Ковалёва', 'Елена Белова', 'Алексей Смирнов']);
      parent.insertBefore(second, next);
      refreshTable($('#t'));
      expect($('[data-rose-table-range]').textContent).toBe('Показано 1–3 из 7');
      expect(shown()).toEqual(['Анна Ковалёва', 'Дмитрий Орлов', 'Елена Белова']);
    });

    it('строка, вставленная вверху, остаётся первой и после сортировки с возвратом', () => {
      render(`<div data-rose-table id="t"><table><thead><tr>
          <th><button class="th-sort" id="b">Имя</button></th></tr></thead>
        <tbody id="body"><tr><td>Борис</td></tr><tr><td>Виктор</td></tr><tr><td>Анна</td></tr></tbody></table></div>`);
      cleanup = mountTable(document);
      const names = () => rows().map((r) => r.textContent);
      click($('#b')); // по возрастанию
      click($('#b')); // по убыванию
      click($('#b')); // исходный порядок
      expect(names()).toEqual(['Борис', 'Виктор', 'Анна']);

      const top = document.createElement('tr');
      top.innerHTML = '<td>Новая</td>';
      $('#body').prepend(top);
      const bottom = document.createElement('tr');
      bottom.innerHTML = '<td>Последняя</td>';
      $('#body').append(bottom);
      refreshTable($('#t'));
      expect(names()).toEqual(['Новая', 'Борис', 'Виктор', 'Анна', 'Последняя']);

      const middle = document.createElement('tr');
      middle.innerHTML = '<td>Серёдка</td>';
      $('#body').insertBefore(middle, rows()[2]!);
      click($('#b')); // по возрастанию
      click($('#b')); // по убыванию
      click($('#b')); // назад к исходному — вставленные строки на своих местах
      expect(names()).toEqual(['Новая', 'Борис', 'Серёдка', 'Виктор', 'Анна', 'Последняя']);
    });

    it('revealTableRow открывает страницу со строкой и не трогает скрытые фильтром', () => {
      mount(3);
      const copy = rows()[0]!.cloneNode(true) as HTMLElement;
      copy.querySelector('p')!.textContent = 'Яна Новая';
      $('tbody').append(copy);
      refreshTable($('#t'));
      expect(revealTableRow(copy)).toBe(true);
      expect($('[data-rose-table-range]').textContent).toBe('Показано 7–8 из 8');
      expect(copy.hidden).toBe(false);
      expect(events.at(-1)).toMatchObject({ page: 3, pages: 3 });

      click($('#invited')); // у копии статус «active», вкладка «Приглашённые» её скрывает
      expect(revealTableRow(copy)).toBe(false);
    });
  });
});
