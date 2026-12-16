import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  activeChat,
  appendChatMessage,
  chatUnreadCount,
  createChat,
  filterChats,
  mountChat,
  openChat,
  setChatTyping,
  showChatList,
} from '../src/modules/chat';
import { click, mockMatchMedia, render } from './setup';

const MARKUP = `
  <div data-rose-chat data-view="list" id="chat">
    <ul class="chat-list">
      <li><a class="chat-item" href="#" id="i-anna" data-rose-chat-open="anna" aria-current="true">
        <span class="chat-item-body">
          <span class="chat-item-row"><span class="chat-item-name">Анна</span><time class="chat-item-time">10:42</time></span>
          <span class="chat-item-row"><span class="chat-item-text">До встречи!</span></span>
        </span></a></li>
      <li><a class="chat-item" href="#" id="i-team" data-rose-chat-open="team" data-unread>
        <span class="chat-item-body">
          <span class="chat-item-row"><span class="chat-item-name">Команда</span><time class="chat-item-time">10:15</time></span>
          <span class="chat-item-row"><span class="chat-item-text">Релиз</span><span class="badge">3</span></span>
        </span></a></li>
      <li><a class="chat-item" href="#" id="i-olga" data-rose-chat-open="olga">
        <span class="chat-item-body">
          <span class="chat-item-row"><span class="chat-item-name">Ольга Фёдорова</span></span>
          <span class="chat-item-row"><span class="chat-item-text">Спасибо, всё получила</span></span>
        </span></a></li>
    </ul>
    <input id="search" type="search" data-rose-chat-search />
    <div id="empty" data-rose-chat-empty hidden>Ничего не найдено</div>
    <p id="status" role="status" data-rose-chat-status></p>
    <button id="read-all" data-rose-chat-read-all>Прочитать все</button>
    <button id="back" data-rose-chat-back>Назад</button>
    <div id="who-anna" class="chat-head-who" data-rose-chat-panel="anna"><p class="chat-head-status">в сети</p></div>
    <div id="who-team" class="chat-head-who" data-rose-chat-panel="team" hidden><p class="chat-head-status">5 участников</p></div>
    <div id="log-anna" class="chat-log" tabindex="0" data-rose-chat-log data-rose-chat-panel="anna">
      <div class="chat">
        <div class="chat-divider">Сегодня</div>
        <div class="chat-msg"><span class="avatar avatar-sm">АК</span>
          <div class="chat-stack"><p class="chat-bubble">Привет</p><span class="chat-meta"><b class="chat-author">Анна</b>10:42</span></div></div>
      </div>
    </div>
    <div id="log-team" class="chat-log" tabindex="0" data-rose-chat-log data-rose-chat-panel="team" hidden>
      <div class="chat"><div class="chat-divider">Вчера</div></div>
    </div>
    <div id="log-olga" class="chat-log" data-rose-chat-log data-rose-chat-panel="olga" hidden><div class="chat"></div></div>
    <div id="pane-anna" class="chat-profile-pane" data-rose-chat-panel="anna"></div>
    <form id="form" data-rose-chat-form><textarea id="field"></textarea><button type="submit">Отправить</button></form>
  </div>`;

const $ = (id: string) => document.getElementById(id)!;
const chat = () => $('chat');
const field = () => $('field') as HTMLTextAreaElement;
const bubbles = (id: string) =>
  [...$(id).querySelectorAll('.chat-bubble')].map((b) => b.textContent);

function press(target: Element, init: KeyboardEventInit) {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}

