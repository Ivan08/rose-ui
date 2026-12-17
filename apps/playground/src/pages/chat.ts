/**
 * Страница «Сообщения»: демонстрационная часть поверх модуля chat из @rose-ui/js.
 * Переключение диалогов, поиск, отправка, прокрутка и «назад» на телефоне делает сама библиотека
 * (data-rose-chat-*); здесь — то, чего в библиотеке быть не должно: «живой» собеседник
 * с заготовленными ответами, справочник людей для окна «Новый диалог» и строка со сводкой
 * в заголовке страницы.
 */
import { renderIcons } from '@rose-ui/icons';
import {
  activeChat,
  appendChatMessage,
  chatUnreadCount,
  closeModal,
  createChat,
  openChat,
  restoreChat,
  setChatTyping,
  toast,
  type ChatSendDetail,
  type NewChat,
} from '@rose-ui/js';
import { site } from '../base';

interface Persona {
  /** Имя автора реплик — нужно групповым чатам; в личной переписке подпись берётся из ленты. */
  author?: string;
  replies: string[];
}

const PERSONAS: Record<string, Persona> = {
  anna: {
    replies: [
      'Поняла! Тогда жду вас в переговорной.',
      'Кстати, макеты уже обновила — посмотрите, когда будет минутка.',
      'Отлично, договорились.',
    ],
  },
  design: {
    author: 'Дмитрий',
    replies: [
      'Принято, передам команде.',
      'Ирина подтверждает: к вечеру всё будет в общем файле.',
      'Супер, двигаемся по плану.',
    ],
  },
  dmitry: {
    replies: ['Хорошо, сейчас всё проверю.', 'Фотографии загрузил, можно публиковать.', 'Принято!'],
  },
  maria: {
    replies: [
      'Спасибо, получила. Проверю и вернусь с ответом.',
      'Акт подпишем завтра до обеда.',
      'Хорошо, на связи!',
    ],
  },
  olga: { replies: ['Благодарю! Если что — пишите.', 'Да, конечно, договорились.'] },
  alexey: {
    replies: ['Да, давайте завтра в 11:00.', 'Тогда напишу, как только закончу с уведомлениями.'],
  },
  pavel: {
    replies: ['Спасибо, жду возврат на карту.', 'Подскажите, сколько дней обычно идёт возврат?'],
  },
  elena: {
    replies: [
      'Спасибо за ответ! Передам коллегам и вернусь с вопросами.',
      'А можно подключить пробный период на неделю?',
    ],
  },
};

/** Ответы собеседников, с которыми диалога ещё не было: фразы без рода, подходят всем. */
const GENERIC: Persona = {
  replies: [
    'Здравствуйте! Сообщение получили, скоро вернёмся с ответом.',
    'Принято, спасибо. Давайте обсудим подробнее завтра.',
    'Да, всё в силе. На связи!',
  ],
};

/**
 * Справочник людей для «Нового диалога» — те же, что в таблице пользователей и на доске задач.
 * Первые семь уже есть в списке диалогов (ключи совпадают с data-rose-chat-open): для них
 * окно просто открывает существующий диалог. Классы аватаров написаны целиком — так их видит Tailwind.
 */
const TONES = [
  '',
  'bg-(--rose-success-soft) text-(--rose-success-soft-fg)',
  'bg-(--rose-info-soft) text-(--rose-info-soft-fg)',
  'bg-(--rose-warning-soft) text-(--rose-warning-soft-fg)',
  'bg-(--rose-danger-soft) text-(--rose-danger-soft-fg)',
  'bg-surface-3 text-fg-muted',
];

const person = (
  key: string,
  name: string,
  role: string,
  tone: number,
  email: string,
  department: string,
  extra: Partial<NewChat> = {},
): NewChat => ({
  key,
  name,
  role,
  avatarClass: TONES[tone % TONES.length],
  status: 'был в сети сегодня',
  facts: [
    ['Почта', email],
    ['Отдел', department],
    ['Местное время', 'Москва (UTC+3)'],
  ],
  ...extra,
});

