/**
 * Страница «Счёт»: то, что относится к самой странице, а не к библиотеке.
 * «Все события» разворачивает историю на месте: в разметке она уже лежит целиком,
 * а старые записи помечены hidden и data-history-more — кнопка просто их показывает.
 *   <button data-history-toggle="Свернуть" aria-controls="id списка" aria-expanded="false">Все события</button>
 * Подпись кнопки в раскрытом состоянии — значение атрибута; исходная возвращается при сворачивании.
 * Статус для скринридеров — в ближайшей к кнопке секции, в элементе [data-history-status].
 */

function setupHistory(button: HTMLButtonElement): void {
  const list = document.getElementById(button.getAttribute('aria-controls') ?? '');
  if (!list) return;
  const more = Array.from(list.querySelectorAll<HTMLElement>('[data-history-more]'));
  if (more.length === 0) {
    button.hidden = true;
    return;
  }
  const collapsedLabel = button.textContent?.trim() ?? '';
  const expandedLabel = button.dataset.historyToggle || 'Свернуть';
  const status = button.closest('section')?.querySelector<HTMLElement>('[data-history-status]');

  button.addEventListener('click', () => {
    const expand = button.getAttribute('aria-expanded') !== 'true';
    for (const item of more) item.hidden = !expand;
    button.setAttribute('aria-expanded', String(expand));
    button.textContent = expand ? expandedLabel : collapsedLabel;
    if (status) {
      status.textContent = expand
        ? `Показана вся история: событий — ${list.children.length}`
        : 'История свёрнута до ключевых событий';
    }
  });
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-history-toggle]')) {
  setupHistory(button);
}
