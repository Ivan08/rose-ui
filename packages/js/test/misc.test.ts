import { afterEach, describe, expect, it } from 'vitest';
import { initRose } from '../src';
import { mountDismiss } from '../src/modules/dismiss';
import { mountModal } from '../src/modules/modal';
import { click, mockMatchMedia, render } from './setup';

describe('dismiss', () => {
  let cleanup = () => {};
  afterEach(() => cleanup());

  it('удаляет ближайший закрываемый блок', () => {
    render('<div data-rose-dismissible id="a"><button data-rose-dismiss>×</button></div>');
    cleanup = mountDismiss(document);
    click(document.querySelector('[data-rose-dismiss]'));
    expect(document.getElementById('a')).toBeNull();
  });

  it('скрывает по селектору и уважает отмену', () => {
    render(`
      <div id="b" data-rose-dismiss-mode="hide"></div><button id="hide" data-rose-dismiss="#b"></button>
      <div id="c" data-rose-dismissible><button id="keep" data-rose-dismiss></button></div>`);
    cleanup = mountDismiss(document);
    click(document.getElementById('hide'));
    expect(document.getElementById('b')!.hidden).toBe(true);

    document.getElementById('c')!.addEventListener('rose:dismiss', (e) => e.preventDefault());
    click(document.getElementById('keep'));
    expect(document.getElementById('c')).not.toBeNull();
  });
});

describe('modal', () => {
  let cleanup = () => {};
  afterEach(() => cleanup());

  it('открывает и закрывает <dialog> по data-атрибутам', () => {
    render(`
      <button data-rose-modal-open="m">open</button>
      <dialog id="m"><button data-rose-modal-close="ok">ok</button></dialog>`);
    cleanup = mountModal(document);
    const dialog = document.getElementById('m') as HTMLDialogElement;

    click(document.querySelector('[data-rose-modal-open]'));
    expect(dialog.open).toBe(true);

    click(document.querySelector('[data-rose-modal-close]'));
    expect(dialog.open).toBe(false);
    expect(dialog.returnValue).toBe('ok');
  });
});

describe('initRose', () => {
  it('идемпотентен и снимает обработчики', () => {
    mockMatchMedia();
    render('<div data-rose-dismissible id="x"><button data-rose-dismiss></button></div>');
    const destroy = initRose();
    expect(initRose()).toBe(destroy);
    destroy();
    click(document.querySelector('[data-rose-dismiss]'));
    expect(document.getElementById('x')).not.toBeNull();
  });
});
