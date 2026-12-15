import { combine, delegate, emit, type Cleanup, type Root } from '../core/dom';

const REMOVE_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>';

/**
 * Поле с чипами: <div class="chip-input" data-rose-chips="tags"> <span class="chip">…</span> <input> </div>
 * Enter или запятая добавляют чип, Backspace в пустом поле убирает последний,
 * кнопка .chip-remove убирает свой чип. Значение атрибута — имя скрытых полей формы.
 */
export function addChip(container: HTMLElement, label: string): HTMLElement | null {
  const text = label.trim();
  if (!text) return null;
  const existing = [...container.querySelectorAll<HTMLElement>('.chip')].map((c) =>
    c.dataset.value?.toLowerCase(),
  );
  if (existing.includes(text.toLowerCase())) return null;

  const chip = document.createElement('span');
  chip.className = 'chip';
  chip.dataset.value = text;
  chip.append(text);
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'chip-remove';
  remove.setAttribute('aria-label', `Убрать «${text}»`);
  remove.innerHTML = REMOVE_ICON;
  chip.append(remove);
  const name = container.dataset.roseChips;
  if (name) {
    const hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.name = name;
    hidden.value = text;
    chip.append(hidden);
  }
  container.insertBefore(chip, container.querySelector('input:not([type="hidden"])'));
  emit(container, 'chips:change', { added: text });
  return chip;
}

export function removeChip(chip: HTMLElement): void {
  const container = chip.closest<HTMLElement>('[data-rose-chips]');
  const value = chip.dataset.value ?? chip.textContent?.trim();
  chip.remove();
  if (container) emit(container, 'chips:change', { removed: value });
}

export function mountChips(root: Root): Cleanup {
  return combine([
    delegate(root, 'keydown', '[data-rose-chips] input', (event, input) => {
      const field = input as HTMLInputElement;
      const container = field.closest<HTMLElement>('[data-rose-chips]')!;
      if ((event.key === 'Enter' || event.key === ',') && !event.isComposing) {
        event.preventDefault();
        if (addChip(container, field.value)) field.value = '';
      } else if (event.key === 'Backspace' && field.value === '') {
        const chips = container.querySelectorAll<HTMLElement>('.chip');
        const last = chips[chips.length - 1];
        if (last) removeChip(last);
      }
    }),
    delegate(root, 'click', '.chip-remove', (event, button) => {
      const chip = button.closest<HTMLElement>('.chip');
      if (!chip || button.hasAttribute('data-rose-dismiss')) return;
      event.preventDefault();
      const container = chip.closest<HTMLElement>('[data-rose-chips]');
      removeChip(chip);
      container?.querySelector<HTMLInputElement>('input:not([type="hidden"])')?.focus();
    }),
    delegate(root, 'click', '[data-rose-chips]', (event, container) => {
      if (event.target === container)
        container.querySelector<HTMLInputElement>('input:not([type="hidden"])')?.focus();
    }),
  ]);
}
