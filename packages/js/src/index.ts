import { combine, type Cleanup, type Root } from './core/dom';
import { mountDismiss } from './modules/dismiss';
import { mountDropdown } from './modules/dropdown';
import { mountModal } from './modules/modal';
import { mountSidebar } from './modules/sidebar';
import { mountTabs } from './modules/tabs';
import { mountTheme } from './modules/theme';
import { mountToast } from './modules/toast';
import { mountCommand } from './modules/command';
import { mountRange } from './modules/range';
import { mountChips } from './modules/chips';
import { mountDropzone } from './modules/dropzone';
import { mountToggle } from './modules/toggle';
import { mountCalendar } from './modules/calendar';
import { mountTable } from './modules/table';
import { mountColumns } from './modules/columns';
import { mountStyle } from './modules/style';
import { mountScrollspy } from './modules/scrollspy';
import { mountChat } from './modules/chat';
import { mountChart } from './modules/chart';
import { mountKanban } from './modules/kanban';
import { mountCopy } from './modules/copy';

export type { Cleanup, Root } from './core/dom';
export * from './modules/theme';
export * from './modules/sidebar';
export * from './modules/dropdown';
export * from './modules/modal';
export * from './modules/tabs';
export * from './modules/dismiss';
export * from './modules/toast';
export * from './modules/command';
export * from './modules/range';
export * from './modules/chips';
export * from './modules/dropzone';
export * from './modules/toggle';
export * from './modules/calendar';
export * from './modules/table';
export * from './modules/columns';
export * from './modules/style';
export * from './modules/scrollspy';
export * from './modules/chat';
export * from './modules/chart';
export * from './modules/kanban';
export * from './modules/copy';
export { headScript } from './head-script';

export const modules = {
  theme: mountTheme,
  style: mountStyle,
  sidebar: mountSidebar,
  dropdown: mountDropdown,
  modal: mountModal,
  tabs: mountTabs,
  dismiss: mountDismiss,
  toast: mountToast,
  command: mountCommand,
  range: mountRange,
  chips: mountChips,
  dropzone: mountDropzone,
  toggle: mountToggle,
  calendar: mountCalendar,
  chat: mountChat,
  chart: mountChart,
  table: mountTable,
  columns: mountColumns,
  kanban: mountKanban,
  scrollspy: mountScrollspy,
  copy: mountCopy,
} satisfies Record<string, (root: Root) => Cleanup>;

export type ModuleName = keyof typeof modules;

export interface RoseOptions {
  /** Корень для делегирования событий. По умолчанию — document. */
  root?: Root;
  /** Отключить отдельные модули: { tabs: false }. */
  modules?: Partial<Record<ModuleName, boolean>>;
}

const mounted = new WeakMap<Root, Cleanup>();

/**
 * Подключает поведения компонентов. Идемпотентно: повторный вызов для того же
 * корня возвращает уже существующую функцию очистки.
 */
export function initRose(options: RoseOptions = {}): Cleanup {
  const root = options.root ?? document;
  const existing = mounted.get(root);
  if (existing) return existing;

  const cleanups = (Object.keys(modules) as ModuleName[])
    .filter((name) => options.modules?.[name] !== false)
    .map((name) => modules[name](root));

  const destroy = combine([...cleanups, () => mounted.delete(root)]);
  mounted.set(root, destroy);
  return destroy;
}
