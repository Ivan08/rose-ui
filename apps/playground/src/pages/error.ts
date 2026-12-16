/**
 * Страницы ошибок (400 … 504, offline, unsupported) и каталог errors.html: то, что относится
 * к самим страницам, а не к библиотеке. Всё делегировано на document и работает по атрибутам.
 *
 *   [data-error-back]              — «Назад»: на прошлую страницу; если истории нет (страницу открыли
 *                                    сразу по ссылке) — на главную
 *   [data-error-reload]            — «Повторить»: перезагрузить страницу
 *   [data-error-copy="#id|текст"]  — копирует текст элемента (или сам атрибут) и показывает тост;
 *                                    подпись кнопки — в <span> внутри, на 2 секунды становится «Скопировано»
 *   [data-error-copy-url]          — то же для адреса текущей страницы
 *   form[data-toast='{…}']         — после успешной отправки показывает тост из JSON и очищает форму
 *   form[data-error-search]        — поиск на 404: открывает палитру команд с введённым запросом
 *   form[data-error-subscribe]     — подписка на уведомление (503): тост, форма заменяется
 *                                    блоком [data-subscribe-done] с адресом в [data-subscribe-email]
 *   [data-error-timer="секунды"]   — живой обратный отсчёт. Внутри: [data-timer-value] (цифры),
 *                                    [data-timer-bar] (прогресс), [data-timer-note] (aria-live),
 *                                    [data-timer-end] (время окончания). По завершении на блоке
 *                                    data-state="done", в заметке — data-done-text, а кнопки
 *                                    [data-timer-gate] на странице перестают быть disabled
 *   [data-error-offline]           — «Нет подключения»: слушает online/offline. Элементы с
 *                                    data-when="offline|online" видны только в своём состоянии;
 *                                    [data-offline-check] проверяет сеть, [data-offline-demo] показывает возврат связи
 *   [data-error-browser]           — подставляет название и версию браузера пользователя
 */
import { openCommand, toast } from '@rose-ui/js';

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Буфер недоступен (страница по http, старый браузер): копируем через скрытое поле
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

/** Копирует текст и отвечает пользователю: подпись кнопки и тост. */
async function copyWithFeedback(button: HTMLElement, text: string, what: string): Promise<void> {
  const ok = await copyText(text);
  if (!ok) {
    toast({
      title: 'Не удалось скопировать',
      text: 'Выделите текст и скопируйте вручную',
      tone: 'danger',
    });
    return;
  }
  toast({ title: `${what} скопирован`, text, tone: 'success', timeout: 3000 });
  const label = button.querySelector('span');
  if (!label) return;
  const before = label.dataset.before ?? label.textContent ?? '';
  label.dataset.before = before;
  label.textContent = 'Скопировано';
  setTimeout(() => (label.textContent = before), 2000);
}

function goBack(): void {
  if (history.length > 1) history.back();
  else location.href = '/index.html';
}

/** Цифры отсчёта: 0:30, 12:05, 1:24:00. */
function formatTime(total: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function mountTimer(root: HTMLElement): void {
  const total = Number(root.dataset.errorTimer) || 0;
  const endsAt = Date.now() + total * 1000;
  const value = root.querySelector<HTMLElement>('[data-timer-value]');
  const bar = root.querySelector<HTMLElement>('[data-timer-bar]');
  const note = root.querySelector<HTMLElement>('[data-timer-note]');
  const end = root.querySelector<HTMLElement>('[data-timer-end]');
  if (end)
    end.textContent = new Date(endsAt).toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });

  const tick = () => {
    const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    if (value) value.textContent = formatTime(left);
    bar?.style.setProperty('--value', `${total ? 100 - (left / total) * 100 : 100}%`);
    if (left > 0) return;
    clearInterval(timer);
    root.dataset.state = 'done';
    if (note && root.dataset.doneText) note.textContent = root.dataset.doneText;
    for (const gate of document.querySelectorAll<HTMLButtonElement>('[data-timer-gate]'))
      gate.disabled = false;
  };
  const timer = setInterval(tick, 250);
  tick();
}