describe('chat: переключение диалогов', () => {
  let cleanup = () => {};
  beforeEach(() => {
    mockMatchMedia({ '(min-width: 64rem)': false });
    render(MARKUP);
    cleanup = mountChat(document);
  });
  afterEach(() => cleanup());

  it('нормализует начальное состояние: показан только активный диалог', () => {
    expect($('log-anna').hidden).toBe(false);
    expect($('log-team').hidden).toBe(true);
    expect(chat().dataset.view).toBe('list');
    expect(activeChat(chat())).toBe('anna');
  });

  it('клик по пункту показывает диалог и помечает его aria-current', () => {
    click($('i-team'));
    expect($('log-team').hidden).toBe(false);
    expect($('who-team').hidden).toBe(false);
    expect($('log-anna').hidden).toBe(true);
    expect($('who-anna').hidden).toBe(true);
    expect($('i-team').getAttribute('aria-current')).toBe('true');
    expect($('i-anna').hasAttribute('aria-current')).toBe(false);
    expect(activeChat(chat())).toBe('team');
  });

  it('снимает счётчик непрочитанных при открытии и сообщает об изменении', () => {
    const counts: number[] = [];
    chat().addEventListener('rose:chat:unread', (e) =>
      counts.push((e as CustomEvent).detail.count),
    );
    expect(chatUnreadCount(chat())).toBe(3);
    click($('i-team'));
    expect($('i-team').hasAttribute('data-unread')).toBe(false);
    expect($('i-team').querySelector('.badge')).toBeNull();
    expect(counts).toEqual([0]);
  });

  it('на узком экране переключает вид список ↔ диалог и переносит фокус', () => {
    click($('i-team'));
    expect(chat().dataset.view).toBe('dialog');
    expect(document.activeElement).toBe($('log-team'));

    click($('back'));
    expect(chat().dataset.view).toBe('list');
    expect(document.activeElement).toBe($('i-team'));
  });

  it('на широком экране фокус остаётся на списке', () => {
    mockMatchMedia({ '(min-width: 64rem)': true });
    $('i-olga').focus();
    click($('i-olga'));
    expect(document.activeElement).toBe($('i-olga'));
  });

  it('шлёт rose:chat:open и rose:chat:back', () => {
    const seen: string[] = [];
    chat().addEventListener('rose:chat:open', (e) =>
      seen.push(`open:${(e as CustomEvent).detail.key}`),
    );
    chat().addEventListener('rose:chat:back', () => seen.push('back'));
    click($('i-olga'));
    showChatList(chat());
    expect(seen).toEqual(['open:olga', 'back']);
  });

  it('openChat() возвращает false для неизвестного диалога', () => {
    expect(openChat(chat(), 'nobody')).toBe(false);
    expect(activeChat(chat())).toBe('anna');
  });

  it('«Прочитать все» снимает все счётчики', () => {
    click($('read-all'));
    expect(chatUnreadCount(chat())).toBe(0);
    expect($('i-team').hasAttribute('data-unread')).toBe(false);
  });
});

