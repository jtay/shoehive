// Copies dependency ranges from the repo into the templates, so a generated project uses
// the versions the repo tests with. The source of truth is the same as in
// test/template.test.ts: the root devDependencies, then the tic-tac-toe example's.
// Run it after a dependency bump: pnpm --filter create-shoehive sync:templates

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = (path) => fileURLToPath(new URL(`../../../${path}`, import.meta.url));
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

const root = readJson(repo('package.json'));
const example = readJson(repo('examples/tic-tac-toe/package.json'));
const expected = {
  ...root.devDependencies,
  ...example.devDependencies,
  ...example.dependencies,
};

const templates = fileURLToPath(new URL('../templates/', import.meta.url));
let changed = 0;
for (const name of readdirSync(templates)) {
  const file = join(templates, name, 'package.json');
  if (!statSync(join(templates, name)).isDirectory()) continue;
  const pkg = readJson(file);
  for (const field of ['dependencies', 'devDependencies']) {
    for (const [dep, range] of Object.entries(pkg[field] ?? {})) {
      if (dep === 'shoehive' || expected[dep] === undefined || expected[dep] === range) continue;
      console.log(`${name}: ${dep} ${range} -> ${expected[dep]}`);
      pkg[field][dep] = expected[dep];
      changed += 1;
    }
  }
  writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
}
console.log(changed === 0 ? 'Templates already match.' : `Updated ${String(changed)} ranges.`);