const DIRECTORY: NewChat[] = [
  person('anna', 'Анна Ковалёва', 'Руководитель продукта', 0, 'anna@rose.ru', 'Продукт'),
  person('dmitry', 'Дмитрий Орлов', 'Редактор каталога', 1, 'd.orlov@rose.ru', 'Контент'),
  person('maria', 'Мария Соколова', 'Финансовый директор', 2, 'm.sokolova@rose.ru', 'Финансы'),
  person('olga', 'Ольга Фёдорова', 'Клиентский менеджер', 0, 'o.fedorova@rose.ru', 'Продажи'),
  person('alexey', 'Алексей Смирнов', 'Разработчик', 5, 'a.smirnov@rose.ru', 'Разработка'),
  person(
    'pavel',
    'Павел Никитин',
    'Клиент · подписка «Команда»',
    4,
    'nikitin@vector.ru',
    'ООО «Вектор»',
  ),
  person('elena', 'Елена Белова', 'Клиент · внедрение', 3, 'belova@partner.ru', 'ООО «Ромашка»'),
  person(
    'sergey',
    'Сергей Кузнецов',
    'Руководитель разработки',
    5,
    's.kuznetsov@rose.ru',
    'Разработка',
    {
      presence: 'online',
      status: 'в сети',
    },
  ),
  person('natalia', 'Наталья Морозова', 'Контент-редактор', 1, 'n.morozova@rose.ru', 'Контент'),
  person('igor', 'Игорь Васильев', 'Аналитик', 2, 'i.vasiliev@rose.ru', 'Аналитика', {
    presence: 'away',
    status: 'отошёл',
  }),
  person('tatiana', 'Татьяна Лебедева', 'Дизайнер интерфейсов', 3, 't.lebedeva@rose.ru', 'Дизайн', {
    presence: 'online',
    status: 'в сети',
  }),
  person('artem', 'Артём Новиков', 'Менеджер по партнёрам', 4, 'a.novikov@rose.ru', 'Продажи'),
  person('yulia', 'Юлия Захарова', 'Бухгалтер', 0, 'zakharova@rose.ru', 'Финансы'),
  person('vera', 'Вера Крылова', 'Контент-менеджер', 4, 'v.krylova@rose.ru', 'Контент'),
  person('mikhail', 'Михаил Смирнов', 'Бэкенд-разработчик', 3, 'm.smirnov@rose.ru', 'Разработка'),
];

const TYPING_AFTER = 1000;
const REPLY_AFTER = 2600;

const chat = document.querySelector<HTMLElement>('[data-rose-chat]');
if (chat) {
  const timers = new Map<string, number[]>();
  const sent = new Map<string, number>();

  // Каждое сообщение «оживляет» собеседника: через секунду он печатает, ещё через полторы — отвечает
  chat.addEventListener('rose:chat:send', (event) => {
    const { key } = (event as CustomEvent<ChatSendDetail>).detail;
    const persona = PERSONAS[key] ?? GENERIC;

    timers.get(key)?.forEach(clearTimeout);
    const typing = window.setTimeout(
      () => setChatTyping(chat, key, true, persona.author),
      TYPING_AFTER,
    );
    const reply = window.setTimeout(() => {
      const count = sent.get(key) ?? 0;
      sent.set(key, count + 1);
      appendChatMessage(chat, key, {
        text: persona.replies[count % persona.replies.length]!,
        from: 'them',
        author: persona.author,
      });
      timers.delete(key);
    }, REPLY_AFTER);
    timers.set(key, [typing, reply]);
  });

  // Сводка под заголовком (aria-live): число диалогов и непрочитанных, со склонением
  const summary = document.getElementById('chat-summary');
  const plural = new Intl.PluralRules('ru');
  const form = (n: number, one: string, few: string, many: string) => {
    const category = plural.select(n);
    return `${n} ${category === 'one' ? one : category === 'few' ? few : many}`;
  };
  // Счётчик у пункта «Сообщения» в меню тоже должен совпадать с числом непрочитанных
  const navBadge = document.querySelector<HTMLElement>(
    `.sidebar a[href="${site('chat.html')}"] .badge`,
  );
  const refresh = (unread = chatUnreadCount(chat)) => {
    if (navBadge) {
      navBadge.textContent = String(unread);
      navBadge.hidden = unread === 0;
    }
    if (!summary) return;
    const dialogs = chat.querySelectorAll('[data-rose-chat-open]').length;
    summary.textContent = `${form(dialogs, 'диалог', 'диалога', 'диалогов')} · ${
      unread
        ? form(
            unread,
            'непрочитанное сообщение',
            'непрочитанных сообщения',
            'непрочитанных сообщений',
          )
        : 'всё прочитано'
    }`;
  };
  chat.addEventListener('rose:chat:unread', (event) => {
    refresh((event as CustomEvent<{ count: number }>).detail.count);
  });
  for (const name of ['create', 'archive', 'restore', 'delete']) {
    chat.addEventListener(`rose:chat:${name}`, () => refresh());
  }

  // Действия из меню диалога: модуль меняет разметку, а что сказать пользователю — решает страница
  const nameOf = (item: Element) =>
    item.querySelector('.chat-item-name')?.textContent?.trim() ?? 'Диалог';
  chat.addEventListener('rose:chat:mute', (event) => {
    const { muted, item } = (event as CustomEvent<{ muted: boolean; item: Element | null }>).detail;
    toast({
      title: muted ? 'Уведомления отключены' : 'Уведомления включены',
      text: item ? nameOf(item) : undefined,
      tone: 'neutral',
    });
  });
  chat.addEventListener('rose:chat:archive', (event) => {
    const { key, item } = (event as CustomEvent<{ key: string; item: Element }>).detail;
    toast({
      title: 'Диалог перенесён в архив',
      text: nameOf(item),
      tone: 'success',
      timeout: 8000,
      action: { label: 'Отменить', onClick: () => restoreChat(chat, key, { open: true }) },
    });
  });
  chat.addEventListener('rose:chat:delete', (event) => {
    const { item } = (event as CustomEvent<{ item: Element }>).detail;
    toast({ title: 'Диалог удалён', text: nameOf(item), tone: 'success' });
  });

  setupPicker(chat);
  setupActions(chat);
  setupFind(chat);
}

