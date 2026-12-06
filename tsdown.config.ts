import { defineConfig } from 'tsdown';

// One output file per source file, so each keeps its own 'use client' line.
export default defineConfig({
  entry: ['src/index.ts', 'src/components/*.tsx', 'src/services/*.ts', 'src/utils/*.ts'],
  unbundle: true,
  format: 'esm',
  platform: 'neutral',
  tsconfig: 'tsconfig.build.json',
  dts: true,
  clean: true,
  deps: { neverBundle: [/^react(-dom)?(\/|$)/] },
  inputOptions: {
    // Directives survive unbundled output; test/dist-directives.test.ts proves it per file.
    onLog(level, log, handler) {
      if (log.code !== 'MODULE_LEVEL_DIRECTIVE') handler(level, log);
    },
  },
});
