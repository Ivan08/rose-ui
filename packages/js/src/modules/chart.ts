import { combine, delegate, emit, listen, type Cleanup, type Root } from '../core/dom';

const CHART = '[data-rose-chart]';
const PLOT = '[data-rose-chart-plot]';
const BAR = '[data-rose-chart-bar]';
const LABEL = '[data-rose-chart-label]';
const FIELD = '[data-rose-chart-field]';
const PERIOD = '[data-rose-chart-period]';

export interface ChartPeriod {
  /** Подписи колонок. Сколько подписей — столько колонок; недостающие добавляются, лишние убираются. */
  labels: string[];
  /** series[i][j] — значение i-го столбика (в порядке [data-rose-chart-bar]) в j-й колонке. */
  series: number[][];
  /** Значение, которому соответствует вся высота диаграммы. По умолчанию — наибольшее в периоде. */
  max?: number;
  /** Описание диаграммы для скринридера — aria-label на [data-rose-chart-plot]. */
  label?: string;
  /** Тексты для [data-rose-chart-field="имя"]: заголовок, итоги, динамика. */
  fields?: Record<string, string>;
}

export interface ChartData {
  /** Названия рядов — для подсказки над столбиком. */
  names?: string[];
  /** Единица значений в подсказке («тыс. ₽»). */
  unit?: string;
  periods: Record<string, ChartPeriod>;
}

const cache = new WeakMap<HTMLElement, ChartData | null>();

function dataOf(chart: HTMLElement): ChartData | null {
  if (cache.has(chart)) return cache.get(chart) ?? null;
  let data: ChartData | null = null;
  const source = chart.querySelector('script[data-rose-chart-data]');
  try {
    data = JSON.parse(source?.textContent ?? '') as ChartData;
  } catch {
    data = null;
  }
  cache.set(chart, data);
  return data;
}

export function chartPeriod(chart: HTMLElement): string | undefined {
  return chart.dataset.period;
}

/** Подсказки над столбиками: «Янв, 2026: 1 134 тыс. ₽». */
function titleBars(plot: HTMLElement, data: ChartData, period: ChartPeriod): void {
  const number = new Intl.NumberFormat(document.documentElement.lang || 'ru');
  [...plot.children].forEach((column, index) => {
    const label = period.labels[index] ?? '';
    column.querySelectorAll<HTMLElement>(BAR).forEach((bar, row) => {
      const name = data.names?.[row];
      const value = number.format(period.series[row]?.[index] ?? 0);
      bar.title = `${[label, name].filter(Boolean).join(', ')}: ${value}${
        data.unit ? ` ${data.unit}` : ''
      }`;
    });
  });
}

/**
 * Переключает диаграмму на данные другого периода: высота столбиков меняется плавно
 * (transition у столбиков — в разметке, `motion-reduce:transition-none` отключает анимацию),
 * подписи и числа в [data-rose-chart-field] обновляются. Возвращает false для неизвестного периода.
 */
