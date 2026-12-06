import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, type Rollup } from 'vite';
import { beforeAll, describe, expect, test } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const work = join(tmpdir(), 'wovenui-react-tree-shake');
const pkgDir = join(work, 'node_modules/@wovenui/react');

describe('tree-shaking', () => {
  let code = '';

  beforeAll(async () => {
    mkdirSync(pkgDir, { recursive: true });
    execFileSync(join(root, 'node_modules/.bin/tsdown'), ['--out-dir', join(pkgDir, 'dist')], { cwd: root, stdio: 'pipe' });
    writeFileSync(join(pkgDir, 'package.json'), readFileSync(join(root, 'package.json')));
    writeFileSync(join(work, 'entry.js'), "import { Spinner } from '@wovenui/react';\nexport { Spinner };\n");

    const output = (await build({
      root: work,
      configFile: false,
      logLevel: 'silent',
      build: {
        write: false,
        lib: { entry: join(work, 'entry.js'), formats: ['es'], fileName: 'out' },
        rollupOptions: { external: (id) => /^(react|react-dom)(\/|$)|^@tanstack\/|^@dnd-kit\//.test(id) },
      },
    })) as Rollup.RollupOutput[];
    code = output[0]!.output.map((chunk) => (chunk.type === 'chunk' ? chunk.code : '')).join('\n');
    console.log(`Spinner-only consumer bundle: ${Buffer.byteLength(code)} bytes`);
  }, 120_000);

  test('a consumer importing only Spinner keeps no other component or heavy dependency', () => {
    expect(code).toContain('wu-spinner');
    expect(['DataTable', 'Dropdown', '@tanstack', '@dnd-kit'].filter((name) => code.includes(name))).toEqual([]);
  });
});
