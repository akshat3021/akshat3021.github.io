import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { projects } from '../src/data.mjs';

const out = resolve('dist');
const files = [
  'index.html', 'robots.txt', 'sitemap.xml', '.nojekyll',
  ...['app.mjs', 'data.mjs', 'engine.mjs', 'config.mjs', 'sculpture.mjs',
      'ambient.mjs', 'signature.mjs', 'signature-data.mjs', 'styles.css']
    .map(name => `src/${name}`),
  ...[...new Set([...projects.map(p => p.image).filter(Boolean),
    'portrait.webp', 'social.webp', 'favicon.svg', 'resume.pdf'])]
    .map(name => `assets/${name}`)
];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const file of files) {
  const target = resolve(out, file);
  await mkdir(dirname(target), { recursive: true });
  await cp(file, target);
}
console.log(`Static production build created in dist/ (${files.length} approved files).`);
