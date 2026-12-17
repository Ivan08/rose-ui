/**
 * Страница «Страницы ошибок»: каталог с фильтром и живые примеры ошибок внутри интерфейса.
 * Общие кнопки (копировать, «Назад», «Повторить») — в ./error.
 *
 * Примеры — маленькие автоматы состояний. Корень — [data-demo] (или [data-demo-nested] — вложенный
 * со своим состоянием), текущее состояние лежит в data-state; элементы с data-when="a b" видны,
 * только пока состояние одно из перечисленных. Действия — кнопки [data-demo-action="…"], тосты —
 * [data-demo-toast="…"], остальное (поиск, форма, файлы, конфликт) разобрано в функциях ниже.
 */
import { openModal, toast } from '@rose-ui/js';
import './error';
import { site } from '../base';

const DEMO = '[data-demo], [data-demo-nested]';
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const $ = <T extends HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector);
const $$ = <T extends HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
];

function setState(root: HTMLElement, state: string): void {
  root.dataset.state = state;
  for (const el of $$('[data-when]', root)) {
    // Вложенный пример управляет своими элементами сам
    if (el.closest(DEMO) !== root) continue;
    el.hidden = !(el.dataset.when ?? '').split(' ').includes(state);
  }
}

/** Число и слово: 1 ошибку, 2 ошибки, 5 ошибок. */
function plural(n: number, one: string, few: string, many: string): string {
  const last = n % 10;
  if (n % 100 >= 11 && n % 100 <= 14) return many;
  return last === 1 ? one : last >= 2 && last <= 4 ? few : many;
}

/* ── Каталог: фильтр по типу ── */
document.addEventListener('rose:toggle:change', (event) => {
  const group =
    event.target instanceof Element ? event.target.closest('[data-errors-filter]') : null;
  if (!group) return;
  const value = (event as CustomEvent<{ value: string }>).detail.value;
  let shown = 0;
  for (const card of $$('.error-card')) {
    card.hidden = value !== 'all' && card.dataset.group !== value;
    if (!card.hidden) shown++;
  }
  const status = $('[data-errors-status]');
  if (status) status.textContent = `Показано страниц: ${shown}`;
});

/* ── Потеря сети: настоящая, по событиям браузера ── */
const banner = $('[data-offline-banner]');
const syncBanner = () => {
  if (banner) banner.hidden = navigator.onLine;
};
addEventListener('online', () => {
  syncBanner();
  toast({ title: 'Связь восстановлена', tone: 'success', timeout: 3000 });
});
addEventListener('offline', syncBanner);
syncBanner();

/* ── Пустой результат поиска ── */
const searchInput = $<HTMLInputElement>('[data-demo-search]');
function runSearch(): void {
  if (!searchInput) return;
  const query = searchInput.value.trim().toLowerCase();
  const items = $$('[data-search-item]');
  let shown = 0;
  for (const item of items) {
    item.hidden = !(item.textContent ?? '').toLowerCase().includes(query);
    if (!item.hidden) shown++;
  }
  const list = $('[data-search-list]');
  const empty = $('[data-search-empty]');
  if (list) list.hidden = shown === 0;
  if (empty) empty.hidden = shown > 0;
  const label = $('[data-search-query]');
  if (label) label.textContent = searchInput.value.trim();
}
searchInput?.addEventListener('input', runSearch);

/* ── Ошибки формы ── */
const form = $<HTMLFormElement>('[data-demo-form]');
const fields = form ? $$<HTMLInputElement>('[data-error]', form) : [];

