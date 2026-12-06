import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, test } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(tmpdir(), 'wovenui-react-dist-directives');

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? sources(path) : /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

const firstLine = (file: string) => readFileSync(file, 'utf8').split('\n')[0]!.trim();

describe('dist', () => {
  beforeAll(() => {
    execFileSync(join(root, 'node_modules/.bin/tsdown'), ['--out-dir', out], { cwd: root, stdio: 'pipe' });
  }, 120_000);

  const files = sources(join(root, 'src'));

  test('the server modules are exactly the files the ruling names', () => {
    const server = files.filter((file) => firstLine(file) !== "'use client';").map((file) => relative(root, file));
    expect(server.sort()).toEqual(
      [
        'src/components/-cell.ts',
        'src/components/-count.ts',
        'src/components/-data-table.ts',
        'src/components/-field-status.ts',
        'src/components/-popover-attribute.ts',
        'src/components/-tooltip-fit.ts',
        'src/components/avatar-group.tsx',
        'src/components/avatar.tsx',
        'src/components/badge.tsx',
        'src/components/btn-group.tsx',
        'src/components/button-inner.tsx',
        'src/components/card.tsx',
        'src/components/cell-empty.tsx',
        'src/components/cell-link.tsx',
        'src/components/cell-muted.tsx',
        'src/components/cell-number.tsx',
        'src/components/cell-person.tsx',
        'src/components/cell-tag.tsx',
        'src/components/cell-text.tsx',
        'src/components/data-table-stacked-label.tsx',
        'src/components/desc-list.tsx',
        'src/components/detail-page.tsx',
        'src/components/divider.tsx',
        'src/components/dot.tsx',
        'src/components/empty-state.tsx',
        'src/components/field-message.tsx',
        'src/components/form-actions.tsx',
        'src/components/icon.tsx',
        'src/components/info-row.tsx',
        'src/components/input-group.tsx',
        'src/components/list-item.tsx',
        'src/components/list.tsx',
        'src/components/page-header.tsx',
        'src/components/panel.tsx',
        'src/components/progress-circle.tsx',
        'src/components/skeleton.tsx',
        'src/components/spinner.tsx',
        'src/components/stat-inner.tsx',
        'src/components/stat.tsx',
        'src/components/text.tsx',
        'src/components/timeline-item.tsx',
        'src/components/timeline.tsx',
        'src/components/title.tsx',
        'src/components/toolbar.tsx',
        'src/index.ts',
        'src/services/-store.ts',
        'src/utils/-class-names.ts',
        'src/utils/-nodes.ts',
        'src/utils/constants.ts',
        'src/utils/dialog-focus.ts',
      ].sort(),
    );
  });

  test.each(files.map((file) => [relative(root, file)]))("%s keeps its 'use client' line exactly", (rel) => {
    const built = join(out, rel.replace(/^src\//, '').replace(/\.tsx?$/, '.js'));
    const isClient = firstLine(join(root, rel)) === "'use client';";
    const line = firstLine(built);

    if (isClient) {
      expect(line).toBe('"use client";');
    } else {
      expect(readFileSync(built, 'utf8')).not.toMatch(/["']use client["']/);
    }
  });
});
