/**
 * Страницы ошибок (400 … 504, offline, unsupported): только две кнопки с поведением.
 *
 *   [data-error-back]   — «Назад»: на прошлую страницу; если истории нет (открыли сразу по ссылке) — на главную
 *   [data-error-reload] — «Повторить»: перезагрузить страницу
 */
import { site } from '../base';

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest('[data-error-reload]')) location.reload();
  else if (target?.closest('[data-error-back]')) {
    // Пришли с этого же сайта — возвращаемся; иначе (новая вкладка, внешняя ссылка) — на главную
    const fromHere = document.referrer && new URL(document.referrer).origin === location.origin;
    if (fromHere && history.length > 1) history.back();
    else location.href = site('index.html');
  }
});
