// Prerender of the docs app (pnpm docs:build, after the client build): every route as static HTML in
// dist-docs/<route>/index.html with its title, description, canonical URL and share meta, then the share images
// in dist-docs/og/<slug>.png. Usage: node scripts/prerender.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { ogImage, ogImageSize } from './og.mjs';

const root = join(import.meta.dirname, '..');
const OUT = join(root, 'dist-docs');
// The server bundle is a build intermediate, kept out of the deployed folder.
const SERVER_OUT = join(root, 'node_modules/.vite/docs-server');
const SITE = new URL(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).homepage);
const NOT_FOUND = { title: 'Page not found | WovenUI', description: 'This page does not exist in the WovenUI React docs.' };

await build({
  configFile: join(root, 'docs-app/vite.config.mjs'),
  logLevel: 'warn',
  build: { ssr: join(root, 'docs-app/server.tsx'), outDir: SERVER_OUT, emptyOutDir: true, copyPublicDir: false },
});
const { render, routes, notFoundPath } = await import(pathToFileURL(join(SERVER_OUT, 'server.js')).href);

const template = readFileSync(join(OUT, 'index.html'), 'utf8');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function replaceOnce(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`prerender: ${pattern} not found in dist-docs/index.html`);
  return html.replace(pattern, () => value);
}

function page(markup, head, route) {
  let html = replaceOnce(template, /<title>[^<]*<\/title>/, `<title>${escape(head.title)}</title>`);
  html = replaceOnce(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escape(head.description)}" />\n    ${head.meta.join('\n    ')}`);
  return replaceOnce(html, /<div id="app"><\/div>/, `<div id="app"${route ? ` data-route="${escape(route)}"` : ''}>${markup}</div>`);
}

function shareMeta({ title, description, heading }, url, image, type) {
  const alt = `${heading}, WovenUI React`;
  return [
    `<link rel="canonical" href="${escape(url)}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:url" content="${escape(url)}" />`,
    '<meta property="og:locale" content="en" />',
    `<meta property="og:description" content="${escape(description)}" />`,
    '<meta property="og:site_name" content="WovenUI" />',
    `<meta property="og:image" content="${escape(image)}" />`,
    `<meta property="og:image:width" content="${ogImageSize.width}" />`,
    `<meta property="og:image:height" content="${ogImageSize.height}" />`,
    `<meta property="og:image:alt" content="${escape(alt)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escape(title)}" />`,
    `<meta name="twitter:image" content="${escape(image)}" />`,
    `<meta name="twitter:image:alt" content="${escape(alt)}" />`,
  ];
}

const write = (file, content) => {
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, content);
};

mkdirSync(join(OUT, 'og'), { recursive: true });
const host = `${SITE.host}${SITE.pathname.replace(/\/$/, '')}`;
for (const { path, slug } of routes) {
  const { html, head } = render(path);
  if (!head.title || !head.description || !head.heading) throw new Error(`prerender: ${path} reported no title, description or heading`);
  const url = new URL(path.slice(1), SITE).href;
  const image = new URL(`og/${slug}.png`, SITE).href;
  const meta = shareMeta(head, url, image, path === '/' ? 'website' : 'article');
  write(join(OUT, path, 'index.html'), page(html, { ...head, meta }, `${SITE.pathname.replace(/\/$/, '')}${path}`));
  writeFileSync(join(OUT, 'og', `${slug}.png`), await ogImage({ title: head.heading, description: head.description }, host));
}

// The catch-all page: the shell only, never indexed; it never hydrates, the client renders the route it is served at.
const { html } = render(notFoundPath);
write(join(OUT, '404.html'), page(html, { ...NOT_FOUND, meta: ['<meta name="robots" content="noindex" />'] }, null));

// The sitemap lists every prerendered page at its absolute URL; robots.txt on the main site points at it.
const urls = routes.map(({ path }) => `  <url><loc>${escape(new URL(path.slice(1), SITE).href)}</loc></url>`);
write(
  join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);

console.log(`prerender: ${routes.length} pages, ${routes.length} share images, 404.html and sitemap.xml in dist-docs`);