export function setChartPeriod(chart: HTMLElement, period: string): boolean {
  const data = dataOf(chart);
  const next = data?.periods[period];
  const plot = chart.querySelector<HTMLElement>(PLOT);
  if (!data || !next || !plot) return false;
  const previous = chart.dataset.period;
  if (previous === period) return true;

  // Колонок нужно ровно столько, сколько подписей. Новые копируют первую — вместе с её классами.
  const columns = [...plot.children] as HTMLElement[];
  const template = columns[0]?.cloneNode(true) as HTMLElement | undefined;
  while (columns.length > next.labels.length) columns.pop()!.remove();
  while (template && columns.length < next.labels.length) {
    const column = template.cloneNode(true) as HTMLElement;
    for (const bar of column.querySelectorAll<HTMLElement>(BAR)) bar.style.height = '0%';
    plot.append(column);
    columns.push(column);
  }
  void plot.offsetHeight; // зафиксировать нулевую высоту новых столбиков — иначе они не «вырастут»

  const max = next.max ?? Math.max(...next.series.flat(), 1);
  columns.forEach((column, index) => {
    const caption = column.querySelector<HTMLElement>(LABEL);
    if (caption) caption.textContent = next.labels[index] ?? '';
    column.querySelectorAll<HTMLElement>(BAR).forEach((bar, row) => {
      const value = next.series[row]?.[index] ?? 0;
      bar.style.height = `${Math.min(100, Math.max(0, (value / max) * 100))}%`;
    });
  });
  titleBars(plot, data, next);

  if (next.label) plot.setAttribute('aria-label', next.label);
  for (const field of chart.querySelectorAll<HTMLElement>(FIELD)) {
    const text = next.fields?.[field.dataset.roseChartField ?? ''];
    if (text !== undefined) field.textContent = text;
  }
  chart.dataset.period = period;
  emit(chart, 'chart:change', { period, previous });
  return true;
}

function selectedPeriod(chart: HTMLElement): string | undefined {
  const tab = chart.querySelector<HTMLElement>(
    `${PERIOD}[aria-selected="true"], ${PERIOD}[aria-pressed="true"]`,
  );
  return tab?.dataset.roseChartPeriod;
}

/** Согласует диаграмму с выбранной вкладкой (например, выбранной по якорю адреса до монтирования). */
export function initChart(container: Root): void {
  for (const chart of container.querySelectorAll<HTMLElement>(CHART)) {
    const selected = selectedPeriod(chart);
    if (!selected) continue;
    if (chart.dataset.period) setChartPeriod(chart, selected);
    else chart.dataset.period = selected; // разметка уже нарисована для выбранного периода
    // Столбики в разметке без подсказок: достаточно подставить их для текущего периода
    const data = dataOf(chart);
    const current = data?.periods[chart.dataset.period ?? ''];
    const plot = chart.querySelector<HTMLElement>(PLOT);
    if (data && current && plot) titleBars(plot, data, current);
  }
}

/**
 * Столбчатая диаграмма с переключателем периода.
 *
 *   <div data-rose-chart data-period="year">
 *     <p data-rose-chart-field="title">2026 год</p>
 *     <div data-rose-tabs><div role="tablist">
 *       <button role="tab" data-rose-chart-period="year" aria-selected="true">Год</button>
 *       <button role="tab" data-rose-chart-period="quarter">Квартал</button>
 *     </div></div>
 *     <div data-rose-chart-plot role="img" aria-label="…">
 *       <div> <div><div data-rose-chart-bar style="height: 42%"></div></div> <span data-rose-chart-label>Янв</span> </div>
 *       …колонки…
 *     </div>
 *     <script type="application/json" data-rose-chart-data>
 *       {"names":["2026"],"unit":"тыс. ₽","periods":{"year":{"labels":["Янв"],"series":[[1134]],"max":2700}}}
 *     </script>
 *   </div>
 *
 * Клик по [data-rose-chart-period] (или выбор вкладки с клавиатуры) подставляет данные периода из
 * JSON: колонки добавляются или убираются (первая служит образцом), столбики плавно меняют высоту.
 * Событие rose:chart:change, detail: { period, previous }.
 */
export function mountChart(root: Root): Cleanup {
  initChart(root);

  const apply = (control: HTMLElement) => {
    const chart = control.closest<HTMLElement>(CHART);
    const period = control.dataset.roseChartPeriod;
    if (chart && period) setChartPeriod(chart, period);
  };

  return combine([
    delegate(root, 'click', PERIOD, (_event, control) => apply(control)),
    // Вкладки переключаются и стрелками — без клика
    listen(root, 'rose:tabs:change', (event) => {
      const tab = (event as CustomEvent<{ tab?: HTMLElement }>).detail?.tab;
      if (tab?.matches(PERIOD)) apply(tab);
    }),
  ]);
}
