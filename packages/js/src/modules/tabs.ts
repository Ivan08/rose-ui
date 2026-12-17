import { combine, delegate, emit, type Cleanup, type Root } from '../core/dom';

const TABS = '[data-rose-tabs]';
const TAB = '[role="tab"]';

function tabsOf(list: Element): HTMLElement[] {
  return [...list.querySelectorAll<HTMLElement>(TAB)].filter(
    (tab) => tab.closest('[role="tablist"]') === list,
  );
}

function panelOf(tab: HTMLElement): HTMLElement | null {
  const id = tab.getAttribute('aria-controls');
  return id ? document.getElementById(id) : null;
}

export function selectTab(tab: HTMLElement, { focus = false } = {}): void {
  const list = tab.closest('[role="tablist"]');
  if (!list || (tab as HTMLButtonElement).disabled) return;
  const previous = tabsOf(list).find((t) => t.getAttribute('aria-selected') === 'true');

  for (const t of tabsOf(list)) {
    const selected = t === tab;
    t.setAttribute('aria-selected', String(selected));
    t.tabIndex = selected ? 0 : -1;
    const panel = panelOf(t);
    if (panel) panel.hidden = !selected;
  }
  if (focus) tab.focus();
  if (previous !== tab) emit(tab, 'tabs:change', { tab, panel: panelOf(tab), previous });
}

/** Вкладка, на которую указывает якорь адреса: #id вкладки или #id её панели. */
function tabFromHash(tabs: HTMLElement[]): HTMLElement | undefined {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return undefined;
  return tabs.find(
    (t) =>
      !(t as HTMLButtonElement).disabled && (t.id === id || t.getAttribute('aria-controls') === id),
  );
}

/** Приводит табы к корректному начальному состоянию (tabindex, hidden, aria-*). */
export function initTabs(container: Root): void {
  for (const group of container.querySelectorAll<HTMLElement>(TABS)) {
    for (const list of group.querySelectorAll('[role="tablist"]')) {
      const tabs = tabsOf(list);
      for (const tab of tabs) {
        const panel = panelOf(tab);
        if (panel && tab.id && !panel.hasAttribute('aria-labelledby')) {
          panel.setAttribute('aria-labelledby', tab.id);
        }
        if (panel && !panel.hasAttribute('tabindex')) panel.tabIndex = 0;
      }
      const selected =
        tabFromHash(tabs) ??
        tabs.find((t) => t.getAttribute('aria-selected') === 'true') ??
        tabs.find((t) => !(t as HTMLButtonElement).disabled);
      if (selected) selectTab(selected);
    }
  }
}

export function mountTabs(root: Root): Cleanup {
  initTabs(root);

  // Ссылка вида /settings.html#panel-billing открывает нужную вкладку — и при загрузке, и при переходе по якорю
  const onHash = () => {
    for (const list of root.querySelectorAll(`${TABS} [role="tablist"]`)) {
      const tab = tabFromHash(tabsOf(list));
      if (tab) selectTab(tab);
    }
  };
  addEventListener('hashchange', onHash);

  return combine([
    () => removeEventListener('hashchange', onHash),
    delegate(root, 'click', `${TABS} ${TAB}`, (_event, tab) => selectTab(tab)),
    delegate(root, 'keydown', `${TABS} ${TAB}`, (event, tab) => {
      const list = tab.closest('[role="tablist"]');
      if (!list) return;
      const vertical = list.getAttribute('aria-orientation') === 'vertical';
      const tabs = tabsOf(list).filter((t) => !(t as HTMLButtonElement).disabled);
      const index = tabs.indexOf(tab);
      const prev = vertical ? 'ArrowUp' : 'ArrowLeft';
      const next = vertical ? 'ArrowDown' : 'ArrowRight';

      let target: HTMLElement | undefined;
      if (event.key === next) target = tabs[(index + 1) % tabs.length];
      else if (event.key === prev) target = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (event.key === 'Home') target = tabs[0];
      else if (event.key === 'End') target = tabs.at(-1);
      if (!target) return;

      event.preventDefault();
      selectTab(target, { focus: true });
    }),
  ]);
}
