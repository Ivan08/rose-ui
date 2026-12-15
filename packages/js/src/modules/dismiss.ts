import { delegate, emit, type Cleanup, type Root } from '../core/dom';

/**
 * Закрываемые блоки (алерты, баннеры, карточки).
 *   <div data-rose-dismissible> … <button data-rose-dismiss>×</button></div>
 *   <button data-rose-dismiss="#banner">Скрыть</button>  — цель по селектору
 * Событие rose:dismiss можно отменить через preventDefault().
 * data-rose-dismiss-mode="hide" — скрыть (hidden) вместо удаления из DOM.
 */
export function dismiss(target: HTMLElement): boolean {
  if (!emit(target, 'dismiss', undefined, true)) return false;
  if (target.dataset.roseDismissMode === 'hide') target.hidden = true;
  else target.remove();
  return true;
}

export function mountDismiss(root: Root): Cleanup {
  return delegate(root, 'click', '[data-rose-dismiss]', (event, el) => {
    const selector = el.dataset.roseDismiss;
    const target = selector
      ? document.querySelector<HTMLElement>(selector)
      : el.closest<HTMLElement>('[data-rose-dismissible]');
    if (!target) return;
    event.preventDefault();
    dismiss(target);
  });
}