function fieldError(field: HTMLInputElement): string {
  const value = field.value.trim();
  switch (field.name) {
    case 'name':
      return value.split(/\s+/).filter(Boolean).length >= 2 ? '' : (field.dataset.error ?? '');
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? '' : (field.dataset.error ?? '');
    case 'phone':
      return value === '' || /^\d{10,11}$/.test(value.replace(/\D/g, ''))
        ? ''
        : (field.dataset.error ?? '');
    case 'password':
      return value.length >= 8 && /\d/.test(value) ? '' : (field.dataset.error ?? '');
    default:
      return '';
  }
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Подсвечивает поле и меняет его подсказку: ошибка вместо обычного текста. */
function paintField(field: HTMLInputElement, error: string): void {
  const hint = document.getElementById(field.getAttribute('aria-describedby') ?? '');
  if (error) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  if (!hint) return;
  hint.className = error ? 'hint hint-error' : 'hint';
  hint.textContent = error ? capitalize(error) : (hint.dataset.hintDefault ?? '');
}

/** Пересобирает сводку из полей, которые сейчас в ошибке. */
function renderSummary(): number {
  const summary = $('[data-form-summary]');
  const list = $('[data-summary-list]');
  const title = $('[data-summary-title]');
  const invalid = fields.filter((field) => field.getAttribute('aria-invalid') === 'true');
  if (summary) summary.hidden = invalid.length === 0;
  if (title) {
    title.textContent = `Исправьте ${invalid.length} ${plural(invalid.length, 'ошибку', 'ошибки', 'ошибок')}, чтобы продолжить`;
  }
  if (list) {
    list.replaceChildren(
      ...invalid.map((field) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.className = 'font-medium underline underline-offset-2';
        link.href = `#${field.id}`;
        link.textContent = `${field.dataset.label}: ${field.dataset.error}`;
        item.append(link);
        return item;
      }),
    );
  }
  return invalid.length;
}

function validateForm(): void {
  for (const field of fields) paintField(field, fieldError(field));
  renderSummary();
}

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  validateForm();
  const summary = $('[data-form-summary]');
  if (renderSummary() > 0) {
    summary?.focus(); // скринридер прочитает сводку, role="alert"
    return;
  }
  toast({ title: 'Форма отправлена', text: 'Ошибок нет — данные приняты', tone: 'success' });
});

form?.addEventListener('input', (event) => {
  const field = event.target;
  if (!(field instanceof HTMLInputElement) || !fields.includes(field)) return;
  // Исправляют ошибку — снимаем её сразу; новую ошибку в уже чистом поле показываем при отправке
  if (field.getAttribute('aria-invalid') === 'true') {
    paintField(field, fieldError(field));
    renderSummary();
  }
});

/* ── Ошибка загрузки файла ── */
function fileStatus(): void {
  const rows = $$('[data-upload-list] .file-row');
  const done = rows.filter((row) => row.dataset.state === 'done').length;
  const failed = rows.filter((row) => row.dataset.state === 'error').length;
  const status = $('[data-upload-status]');
  if (!status) return;
  status.textContent = rows.length
    ? `Загружено ${done} из ${rows.length}${failed ? ` · не удалось: ${failed}` : ''}`
    : 'Файлов нет';
}

function paintRow(row: HTMLElement, state: 'done' | 'error' | 'uploading', meta: string): void {
  row.dataset.state = state;
  const tile = $('.icon-tile', row);
  if (tile)
    tile.className = `icon-tile tone-${state === 'done' ? 'success' : state === 'error' ? 'danger' : 'neutral'}`;
  const text = $('.file-row-meta', row);
  if (text) text.textContent = meta;
}

async function retryUpload(row: HTMLElement): Promise<void> {
  const actions = $('.file-row-actions', row);
  const name = row.dataset.name ?? 'Файл';
  paintRow(row, 'uploading', 'Загрузка…');
  const bar = document.createElement('div');
  bar.className = 'progress progress-sm tone-neutral';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', `Загрузка ${name}`);
  bar.innerHTML = '<div class="progress-bar"></div>';
  row.append(bar);
  if (actions) actions.hidden = true;
  for (let percent = 62; percent <= 100; percent += 6) {
    const value = Math.min(percent, 100);
    bar.style.setProperty('--value', `${value}%`);
    bar.setAttribute('aria-valuenow', String(value));
    paintRow(row, 'uploading', `Загрузка… ${value}%`);
    await wait(180);
  }
  bar.remove();
  paintRow(row, 'done', '4,8 МБ · загружен');
  if (actions) {
    actions.hidden = false;
    actions.innerHTML = '<span class="badge badge-dot tone-success">Готово</span>';
  }
  fileStatus();
  toast({ title: 'Файл загружен', text: name, tone: 'success', timeout: 3000 });
}

