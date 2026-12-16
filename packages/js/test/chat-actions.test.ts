import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  activeChat,
  archiveChat,
  chatProfileOpen,
  chatUnreadCount,
  createChat,
  deleteChat,
  isChatMuted,
  mountChat,
  restoreChat,
  setChatMuted,
  setChatProfile,
} from '../src/modules/chat';
import { mountModal } from '../src/modules/modal';
import { click, key, mockMatchMedia, render } from './setup';

/** Меню диалога, карточка собеседника и окно подтверждения — как в apps/playground/chat.html. */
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
          <span class="chat-item-row"><span class="chat-item-name">Ольга</span></span>
          <span class="chat-item-row"><span class="chat-item-text">Спасибо</span></span>
        </span></a></li>
    </ul>
    <div id="none-list" data-rose-chat-none hidden>Диалогов нет</div>
    <button id="back" data-rose-chat-back>Назад</button>
    <section class="messenger-main" id="main">
      <div class="chat-head-who" data-rose-chat-panel="anna"><h2 class="chat-head-name" id="name-anna">Анна</h2></div>
      <div class="chat-head-who" data-rose-chat-panel="team" hidden><h2 class="chat-head-name">Команда</h2></div>
      <div class="chat-head-who" data-rose-chat-panel="olga" hidden><h2 class="chat-head-name">Ольга</h2></div>
      <div data-rose-dropdown>
        <button id="trigger" data-rose-dropdown-trigger>…</button>
        <div class="dropdown-menu" role="menu">
          <button id="act-profile" role="menuitem" data-rose-chat-action="profile">
            <span id="t-open" data-rose-chat-if="!profile">Открыть профиль</span>
            <span id="t-hide" data-rose-chat-if="profile" hidden>Скрыть профиль</span>
          </button>
          <button id="act-mute" role="menuitem" data-rose-chat-action="mute">
            <span id="t-mute" data-rose-chat-if="!muted">Отключить уведомления</span>
            <span id="t-unmute" data-rose-chat-if="muted" hidden>Включить уведомления</span>
          </button>
          <button id="act-archive" role="menuitem" data-rose-chat-action="archive">В архив</button>
          <button id="act-delete" role="menuitem" data-rose-chat-action="delete" data-rose-chat-confirm="confirm">Удалить</button>
          <button id="act-delete-now" role="menuitem" data-rose-chat-action="delete">Удалить сразу</button>
        </div>
      </div>
      <div class="chat-log" id="log-anna" tabindex="0" data-rose-chat-log data-rose-chat-panel="anna"><div class="chat"></div></div>
      <div class="chat-log" id="log-team" tabindex="0" data-rose-chat-log data-rose-chat-panel="team" hidden><div class="chat"></div></div>
      <div class="chat-log" id="log-olga" tabindex="0" data-rose-chat-log data-rose-chat-panel="olga" hidden><div class="chat"></div></div>
    </section>
    <div class="messenger" id="messenger">
      <aside class="chat-profile" id="profile">
        <button id="close" data-rose-chat-action="profile" aria-label="Закрыть профиль">×</button>
        <div class="chat-profile-pane" data-rose-chat-panel="anna">
          <button id="pane-mute" data-rose-chat-action="mute" aria-pressed="false">Без звука</button>
        </div>
        <div class="chat-profile-pane" data-rose-chat-panel="team" hidden></div>
        <div class="chat-profile-pane" data-rose-chat-panel="olga" hidden></div>
      </aside>
    </div>
    <form data-rose-chat-form><textarea id="field"></textarea><button type="submit">Отправить</button></form>
  </div>
  <dialog id="confirm"><b data-rose-chat-name></b><button id="yes" data-rose-modal-close="delete">Удалить</button><button id="no" data-rose-modal-close>Отмена</button></dialog>`;

const $ = (id: string) => document.getElementById(id)!;
const chat = () => $('chat');
const keys = () =>
  [...chat().querySelectorAll<HTMLElement>('[data-rose-chat-open]')].map(
    (i) => i.dataset.roseChatOpen,
  );

let stop = () => {};

/** Разметка и модули; wide — экран от 90rem (карточка собеседника рядом, список и диалог вместе). */
function mount(wide: boolean) {
  stop();
  mockMatchMedia({ '(min-width: 64rem)': wide, '(min-width: 90rem)': wide });
  render(MARKUP);
  const cleanups = [mountChat(document), mountModal(document)];
  stop = () => cleanups.forEach((fn) => fn());
}

beforeEach(() => {
  // история от прошлых тестов не должна «возвращать» диалоги по popstate
  vi.spyOn(history, 'back').mockImplementation(() => {});
});
afterEach(() => stop());

describe('chat: без звука', () => {
  beforeEach(() => mount(true));

  it('пункт меню переключает уведомления открытого диалога, значок есть в списке и в шапке', () => {
    const seen: unknown[] = [];
    chat().addEventListener('rose:chat:mute', (e) => seen.push((e as CustomEvent).detail.muted));

    click($('act-mute'));
    expect(isChatMuted(chat(), 'anna')).toBe(true);
    expect($('i-anna').hasAttribute('data-muted')).toBe(true);
    expect($('i-anna').querySelector('.chat-muted')).not.toBeNull();
    expect($('name-anna').querySelector('.chat-muted')?.getAttribute('aria-label')).toBe(
      'Уведомления отключены',
    );
    // чужие диалоги не затронуты
    expect($('i-team').querySelector('.chat-muted')).toBeNull();
    // подпись пункта меняется
    expect($('t-mute').hidden).toBe(true);
    expect($('t-unmute').hidden).toBe(false);
    expect($('pane-mute').getAttribute('aria-pressed')).toBe('true');

    click($('act-mute'));
    expect(isChatMuted(chat(), 'anna')).toBe(false);
    expect(chat().querySelectorAll('.chat-muted')).toHaveLength(0);
    expect($('t-mute').hidden).toBe(false);
    expect($('pane-mute').getAttribute('aria-pressed')).toBe('false');
    expect(seen).toEqual([true, false]);
  });

  it('значок стоит перед временем, а подпись пункта следует за открытым диалогом', () => {
    setChatMuted(chat(), 'team', true);
    const row = $('i-team').querySelector('.chat-item-row')!;
    expect(row.children[1]).toBe(row.querySelector('.chat-muted'));
    expect(row.children[2]).toBe(row.querySelector('.chat-item-time'));
    // открыт Анна — для неё уведомления включены
    expect($('t-mute').hidden).toBe(false);
    click($('i-team'));
    expect($('t-unmute').hidden).toBe(false);
  });

  it('кнопка в карточке собеседника относится к диалогу карточки', () => {
    click($('pane-mute'));
    expect(isChatMuted(chat(), 'anna')).toBe(true);
  });

  it('setChatMuted(): false для неизвестного диалога, счётчик непрочитанных не меняется', () => {
    expect(setChatMuted(chat(), 'nobody')).toBe(false);
    setChatMuted(chat(), 'team', true);
    expect(chatUnreadCount(chat())).toBe(3);
  });
});

describe('chat: карточка собеседника', () => {
  it('на широком экране открыта по умолчанию, «Скрыть профиль» прячет её', () => {
    mount(true);
    expect(chatProfileOpen(chat())).toBe(true);
    expect($('t-hide').hidden).toBe(false);
    click($('act-profile'));
    expect(chat().dataset.profile).toBe('closed');
    expect(chatProfileOpen(chat())).toBe(false);
    expect($('t-open').hidden).toBe(false);
    expect($('main').inert).toBe(false);
    click($('act-profile'));
    expect(chat().dataset.profile).toBe('open');
  });

  it('на узком экране выезжает шторкой: лента недоступна, Escape и кнопка закрывают, фокус возвращается', async () => {
    mount(false);
    expect(chatProfileOpen(chat())).toBe(false);
    const states: boolean[] = [];
    chat().addEventListener('rose:chat:profile', (e) =>
      states.push((e as CustomEvent).detail.sheet),
    );

    $('trigger').focus();
    click($('act-profile'));
    expect(chat().dataset.profile).toBe('open');
    expect($('main').inert).toBe(true);
    await Promise.resolve();
    expect(document.activeElement).toBe($('close'));

    key(document.body, 'Escape');
    expect(chat().dataset.profile).toBe('closed');
    expect($('main').inert).toBe(false);
    expect(document.activeElement).toBe($('trigger'));

    click($('act-profile'));
    click($('close'));
    expect(chatProfileOpen(chat())).toBe(false);
    expect(states).toEqual([true, false, true, false]);
  });

  it('клик по затемнению (сам .messenger) закрывает шторку, на широком экране — ничего', () => {
    mount(false);
    setChatProfile(chat(), true);
    click($('messenger'));
    expect(chatProfileOpen(chat())).toBe(false);

    mount(true);
    click($('messenger'));
    expect(chatProfileOpen(chat())).toBe(true);
  });

  it('возврат к списку закрывает шторку', () => {
    mount(false);
    click($('i-anna'));
    setChatProfile(chat(), true);
    click($('back'));
    expect(chatProfileOpen(chat())).toBe(false);
  });
});

describe('chat: архив', () => {
  it('на широком экране открывает следующий, счётчики и список верны, «Отменить» возвращает на место', () => {
    mount(true);
    const unread: number[] = [];
    chat().addEventListener('rose:chat:unread', (e) =>
      unread.push((e as CustomEvent).detail.count),
    );

    click($('act-archive'));
    expect(keys()).toEqual(['team', 'olga']);
    expect(activeChat(chat())).toBe('team'); // открыт следующий
    expect(chatUnreadCount(chat())).toBe(0); // его счётчик снят при открытии
    expect($('log-team').hidden).toBe(false);
    expect($('log-anna').hidden).toBe(true);
    expect(unread.at(-1)).toBe(0);

    expect(restoreChat(chat(), 'anna', { open: true })).toBe(true);
    expect(keys()).toEqual(['anna', 'team', 'olga']);
    expect(activeChat(chat())).toBe('anna');
    expect(restoreChat(chat(), 'anna')).toBe(false); // второй раз — нечего возвращать
  });

  it('последний диалог в списке уступает предыдущему; архивный счётчик непрочитанных уходит из суммы', () => {
    mount(true);
    expect(chatUnreadCount(chat())).toBe(3);
    archiveChat(chat(), 'team'); // не открытый, с непрочитанными
    expect(chatUnreadCount(chat())).toBe(0);
    expect(activeChat(chat())).toBe('anna');
    restoreChat(chat(), 'team');
    expect(chatUnreadCount(chat())).toBe(3);
    expect(keys()).toEqual(['anna', 'team', 'olga']);

    click($('i-olga'));
    archiveChat(chat(), 'olga');
    expect(activeChat(chat())).toBe('team');
  });

  it('на узком экране возвращает к списку и не читает соседа', () => {
    mount(false);
    click($('i-anna'));
    expect(chat().dataset.view).toBe('dialog');
    click($('act-archive'));
    expect(chat().dataset.view).toBe('list');
    expect(activeChat(chat())).toBe('team');
    expect(chatUnreadCount(chat())).toBe(3);
  });

  it('все диалоги в архиве: показывается заглушка, диалог возвращается и снова становится открытым', () => {
    mount(true);
    for (const k of ['anna', 'team', 'olga']) archiveChat(chat(), k);
    expect(keys()).toEqual([]);
    expect(activeChat(chat())).toBeNull();
    expect(chat().hasAttribute('data-empty')).toBe(true);
    expect($('none-list').hidden).toBe(false);
    expect(
      [...chat().querySelectorAll<HTMLElement>('[data-rose-chat-panel]')].every((p) => p.hidden),
    ).toBe(true);

    restoreChat(chat(), 'team');
    expect(chat().hasAttribute('data-empty')).toBe(false);
    expect($('none-list').hidden).toBe(true);
    expect(activeChat(chat())).toBe('team');
    expect($('log-team').hidden).toBe(false);
  });

  it('createChat() с ключом архивного диалога возвращает его, а не плодит копию', () => {
    mount(true);
    archiveChat(chat(), 'olga');
    const item = createChat(chat(), { key: 'olga', name: 'Ольга' });
    expect(item?.id).toBe('i-olga');
    expect(keys()).toEqual(['anna', 'team', 'olga']);
    expect(chat().querySelectorAll('[data-rose-chat-panel="olga"]').length).toBe(3); // без копий
  });

  it('черновик архивного диалога возвращается вместе с ним', () => {
    mount(true);
    (document.getElementById('field') as HTMLTextAreaElement).value = 'не отправил';
    archiveChat(chat(), 'anna');
    expect((document.getElementById('field') as HTMLTextAreaElement).value).toBe('');
    restoreChat(chat(), 'anna', { open: true });
    expect((document.getElementById('field') as HTMLTextAreaElement).value).toBe('не отправил');
  });

  it('события archive и restore несут ключ и пункт списка', () => {
    mount(true);
    const seen: string[] = [];
    for (const name of ['archive', 'restore'])
      chat().addEventListener(`rose:chat:${name}`, (e) =>
        seen.push(`${name}:${(e as CustomEvent).detail.key}:${(e as CustomEvent).detail.item.id}`),
      );
    archiveChat(chat(), 'olga');
    restoreChat(chat(), 'olga');
    expect(seen).toEqual(['archive:olga:i-olga', 'restore:olga:i-olga']);
  });
});

describe('chat: удаление', () => {
  beforeEach(() => mount(true));

  it('с окном подтверждения: сначала спрашивает с именем собеседника, удаляет только после «Удалить»', () => {
    const dialog = $('confirm') as HTMLDialogElement;

    click($('act-delete'));
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('[data-rose-chat-name]')!.textContent).toBe('Анна');
    expect(keys()).toContain('anna');

    click($('no'));
    expect(keys()).toContain('anna');

    click($('act-delete'));
    click($('yes'));
    expect(keys()).toEqual(['team', 'olga']);
    expect(activeChat(chat())).toBe('team');
    // диалог стёрт вместе с лентой и карточкой собеседника
    expect(chat().querySelectorAll('[data-rose-chat-panel="anna"]')).toHaveLength(0);
  });

  it('без окна подтверждения удаляет сразу, событие несёт ключ', () => {
    const keysSeen: string[] = [];
    chat().addEventListener('rose:chat:delete', (e) =>
      keysSeen.push((e as CustomEvent).detail.key),
    );
    click($('act-delete-now'));
    expect(keysSeen).toEqual(['anna']);
    expect(keys()).toEqual(['team', 'olga']);
  });

  it('удалённый диалог нельзя вернуть из архива, createChat() делает новый пустой', () => {
    expect(deleteChat(chat(), 'olga')).toBe(true);
    expect(restoreChat(chat(), 'olga')).toBe(false);
    expect(deleteChat(chat(), 'olga')).toBe(false);
    const item = createChat(chat(), { key: 'olga', name: 'Ольга' });
    expect(item?.id).not.toBe('i-olga');
    expect(chat().querySelectorAll('[data-rose-chat-panel="olga"]').length).toBe(3);
  });

  it('архивный диалог тоже можно удалить: переписка стирается, вернуть его нельзя', () => {
    archiveChat(chat(), 'olga');
    expect(deleteChat(chat(), 'olga')).toBe(true);
    expect(restoreChat(chat(), 'olga')).toBe(false);
    expect(chat().querySelectorAll('[data-rose-chat-panel="olga"]')).toHaveLength(0);
  });
});
