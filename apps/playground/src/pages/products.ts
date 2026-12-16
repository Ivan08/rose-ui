/**
 * Страница «Товары»: действия над карточками каталога (см. row-actions.ts).
 * Меню карточки, название товара и кнопки помечены data-action:
 *   view      — быстрый просмотр товара (фото-плейсхолдер, цена, остаток, описание);
 *   edit      — форма «Товар» (та же, что у «Добавить товар») с данными карточки;
 *   duplicate — копия карточки первой в каталоге;
 *   archive   — карточка уходит из списка, уведомление с «Отменить» возвращает её;
 *   remove    — то же, но сначала подтверждение.
 *
 * Данные товара — в самой карточке: цена, остаток, продажи и дата добавления лежат в data-sort-*
 * (по ним же работает сортировка), категория — в data-category, описание — в data-description,
 * название, артикул и рейтинг — в тексте. Остаток 6 и меньше — data-stock="low" и метка «Мало»,
 * нулевой — data-stock="out" и «Нет в наличии» (по ним фильтры «Склад» и счётчики).
 */
import type { IconName } from '@rose-ui/icons';
import { openModal, refreshTable } from '@rose-ui/js';
import {
  TODAY,
  cloneRow,
  confirmAction,
  invalid,
  labelMenuTrigger,
  money,
  mountRowActions,
  notify,
  prependRow,
  svg,
  removeRows,
  bindDialog,
  showRow,
  type ActionContext,
} from './row-actions';

interface Product {
  name: string;
  sku: string;
  category: string;
  price: number;
  /** Зачёркнутая прежняя цена; 0 — скидки нет. */
  old: number;
  stock: number;
  description: string;
  rating: string;
  sales: number;
  added: string;
  icon: IconName;
}

const CATEGORIES: Record<string, { label: string; tone: string; icon: IconName }> = {
  electronics: { label: 'Электроника', tone: 'neutral', icon: 'laptop' },
  audio: { label: 'Аудио', tone: 'info', icon: 'headphones' },
  smart: { label: 'Умный дом', tone: 'success', icon: 'lightbulb' },
  accessories: { label: 'Аксессуары', tone: 'warning', icon: 'shopping-bag' },
};
/** Остаток, с которого товар считается «заканчивающимся». */
const LOW_STOCK = 6;

const $ = <T extends HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector)!;
const grid = () => $('#product-grid');
const cards = () => [...grid().querySelectorAll<HTMLElement>('.product-card')];
const digits = (text: string) => Number(text.replace(/\D/g, '')) || 0;
const rub = (n: number) => `${money(n)} ₽`;

// ── Модель карточки ──────────────────────────────────────────────────────────

function read(card: HTMLElement): Product {
  const meta = card.querySelectorAll<HTMLElement>('.product-meta > span');
  return {
    name: $('.product-title a', card).textContent!.trim(),
    sku: $('.product-sku', card).textContent!.trim(),
    category: card.dataset.category ?? 'electronics',
    price: Number(card.dataset.sortPrice) || 0,
    old: digits(card.querySelector('.product-price-old')?.textContent ?? ''),
    stock: Number(card.dataset.sortStock) || 0,
    description: card.dataset.description ?? '',
    rating: $('b', meta[0]!).textContent!.trim(),
    sales: Number(card.dataset.sortSales) || 0,
    added: card.dataset.sortAdded ?? TODAY,
    icon:
      (card.querySelector('.product-media svg')?.getAttribute('data-icon') as IconName) ??
      'package',
  };
}

const stockOf = (stock: number) => (stock <= 0 ? 'out' : stock <= LOW_STOCK ? 'low' : '');

/** Метка «Мало» / «Нет в наличии» над фото. */
const flagHtml = (stock: number) =>
  stock <= 0
    ? '<span class="badge badge-dot tone-danger">Нет в наличии</span>'
    : stock <= LOW_STOCK
      ? '<span class="badge badge-dot tone-warning">Мало</span>'
      : '';

