

import { copyFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const nodeModules = join(__dirname, '..', 'node_modules');

const patches = [
  {
    src: join(__dirname, 'random-id.patch.js'),
    dest: join(nodeModules, 'json-server', 'lib', 'random-id.js'),
    name: 'json-server/lib/random-id.js  (max+1 integer IDs)',
  },
  {
    src: join(__dirname, 'service.patch.js'),
    dest: join(nodeModules, 'json-server', 'lib', 'service.js'),
    name: 'json-server/lib/service.js    (pass items to randomId)',
  },
  {
    src: join(__dirname, 'app.patch.js'),
    dest: join(nodeModules, 'json-server', 'lib', 'app.js'),
    name: 'json-server/lib/app.js        (coerce string id → number in GET/PUT/PATCH/DELETE)',
  },
  {
    src: join(__dirname, 'milliparsec-index.patch.js'),
    dest: join(nodeModules, 'milliparsec', 'dist', 'index.js'),
    name: 'milliparsec/dist/index.js     (50MB body limit)',
  },
];

let ok = 0;
for (const { src, dest, name } of patches) {
  if (!existsSync(dest)) {
    console.warn(`  Target not found, skipping: ${name}`);
    continue;
  }
  copyFileSync(src, dest);
  console.log(`  Patched: ${name}`);
  ok++;
}

console.log(`\nPatches applied: ${ok}/${patches.length}`);
