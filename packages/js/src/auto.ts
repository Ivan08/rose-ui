/** Импорт с побочным эффектом: `import "@rose-ui/js/auto"` — и всё работает. */
import { initRose } from './index';

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => initRose(), { once: true });
} else {
  initRose();
}
