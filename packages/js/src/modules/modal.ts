import { combine, delegate, emit, listen, resolveById, type Cleanup, type Root } from '../core/dom';

/**
 * Модальные окна на нативном <dialog>.
 *   [data-rose-modal-open="id"]   — открыть диалог с этим id
 *   [data-rose-modal-close]        — закрыть ближайший диалог (значение → dialog.returnValue)
 *   <dialog data-rose-static>      — не закрывать по клику на фон
 */
export function openModal(ref: string | HTMLDialogElement): HTMLDialogElement | null {
  const dialog = resolveById<HTMLDialogElement>(ref);
  if (!dialog || dialog.open) return dialog;
  if (!emit(dialog, 'modal:open', undefined, true)) return dialog;
  dialog.showModal();
  dialog.querySelector<HTMLElement>('[autofocus]')?.focus();
  return dialog;
}

export function closeModal(ref: string | HTMLDialogElement, returnValue?: string): void {
  const dialog = resolveById<HTMLDialogElement>(ref);
  if (!dialog?.open) return;
  dialog.close(returnValue);
}

function isOutside(dialog: HTMLDialogElement, event: MouseEvent): boolean {
  const rect = dialog.getBoundingClientRect();
  if (!rect.width && !rect.height) return false; // нет раскладки (тесты, display:none)
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

export function mountModal(root: Root): Cleanup {
  // Нажатие должно начаться на фоне, иначе выделение текста мышью «за край» закрывало бы окно.
  let pressedOnBackdrop: EventTarget | null = null;

  return combine([
    delegate(root, 'click', '[data-rose-modal-open]', (event, el) => {
      event.preventDefault();
      openModal(el.dataset.roseModalOpen ?? '');
    }),
    delegate(root, 'click', '[data-rose-modal-close]', (event, el) => {
      const dialog = el.closest('dialog');
      if (!dialog) return;
      event.preventDefault();
      closeModal(dialog, el.dataset.roseModalClose || undefined);
    }),
    listen(root, 'pointerdown', (event) => {
      pressedOnBackdrop = event.target instanceof HTMLDialogElement ? event.target : null;
    }),
    listen(root, 'click', (event) => {
      const dialog = event.target;
      if (!(dialog instanceof HTMLDialogElement) || !dialog.open) return;
      if (dialog.hasAttribute('data-rose-static') || pressedOnBackdrop !== dialog) return;
      if (isOutside(dialog, event as MouseEvent)) closeModal(dialog, 'dismiss');
    }),
    listen(
      root,
      'close',
      (event) => {
        if (event.target instanceof HTMLDialogElement) {
          emit(event.target, 'modal:close', { returnValue: event.target.returnValue });
        }
      },
      { capture: true },
    ),
  ]);
}
