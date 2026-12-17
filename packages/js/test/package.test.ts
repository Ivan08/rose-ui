import { describe, expect, it } from 'vitest';
import pkg from '../package.json';

describe('package.json', () => {
  // Без этих записей сборщик считает `import './auto'` в src/iife.ts лишним и выбрасывает его:
  // rose.iife.js перестаёт запускать initRose() сам.
  it('помечает точки входа с автозапуском как имеющие побочные эффекты', () => {
    expect(pkg.sideEffects).toEqual(
      expect.arrayContaining([
        './src/auto.ts',
        './src/iife.ts',
        './dist/auto.js',
        './dist/rose.iife.js',
      ]),
    );
  });
});