/* ── Платёж отклонён ── */
const MAX_ATTEMPTS = 3;
const payment = $('#payment-declined');

function setAttempts(n: number): void {
  if (!payment) return;
  payment.dataset.attempts = String(n);
  const label = $('[data-payment-attempts]', payment);
  if (label) label.textContent = `${n} из ${MAX_ATTEMPTS}`;
  const retry = $<HTMLButtonElement>('[data-payment-retry]', payment);
  const text = $('[data-payment-text]', payment);
  if (retry) retry.disabled = n >= MAX_ATTEMPTS;
  if (text) {
    text.textContent =
      n >= MAX_ATTEMPTS
        ? 'Лимит попыток исчерпан. Выберите другую карту — с этой оплатить не получится.'
        : n > 1
          ? 'Банк снова отклонил платёж (код 51). Деньги не списаны.'
          : 'Недостаточно средств на карте (код 51). Деньги не списаны.';
  }
}

async function retryPayment(button: HTMLButtonElement): Promise<void> {
  if (!payment) return;
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  await wait(1200);
  button.removeAttribute('aria-busy');
  const attempts = Number(payment.dataset.attempts ?? 1) + 1;
  setAttempts(attempts);
  toast({
    title: 'Платёж снова отклонён',
    text:
      attempts >= MAX_ATTEMPTS
        ? 'Попытки закончились — выберите другую карту'
        : 'Банк вернул код 51: недостаточно средств',
    tone: 'danger',
  });
}

document.addEventListener('submit', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLFormElement) || !target.matches('[data-demo-pay]') || !payment)
    return;
  const card = new FormData(target).get('pay-card')?.toString() ?? '';
  const cell = $('[data-payment-card]', payment);
  if (cell) cell.textContent = card;
  const alertText = $('[data-when="paid"] .alert-text', payment);
  if (alertText) alertText.textContent = `Оплачено картой ${card}. Чек отправлен на почту.`;
  setState(payment, 'paid');
  toast({ title: 'Платёж прошёл', text: card, tone: 'success' });
});

/* ── Конфликт сохранения ── */
const conflict = $('#save-conflict');

function chooseAll(side: 'mine' | 'theirs'): void {
  for (const radio of $$<HTMLInputElement>('input[type="radio"]', conflict ?? document))
    radio.checked = radio.value === side;
}

function applyConflict(): void {
  if (!conflict) return;
  const pick = (name: string) =>
    $(`input[name="${name}"]:checked`, conflict)
      ?.closest('label')
      ?.querySelector('[data-choice-text]')
      ?.textContent?.trim() ?? '';
  const result = $('[data-conflict-result]', conflict);
  if (result) {
    result.textContent = `Заказ #1042 сохранён: статус — «${pick('cf-status')}», срок — ${pick('cf-date')}, комментарий — «${pick('cf-note')}».`;
  }
  setState(conflict, 'resolved');
  toast({
    title: 'Конфликт разрешён',
    text: 'Заказ #1042 сохранён с выбранными значениями',
    tone: 'success',
  });
}

/* ── Потеря сети (пример) ── */
async function retryNetwork(root: HTMLElement): Promise<void> {
  setState(root, 'reconnecting');
  await wait(1200);
  setState(root, 'restored');
  const toggle = $<HTMLButtonElement>('[data-demo-action="network-off"]', root);
  if (toggle) toggle.disabled = false;
  await wait(2600);
  if (root.dataset.state === 'restored') setState(root, 'online');
}

