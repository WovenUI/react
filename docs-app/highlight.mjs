// Build-time syntax highlighting for the docs app, as the Ember docs app does it: Expressive Code with the settings of Starlight's Code
// component on wovenui.com (Night Owl themes, Starlight UI colors, frames and copy button), so landing's
// _starlight.scss styles the blocks unchanged. An import with a `?highlight` query gives the rendered HTML;
// `virtual:highlight/styles.css` and `virtual:highlight/script.js` hold the shared CSS and the copy-button script.
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ExpressiveCode } from 'expressive-code';
import { addClassName, toHtml } from 'expressive-code/hast';

const QUERY = '?highlight';
// Listings get their own id: with the source extension, the CSS and template plugins would compile them.
const PREFIX = '\0highlight:';
const SUFFIX = '.listing.js';
const STYLES = 'virtual:highlight/styles.css';
const SCRIPT = 'virtual:highlight/script.js';
const LANGS = { tsx: 'tsx', ts: 'ts', jsx: 'tsx', js: 'js', mjs: 'js', scss: 'scss', css: 'css', html: 'html', sh: 'bash', bash: 'bash', json: 'json' };

// Starlight's own theme helpers, read from the main site's install, so the themes are never copied.
const THEMING = resolve(
  import.meta.dirname,
  '../../../landing/node_modules/@astrojs/starlight/dist/integrations/expressive-code/theming.js',
);

async function createEngine() {
  const { preprocessThemes, applyStarlightUiThemeColors } = await import(pathToFileURL(THEMING).href);
  // Starlight's preprocessor (integrations/expressive-code/preprocessor.js) with its defaults.
  return new ExpressiveCode({
    themes: preprocessThemes(undefined),
    customizeTheme: (theme) => applyStarlightUiThemeColors(theme),
    defaultLocale: 'en',
    themeCssSelector: (theme, { styleVariants }) => {
      const base = styleVariants[0]?.theme;
      const alt = styleVariants.find((v) => v.theme.type !== base?.type)?.theme;
      return theme === base || theme === alt ? `[data-theme='${theme.type}']` : `[data-theme='${theme.name}']`;
    },
    cascadeLayer: 'starlight.components',
    styleOverrides: {
      borderRadius: '0px',
      borderWidth: '1px',
      codePaddingBlock: '0.75rem',
      codePaddingInline: '1rem',
      codeFontFamily: 'var(--__sl-font-mono)',
      codeFontSize: 'var(--sl-text-code)',
      codeLineHeight: 'var(--sl-line-height)',
      uiFontFamily: 'var(--__sl-font)',
      textMarkers: { lineDiffIndicatorMarginLeft: '0.25rem', defaultChroma: '45', backgroundOpacity: '60%' },
    },
    plugins: [
      {
        name: 'Starlight Plugin',
        hooks: {
          postprocessRenderedBlock: ({ renderData }) => {
            addClassName(renderData.blockAst, 'not-content');
          },
        },
      },
    ],
  });
}

export function highlight() {
  let engine;
  const ready = () => (engine ??= createEngine());

  return {
    name: 'docs-highlight',
    enforce: 'pre',
    async resolveId(id, importer) {
      if (id === STYLES || id === SCRIPT) return `\0${id}`;
      if (!id.endsWith(QUERY)) return;
      const file = await this.resolve(id.slice(0, -QUERY.length), importer, { skipSelf: true });
      if (file) return `${PREFIX}${file.id}${SUFFIX}`;
    },
    async load(id, options) {
      if (id === `\0${STYLES}`) {
        const ec = await ready();
        return `${await ec.getBaseStyles()}\n${await ec.getThemeStyles()}`;
      }
      if (id === `\0${SCRIPT}`) {
        // The copy-button script reads the document as it loads: the prerender's server bundle goes without it.
        if (options?.ssr) return '';
        const ec = await ready();
        return (await ec.getJsModules()).join('\n');
      }
      if (!id.startsWith(PREFIX)) return;

      const file = id.slice(PREFIX.length, -SUFFIX.length);
      const ext = extname(file).slice(1);
      const language = LANGS[ext];
      if (!language) this.error(`docs-highlight: no language for .${ext} (${file})`);
      this.addWatchFile(file);

      const ec = await ready();
      const code = (await readFile(file, 'utf8')).trimEnd();
      const { renderedGroupAst, styles } = await ec.render({ code, language });
      if (styles.size) this.error(`docs-highlight: block styles are not collected (${file})`);
      return `export default ${JSON.stringify(toHtml(renderedGroupAst))};`;
    },
  };
}
