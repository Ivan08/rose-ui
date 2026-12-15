import { combine, delegate, emit, type Cleanup, type Root } from '../core/dom';

/**
 * Зона загрузки: <label class="dropzone"> <input type="file" class="sr-only"> … </label>
 * Подсвечивает зону при перетаскивании (data-dragover), кладёт брошенные файлы в input
 * и пишет их имена в [data-rose-dropzone-files] внутри зоны, если такой элемент есть.
 */
export function describeFiles(files: FileList | File[]): string {
  const list = [...files];
  if (list.length === 0) return '';
  if (list.length === 1) return list[0]!.name;
  return `${list[0]!.name} и ещё ${list.length - 1}`;
}

function update(zone: HTMLElement, input: HTMLInputElement): void {
  const files = input.files ?? [];
  const label = zone.querySelector<HTMLElement>('[data-rose-dropzone-files]');
  if (label) {
    label.dataset.default ??= label.textContent ?? '';
    label.textContent = describeFiles(files) || label.dataset.default;
  }
  zone.toggleAttribute('data-filled', files.length > 0);
  emit(zone, 'dropzone:change', { files: [...files] });
}

export function mountDropzone(root: Root): Cleanup {
  const zoneOf = (el: HTMLElement) => el.closest<HTMLElement>('.dropzone');
  const inputOf = (zone: HTMLElement) => zone.querySelector<HTMLInputElement>('input[type="file"]');

  return combine([
    delegate(root, 'dragover', '.dropzone', (event, zone) => {
      event.preventDefault();
      zone.setAttribute('data-dragover', '');
    }),
    delegate(root, 'dragleave', '.dropzone', (event, zone) => {
      const next = event.relatedTarget;
      if (!(next instanceof Node) || !zone.contains(next)) zone.removeAttribute('data-dragover');
    }),
    delegate(root, 'drop', '.dropzone', (event, zone) => {
      event.preventDefault();
      zone.removeAttribute('data-dragover');
      const input = inputOf(zone);
      const files = event.dataTransfer?.files;
      if (!input || !files?.length) return;
      input.files = files;
      update(zone, input);
    }),
    delegate(root, 'change', '.dropzone input[type="file"]', (_event, input) => {
      const zone = zoneOf(input);
      if (zone) update(zone, input as HTMLInputElement);
    }),
  ]);
}
