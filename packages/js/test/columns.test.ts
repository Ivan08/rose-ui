import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  getHiddenColumns,
  mountColumns,
  refreshColumns,
  resetColumns,
  setHiddenColumns,
  type ColumnsChangeDetail,
} from '../src/modules/columns';
import { click, render } from './setup';

const STORAGE = 'rose:columns:orders';

/** Таблица на 5 столбцов (номер — обязательный, «канал» скрыт по умолчанию) и блок «Колонки». */
function markup(extra = '', tableAttrs = '') {
  return `
    <div id="root">
      <div data-rose-columns="#t" ${extra} id="panel">
        <button type="button" id="trigger">Колонки <span data-rose-columns-count hidden>0</span></button>
        <label><input type="checkbox" data-rose-column="id" id="c-id" checked /> №</label>
        <label><input type="checkbox" data-rose-column="client" id="c-client" checked /> Клиент</label>
        <label><input type="checkbox" data-rose-column="channel" id="c-channel" /> Канал</label>
        <label><input type="checkbox" data-rose-column="status" id="c-status" checked /> Статус</label>
        <label><input type="checkbox" data-rose-column="sum" id="c-sum" checked /> Сумма</label>
        <label><input type="checkbox" data-rose-column="ghost" id="c-ghost" /> Нет такого</label>
        <button type="button" id="all" data-rose-columns-all>Показать все</button>
        <button type="button" id="reset" data-rose-columns-reset>По умолчанию</button>
      </div>
      <table id="t" ${tableAttrs}>
        <thead><tr>
          <th data-col="id" data-col-required id="h-id">№</th>
          <th data-col="client" id="h-client">Клиент</th>
          <th data-col="channel" data-col-hidden id="h-channel">Канал</th>
          <th data-col="status" id="h-status">Статус</th>
          <th data-col="sum" id="h-sum">Сумма</th>
        </tr></thead>
        <tbody id="body">
          <tr><td>1</td><td>Анна</td><td>сайт</td><td>оплачен</td><td>100</td></tr>
          <tr><td>2</td><td>Борис</td><td>звонок</td><td>ждёт</td><td>200</td></tr>
          <tr data-rose-table-empty><td colspan="5">Ничего не найдено</td></tr>
        </tbody>
      </table>
    </div>`;
}

