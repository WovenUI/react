import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compileStringAsync, type FileImporter } from 'sass-embedded';
import { describe, expect, test } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// Resolves `@wovenui/<name>[/<entry>]` through the package `sass` export, as Vite does for a host app.
const packageImporter: FileImporter<'async'> = {
  findFileUrl(url, { containingUrl }) {
    const match = url.match(/^(@wovenui\/[^/]+)(\/.+)?$/);
    if (!match) return null;
    const [, name, sub = ''] = match;
    let dir = containingUrl?.protocol === 'file:' ? dirname(fileURLToPath(containingUrl)) : root;
    for (;;) {
      const pkg = join(dir, 'node_modules', name!, 'package.json');
      if (existsSync(pkg)) {
        const target = JSON.parse(readFileSync(pkg, 'utf8')).exports?.[`.${sub}`];
        const file = typeof target === 'string' ? target : target?.sass;
        return file ? pathToFileURL(join(dirname(pkg), file)) : null;
      }
      if (dir === dirname(dir)) return null;
      dir = dirname(dir);
    }
  },
};

describe('styles', () => {
  test('styles/index.scss compiles after core, as the README configures it', async () => {
    const entry = [
      '@use "@wovenui/core" as * with ($generate-utility-classes: true, $feature-flags: ("tooltips": false));',
      `@use "${pathToFileURL(join(root, 'styles/index.scss'))}";`,
    ].join('\n');

    const { css } = await compileStringAsync(entry, { url: pathToFileURL(join(root, 'test/entry.scss')), importers: [packageImporter], silenceDeprecations: [] });

    for (const selector of ['.wu-btn', '.wu-spinner', '.wu-layer', '.wu-tooltip', '.wu-tooltip.m-top-left', '.wu-toast-region', '.wu-confirm-modal', '.flip-rtl']) {
      expect(css, `${selector} is emitted`).toContain(selector);
    }
    expect(css, 'a stacked cell holding only the empty marker hides').toContain(
      '.data-table--stacked td:has(> .data-table__cell > .wu-table-empty):not(:has(> .data-table__cell > :not(.wu-table-label, .wu-table-empty)))',
    );
    expect(css, 'the kit data table, which needs the kit script, is off').not.toContain('.wu-data-table-status');
  }, 60_000);
});