function mountOffline(root: HTMLElement): void {
  const show = (online: boolean) => {
    root.dataset.state = online ? 'online' : 'offline';
    for (const el of document.querySelectorAll<HTMLElement>('[data-when]')) {
      el.hidden = el.dataset.when !== root.dataset.state;
    }
  };
  const restored = () => {
    show(true);
    toast({
      title: 'Связь восстановлена',
      text: 'Страницу можно обновить',
      tone: 'success',
      action: { label: 'Обновить', onClick: () => location.reload() },
    });
  };

  addEventListener('online', restored);
  addEventListener('offline', () => show(false));

  // Страницу «Нет подключения» показывают именно без сети, поэтому начинаем с офлайна,
  // а проверку и возврат связи отдаём пользователю и событиям браузера
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const check = target?.closest<HTMLButtonElement>('[data-offline-check]');
    if (target?.closest('[data-offline-demo]')) {
      restored();
    } else if (check) {
      check.setAttribute('aria-busy', 'true');
      check.disabled = true;
      setTimeout(() => {
        check.removeAttribute('aria-busy');
        check.disabled = false;
        if (navigator.onLine) restored();
        else
          toast({
            title: 'Связи по-прежнему нет',
            text: 'Проверьте Wi-Fi или кабель и попробуйте ещё раз',
            tone: 'warning',
          });
      }, 700);
    }
  });
}

/** «Google Chrome 120», «Mozilla Firefox 121», … */
function browserName(ua: string): string {
  const rules: [RegExp, string][] = [
    [/Edg\/(\d+)/, 'Microsoft Edge'],
    [/OPR\/(\d+)/, 'Opera'],
    [/Firefox\/(\d+)/, 'Mozilla Firefox'],
    [/Chrome\/(\d+)/, 'Google Chrome'],
    [/Version\/(\d+(?:\.\d+)?).*Safari/, 'Safari'],
  ];
  for (const [pattern, name] of rules) {
    const version = pattern.exec(ua)?.[1];
    if (version) return `${name} ${version}`;
  }
  return 'неизвестный браузер';
}

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  if (target.closest('[data-error-back]')) {
    goBack();
  } else if (target.closest('[data-error-reload]')) {
    location.reload();
  } else if (target.closest('[data-error-copy-url]')) {
    void copyWithFeedback(
      target.closest<HTMLElement>('[data-error-copy-url]')!,
      location.href,
      'Адрес',
    );
  } else {
    const button = target.closest<HTMLElement>('[data-error-copy]');
    if (!button) return;
    const source = button.dataset.errorCopy ?? '';
    const text = source.startsWith('#')
      ? (document.querySelector(source)?.textContent ?? '')
      : source;
    void copyWithFeedback(button, text.trim(), 'Код');
  }
});

document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;

  if (form.matches('form[data-toast]')) {
    // Тост — после успешной отправки (браузер сначала проверит обязательные поля), а не по клику
    toast(JSON.parse(form.dataset.toast ?? '{}'));
    form.reset();
  } else if (form.matches('form[data-error-search]')) {
    event.preventDefault();
    const query = new FormData(form).get('q')?.toString() ?? '';
    openCommand();
    const input = document.querySelector<HTMLInputElement>(
      'dialog[data-rose-command] .command-input',
    );
    if (input && query) {
      input.value = query;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  } else if (form.matches('form[data-error-subscribe]')) {
    event.preventDefault();
    const email = new FormData(form).get('email')?.toString().trim() ?? '';
    toast({ title: 'Подписка оформлена', text: `Напишем на ${email}`, tone: 'success' });
    form.hidden = true;
    const done = document.querySelector<HTMLElement>('[data-subscribe-done]');
    const address = done?.querySelector('[data-subscribe-email]');
    if (address) address.textContent = email;
    if (done) done.hidden = false;
  }
});

for (const timer of document.querySelectorAll<HTMLElement>('[data-error-timer]')) mountTimer(timer);
for (const offline of document.querySelectorAll<HTMLElement>('[data-error-offline]'))
  mountOffline(offline);
for (const label of document.querySelectorAll('[data-error-browser]'))
  label.textContent = browserName(navigator.userAgent);
