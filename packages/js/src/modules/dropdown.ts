import { combine, emit, listen, type Cleanup, type Root } from '../core/dom';

const DROPDOWN = '[data-rose-dropdown]';
const TRIGGER = '[data-rose-dropdown-trigger]';
const MENU = '.dropdown-menu, [role="menu"]';
const ITEM = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], .dropdown-item';

const isOpen = (dropdown: HTMLElement) => dropdown.dataset.state === 'open';
/**
 * Панель с полями (фильтры и т. п.), а не меню пунктов: role="dialog". В ней клавиши работают
 * как в обычной форме (Tab и стрелки ходят по полям), а закрывается она Escape, кликом вне
 * или когда фокус уходит наружу.
 */
const isPanel = (menu: Element | null) => menu?.getAttribute('role') === 'dialog';
const FIELD = 'input, select, textarea, button, a[href]';
const triggerOf = (dropdown: HTMLElement) => dropdown.querySelector<HTMLElement>(TRIGGER);
const menuOf = (dropdown: HTMLElement) => dropdown.querySelector<HTMLElement>(MENU);

function itemsOf(dropdown: HTMLElement): HTMLElement[] {
  const menu = menuOf(dropdown);
  if (!menu) return [];
  return [...menu.querySelectorAll<HTMLElement>(isPanel(menu) ? FIELD : ITEM)].filter(
    (item) =>
      item.getAttribute('aria-disabled') !== 'true' && !(item as HTMLButtonElement).disabled,
  );
}

function openDropdowns(root: Root): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(`${DROPDOWN}[data-state="open"]`)];
}

const EDGE = 8;

/**
 * Меню не должно вылезать за край окна: на узком экране кнопка бывает у любого края, а выравнивание
 * (data-align) одно на все размеры. Если вылезает — сдвигаем по горизонтали, чтобы остаться в окне.
 */
function keepInView(dropdown: HTMLElement): void {
  const menu = menuOf(dropdown);
  if (!menu) return;
  menu.style.translate = '';
  // Анимация появления чуть «сжимает» меню (scale) к закреплённому краю, поэтому из rect берём
  // только его, а второй край достраиваем по настоящей ширине
  const box = menu.getBoundingClientRect();
  const left = menu.getAttribute('data-align') === 'end' ? box.right - menu.offsetWidth : box.left;
  const right = left + menu.offsetWidth;
  const edge = document.documentElement.clientWidth - EDGE;
  const shift = left < EDGE ? EDGE - left : right > edge ? edge - right : 0;
  if (shift) menu.style.translate = `${Math.round(shift)}px`;
}

export function openDropdown(dropdown: HTMLElement, focus: 'first' | 'last' | false = false): void {
  if (!isOpen(dropdown)) {
    if (!emit(dropdown, 'dropdown:open', undefined, true)) return;
    for (const other of openDropdowns(document)) {
      if (other !== dropdown && !other.contains(dropdown)) closeDropdown(other);
    }
    dropdown.dataset.state = 'open';
    triggerOf(dropdown)?.setAttribute('aria-expanded', 'true');
    keepInView(dropdown);
  }
  if (focus) {
    const items = itemsOf(dropdown);
    (focus === 'first' ? items[0] : items.at(-1))?.focus();
  }
}

export function closeDropdown(dropdown: HTMLElement, { restoreFocus = false } = {}): void {
  if (!isOpen(dropdown)) return;
  dropdown.dataset.state = 'closed';
  const trigger = triggerOf(dropdown);
  trigger?.setAttribute('aria-expanded', 'false');
  if (restoreFocus) trigger?.focus();
  emit(dropdown, 'dropdown:close');
}

export function toggleDropdown(dropdown: HTMLElement): void {
  if (isOpen(dropdown)) closeDropdown(dropdown);
  else openDropdown(dropdown);
}