/* ── Тосты об ошибках ── */
const TOASTS: Record<string, () => void> = {
  save: () =>
    toast({
      title: 'Не удалось сохранить',
      text: 'Проверьте соединение: изменения не потеряны.',
      tone: 'danger',
      action: {
        label: 'Повторить',
        onClick: () => toast({ title: 'Сохранено', tone: 'success', timeout: 3000 }),
      },
    }),
  server: () =>
    toast({
      title: 'Сервер недоступен',
      text: 'Ошибка 503. Попробуйте через минуту.',
      tone: 'danger',
      action: { label: 'Подробнее', onClick: () => (location.href = site('error-503.html')) },
    }),
  rights: () =>
    toast({
      title: 'Недостаточно прав',
      text: 'Удалять заказы могут только администраторы.',
      tone: 'danger',
      action: { label: 'Запросить доступ', onClick: () => openModal('request-access') },
    }),
  session: () =>
    toast({
      title: 'Сессия скоро истечёт',
      text: 'Сохраните работу: через 2 минуты придётся войти заново.',
      tone: 'warning',
      action: {
        label: 'Продлить',
        onClick: () =>
          toast({
            title: 'Сессия продлена',
            text: 'Ещё на 30 минут',
            tone: 'success',
            timeout: 3000,
          }),
      },
    }),
  limit: () =>
    toast({
      title: 'Слишком много запросов',
      text: 'Подождите 30 секунд и повторите.',
      tone: 'warning',
      action: { label: 'Подробнее', onClick: () => (location.href = site('error-429.html')) },
    }),
};

/* ── Кнопки примеров ── */
function resetForm(): void {
  if (!form) return;
  form.reset();
  validateForm();
}

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const link = target.closest<HTMLAnchorElement>('[data-summary-list] a');
  if (link) {
    // Сводка ведёт к полю: фокус и прокрутка, а не смена адреса
    event.preventDefault();
    const field = document.getElementById(link.hash.slice(1));
    field?.focus();
    field?.scrollIntoView({
      block: 'center',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
    return;
  }

  const toastKey = target.closest<HTMLElement>('[data-demo-toast]')?.dataset.demoToast;
  if (toastKey) {
    TOASTS[toastKey]?.();
    return;
  }

  const button = target.closest<HTMLButtonElement>('[data-demo-action]');
  if (!button) return;
  const root = button.closest<HTMLElement>(DEMO);
  switch (button.dataset.demoAction) {
    case 'retry': // таблица
      if (root) {
        setState(root, 'loading');
        void wait(1300).then(() => setState(root, 'ready'));
      }
      break;
    case 'retry-nested': // карточка внутри
      if (root) {
        setState(root, 'loading');
        void wait(1000).then(() => setState(root, 'ready'));
      }
      break;
    case 'reset-load':
      for (const demo of $$(DEMO, $('#load-error')!)) setState(demo, 'error');
      if (root) setState(root, 'error');
      break;
    case 'reset-search':
      if (searchInput) {
        searchInput.value = '';
        runSearch();
        searchInput.focus();
      }
      break;
    case 'network-off':
      if (root) {
        setState(root, 'offline');
        button.disabled = true;
      }
      break;
    case 'network-retry':
      if (root) void retryNetwork(root);
      break;
    case 'upload-retry': {
      const row = button.closest<HTMLElement>('.file-row');
      if (row) void retryUpload(row);
      break;
    }
    case 'upload-remove': {
      const row = button.closest<HTMLElement>('.file-row');
      row?.remove();
      fileStatus();
      toast({
        title: 'Файл убран из списка',
        text: row?.dataset.name,
        tone: 'neutral',
        timeout: 3000,
      });
      break;
    }
    case 'payment-retry':
      void retryPayment(button);
      break;
    case 'reset-payment':
      if (root) {
        setAttempts(1);
        const cell = $('[data-payment-card]', root);
        if (cell) cell.textContent = 'Visa •••• 4242';
        setState(root, 'declined');
      }
      break;
    case 'reset-form':
      resetForm();
      break;
    case 'conflict-mine':
      chooseAll('mine');
      break;
    case 'conflict-theirs':
      chooseAll('theirs');
      break;
    case 'conflict-apply':
      applyConflict();
      break;
    case 'reset-conflict':
      if (root) {
        chooseAll('mine');
        setState(root, 'conflict');
      }
      break;
  }
});

// Формы в окнах (method="dialog") с data-toast: после отправки — тост из JSON и очистка формы
document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.dataset.toast) return;
  toast(JSON.parse(form.dataset.toast));
  form.reset();
});