/** Записывает модель в карточку: тексты, data-атрибуты, метки остатка, цена и подписи меню. */
function write(card: HTMLElement, p: Product): void {
  const category = CATEGORIES[p.category] ?? CATEGORIES.electronics!;
  Object.assign(card.dataset, {
    category: p.category,
    sortPrice: String(p.price),
    sortStock: String(p.stock),
    sortSales: String(p.sales),
    sortAdded: p.added,
    description: p.description,
  });
  const stock = stockOf(p.stock);
  if (stock) card.dataset.stock = stock;
  else delete card.dataset.stock;
  card.className = card.className.replace(/\btone-\w+/, `tone-${category.tone}`);

  const media = $('.product-media', card);
  if (media.querySelector('svg')?.getAttribute('data-icon') !== p.icon)
    media.innerHTML = svg(p.icon);
  $('.product-category', card).textContent = category.label;
  $('.product-title a', card).textContent = p.name;
  $('.product-sku', card).textContent = p.sku;

  const flags = card.querySelector('.product-flags');
  if (stock) {
    if (flags) flags.innerHTML = flagHtml(p.stock);
    else
      $('.product-info', card).insertAdjacentHTML(
        'afterbegin',
        `<div class="product-flags">${flagHtml(p.stock)}</div>`,
      );
  } else flags?.remove();

  $('.product-price', card).textContent = rub(p.price);
  const old = card.querySelector('.product-price-old');
  if (p.old > p.price) {
    if (old) old.textContent = rub(p.old);
    else
      $('.product-price', card).insertAdjacentHTML(
        'afterend',
        `<s class="product-price-old">${rub(p.old)}</s>`,
      );
  } else old?.remove();

  const meta = card.querySelectorAll<HTMLElement>('.product-meta > span');
  $('b', meta[0]!).textContent = p.rating;
  $('b', meta[1]!).textContent = String(p.sales);
  $('b', meta[2]!).textContent = String(p.stock);
  labelMenuTrigger(card, p.name);
}

const skuTaken = (sku: string, except?: HTMLElement) =>
  cards().some((card) => card !== except && read(card).sku.toLowerCase() === sku.toLowerCase());

// ── Быстрый просмотр ─────────────────────────────────────────────────────────

const view = $<HTMLDialogElement>('#product-view');
let viewCard: HTMLElement | null = null;

function fillView(card: HTMLElement): void {
  viewCard = card;
  bindDialog(view, [card]);
  const p = read(card);
  const category = CATEGORIES[p.category] ?? CATEGORIES.electronics!;
  const text = (key: string, value: string) => ($(`[data-pv="${key}"]`, view).textContent = value);
  text('category', category.label);
  text('name', p.name);
  text('price', rub(p.price));
  const old = $('[data-pv="old"]', view);
  old.hidden = p.old <= p.price;
  old.textContent = p.old > p.price ? rub(p.old) : '';
  text('description', p.description || 'Описание пока не добавлено.');
  text('sku', p.sku);
  text(
    'stock',
    p.stock <= 0
      ? 'Нет в наличии'
      : p.stock <= LOW_STOCK
        ? `${p.stock} шт. — заканчивается`
        : `${p.stock} шт.`,
  );
  text('rating', p.rating === '—' ? 'Пока без оценок' : `${p.rating} из 5`);
  text('sales', p.sales.toLocaleString('ru-RU'));

  // Фото-плейсхолдер: тон и значок товара, метка остатка поверх
  const media = $('[data-pv="media"]', view);
  media.className = `product-media tone-${category.tone} rounded-(--rose-radius-card) [&>svg]:size-20`;
  const flag = flagHtml(p.stock);
  media.innerHTML = svg(p.icon) + (flag ? `<div class="product-flags">${flag}</div>` : '');
}

// ── Форма «Товар» ────────────────────────────────────────────────────────────

const dialog = $<HTMLDialogElement>('#product-form');
const form = $<HTMLFormElement>('form', dialog);
const field = <T extends HTMLElement = HTMLInputElement>(name: string) => $<T>(`#product-${name}`);
let editing: HTMLElement | null = null;