function moveFocus(dropdown: HTMLElement, step: 1 | -1 | 'first' | 'last'): void {
  const items = itemsOf(dropdown);
  if (!items.length) return;
  let next: number;
  if (step === 'first') next = 0;
  else if (step === 'last') next = items.length - 1;
  else {
    const current = items.indexOf(document.activeElement as HTMLElement);
    next = (current + step + items.length) % items.length;
  }
  items[next]?.focus();
}

export function mountDropdown(root: Root): Cleanup {
  // Начальная ARIA-разметка
  for (const dropdown of root.querySelectorAll<HTMLElement>(DROPDOWN)) {
    const trigger = triggerOf(dropdown);
    if (trigger && !trigger.hasAttribute('aria-expanded')) {
      trigger.setAttribute('aria-expanded', String(isOpen(dropdown)));
    }
    if (trigger && !trigger.hasAttribute('aria-haspopup'))
      trigger.setAttribute('aria-haspopup', isPanel(menuOf(dropdown)) ? 'dialog' : 'menu');
  }

  const onClick = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    // Клик вне — закрыть все открытые меню, не содержащие цель.
    for (const dropdown of openDropdowns(root)) {
      if (!dropdown.contains(target)) closeDropdown(dropdown);
    }

    const dropdown = target.closest<HTMLElement>(DROPDOWN);
    if (!dropdown || !root.contains(dropdown)) return;

    const trigger = target.closest<HTMLElement>(TRIGGER);
    if (trigger && triggerOf(dropdown) === trigger) {
      event.preventDefault();
      toggleDropdown(dropdown);
      return;
    }

    const item = target.closest<HTMLElement>(ITEM);
    if (item && isOpen(dropdown) && !item.closest('[data-rose-keep-open]')) {
      closeDropdown(dropdown, { restoreFocus: true });
    }
  };

  const onKeydown = (event: Event) => {
    const e = event as KeyboardEvent;
    const target = e.target;
    if (!(target instanceof Element)) return;
    const dropdown = target.closest<HTMLElement>(DROPDOWN);

    if (e.key === 'Escape') {
      const open = dropdown && isOpen(dropdown) ? dropdown : openDropdowns(root).at(-1);
      if (open) {
        e.preventDefault();
        closeDropdown(open, { restoreFocus: true });
      }
      return;
    }

    if (!dropdown || !root.contains(dropdown)) return;
    const onTrigger = target.closest(TRIGGER) === triggerOf(dropdown);
    const menu = target.closest(MENU);
    const inMenu = !!menu && !isPanel(menu);

    if (onTrigger && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      openDropdown(dropdown, e.key === 'ArrowDown' ? 'first' : 'last');
      return;
    }

    if (inMenu && isOpen(dropdown)) {
      const keys: Record<string, 1 | -1 | 'first' | 'last'> = {
        ArrowDown: 1,
        ArrowUp: -1,
        Home: 'first',
        End: 'last',
      };
      const step = keys[e.key];
      if (step !== undefined) {
        e.preventDefault();
        moveFocus(dropdown, step);
      } else if (e.key === 'Tab') {
        closeDropdown(dropdown);
      }
    }
  };

  // Фокус ушёл из панели с полями (Tab, Shift+Tab) — закрываем; клики вне закрывает onClick
  const onFocusout = (event: Event) => {
    const { target, relatedTarget } = event as FocusEvent;
    if (!(target instanceof Element) || !(relatedTarget instanceof Node)) return;
    const dropdown = target.closest<HTMLElement>(DROPDOWN);
    if (!dropdown || !root.contains(dropdown) || !isOpen(dropdown)) return;
    if (isPanel(menuOf(dropdown)) && !dropdown.contains(relatedTarget)) closeDropdown(dropdown);
  };

  return combine([
    listen(root, 'click', onClick),
    listen(root, 'keydown', onKeydown),
    listen(root, 'focusout', onFocusout),
  ]);
}
