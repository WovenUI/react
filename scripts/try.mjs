// Version matrix: in a copy of the repo per React line, typechecks against that line's types and
// runs the test suite with WOVEN_STRICT_CONSOLE, so a React warning fails the run (test/setup.ts).
// Usage: pnpm try [scenario...] [--dir <work dir>]
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const scenarios = [
  {
    name: 'react-18.3',
    devDependencies: {
      react: '~18.3.1',
      'react-dom': '~18.3.1',
      '@types/react': '~18.3.0',
      '@types/react-dom': '~18.3.0',
      '@testing-library/react': '^16.3.0',
      '@testing-library/dom': '^10.4.0',
    },
  },
  {
    name: 'react-19',
    devDependencies: {
      react: '^19.0.0',
      'react-dom': '^19.0.0',
      '@types/react': '^19.0.0',
      '@types/react-dom': '^19.0.0',
      '@testing-library/react': '^16.3.0',
      '@testing-library/dom': '^10.4.0',
    },
  },
  {
    name: 'react-canary',
    devDependencies: {
      react: 'canary',
      'react-dom': 'canary',
      '@types/react': '^19.0.0',
      '@types/react-dom': '^19.0.0',
      '@testing-library/react': '^16.3.0',
      '@testing-library/dom': '^10.4.0',
    },
  },
];

const skipped = new Set(['node_modules', 'dist', 'coverage', 'dist-docs', '.git']);
const args = process.argv.slice(2);
const dirFlag = args.indexOf('--dir');
const workDir = dirFlag === -1 ? join(tmpdir(), 'wovenui-react-try') : args.splice(dirFlag, 2)[1];
const selected = args.length ? scenarios.filter((s) => args.includes(s.name)) : scenarios;

if (!workDir || selected.length === 0) {
  console.error(`Usage: pnpm try [${scenarios.map((s) => s.name).join(' | ')}...] [--dir <work dir>]`);
  process.exit(2);
}

// A fresh run folder each time: pnpm trusts an existing node_modules, so a reused copy keeps any
// file removed since (macOS clears old files from the temp folder) and fails with missing modules.
mkdirSync(workDir, { recursive: true });
const runDir = mkdtempSync(join(workDir, 'run-'));

const run = (cmd, cmdArgs, cwd, env) => spawnSync(cmd, cmdArgs, { cwd, stdio: 'inherit', env: { ...process.env, ...env } }).status ?? 1;

const results = selected.map((scenario) => {
  const dir = join(runDir, scenario.name);
  cpSync(root, dir, {
    recursive: true,
    filter: (src) => src === root || !skipped.has(basename(src)) || dirname(src) !== root,
  });

  const pkgPath = join(dir, 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  Object.assign(pkg.devDependencies, scenario.devDependencies);
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

  console.log(`\n== ${scenario.name} in ${dir}`);
  const install = run('pnpm', ['install', '--no-frozen-lockfile'], dir);
  if (install !== 0) return { name: scenario.name, steps: { install } };
  run('node', ['-e', "for (const p of ['react','react-dom','@types/react']) console.log(p, require(p + '/package.json').version)"], dir);
  const typecheck = run('pnpm', ['exec', 'tsc', '--noEmit'], dir);
  const test = run('pnpm', ['exec', 'vitest', 'run'], dir, { WOVEN_STRICT_CONSOLE: '1' });
  return { name: scenario.name, steps: { install, typecheck, test } };
});

console.log(`\nScenario results (copies in ${runDir})`);
const passed = (r) => Object.values(r.steps).every((status) => status === 0);
for (const r of results) {
  const steps = Object.entries(r.steps).map(([step, status]) => `${step} ${status === 0 ? 'pass' : `FAIL (exit ${status})`}`);
  console.log(`  ${passed(r) ? 'pass' : 'FAIL'}  ${r.name}: ${steps.join(', ')}`);
}
process.exit(results.every(passed) ? 0 : 1);
