/**
 * Страница «Сообщения»: демонстрационная часть поверх модуля chat из @rose-ui/js.
 * Переключение диалогов, поиск, отправка, прокрутка и «назад» на телефоне делает сама библиотека
 * (data-rose-chat-*); здесь — то, чего в библиотеке быть не должно: «живой» собеседник
 * с заготовленными ответами, справочник людей для окна «Новый диалог» и строка со сводкой
 * в заголовке страницы.
 */
import {
  appendChatMessage,
  chatUnreadCount,
  closeModal,
  createChat,
  openChat,
  setChatTyping,
  type ChatSendDetail,
  type NewChat,
} from '@rose-ui/js';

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
  const refresh = (unread = chatUnreadCount(chat)) => {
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
  chat.addEventListener('rose:chat:create', () => refresh());

  setupPicker(chat);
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