/** Кнопки шапки и карточки собеседника: звонок, скачивание вложения, прикрепление файла. */
function setupActions(chat: HTMLElement) {
  const visible = (selector: string) =>
    [...chat.querySelectorAll<HTMLElement>(selector)].find((node) => !node.closest('[hidden]'));

  chat.addEventListener('click', (event) => {
    const target = event.target as Element;

    if (target.closest('[data-chat-call]')) {
      const name = text(visible('.chat-head-name'));
      const status = text(visible('.chat-head-status'));
      // Телефон — в карточке собеседника: строка «Телефон» её списка фактов
      const phone = [...(visible('.chat-profile-pane')?.querySelectorAll('dt') ?? [])]
        .find((dt) => dt.textContent?.trim() === 'Телефон')
        ?.nextElementSibling?.textContent?.trim();
      toast({
        title: phone ? `Звоним: ${name}` : `Групповой звонок: ${name}`,
        text: phone ?? status,
        tone: 'info',
      });
      return;
    }

    const download = target.closest<HTMLElement>('[data-chat-download]');
    if (download) {
      const name = download.getAttribute('aria-label')?.replace(/^Скачать\s+/, '') ?? 'Файл';
      toast({ title: 'Скачивание началось', text: name, tone: 'info' });
      return;
    }

    if (target.closest('[data-chat-attach]')) {
      chat.querySelector<HTMLInputElement>('[data-chat-attach-input]')?.click();
    }
  });

  // Выбранные файлы уходят в диалог сообщениями-вложениями
  chat.addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement;
    if (!input.matches('[data-chat-attach-input]')) return;
    const key = activeChat(chat);
    for (const file of input.files ?? []) {
      const bubble = key && appendChatMessage(chat, key, { text: `Файл: ${file.name}` });
      if (!bubble) continue;
      const attachment = document.createElement('div');
      attachment.className = 'chat-bubble';
      attachment.innerHTML = `<div class="chat-file"><span class="chat-file-icon"><i data-icon="${
        file.type.startsWith('image/') ? 'image' : 'file-text'
      }"></i></span><span class="chat-file-body"><span class="chat-file-name"></span><span class="chat-file-size">${size(
        file.size,
      )}</span></span></div>`;
      attachment.querySelector('.chat-file-name')!.textContent = file.name;
      renderIcons(attachment, { selector: 'i[data-icon]' });
      bubble.replaceWith(attachment);
    }
    input.value = ''; // тот же файл можно выбрать снова
  });
}

const text = (node: Element | null | undefined) =>
  node?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

