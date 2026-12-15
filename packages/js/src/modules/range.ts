import { delegate, type Cleanup, type Root } from '../core/dom';

/** Обновляет --value у <input type="range" class="range"> — заливка дорожки в WebKit. */
export function syncRange(input: HTMLInputElement): void {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const pct = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
  input.style.setProperty('--value', `${pct}%`);
  const output = input.id
    ? document.querySelector<HTMLOutputElement>(`output[for~="${input.id}"]`)
    : null;
  if (output) output.value = input.value;
}

export function mountRange(root: Root): Cleanup {
  root.querySelectorAll<HTMLInputElement>('input.range').forEach(syncRange);
  return delegate(root, 'input', 'input.range', (_event, input) =>
    syncRange(input as HTMLInputElement),
  );
}
