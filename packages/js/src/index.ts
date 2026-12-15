import { combine, type Cleanup, type Root } from './core/dom';
import { mountDismiss } from './modules/dismiss';
import { mountDropdown } from './modules/dropdown';
import { mountModal } from './modules/modal';
import { mountSidebar } from './modules/sidebar';
import { mountTabs } from './modules/tabs';
import { mountTheme } from './modules/theme';

export type { Cleanup, Root } from './core/dom';
export * from './modules/theme';
export * from './modules/sidebar';
export * from './modules/dropdown';
export * from './modules/modal';
export * from './modules/tabs';
export * from './modules/dismiss';
export { headScript } from './head-script';

export const modules = {
  theme: mountTheme,
  sidebar: mountSidebar,
  dropdown: mountDropdown,
  modal: mountModal,
  tabs: mountTabs,
  dismiss: mountDismiss,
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