function fillForm(card: HTMLElement | null): void {
  const p = card ? read(card) : null;
  $('#product-form-title').textContent = p ? 'Изменить товар' : 'Новый товар';
  $('#product-form-description').textContent = p
    ? 'Изменения применятся сразу после сохранения.'
    : 'Карточка появится первой в каталоге.';
  $('#product-submit').textContent = p ? 'Сохранить' : 'Добавить';
  field('name').value = p?.name ?? '';
  field('sku').value = p?.sku ?? '';
  field<HTMLSelectElement>('category').value = p?.category ?? 'electronics';
  field('price').value = p ? String(p.price) : '';
  field('stock').value = p ? String(p.stock) : '';
  field<HTMLTextAreaElement>('description').value = p?.description ?? '';
  for (const input of form.querySelectorAll<HTMLInputElement>('input')) input.setCustomValidity('');
}

form.addEventListener('input', (event) =>
  (event.target as HTMLInputElement).setCustomValidity?.(''),
);
// Открыли кнопкой «Добавить товар» (data-rose-modal-open) — это создание; правку открывает action «edit»
dialog.addEventListener('rose:modal:open', () => {
  if (!editing) fillForm(null);
});
dialog.addEventListener('close', () => {
  editing = null;
});

form.addEventListener('submit', (event) => {
  const name = field('name').value.trim();
  const price = Number(field('price').value.replace(/\s/g, '').replace(',', '.'));
  const stock = Number(field('stock').value.replace(/\s/g, ''));
  const category = field<HTMLSelectElement>('category').value;
  let sku = field('sku').value.trim().toUpperCase();
  if (!(price > 0)) return invalid(field('price'), 'Укажите цену в рублях', event);
  if (!Number.isInteger(stock) || stock < 0) {
    return invalid(field('stock'), 'Остаток — целое число, не меньше нуля', event);
  }
  if (!sku) sku = `NEW-${String(cards().length + 1).padStart(4, '0')}`;
  if (skuTaken(sku, editing ?? undefined)) {
    return invalid(field('sku'), 'Товар с таким артикулом уже есть', event);
  }

  const old = editing ? read(editing) : null;
  const card = editing ?? cloneRow(cards()[0]!);
  const same = old?.category === category;
  write(card, {
    name,
    sku,
    category,
    price,
    old: old && old.old > price ? old.old : 0, // скидка пропадает, когда цену подняли выше прежней
    stock,
    description: field<HTMLTextAreaElement>('description').value.trim(),
    rating: old?.rating ?? '—',
    sales: old?.sales ?? 0,
    added: old?.added ?? TODAY,
    icon: old && same ? old.icon : (CATEGORIES[category]?.icon ?? 'package'),
  });
  if (editing) {
    refreshTable(card.closest('[data-rose-table]')!);
    showRow(card);
    if (view.open && viewCard === card) fillView(card);
    notify('Товар обновлён', name);
  } else {
    prependRow(card, grid());
    notify('Товар добавлен', `${name} — первый в каталоге`);
  }
});

// ── Действия карточки ────────────────────────────────────────────────────────

const askEdit = ({ rows }: ActionContext) => {
  editing = rows[0]!;
  fillForm(editing);
  openModal(dialog);
};

mountRowActions({
  view: ({ rows }) => {
    fillView(rows[0]!);
    openModal(view);
  },
  edit: askEdit,

  duplicate: ({ rows }) => {
    const p = read(rows[0]!);
    let sku = `${p.sku}-COPY`;
    for (let n = 2; skuTaken(sku); n++) sku = `${p.sku}-COPY${n}`;
    const copy = cloneRow(rows[0]!);
    write(copy, { ...p, name: `${p.name} (копия)`, sku, sales: 0, rating: '—', added: TODAY });
    prependRow(copy, rows[0]!.parentElement!);
    notify('Копия создана', `${p.name} — первая в каталоге`);
  },

  archive: ({ rows }) => {
    removeRows(rows, { title: 'Товар в архиве', text: read(rows[0]!).name });
  },

  remove: async ({ rows }) => {
    const { name } = read(rows[0]!);
    const ok = await confirmAction({
      title: 'Удалить товар?',
      text: `«${name}» исчезнет из каталога вместе с остатками. Сразу после удаления товар можно вернуть.`,
      ok: 'Удалить',
    });
    if (ok) removeRows(rows, { title: 'Товар удалён', text: name });
  },
});

view.addEventListener('close', () => {
  viewCard = null;
});
