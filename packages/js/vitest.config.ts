import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'happy-dom',
    globals: true,
    restoreMocks: true,
    setupFiles: ['./test/setup.ts'],
  },
});
