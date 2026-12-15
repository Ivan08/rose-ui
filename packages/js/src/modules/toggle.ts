import { delegate, emit, type Cleanup, type Root } from '../core/dom';

/**
 * Группа переключателей: <div class="btn-group" data-rose-toggle> <button aria-pressed>…</button> </div>
 * Клик выбирает одну кнопку (aria-pressed="true"), остальные снимаются.
 * data-rose-toggle="multiple" — каждая кнопка переключается независимо.
 * Событие rose:toggle:change, detail: { value, pressed } (value — data-value или текст кнопки).
 */
export function mountToggle(root: Root): Cleanup {
  return delegate(root, 'click', '[data-rose-toggle] > button', (_event, button) => {
    const group = button.parentElement!;
    if (button.matches(':disabled')) return;
    const multiple = group.dataset.roseToggle === 'multiple';
    const pressed = multiple ? button.getAttribute('aria-pressed') !== 'true' : true;
    if (!multiple) {
      for (const other of group.querySelectorAll(':scope > button')) {
        other.setAttribute('aria-pressed', String(other === button));
      }
    } else {
      button.setAttribute('aria-pressed', String(pressed));
    }
    emit(group, 'toggle:change', {
      value: button.dataset.value ?? button.textContent?.trim(),
      pressed,
    });
  });
}