/** 840 КБ, 2,4 МБ — как в подписях вложений. */
function size(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} МБ`;
}

/**
 * Поиск по открытому диалогу: строка под шапкой, реплики с совпадением получают data-find
 * (текущая — data-find="current", её рамку рисует messenger.css), число совпадений озвучивается.
 */
function setupFind(chat: HTMLElement) {
  const bar = chat.querySelector<HTMLElement>('[data-chat-find-bar]');
  const input = bar?.querySelector<HTMLInputElement>('[data-chat-find-input]');
  const count = bar?.querySelector<HTMLElement>('[data-chat-find-count]');
  if (!bar || !input || !count) return;

  const norm = (value: string) => value.toLowerCase().replaceAll('ё', 'е');
  let hits: HTMLElement[] = [];
  let current = 0;

  const clear = () => {
    for (const mark of chat.querySelectorAll('[data-find]')) mark.removeAttribute('data-find');
    hits = [];
  };

  const show = (index: number, scroll = true) => {
    hits.forEach((bubble, i) => bubble.setAttribute('data-find', i === index ? 'current' : ''));
    current = index;
    count.textContent = hits.length ? `${index + 1} из ${hits.length}` : '';
    if (scroll) hits[index]?.scrollIntoView({ block: 'nearest', behavior: 'auto' }); // nearest: прокручивается лента, а не страница
  };

  const run = (scroll = true) => {
    clear();
    const query = norm(input.value.trim());
    if (!query) {
      count.textContent = '';
      return;
    }
    const key = activeChat(chat);
    const log = [...chat.querySelectorAll<HTMLElement>('[data-rose-chat-log]')].find(
      (node) => node.dataset.roseChatPanel === key,
    );
    hits = [...(log?.querySelectorAll<HTMLElement>('.chat-bubble:not(.chat-typing)') ?? [])].filter(
      (bubble) => norm(bubble.textContent ?? '').includes(query),
    );
    if (hits.length)
      show(hits.length - 1, scroll); // сначала самое свежее совпадение
    else count.textContent = 'Не найдено';
  };

  const step = (delta: number) => {
    if (!hits.length) return;
    show((current + delta + hits.length) % hits.length);
  };

  const open = () => {
    bar.hidden = false;
    input.focus();
    input.select();
  };
  const close = (restore = true) => {
    clear();
    bar.hidden = true;
    input.value = '';
    count.textContent = '';
    if (restore) chat.querySelector<HTMLElement>('[data-chat-find]:not([hidden])')?.focus();
  };

  chat.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target.closest('[data-chat-find]')) {
      // Пункт меню закрывает меню и возвращает фокус на кнопку: ждём, затем переносим его в поле
      setTimeout(open);
    } else if (target.closest('[data-chat-find-close]')) close();
    else {
      const button = target.closest<HTMLElement>('[data-chat-find-step]');
      if (button) step(Number(button.dataset.chatFindStep));
    }
  });
  input.addEventListener('input', () => run());
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      step(event.shiftKey ? -1 : 1);
    }
  });
  // Другой диалог или новая реплика — результаты пересчитываем (без прокрутки: читателя не дёргаем)
  chat.addEventListener('rose:chat:open', () => !bar.hidden && run());
  chat.addEventListener('rose:chat:message', () => !bar.hidden && input.value && run(false));
}

/** Окно «Новый диалог»: список людей с поиском; выбор открывает диалог (при необходимости — создаёт). */
function setupPicker(chat: HTMLElement) {
  const dialog = document.querySelector<HTMLDialogElement>('#chat-new');
  const list = document.querySelector<HTMLElement>('#chat-people');
  const search = document.querySelector<HTMLInputElement>('#chat-people-search');
  const empty = document.querySelector<HTMLElement>('#chat-people-empty');
  const status = document.querySelector<HTMLElement>('#chat-people-status');
  if (!dialog || !list || !search || !empty) return;

  const norm = (text: string) => text.toLowerCase().replaceAll('ё', 'е');
  const esc = (text: string) =>
    text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const hasChat = (key: string) =>
    [...chat.querySelectorAll<HTMLElement>('[data-rose-chat-open]')].some(
      (item) => item.dataset.roseChatOpen === key,
    );

  const render = () => {
    const words = norm(search.value).split(/\s+/).filter(Boolean);
    const shown = DIRECTORY.filter((p) => {
      const text = norm(`${p.name} ${p.role ?? ''}`);
      return words.every((word) => text.includes(word));
    });
    list.innerHTML = shown
      .map(
        (p) => `<li><button type="button" class="chat-item" data-person="${p.key}">
          <span class="avatar ${p.avatarClass ?? ''}">${esc(
            p.initials ??
              p.name
                .split(' ')
                .map((w) => w[0])
                .join(''),
          )}</span>
          <span class="chat-item-body">
            <span class="chat-item-row"><span class="chat-item-name">${esc(p.name)}</span>${hasChat(p.key) ? '<span class="chat-item-time">диалог есть</span>' : ''}</span>
            <span class="chat-item-row"><span class="chat-item-text">${esc(p.role ?? '')}</span></span>
          </span></button></li>`,
      )
      .join('');
    empty.hidden = shown.length > 0;
    if (status) {
      status.textContent = words.length
        ? shown.length
          ? `Найдено: ${shown.length}`
          : 'Никого не нашлось'
        : '';
    }
  };

  // Список строится при открытии окна: к этому моменту могли появиться новые диалоги
  dialog.addEventListener('rose:modal:open', () => {
    search.value = '';
    render();
  });
  search.addEventListener('input', render);
  // Enter в поле — выбрать первого из найденных
  search.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    list.querySelector<HTMLElement>('[data-person]')?.click();
  });

  list.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-person]');
    const chosen = DIRECTORY.find((p) => p.key === button?.dataset.person);
    if (!chosen) return;
    closeModal(dialog);
    createChat(chat, chosen); // если диалог уже есть, вернёт существующий пункт
    openChat(chat, chosen.key, { focus: false });
    chat.querySelector<HTMLElement>(`[data-rose-chat-open="${chosen.key}"]`)?.scrollIntoView({
      block: 'nearest',
    });
    // Собеседник выбран, чтобы написать ему: курсор сразу в поле сообщения
    chat.querySelector<HTMLTextAreaElement>('form[data-rose-chat-form] textarea')?.focus({
      preventScroll: true,
    });
  });
}
