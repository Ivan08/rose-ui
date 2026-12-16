import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { chartPeriod, mountChart, setChartPeriod } from '../src/modules/chart';
import { mountTabs } from '../src/modules/tabs';
import { click, key, render } from './setup';

const DATA = {
  names: ['2025', '2026'],
  unit: 'тыс. ₽',
  periods: {
    year: {
      labels: ['Янв', 'Фев'],
      series: [
        [10, 20],
        [20, 40],
      ],
      max: 40,
    },
    quarter: {
      labels: ['1', '2', '3'],
      series: [
        [5, 10, 15],
        [10, 20, 30],
      ],
      label: 'По неделям',
      fields: { title: 'По неделям', total: '60' },
    },
  },
};

const column = (label: string, a: number, b: number) => `
  <div class="col">
    <div class="bars">
      <div data-rose-chart-bar style="height: ${a}%"></div>
      <div data-rose-chart-bar style="height: ${b}%"></div>
    </div>
    <span data-rose-chart-label>${label}</span>
  </div>`;

const MARKUP = `
  <div data-rose-chart id="chart" data-period="year">
    <h2 data-rose-chart-field="title">По месяцам</h2>
    <b data-rose-chart-field="total">30</b>
    <div data-rose-tabs>
      <div role="tablist">
        <button role="tab" id="t-year" data-rose-chart-period="year" aria-selected="true">Год</button>
        <button role="tab" id="t-quarter" data-rose-chart-period="quarter">Квартал</button>
        <button role="tab" id="t-nope" data-rose-chart-period="nope">?</button>
      </div>
    </div>
    <div data-rose-chart-plot role="img" aria-label="Год" id="plot">
      ${column('Янв', 25, 50)}${column('Фев', 50, 100)}
    </div>
    <script type="application/json" data-rose-chart-data>${JSON.stringify(DATA)}</script>
  </div>`;

const $ = (id: string) => document.getElementById(id)!;
const heights = () =>
  [...document.querySelectorAll<HTMLElement>('[data-rose-chart-bar]')].map((b) => b.style.height);
const labels = () =>
  [...document.querySelectorAll('[data-rose-chart-label]')].map((l) => l.textContent);

describe('chart', () => {
  let cleanup = () => {};
  beforeEach(() => {
    render(MARKUP);
    const tabs = mountTabs(document);
    const chart = mountChart(document);
    cleanup = () => {
      chart();
      tabs();
    };
  });
  afterEach(() => cleanup());

  it('не перерисовывает диаграмму при монтировании, но подписывает столбики', () => {
    expect(heights()).toEqual(['25%', '50%', '50%', '100%']);
    expect(chartPeriod($('chart'))).toBe('year');
    expect(document.querySelector<HTMLElement>('[data-rose-chart-bar]')!.title).toBe(
      'Янв, 2025: 10 тыс. ₽',
    );
  });

  it('клик по периоду подставляет данные: колонки, подписи, высоты, поля и aria-label', () => {
    click($('t-quarter'));
    expect(labels()).toEqual(['1', '2', '3']);
    // 100% высоты = max периода; без max — наибольшее значение (30)
    expect(heights().map((h) => Math.round(parseFloat(h)))).toEqual([17, 33, 33, 67, 50, 100]);
    expect(document.querySelectorAll('.col')).toHaveLength(3);
    expect($('plot').getAttribute('aria-label')).toBe('По неделям');
    expect(document.querySelector('[data-rose-chart-field="title"]')!.textContent).toBe(
      'По неделям',
    );
    expect(document.querySelector('[data-rose-chart-field="total"]')!.textContent).toBe('60');
    expect(chartPeriod($('chart'))).toBe('quarter');
  });

  it('новые колонки стартуют с нулевой высоты, чтобы столбики плавно выросли', () => {
    const seen: string[] = [];
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
      configurable: true,
      get() {
        // в момент «фиксации» новая колонка ещё с нулевыми столбиками
        seen.push(...heights());
        return 0;
      },
    });
    try {
      click($('t-quarter'));
    } finally {
      if (original) Object.defineProperty(HTMLElement.prototype, 'offsetHeight', original);
    }
    expect(seen.slice(-2)).toEqual(['0%', '0%']);
  });

  it('возврат к периоду с меньшим числом колонок убирает лишние', () => {
    click($('t-quarter'));
    click($('t-year'));
    expect(document.querySelectorAll('.col')).toHaveLength(2);
    expect(heights()).toEqual(['25%', '50%', '50%', '100%']);
  });

  it('вкладка, выбранная стрелками, тоже переключает диаграмму', () => {
    key($('t-year'), 'ArrowRight');
    expect(chartPeriod($('chart'))).toBe('quarter');
    expect(labels()).toEqual(['1', '2', '3']);
  });

  it('неизвестный период ничего не ломает и не шлёт события', () => {
    let changes = 0;
    $('chart').addEventListener('rose:chart:change', () => changes++);
    click($('t-nope'));
    expect(setChartPeriod($('chart'), 'nope')).toBe(false);
    expect(chartPeriod($('chart'))).toBe('year');
    expect(heights()).toEqual(['25%', '50%', '50%', '100%']);
    expect(changes).toBe(0);
  });

  it('шлёт rose:chart:change с периодом и предыдущим', () => {
    let detail: unknown;
    $('chart').addEventListener('rose:chart:change', (e) => (detail = (e as CustomEvent).detail));
    click($('t-quarter'));
    expect(detail).toEqual({ period: 'quarter', previous: 'year' });
  });
});
