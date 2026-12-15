import { combine, delegate, listen, type Cleanup, type Root } from '../core/dom';
import { openModal } from './modal';

const DIALOG = 'dialog[data-rose-command]';
const ITEM = '.command-item';

const itemsOf = (dialog: HTMLElement) =>
  [...dialog.querySelectorAll<HTMLElement>(ITEM)].filter((item) => !item.hidden);

function select(dialog: HTMLElement, item: HTMLElement | undefined): void {
  for (const el of dialog.querySelectorAll(ITEM)) el.setAttribute('aria-selected', 'false');
  if (!item) return;
  item.setAttribute('aria-selected', 'true');
  item.scrollIntoView?.({ block: 'nearest' });
  dialog.querySelector('.command-input')?.setAttribute('aria-activedescendant', item.id);
}

/** Фильтрует пункты по тексту и data-keywords, скрывает пустые группы. */
export function filterCommand(dialog: HTMLElement, query: string): number {
  const q = query.trim().toLowerCase();
  const list = dialog.querySelector('.command-list');
  let visible = 0;
  let group: HTMLElement | null = null;
  let groupVisible = 0;
  const closeGroup = () => {
    if (group) group.hidden = groupVisible === 0;
  };

  for (const child of list?.children ?? []) {
    const el = child as HTMLElement;
    if (el.classList.contains('command-group')) {
      closeGroup();
      group = el;
      groupVisible = 0;
    } else if (el.matches(ITEM)) {
      const haystack = `${el.textContent ?? ''} ${el.dataset.keywords ?? ''}`.toLowerCase();
      el.hidden = q !== '' && !haystack.includes(q);
      if (!el.hidden) {
        visible++;
        groupVisible++;
      }
    }
  }
  closeGroup();

  const empty = dialog.querySelector<HTMLElement>('.command-empty');
  if (empty) empty.hidden = visible > 0;
  select(dialog, itemsOf(dialog)[0]);
  return visible;
}

function reset(dialog: HTMLElement): void {
  const input = dialog.querySelector<HTMLInputElement>('.command-input');
  if (input) input.value = '';
  dialog.querySelectorAll<HTMLElement>(ITEM).forEach((item, i) => {
    if (!item.id) item.id = `rose-command-${i}`;
  });
  filterCommand(dialog, '');
  queueMicrotask(() => input?.focus());
}

export function openCommand(dialog?: HTMLDialogElement | null): void {
  const target = dialog ?? document.querySelector<HTMLDialogElement>(DIALOG);
  if (!target) return;
  if (!target.open) openModal(target);
}

export function mountCommand(root: Root): Cleanup {
  return combine([
    // Ctrl/⌘ + K — открыть палитру
    listen(root, 'keydown', (event) => {
      const e = event as KeyboardEvent;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        const dialog = document.querySelector<HTMLDialogElement>(DIALOG);
        if (!dialog) return;
        e.preventDefault();
        if (dialog.open) dialog.close();
        else openCommand(dialog);
      }
    }),
    // Сброс при каждом открытии (в том числе через data-rose-modal-open)
    listen(root, 'rose:modal:open', (event) => {
      const dialog = event.target;
      if (dialog instanceof HTMLDialogElement && dialog.matches(DIALOG)) reset(dialog);
    }),
    delegate(root, 'input', `${DIALOG} .command-input`, (_event, input) => {
      const dialog = input.closest<HTMLElement>(DIALOG);
      if (dialog) filterCommand(dialog, (input as HTMLInputElement).value);
    }),
    delegate(root, 'keydown', DIALOG, (event, dialog) => {
      const items = itemsOf(dialog);
      const current = items.findIndex((i) => i.getAttribute('aria-selected') === 'true');
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        select(dialog, items[(current + step + items.length) % items.length]);
      } else if (event.key === 'Enter' && current >= 0) {
        event.preventDefault();
        items[current]?.click();
      }
    }),
    delegate(root, 'pointermove', `${DIALOG} ${ITEM}`, (_event, item) => {
      const dialog = item.closest<HTMLElement>(DIALOG);
      if (dialog && item.getAttribute('aria-selected') !== 'true') select(dialog, item);
    }),
    delegate(root, 'click', `${DIALOG} ${ITEM}`, (_event, item) => {
      item.closest<HTMLDialogElement>('dialog')?.close('command');
    }),
  ]);
}
