// Contract coverage gate (CONVENTIONS.md). Every documented component needs a test
// file that names each of its props, callbacks and blocks. Usage: node scripts/check-coverage.mjs
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(root, 'docs-app/generated/components.json');
const TESTS = join(root, 'test');

// Parts tested inside their parent: invocation name to the parent test file name (without .test.tsx).
// The part's own test file is used when it exists.
const EXCEPTIONS = {
  ButtonInner: 'button',
};

if (!existsSync(DOCS)) {
  console.error(`Missing ${relative(root, DOCS)}. Run: node scripts/build-docs.mjs`);
  process.exit(1);
}

const dasherize = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const has = (text, pattern) => new RegExp(pattern).test(text);

// Test titles and comments are prose, not code: a prop name there proves nothing.
const TITLE = /\b((?:test|it|describe)(?:\.\w+)*\(|\)\()\s*(['"`])(?:\\.|(?!\2)[^\\])*\2/g;
const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(TITLE, "$1''");
// Inside a JSX tag of a component, after its name; `=>` in an earlier attribute value is allowed.
const inTag = (name, after) => `<[A-Z][\\w.]*(?:=>|[^<>])*?\\s${escape(name)}${after}`;

const components = JSON.parse(readFileSync(DOCS, 'utf8')).components.filter((c) => c.kind === 'component');
const misses = [];
const counts = { components: 0, args: 0, callbacks: 0, blocks: 0 };

for (const c of components) {
  const own = join(TESTS, `${dasherize(c.name)}.test.tsx`);
  const file = existsSync(own) || !EXCEPTIONS[c.name] ? own : join(TESTS, `${EXCEPTIONS[c.name]}.test.tsx`);
  const rel = relative(root, file);
  if (!existsSync(file)) {
    misses.push(`${c.name}: no test file ${rel}`);
    continue;
  }
  counts.components++;
  const text = code(readFileSync(file, 'utf8'));
  const miss = (what) => misses.push(`${c.name}: ${what} not in ${rel}`);

  // A JSX prop: `name=...`, or the boolean shorthand followed by another prop or the tag end, inside
  // a component tag.
  for (const { name } of c.args) {
    counts.args++;
    if (!has(text, inTag(name, '(?==|\\s|/?>)'))) miss(`prop ${name}`);
  }
  for (const { name } of c.callbacks) {
    counts.callbacks++;
    if (!has(text, inTag(name, '='))) miss(`callback ${name}`);
  }
  // The default block is children (block form); a named block is the prop given a JSX node.
  for (const { name } of c.blocks) {
    counts.blocks++;
    const pattern = name === 'default' ? `</${escape(c.name)}\\s*>` : `(?<=\\s)${escape(name)}=\\{\\s*<`;
    if (!has(text, pattern)) miss(name === 'default' ? 'default block (children)' : `block ${name}={<...>}`);
  }
}

if (misses.length) {
  for (const m of misses) console.error(m);
  console.error(`\n${misses.length} misses across ${components.length} components.`);
  process.exit(1);
}
console.log(`Contract coverage: ${counts.components} components, ${counts.args} args, ${counts.callbacks} callbacks, ${counts.blocks} blocks.`);
