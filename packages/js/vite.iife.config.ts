import { defineConfig } from 'vite';

/** Сборка для подключения через <script> без сборщика: window.Rose, автозапуск. */
export default defineConfig({
  build: {
    target: 'es2020',
    sourcemap: true,
    emptyOutDir: false,
    lib: {
      entry: 'src/iife.ts',
      name: 'Rose',
      formats: ['iife'],
      fileName: () => 'rose.iife.js',
    },
  },
});