describe('chat: отправка', () => {
  let cleanup = () => {};
  beforeEach(() => {
    mockMatchMedia({ '(min-width: 64rem)': true });
    render(MARKUP);
    cleanup = mountChat(document);
  });
  afterEach(() => cleanup());

  it('Enter отправляет: сообщение в конце ленты, поле очищено, превью и время в списке', () => {
    field().value = '  Привет, мир  ';
    const event = press(field(), { key: 'Enter' });
    expect(event.defaultPrevented).toBe(true);
    expect(bubbles('log-anna')).toEqual(['Привет', 'Привет, мир']);
    expect(field().value).toBe('');
    expect($('i-anna').querySelector('.chat-item-text')!.textContent).toBe('Вы: Привет, мир');
    expect($('i-anna').querySelector('.chat-item-time')!.textContent).toMatch(/^\d{1,2}:\d{2}$/);
  });

  it('Shift+Enter и ввод через IME не отправляют', () => {
    field().value = 'строка';
    expect(press(field(), { key: 'Enter', shiftKey: true }).defaultPrevented).toBe(false);
    press(field(), { key: 'Enter', isComposing: true });
    expect(field().value).toBe('строка');
    expect(bubbles('log-anna')).toEqual(['Привет']);
  });

  it('пустое и состоящее из пробелов не отправляется', () => {
    press(field(), { key: 'Enter' });
    field().value = '   \n ';
    press(field(), { key: 'Enter' });
    expect(bubbles('log-anna')).toEqual(['Привет']);
  });

  it('кнопка «Отправить» работает так же, как Enter', () => {
    field().value = 'Кнопкой';
    click($('form').querySelector('button'));
    $('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(bubbles('log-anna')).toContain('Кнопкой');
  });

  it('переносы строк (Shift+Enter) сохраняются как <br>, текст не разбирается как HTML', () => {
    field().value = 'раз\nдва <b>три</b>';
    press(field(), { key: 'Enter' });
    const bubble = $('log-anna').querySelectorAll('.chat-bubble')[1]!;
    expect(bubble.innerHTML).toBe('раз<br>два &lt;b&gt;три&lt;/b&gt;');
  });

  it('подряд идущие свои сообщения склеиваются в одну группу, время обновляется', () => {
    field().value = 'Первое';
    press(field(), { key: 'Enter' });
    field().value = 'Второе';
    press(field(), { key: 'Enter' });
    const mine = $('log-anna').querySelectorAll('.chat-msg[data-from="me"]');
    expect(mine).toHaveLength(1);
    expect(mine[0]!.querySelectorAll('.chat-bubble')).toHaveLength(2);
    expect(mine[0]!.querySelectorAll('.chat-meta')).toHaveLength(1);
  });

  it('отменяемое rose:chat:send: приложение показывает сообщение само', () => {
    chat().addEventListener('rose:chat:send', (e) => e.preventDefault());
    field().value = 'Своё';
    press(field(), { key: 'Enter' });
    expect(bubbles('log-anna')).toEqual(['Привет']);
    expect(field().value).toBe('');
  });

  it('отправляет в открытый диалог; черновики у диалогов свои', () => {
    field().value = 'Черновик для Анны';
    click($('i-team'));
    expect(field().value).toBe('');
    field().value = 'Команде';
    press(field(), { key: 'Enter' });
    expect(bubbles('log-team')).toEqual(['Команде']);
    expect(bubbles('log-anna')).toEqual(['Привет']);
    click($('i-anna'));
    expect(field().value).toBe('Черновик для Анны');
  });

  it('новый день: добавляет разделитель «Сегодня», если последний — другой', () => {
    click($('i-team'));
    field().value = 'Привет, команда';
    press(field(), { key: 'Enter' });
    const dividers = [...$('log-team').querySelectorAll('.chat-divider')].map((d) => d.textContent);
    expect(dividers).toEqual(['Вчера', 'Сегодня']);
  });
});

describe('chat: входящие и «печатает…»', () => {
  let cleanup = () => {};
  beforeEach(() => {
    mockMatchMedia({ '(min-width: 64rem)': true });
    render(MARKUP);
    cleanup = mountChat(document);
  });
  afterEach(() => cleanup());

  it('реплика собеседника в открытом диалоге не даёт счётчика', () => {
    appendChatMessage(chat(), 'anna', { text: 'Ответ', from: 'them', author: 'Анна' });
    expect(bubbles('log-anna')).toEqual(['Привет', 'Ответ']);
    expect($('i-anna').hasAttribute('data-unread')).toBe(false);
    // та же собеседница — реплики в одной группе, аватар не дублируется
    expect($('log-anna').querySelectorAll('.chat-msg')).toHaveLength(1);
  });

  it('реплика в невидимом диалоге увеличивает счётчик и сообщает суммарное число', () => {
    let total = -1;
    chat().addEventListener('rose:chat:unread', (e) => (total = (e as CustomEvent).detail.count));
    appendChatMessage(chat(), 'olga', {
      text: 'Привет',
      from: 'them',
      author: 'Ольга',
      avatar: 'ОФ',
    });
    appendChatMessage(chat(), 'olga', { text: 'Как дела?', from: 'them', author: 'Ольга' });
    const badge = $('i-olga').querySelector('.badge')!;
    expect(badge.textContent).toBe('2');
    expect(total).toBe(5);
    expect($('log-olga').querySelector('.avatar')!.textContent).toBe('ОФ');
  });

  it('на узком экране реплика в диалоге, скрытом за списком, тоже непрочитанная', () => {
    mockMatchMedia({ '(min-width: 64rem)': false });
    appendChatMessage(chat(), 'anna', { text: 'Ответ', from: 'them' });
    expect($('i-anna').querySelector('.badge')!.textContent).toBe('1');
  });

  it('индикатор «печатает…» добавляется, меняет статус и исчезает вместе с репликой', () => {
    setChatTyping(chat(), 'anna', true, 'Анна');
    const typing = $('log-anna').querySelector('[data-typing]')!;
    expect(typing.textContent).toContain('Анна печатает…');
    expect($('who-anna').querySelector('.chat-head-status')!.textContent).toBe('Анна печатает…');
    setChatTyping(chat(), 'anna', true); // повторно — не дублируется
    expect($('log-anna').querySelectorAll('[data-typing]')).toHaveLength(1);

    appendChatMessage(chat(), 'anna', { text: 'Готово', from: 'them' });
    expect($('log-anna').querySelector('[data-typing]')).toBeNull();
    expect($('who-anna').querySelector('.chat-head-status')!.textContent).toBe('в сети');
  });
});

describe('chat: поиск по диалогам', () => {
  let cleanup = () => {};
  const search = () => $('search') as HTMLInputElement;
  const type = (value: string) => {
    search().value = value;
    search().dispatchEvent(new Event('input', { bubbles: true }));
  };
  const shown = () =>
    [...document.querySelectorAll<HTMLElement>('.chat-list > li')]
      .filter((li) => !li.hidden)
      .map((li) => li.querySelector('.chat-item-name')!.textContent);

  beforeEach(() => {
    mockMatchMedia({ '(min-width: 64rem)': true });
    render(MARKUP);
    cleanup = mountChat(document);
  });
  afterEach(() => cleanup());

  it('фильтрует по имени, без учёта регистра и «ё»', () => {
    type('ФЁДОР');
    expect(shown()).toEqual(['Ольга Фёдорова']);
    type('федор');
    expect(shown()).toEqual(['Ольга Фёдорова']);
  });

  it('ищет и по последнему сообщению; все слова запроса должны найтись', () => {
    type('релиз');
    expect(shown()).toEqual(['Команда']);
    type('спасибо получила');
    expect(shown()).toEqual(['Ольга Фёдорова']);
    type('спасибо релиз');
    expect(shown()).toEqual([]);
  });

  it('ничего не найдено: показывает пустое состояние и объявляет это; очищенный запрос возвращает всё', () => {
    const events: unknown[] = [];
    chat().addEventListener('rose:chat:search', (e) => events.push((e as CustomEvent).detail));
    type('яяя');
    expect(shown()).toEqual([]);
    expect($('empty').hidden).toBe(false);
    expect($('status').textContent).toBe('Ничего не найдено');

    type('анна');
    expect($('empty').hidden).toBe(true);
    expect($('status').textContent).toBe('Найдено диалогов: 1');

    type('');
    expect(shown()).toHaveLength(3);
    expect($('empty').hidden).toBe(true);
    expect($('status').textContent).toBe('');
    expect(events).toEqual([
      { query: 'яяя', found: 0 },
      { query: 'анна', found: 1 },
      { query: '', found: 3 },
    ]);
  });

  it('открытый диалог остаётся открытым, даже если его скрыл фильтр', () => {
    type('релиз');
    expect(shown()).toEqual(['Команда']);
    expect(activeChat(chat())).toBe('anna');
    expect($('log-anna').hidden).toBe(false);
  });

  it('Enter открывает первый найденный диалог, Esc очищает запрос', () => {
    type('ольга');
    const enter = press(search(), { key: 'Enter' });
    expect(enter.defaultPrevented).toBe(true);
    expect(activeChat(chat())).toBe('olga');

    type('яяя');
    expect(press(search(), { key: 'Enter' }).defaultPrevented).toBe(false); // открывать нечего
    expect(press(search(), { key: 'Escape' }).defaultPrevented).toBe(true);
    expect(search().value).toBe('');
    expect(shown()).toHaveLength(3);
    // Esc в пустом поле браузеру не мешаем
    expect(press(search(), { key: 'Escape' }).defaultPrevented).toBe(false);
  });

  it('filterChats() работает и из кода', () => {
    expect(filterChats(chat(), 'анна')).toBe(1);
    expect(search().value).toBe('анна');
    expect(filterChats(chat(), '')).toBe(3);
  });
});

describe('chat: новый диалог', () => {
  let cleanup = () => {};
  beforeEach(() => {
    mockMatchMedia({ '(min-width: 64rem)': true });
    render(MARKUP);
    cleanup = mountChat(document);
  });
  afterEach(() => cleanup());

  const vera = {
    key: 'vera',
    name: 'Вера Крылова',
    role: 'Контент-менеджер',
    status: 'в сети',
    presence: 'online' as const,
    facts: [['Почта', 'v.krylova@rose.ru']] as Array<[string, string]>,
  };

  it('создаёт пустой диалог вверху списка со всеми частями; сам он не открывается', () => {
    let created: unknown;
    chat().addEventListener('rose:chat:create', (e) => (created = (e as CustomEvent).detail));
    const item = createChat(chat(), vera)!;

    const first = document.querySelector('.chat-list > li')!;
    expect(first.firstElementChild).toBe(item);
    expect(item.dataset.roseChatOpen).toBe('vera');
    expect(item.querySelector('.chat-item-name')!.textContent).toBe('Вера Крылова');
    expect(item.querySelector('.chat-item-text')!.textContent).toBe('Нет сообщений');
    expect(item.querySelector('.avatar')!.textContent).toBe('ВК');
    expect(item.querySelector('.avatar')!.getAttribute('data-status')).toBe('online');
    expect(created).toMatchObject({ key: 'vera', item });

    const parts = [...document.querySelectorAll<HTMLElement>('[data-rose-chat-panel="vera"]')];
    expect(parts.map((p) => p.className.split(' ')[0])).toEqual([
      'chat-head-who',
      'chat-log',
      'chat-profile-pane',
    ]);
    expect(parts.every((p) => p.hidden)).toBe(true);
    expect(parts[0]!.querySelector('.chat-head-name')!.textContent).toBe('Вера Крылова');
    expect(parts[0]!.querySelector('.chat-head-status')!.getAttribute('data-status')).toBe(
      'online',
    );
    expect(parts[1]!.getAttribute('aria-label')).toBe('Переписка: Вера Крылова');
    expect(parts[1]!.querySelector('.chat-empty')).not.toBeNull();
    expect(parts[2]!.querySelector('.chat-profile-role')!.textContent).toBe('Контент-менеджер');
    expect(parts[2]!.querySelector('.chat-profile-facts dd')!.textContent).toBe(
      'v.krylova@rose.ru',
    );
    expect(activeChat(chat())).toBe('anna');
  });

  it('открывается обычным openChat(); первое сообщение убирает подсказку и ставит «Сегодня»', () => {
    createChat(chat(), vera);
    expect(openChat(chat(), 'vera')).toBe(true);
    expect(activeChat(chat())).toBe('vera');
    const log = document.querySelector('.chat-log[data-rose-chat-panel="vera"]') as HTMLElement;
    expect(log.hidden).toBe(false);

    appendChatMessage(chat(), 'vera', { text: 'Привет, Вера!' });
    expect(log.querySelector('.chat-empty')).toBeNull();
    expect(log.querySelector('.chat-divider')!.textContent).toBe('Сегодня');
    expect([...log.querySelectorAll('.chat-bubble')].map((b) => b.textContent)).toEqual([
      'Привет, Вера!',
    ]);
    expect($('i-anna').closest('li')!.previousElementSibling!.textContent).toContain(
      'Привет, Вера!',
    );
  });

  it('повторный вызов с тем же ключом ничего не дублирует', () => {
    const one = createChat(chat(), vera);
    const two = createChat(chat(), vera);
    expect(two).toBe(one);
    expect(document.querySelectorAll('[data-rose-chat-open="vera"]')).toHaveLength(1);
    expect(document.querySelectorAll('[data-rose-chat-panel="vera"]')).toHaveLength(3);
    // и существующий диалог тоже: он не создаётся заново
    expect(createChat(chat(), { key: 'anna', name: 'Анна' })).toBe($('i-anna'));
    expect(document.querySelectorAll('[data-rose-chat-open="anna"]')).toHaveLength(1);
  });

  it('новый диалог проходит через текущий поиск', () => {
    const search = $('search') as HTMLInputElement;
    search.value = 'олег';
    createChat(chat(), { key: 'oleg', name: 'Олег Тихонов' });
    expect(($('empty') as HTMLElement).hidden).toBe(true);
    createChat(chat(), { key: 'ivan', name: 'Иван Сидоров' });
    expect(
      document.querySelector<HTMLElement>('[data-rose-chat-open="ivan"]')!.closest('li')!.hidden,
    ).toBe(true);
  });

  it('инициалы берутся из имени, а текст не разбирается как разметка', () => {
    const item = createChat(chat(), { key: 'x', name: '<b>тест</b> Иванов' })!;
    expect(item.querySelector('b')).toBeNull();
    expect(item.querySelector('.chat-item-name')!.textContent).toBe('<b>тест</b> Иванов');
    expect(item.querySelector('.avatar')!.textContent).toBe('BИ');
  });
});

describe('chat: «Назад» в браузере на узком экране', () => {
  let cleanup = () => {};
  const back = (state: unknown = null) =>
    window.dispatchEvent(new PopStateEvent('popstate', { state }));

  beforeEach(() => {
    mockMatchMedia({ '(min-width: 64rem)': false });
    history.replaceState(null, '');
    render(MARKUP);
    cleanup = mountChat(document);
  });
  afterEach(() => cleanup());

  it('открытый диалог — запись истории с тем же адресом', () => {
    const url = location.href;
    const length = history.length;
    click($('i-team'));
    expect(history.state).toEqual({ roseChat: 'team' });
    expect(history.length).toBe(length + 1);
    expect(location.href).toBe(url);
  });

  it('popstate без записи диалога возвращает к списку, с записью — снова к диалогу', () => {
    click($('i-team'));
    expect(chat().dataset.view).toBe('dialog');

    back(null);
    expect(chat().dataset.view).toBe('list');
    expect(document.activeElement).toBe($('i-team'));

    back({ roseChat: 'team' });
    expect(chat().dataset.view).toBe('dialog');
    expect(activeChat(chat())).toBe('team');
  });

  it('повторное открытие диалога из диалога запись не множит', () => {
    click($('i-team'));
    const length = history.length;
    openChat(chat(), 'olga');
    expect(history.length).toBe(length);
  });

  it('кнопка «К списку» возвращает к списку сразу и снимает запись истории', () => {
    const back1 = vi.spyOn(history, 'back');
    click($('i-team'));
    click($('back'));
    expect(chat().dataset.view).toBe('list');
    expect(back1).toHaveBeenCalledTimes(1);
  });

  it('без записи истории «К списку» history.back() не вызывает', () => {
    const back1 = vi.spyOn(history, 'back');
    openChat(chat(), 'team', { history: false });
    expect(history.state).toBeNull();
    click($('back'));
    expect(chat().dataset.view).toBe('list');
    expect(back1).not.toHaveBeenCalled();
  });

  it('на широком экране историю не трогает, а popstate ничего не переключает', () => {
    mockMatchMedia({ '(min-width: 64rem)': true });
    click($('i-team'));
    expect(history.state).toBeNull();
    back({ roseChat: 'olga' });
    expect(activeChat(chat())).toBe('team');
  });

  it('запись от прошлой загрузки при подключении забывается', () => {
    cleanup();
    history.replaceState({ roseChat: 'team', other: 1 }, '');
    cleanup = mountChat(document);
    expect(history.state).toEqual({ other: 1 });
    cleanup();
    history.replaceState({ roseChat: 'team' }, '');
    cleanup = mountChat(document);
    expect(history.state).toBeNull();
  });

  it('при отключении модуль перестаёт слушать popstate', () => {
    click($('i-team'));
    cleanup();
    back(null);
    expect(chat().dataset.view).toBe('dialog');
  });
});