describe('columns', () => {
  let cleanup = () => {};
  let events: ColumnsChangeDetail[] = [];
  const listener = (e: Event) => events.push((e as CustomEvent<ColumnsChangeDetail>).detail);

  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
  const table = () => $<HTMLTableElement>('#t');
  /** Какие столбцы скрыты в строке: номера ячеек с data-col-off. */
  const offIn = (row: Element) =>
    [...row.children]
      .map((cell, i) => (cell.hasAttribute('data-col-off') ? i : -1))
      .filter((i) => i >= 0);
  const allRows = () => [...document.querySelectorAll('tr')];
  const flip = (selector: string) => {
    const box = $<HTMLInputElement>(selector);
    box.checked = !box.checked;
    box.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

  beforeEach(() => {
    events = [];
    document.addEventListener('rose:columns:change', listener);
  });
  afterEach(() => {
    document.removeEventListener('rose:columns:change', listener);
    cleanup();
  });
  function mount(extra = '', tableAttrs = '') {
    render(markup(extra, tableAttrs));
    cleanup = mountColumns(document);
  }

  describe('скрытие', () => {
    it('прячет столбцы, скрытые по умолчанию (data-col-hidden): и заголовок, и ячейки всех строк', () => {
      mount();
      for (const row of allRows().slice(0, 3)) {
        // у пустой строки одна ячейка с colspan — её отдельный разговор
        if (row.hasAttribute('data-rose-table-empty')) continue;
        expect(offIn(row)).toEqual([2]);
      }
      expect($('#h-channel').hasAttribute('data-col-off')).toBe(true);
      expect($('#h-client').hasAttribute('data-col-off')).toBe(false);
    });

    it('флажок скрывает и возвращает столбец, шлёт rose:columns:change', () => {
      mount();
      flip('#c-status');
      expect(offIn($('#body').children[0]!)).toEqual([2, 3]);
      expect($('#h-status').hasAttribute('data-col-off')).toBe(true);
      expect(events.at(-1)).toEqual({
        hidden: ['channel', 'status'],
        visible: ['id', 'client', 'sum'],
      });
      flip('#c-status');
      expect(offIn($('#body').children[1]!)).toEqual([2]);
      expect(events).toHaveLength(2);
    });

    it('при подключении событие не шлёт, а то, что ничего не изменило, — тоже', () => {
      mount();
      expect(events).toHaveLength(0);
      setHiddenColumns(table(), ['channel']); // как и было
      expect(events).toHaveLength(0);
    });

    it('флажки отражают состояние: отмечены видимые, обязательный и неизвестный отключены', () => {
      mount();
      expect($<HTMLInputElement>('#c-id').disabled).toBe(true); // data-col-required
      expect($<HTMLInputElement>('#c-id').checked).toBe(true);
      expect($<HTMLInputElement>('#c-channel').checked).toBe(false);
      expect($<HTMLInputElement>('#c-client').disabled).toBe(false);
      expect($<HTMLInputElement>('#c-ghost').disabled).toBe(true); // такого столбца нет
    });

    it('обязательный столбец не скрыть даже из кода', () => {
      mount();
      setHiddenColumns(table(), ['id', 'client']);
      expect(getHiddenColumns(table())).toEqual(['client']);
      expect($('#h-id').hasAttribute('data-col-off')).toBe(false);
    });

    it('последний видимый столбец не скрыть: флажок отключается, из кода остаётся первый', () => {
      mount();
      // обязательный «№» остаётся всегда, поэтому уберём этот флаг у заголовка
      $('#h-id').removeAttribute('data-col-required');
      flip('#c-status');
      flip('#c-sum');
      flip('#c-client');
      expect(getHiddenColumns(table())).toEqual(['client', 'channel', 'status', 'sum']);
      expect($<HTMLInputElement>('#c-id').disabled).toBe(true); // последний — снять нельзя
      setHiddenColumns(table(), ['id', 'client', 'channel', 'status', 'sum']);
      expect(getHiddenColumns(table())).toEqual(['client', 'channel', 'status', 'sum']);
      expect($('#h-id').hasAttribute('data-col-off')).toBe(false);
    });

    it('«Показать все» и «По умолчанию»; кнопки отключены, когда делать нечего', () => {
      mount();
      const all = $<HTMLButtonElement>('#all');
      const reset = $<HTMLButtonElement>('#reset');
      expect(all.disabled).toBe(false); // «канал» скрыт
      expect(reset.disabled).toBe(true); // и так по умолчанию
      click(all);
      expect(getHiddenColumns(table())).toEqual([]);
      expect(all.disabled).toBe(true);
      expect(reset.disabled).toBe(false);
      expect($<HTMLInputElement>('#c-channel').checked).toBe(true);
      flip('#c-sum');
      click(reset);
      expect(getHiddenColumns(table())).toEqual(['channel']);
      expect($<HTMLInputElement>('#c-sum').checked).toBe(true);
      expect(events.at(-1)?.hidden).toEqual(['channel']);
    });

    it('счётчик показывает число скрытых столбцов и прячется при нуле', () => {
      mount();
      const count = $('[data-rose-columns-count]');
      expect(count.textContent).toBe('1');
      expect(count.hidden).toBe(false);
      click($('#all'));
      expect(count.hidden).toBe(true);
      flip('#c-status');
      flip('#c-sum');
      expect(count.textContent).toBe('2');
    });

    it('resetColumns возвращает умолчание', () => {
      mount();
      setHiddenColumns(table(), ['client', 'status']);
      resetColumns(table());
      expect(getHiddenColumns(table())).toEqual(['channel']);
    });
  });

  describe('ячейки с colspan и добавленные строки', () => {
    it('colspan пустой строки сужается на число скрытых столбцов и возвращается', () => {
      mount();
      const cell = $('[data-rose-table-empty] td');
      expect(cell.getAttribute('colspan')).toBe('4'); // скрыт «канал»
      expect(cell.hasAttribute('data-col-off')).toBe(false);
      flip('#c-status');
      expect(cell.getAttribute('colspan')).toBe('3');
      click($('#all'));
      expect(cell.getAttribute('colspan')).toBe('5');
    });

    it('ячейка, под которой скрыты все столбцы, прячется целиком', () => {
      render(`<table id="t"><thead><tr><th data-col="a">A</th><th data-col="b">B</th><th data-col="c">C</th></tr></thead>
        <tbody><tr><td colspan="2" id="two">AB</td><td>C</td></tr></tbody></table>`);
      cleanup = mountColumns(document);
      setHiddenColumns(table(), ['a']);
      expect($('#two').getAttribute('colspan')).toBe('1');
      expect($('#two').hasAttribute('data-col-off')).toBe(false);
      setHiddenColumns(table(), ['a', 'b']);
      expect($('#two').hasAttribute('data-col-off')).toBe(true);
      setHiddenColumns(table(), []);
      expect($('#two').getAttribute('colspan')).toBe('2');
      expect($('#two').hasAttribute('data-col-off')).toBe(false);
    });

    it('строки, добавленные позже, получают то же состояние', async () => {
      mount();
      flip('#c-status');
      const row = document.createElement('tr');
      row.innerHTML = '<td>3</td><td>Вера</td><td>сайт</td><td>оплачен</td><td>300</td>';
      $('#body').prepend(row);
      await tick();
      expect(offIn(row)).toEqual([2, 3]);
    });

    it('ячейки, добавленные в готовую строку (row.innerHTML = …, append), тоже получают состояние', async () => {
      mount();
      flip('#c-status');
      const row = $('#body tr');
      row.innerHTML = '<td>1</td><td>Анна</td><td>сайт</td><td>оплачен</td><td>100</td>';
      await tick();
      expect(offIn(row)).toEqual([2, 3]);
      // и одна ячейка, добавленная в конец другой строки
      const other = $('#body tr:nth-child(2)');
      other.append(document.createElement('td'));
      await tick();
      expect(offIn(other)).toEqual([2, 3]);
    });

    it('столбцы считаются с учётом colspan ячеек в шапке', () => {
      render(`<table id="t"><thead>
        <tr><th colspan="2">Группа</th><th rowspan="2">Итого</th></tr>
        <tr><th data-col="x" id="hx">X</th><th data-col="y" id="hy">Y</th></tr>
      </thead><tbody><tr><td>1</td><td>2</td><td>3</td></tr></tbody></table>`);
      cleanup = mountColumns(document);
      setHiddenColumns(table(), ['y']);
      // «Y» — вторая ячейка второй шапки, но в строках данных это вторая (индекс 1)
      expect($('#hy').hasAttribute('data-col-off')).toBe(true);
      expect(offIn($('tbody tr'))).toEqual([1]);
      expect($('thead tr').children[0]!.getAttribute('colspan')).toBe('1'); // «Группа» сузилась
    });

    it('refreshColumns подхватывает таблицу, добавленную после подключения', () => {
      mount();
      document.body.insertAdjacentHTML(
        'beforeend',
        `<table id="late"><thead><tr><th data-col="a">A</th><th data-col="b" data-col-hidden>B</th></tr></thead>
         <tbody><tr><td>1</td><td id="late-b">2</td></tr></tbody></table>`,
      );
      expect($('#late-b').hasAttribute('data-col-off')).toBe(false);
      const stop = refreshColumns(document);
      expect($('#late-b').hasAttribute('data-col-off')).toBe(true);
      stop();
    });
  });

  describe('какой таблицей управляет блок', () => {
    it('без значения — ближайшая таблица с data-col в общем родителе', () => {
      render(`<section><div data-rose-columns id="panel"><input type="checkbox" data-rose-column="a" id="ca" checked /></div>
        <table id="t"><thead><tr><th data-col="a">A</th><th data-col="b">B</th></tr></thead>
        <tbody><tr><td>1</td><td>2</td></tr></tbody></table></section>`);
      cleanup = mountColumns(document);
      flip('#ca');
      expect($('tbody tr td').hasAttribute('data-col-off')).toBe(true);
    });

    it('в значении можно указать id обёртки, в которой одна таблица', () => {
      render(`<div data-rose-columns="#wrap"><input type="checkbox" data-rose-column="a" id="ca" checked /></div>
        <div id="wrap"><table id="t"><thead><tr><th data-col="a">A</th><th data-col="b">B</th></tr></thead>
        <tbody><tr><td>1</td><td>2</td></tr></tbody></table></div>`);
      cleanup = mountColumns(document);
      flip('#ca');
      expect(getHiddenColumns(table())).toEqual(['a']);
    });

    it('несколько таблиц независимы', () => {
      render(`<div data-rose-columns="#t1"><input type="checkbox" data-rose-column="a" id="ca1" checked /></div>
        <table id="t1"><thead><tr><th data-col="a">A</th><th data-col="b">B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>
        <table id="t2"><thead><tr><th data-col="a">A</th><th data-col="b">B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>`);
      cleanup = mountColumns(document);
      flip('#ca1');
      expect(getHiddenColumns($<HTMLTableElement>('#t1'))).toEqual(['a']);
      expect(getHiddenColumns($<HTMLTableElement>('#t2'))).toEqual([]);
    });
  });

  describe('запоминание', () => {
    it('сохраняет выбор в localStorage по ключу и восстанавливает при подключении', () => {
      mount('data-rose-columns-persist="orders"');
      flip('#c-status');
      expect(JSON.parse(localStorage.getItem(STORAGE)!)).toEqual({
        hidden: ['channel', 'status'],
        visible: ['id', 'client', 'sum'],
      });
      cleanup();

      render(markup('data-rose-columns-persist="orders"'));
      cleanup = mountColumns(document);
      expect(getHiddenColumns(table())).toEqual(['channel', 'status']);
      expect($<HTMLInputElement>('#c-status').checked).toBe(false);
      expect(offIn($('#body').children[0]!)).toEqual([2, 3]);
    });

    it('сохранённое важнее умолчания: показанный явно «канал» остаётся показанным', () => {
      localStorage.setItem(STORAGE, JSON.stringify({ hidden: [], visible: ['channel'] }));
      mount('data-rose-columns-persist="orders"');
      expect(getHiddenColumns(table())).toEqual([]);
    });

    it('когда выбор совпал с умолчанием, запись удаляется', () => {
      mount('data-rose-columns-persist="orders"');
      flip('#c-status');
      expect(localStorage.getItem(STORAGE)).not.toBeNull();
      flip('#c-status');
      expect(localStorage.getItem(STORAGE)).toBeNull();
    });

    it('ключ можно задать и на самой таблице', () => {
      mount('', 'data-rose-columns-persist="orders"');
      flip('#c-sum');
      expect(localStorage.getItem(STORAGE)).not.toBeNull();
    });

    it('без ключа ничего не сохраняет', () => {
      mount();
      flip('#c-sum');
      expect(localStorage.length).toBe(0);
    });

    it('мусор в хранилище, неизвестные ключи и «всё скрыто» не ломают таблицу', () => {
      localStorage.setItem(STORAGE, '{не json');
      mount('data-rose-columns-persist="orders"');
      expect(getHiddenColumns(table())).toEqual(['channel']);
      cleanup();

      localStorage.setItem(
        STORAGE,
        JSON.stringify({ hidden: ['id', 'client', 'status', 'sum', 'nope'], visible: [] }),
      );
      render(markup('data-rose-columns-persist="orders"'));
      cleanup = mountColumns(document);
      // «№» обязателен — остаётся; неизвестного ключа в состоянии нет
      expect(getHiddenColumns(table())).toEqual(['client', 'channel', 'status', 'sum']);
    });

    it('«По умолчанию» стирает сохранённое', () => {
      mount('data-rose-columns-persist="orders"');
      flip('#c-sum');
      click($('#reset'));
      expect(localStorage.getItem(STORAGE)).toBeNull();
    });
  });

  it('cleanup снимает обработчики и наблюдателя', async () => {
    mount();
    cleanup();
    flip('#c-status');
    expect($('#h-status').hasAttribute('data-col-off')).toBe(false);
    const row = document.createElement('tr');
    row.innerHTML = '<td>3</td><td>Вера</td><td>сайт</td><td>оплачен</td><td>300</td>';
    $('#body').prepend(row);
    await tick();
    expect(offIn(row)).toEqual([]);
  });
});
