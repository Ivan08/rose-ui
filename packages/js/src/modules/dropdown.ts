import { combine, emit, listen, type Cleanup, type Root } from '../core/dom';

const DROPDOWN = '[data-rose-dropdown]';
const TRIGGER = '[data-rose-dropdown-trigger]';
const MENU = '.dropdown-menu, [role="menu"]';
const ITEM = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], .dropdown-item';

const isOpen = (dropdown: HTMLElement) => dropdown.dataset.state === 'open';
const triggerOf = (dropdown: HTMLElement) => dropdown.querySelector<HTMLElement>(TRIGGER);
const menuOf = (dropdown: HTMLElement) => dropdown.querySelector<HTMLElement>(MENU);

function itemsOf(dropdown: HTMLElement): HTMLElement[] {
  const menu = menuOf(dropdown);
  if (!menu) return [];
  return [...menu.querySelectorAll<HTMLElement>(ITEM)].filter(
    (item) =>
      item.getAttribute('aria-disabled') !== 'true' && !(item as HTMLButtonElement).disabled,
  );
}

function openDropdowns(root: Root): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(`${DROPDOWN}[data-state="open"]`)];
}

export function openDropdown(dropdown: HTMLElement, focus: 'first' | 'last' | false = false): void {
  if (!isOpen(dropdown)) {
    if (!emit(dropdown, 'dropdown:open', undefined, true)) return;
    for (const other of openDropdowns(document)) {
      if (other !== dropdown && !other.contains(dropdown)) closeDropdown(other);
    }
    dropdown.dataset.state = 'open';
    triggerOf(dropdown)?.setAttribute('aria-expanded', 'true');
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
      trigger.setAttribute('aria-haspopup', 'menu');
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
    const inMenu = !!target.closest(MENU);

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

  return combine([listen(root, 'click', onClick), listen(root, 'keydown', onKeydown)]);
}
