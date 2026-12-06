// Share images: 1200 x 630 PNG per page, in the look of the components docs site
// (uikits/site-uikit/src/pages/og/[slug].png.ts) and the main site. Used by scripts/prerender.mjs.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';

export const ogImageSize = { width: 1200, height: 630 };

const LABEL = 'WovenUI React';
const TAGLINE = 'Typed React components on WovenUI tokens';

// Light theme token values (satori cannot read CSS variables).
const color = {
  background: '#fbfafc',
  text: '#1a1a1a',
  muted: '#666666',
  brand: '#1a5ac1',
  hairline: '#d3d5d9',
  logoBlue: '#367de8',
  logoOrange: '#ff6f00',
};

const require = createRequire(import.meta.url);
const font = (weight) => readFile(require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`));
// The logo is the main site's file, read in place.
const LOGO = join(import.meta.dirname, '../../../landing/public/images/logo.svg');

let assets;
const loadAssets = () => (assets ??= Promise.all([font(400), font(600), font(700), readFile(LOGO)]));

const el = (type, style, children, extra = {}) => ({ type, props: { style, children, ...extra } });

const titleSize = (length) => (length <= 16 ? 80 : length <= 32 ? 68 : length <= 48 ? 60 : 52);

const tree = ({ title, description }, host, logo) =>
  el(
    'div',
    {
      position: 'relative',
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      padding: '52px 80px 44px',
      background: color.background,
      color: color.text,
      fontFamily: 'Inter',
    },
    [
      el('div', { position: 'absolute', left: 0, top: 0, bottom: 0, width: 12, display: 'flex', flexDirection: 'column' }, [
        el('div', { flexGrow: 7, background: color.logoBlue }),
        el('div', { flexGrow: 3, background: color.logoOrange }),
      ]),
      el('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
        el('div', { display: 'flex', alignItems: 'center', gap: 16 }, [
          el('img', { width: 48, height: 48 }, undefined, { src: logo, width: 48, height: 48 }),
          el('div', { display: 'flex', fontSize: 34, fontWeight: 700, letterSpacing: '-0.02em' }, 'WovenUI'),
        ]),
        el('div', { display: 'flex', fontSize: 26, fontWeight: 600, color: color.brand }, LABEL),
      ]),
      el('div', { display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'center', gap: 28 }, [
        el('div', { display: 'flex', flexDirection: 'column', gap: 14 }, [
          el(
            'div',
            { display: 'flex', fontSize: titleSize(title.length), fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.03em' },
            title,
          ),
          description
            ? el('div', { display: 'block', fontSize: 30, lineHeight: 1.4, color: color.muted, lineClamp: 3 }, description)
            : null,
        ]),
      ]),
      el(
        'div',
        {
          display: 'flex',
          justifyContent: 'space-between',
          paddingTop: 20,
          borderTop: `1px solid ${color.hairline}`,
          fontSize: 22,
          color: color.muted,
        },
        [el('div', { display: 'flex' }, TAGLINE), el('div', { display: 'flex', fontWeight: 600, color: color.text }, host)],
      ),
    ],
  );

// page: { title, description }; host: the site shown in the footer line, such as wovenui.com/react.
export async function ogImage(page, host) {
  const [regular, semibold, bold, logo] = await loadAssets();
  const svg = await satori(tree(page, host, `data:image/svg+xml;base64,${logo.toString('base64')}`), {
    ...ogImageSize,
    fonts: [
      { name: 'Inter', data: regular, weight: 400, style: 'normal' },
      { name: 'Inter', data: semibold, weight: 600, style: 'normal' },
      { name: 'Inter', data: bold, weight: 700, style: 'normal' },
    ],
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: ogImageSize.width } }).render().asPng();
}
