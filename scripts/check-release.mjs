// node scripts/check-release.mjs v0.1.0 — тег релиза совпадает с версией всех публикуемых пакетов.
import { readFileSync } from 'node:fs';

const tag = process.argv[2] ?? '';
const version = tag.replace(/^v/, '');
const packages = ['css', 'js', 'icons'].map((dir) => {
  const { name, version } = JSON.parse(readFileSync(`packages/${dir}/package.json`, 'utf8'));
  return { name, version };
});
const wrong = packages.filter((p) => p.version !== version);
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version) || wrong.length) {
  console.error(`Тег «${tag}» не совпадает с версиями пакетов:`);
  for (const p of packages) console.error(`  ${p.name}@${p.version}`);
  process.exit(1);
}
console.log(`Версия ${version}: ${packages.map((p) => p.name).join(', ')}`);
