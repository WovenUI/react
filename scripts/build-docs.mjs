// Reads the doc block of every src/{components,services,utils}/**/*.{ts,tsx} into dist/llms-full.txt, dist/llms.txt,
// the README component list and generated/components.json and support.json (contract coverage and the docs site).
// Grammar: CONVENTIONS.md. Usage: node scripts/build-docs.mjs [--allow-missing]
// Malformed blocks always fail. A source file without a block fails unless --allow-missing;
// a component that src/index.ts does not export is a part, documented in its parent.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'src');
// React has no modifiers: their logic lives in private hooks, so the folder and head are omitted.
const KINDS = { components: 'component', services: 'service', utils: 'util' };
const HEADS = Object.values(KINDS);
const TAGS = ['renders', 'arg', 'callback', 'block', 'attribute', 'state', 'method', 'example', 'since'];
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z.-]+)?$/;
const BANNED = /[\u2014\u2192]/;
const SIGNATURE = /^(\S+) (\((?:[^()]|\([^()]*\))*\)(?: => \S+)?) - (.+)$/;
const ITEM = {
  // The default ends at the first `] - `, so it may hold brackets: [[]], [[50, 100]].
  arg: /^(\S+) \{([^}]+)\}(?: \[(.+?)\])? - (.+)$/,
  callback: SIGNATURE,
  method: SIGNATURE,
  block: /^(\S+) - (.+)$/,
  attribute: /^(\S+) - (.+)$/,
  state: /^(\S+) - (.+)$/,
};

function sourceFiles() {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.tsx?$/.test(entry.name) && !entry.name.startsWith('-')) files.push(path);
    }
  };
  for (const dir of Object.keys(KINDS)) if (existsSync(join(SRC, dir))) walk(join(SRC, dir));
  return files;
}

// Returns { doc, errors }: doc is null when the file has no block with a head tag
export function parseFile(file, text) {
  const rel = relative(root, file);
  const kind = KINDS[relative(SRC, file).split('/')[0]];
  const errors = [];
  const blocks = [...text.matchAll(/\/\*\*([\s\S]*?)\*\//g)].map((m) => ({
    start: text.slice(0, m.index).split('\n').length,
    lines: m[1].split('\n').map((l) => l.replace(/^\s*\* ?/, '').replace(/\s+$/, '')),
  }));
  const headed = blocks.filter((b) => new RegExp(`^@(${HEADS.join('|')}) `).test(b.lines.find((l) => l !== '') ?? ''));
  if (!headed.length) return { doc: null, errors };
  if (headed.length > 1) errors.push(`${rel}: only one doc block per file`);

  const { start, lines } = headed[0];
  const err = (i, msg) => errors.push(`${rel}:${start + i}: ${msg}`);
  const doc = { kind, name: null, file: relative(SRC, file), renders: [], description: [], args: [], callbacks: [], blocks: [], attributes: [], states: [], methods: [], examples: [], since: null };
  let paragraph = [];
  let tagged = false;
  let example = null;

  lines.forEach((line, i) => {
    if (example && (line === '' || line.startsWith('  '))) return example.push(line.slice(2));
    example = null;
    if (line !== '' && BANNED.test(line)) err(i, 'no em dashes or arrows');
    if (doc.name === null) {
      if (line === '') return;
      const [, head, name] = line.match(/^@(\S+) (\S+)$/) ?? [];
      if (head !== kind) err(i, `head tag must be @${kind} <name> in this folder`);
      doc.name = name ?? line;
      return;
    }
    if (!line.startsWith('@')) {
      if (tagged && line !== '') err(i, 'text after a tag must be indented example code');
      else if (line === '' && paragraph.length) doc.description.push(paragraph.join(' ')), (paragraph = []);
      else if (line !== '') paragraph.push(line);
      return;
    }
    if (paragraph.length) doc.description.push(paragraph.join(' ')), (paragraph = []);
    tagged = true;
    const [, tag, rest = ''] = line.match(/^@(\S+)(?: (.*))?$/);
    if (!TAGS.includes(tag)) return err(i, `unknown tag @${tag}`);
    if (tag === 'since') {
      if (doc.since) err(i, '@since appears twice');
      if (SEMVER.test(rest)) doc.since = rest;
      else err(i, `@since "${rest}" is not a version`);
    } else if (tag === 'renders') {
      const names = rest.split(', ');
      if (!names.every((n) => /^wu-[a-z0-9-]+$/.test(n))) err(i, '@renders takes a comma list of wu- classes');
      doc.renders.push(...names);
    } else if (tag === 'example') {
      if (!['tsx', 'ts'].includes(rest)) err(i, 'write @example tsx or @example ts');
      example = [];
      doc.examples.push({ lang: rest, code: example });
    } else {
      const m = rest.match(ITEM[tag]);
      if (!m) return err(i, `@${tag} does not match its format (CONVENTIONS.md)`);
      const list = doc[`${tag}s`];
      if (list.some((x) => x.name === m[1])) err(i, `@${tag} ${m[1]} appears twice`);
      if (tag === 'arg') list.push({ name: m[1], type: m[2], default: m[3] ?? null, description: m[4] });
      else if (m.length === 4) list.push({ name: m[1], signature: m[2], description: m[3] });
      else list.push({ name: m[1], description: m[2] });
    }
  });
  if (paragraph.length) doc.description.push(paragraph.join(' '));

  for (const ex of doc.examples) {
    while (ex.code.at(-1) === '') ex.code.pop();
    if (!ex.code.length) errors.push(`${rel}: @example has no code`);
    ex.code = ex.code.join('\n');
  }
  if (!doc.description.length) errors.push(`${rel}: block has no description`);
  if (!doc.since) errors.push(`${rel}: block has no @since`);
  return { doc, errors };
}

// Every @renders class must be part of the @wovenui/components contract
function checkRenders(docs) {
  const kit = join(root, 'node_modules/@wovenui/components/dist/llms-full.txt');
  if (!existsSync(kit)) return [];
  const text = readFileSync(kit, 'utf8');
  return docs.flatMap((d) =>
    d.renders.filter((c) => !new RegExp(`(^|[^a-z-])${c}([^a-z-]|$)`, 'm').test(text)).map((c) => `src/${d.file}: @renders ${c} is not in @wovenui/components`)
  );
}

const table = (head, rows) =>
  [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
const code = (names) => names.map((n) => `\`${n}\``).join(', ');
const cell = (text) => text.replace(/\|/g, '\\|');
const summary = (d) => d.description[0].split(/(?<=\.) (?=[A-Z`@])/)[0];
const GROUPS = [['component', null], ['service', 'Services'], ['util', 'Utilities']];
// One list per kind, components first, so a services or modifiers entry never reads as a component
const index = (docs) =>
  GROUPS.map(([kind, title]) => [title, docs.filter((d) => d.kind === kind)])
    .filter(([, items]) => items.length)
    .map(([title, items]) => [title && `**${title}**`, items.map((d) => `- \`${d.name}\`: ${summary(d)}`).join('\n')].filter(Boolean).join('\n\n'))
    .join('\n\n');

function section(d) {
  const facts = [
    `- Kind: ${d.kind}`,
    d.renders.length ? `- Kit classes: ${code(d.renders)}` : null,
    `- Source: \`src/${d.file}\``,
    `- Since: ${d.since}`,
  ].filter(Boolean);
  const out = [`## ${d.name}`, ...d.description, facts.join('\n')];
  if (d.examples.length) out.push('### Usage', ...d.examples.map((ex) => `\`\`\`${ex.lang}\n${ex.code}\n\`\`\``));
  if (d.args.length)
    out.push('### Props', table(['Prop', 'Type', 'Default', 'Description'], d.args.map((a) => [`\`${a.name}\``, cell(a.type), a.default ? `\`${a.default}\`` : '', a.description])));
  for (const [title, label, items] of [['Callbacks', 'Callback', d.callbacks], ['Methods', 'Method', d.methods]])
    if (items.length) out.push(`### ${title}`, table([label, 'Signature', 'Description'], items.map((c) => [`\`${c.name}\``, `\`${c.signature}\``, c.description])));
  for (const [title, label, items] of [['Blocks', 'Block', d.blocks], ['Attributes', 'Attributes', d.attributes], ['States', 'State', d.states]])
    if (items.length) out.push(`### ${title}`, table([label, 'Description'], items.map((b) => [`\`${b.name}\``, b.description])));
  return out.join('\n\n');
}

const PKG = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const SITE = PKG.homepage.replace(/\/$/, '');
const CORE_GUIDE = 'https://wovenui.com/llms-full.txt';
const KIT_GUIDE = 'https://wovenui.com/components/llms-full.txt';
const EMBER_SITE = 'https://wovenui.com/ember/';

// The numbered React lines of the version matrix in scripts/try.mjs, such as 18.3 and 19.
function testedReact() {
  const text = readFileSync(join(root, 'scripts/try.mjs'), 'utf8');
  return [...text.matchAll(/name: 'react-(\d+(?:\.\d+)?)'/g)].map((m) => m[1]);
}
const words = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
const REACT_TESTED = words(testedReact());

function about(docs, server) {
  const components = docs.filter((d) => d.kind === 'component').length;
  const dep = (name) => PKG.dependencies[name] ?? PKG.peerDependencies[name];
  return [
    `## What ${PKG.name} is`,
    `\`${PKG.name}\` is the React layer of the WovenUI design system. It renders the markup of the \`@wovenui/components\` CSS kit, which is styled with the tokens of \`@wovenui/core\`. Each layer has its own guide:`,
    [
      `- \`@wovenui/core\` (peer dependency, \`${dep('@wovenui/core')}\`): tokens, light and dark themes, utility classes and SCSS mixins. Guide: ${CORE_GUIDE}.`,
      `- \`@wovenui/components\` (dependency, \`${dep('@wovenui/components')}\`): the CSS kit. Its classes and markup (\`wu-btn\`, \`wu-modal\`) are the contract every framework kit renders. Guide: ${KIT_GUIDE}.`,
      `- \`${PKG.name}\` (this guide): ${components} typed React components, hooks for the kit services, and an SCSS layer for the parts the CSS kit leaves to an app.`,
    ].join('\n'),
    `\`@wovenui/ember\` (${EMBER_SITE}) is the sibling kit for Ember. The React kit ports it component by component: prop names are the Ember argument names, behavior follows the Ember source, and both kits render the same CSS kit markup.`,
    '### What it gives you',
    [
      `- **Server components.** ${server.length} of the ${components} components have no state, no effects and no \`'use client'\` directive, so they render in React Server Components and send no component JavaScript to the browser. They are listed under Rules.`,
      '- **Native browser features.** `Modal`, `Drawer` and `ConfirmModal` render a native `dialog` opened with `showModal()`, so the browser provides the top layer, the inert page behind it and Escape. `Popover`, the `Dropdown` menu and the `Field` help panel use the native `popover` attribute. Menus, popovers and tooltips render into a `wu-layer`, at body level or inside the open dialog that holds their trigger, so no ancestor with `overflow: hidden` clips them.',
      '- **The CSS kit, unchanged.** Components render `@wovenui/components` classes, plus a few classes from this package\'s `styles/` for parts the CSS kit lacks. The rendered markup is what the CSS kit guide describes, so its modifiers, core utility classes and your `className` all apply to it.',
      '- **Theming from core.** The markup reads `--wu-*` tokens, so components follow `data-theme` (`light`, `dark`, `inverse`) set on any ancestor, and the app\'s core configuration (`$brand`, theme maps). The kit adds no theme provider. A tooltip can take a fixed theme with `data-tooltip-theme`.',
      '- **Right to left.** Placements are logical (`start`, `end`), icons named with `left` or `right` mirror under `dir="rtl"`, and `DataTable` mirrors pinned columns and resizing.',
      '- **Typed and tree-shakable.** Components export their props types (`ButtonProps`). Each component is also its own module (`@wovenui/react/components/button`), and `package.json` marks only the styles as side effects.',
      `- **Data table.** \`DataTable\` builds on TanStack Table (\`@tanstack/react-table\` ${dep('@tanstack/react-table')}) for sort, order, pin, size, visibility and expand state, and on dnd-kit (\`@dnd-kit/react\` ${dep('@dnd-kit/react')}) for column and row dragging. Both are dependencies of this package; the app does not install them.`,
    ].join('\n'),
    '### React versions',
    `The peer range is \`react\` and \`react-dom\` \`${PKG.peerDependencies.react}\`. Tested on React ${REACT_TESTED}: the full test suite runs on each of these versions in CI, with the typecheck, and any React warning fails the run.`,
  ].join('\n\n');
}

const CHOOSING = [
  '## Choosing the form',
  table(
    ['Need', 'Write'],
    [
      ['A part the kit has a component for', '`<Button variant="brand" text="Save" />`'],
      ['A server component in server code', "Its own module: `import { Card } from '@wovenui/react/components/card';`"],
      ['A confirm or alert from an event handler', '`const dialogs = useDialogs();` then `await dialogs.confirm({ title: \'Archive unit?\' })`, which resolves true or false'],
      ['A confirm dialog whose open state you own', '`<ConfirmModal open={open} title="Archive unit?" onConfirm={archive} onClose={close} />`'],
      ['A toast', '`const notifications = useNotifications();` then `notifications.success(\'Saved\')`'],
      ['A tooltip', '`data-tooltip="Re-pair device"` on any element; there is no `Tooltip` component'],
      ['An overlay of your own, anchored to a trigger', '`const layer = useLayer();` then `createPortal(panel, layer.elementFor(trigger))` when it opens'],
      ['Spacing and layout around components', 'Core utility classes in `className` (`className="mt-4"`), or `@include apply(...)` in your SCSS'],
      ['Markup the CSS kit styles but no React component wraps', 'The markup from the CSS kit guide, with `className`'],
    ]
  ),
].join('\n\n');

function limitations() {
  const items = [
    '- **No `ref` on server components under React 18.3.** Server components are plain functions without `forwardRef`, a client API. On React 19, where `ref` is a prop, the ref reaches the root element; on 18.3 React drops it with a warning. Client components forward `ref` on both.',
    '- **`DataTable` is a client component.** It starts with `\'use client\'`, keeps its state in TanStack Table and needs a `WovenProvider` for layout storage and its editor menus. In a server tree, render it from a client boundary.',
    '- **`DataTable` has no row virtualization.** It renders every row it is given. Page large data sets with `Pagination` or on the server.',
    '- **One dialog from code at a time.** `useDialogs().confirm()` and `alert()` reject while another dialog from the service is open; they do not queue.',
    '- **No router integration.** `Button` with `href` renders a plain `a`. For client-side navigation, use your router\'s link component, or a `Button` without `href` that calls the router\'s navigate function in `onClick`. The Ember-only route arguments are not ported.',
    '- **A Sass build step is required.** The styles ship as SCSS (`@wovenui/react/styles/index`), compiled with your `@wovenui/core` configuration by a bundler that resolves the package `sass` exports. There is no prebuilt CSS file for this package.',
    '- **No icons ship.** `Icon` and `icon` props render Phosphor icon font classes; the app loads the font.',
    '- **Tests run in jsdom, not a real browser.** The suite uses Vitest and jsdom with a `showModal()` shim and hand-set element rectangles, so layout, overlay positioning and native dialog behavior are not covered by automated browser tests in this package.',
  ];
  if (/^0\./.test(PKG.version)) items.push(`- **Pre-1.0.** The version is ${PKG.version}. Under semantic versioning a minor release before 1.0 may change the API; read the changelog when you upgrade.`);
  return ['## Limitations', items.join('\n')].join('\n\n');
}

const ANTI_PATTERNS = [
  '## Anti-patterns',
  [
    "1. **`'use client'` only to render a server component.** `Card`, `Icon` and the other server components render in server code as they are.",
    '2. **Importing server components from `@wovenui/react` in server code.** The entry re-exports the whole kit, client components included. Import from the component module.',
    '3. **Hooks outside `WovenProvider`.** `useDialogs`, `useLayer`, `useNotifications`, `useTooltip` and `useWovenStorage` throw without a provider above them, and so do the components that use them, such as `DataTable`.',
    '4. **Mounting the hosts twice.** `WovenProvider` mounts `ToastRegion`, `LayerHost`, `TooltipHost` and `DialogHost`. Mount them yourself only with `hosts={false}`.',
    '5. **Core CSS tooltips and `TooltipHost` together.** Configure core with `$feature-flags: ("tooltips": false)`, or two tooltips show.',
    '6. **Inventing props.** Unknown props raise no error: they pass through to the element named under Attributes, where React writes or warns about them, and the component ignores them. Use only the props listed for each component.',
    '7. **Rebuilding a kit component from its classes.** A hand-written `<dialog className="wu-modal">` has the look but none of the focus trap, focus return, scroll lock or layer. Use `Modal`.',
    '8. **Expecting a controlled overlay to close itself.** `Modal`, `Drawer` and `ConfirmModal` call `onClose`; the caller sets `open` to false.',
    '9. **New `columns` or `rows` arrays on every render.** Keep them stable, as with any TanStack table.',
    '10. **`primary` as a color word.** The role is `brand`.',
  ].join('\n'),
].join('\n\n');

const ANTI_HALLUCINATION = [
  '## Anti-hallucination table',
  table(
    ['Wrong', 'Correct', 'Notes'],
    [
      ['`npm install -D sass-embedded @wovenui/core @wovenui/components @wovenui/react`', '`npm install @wovenui/react` and `npm install -D sass-embedded @wovenui/core`', 'The kit ships runtime code, so it is a regular dependency; it brings `@wovenui/components` as its own dependency'],
      ['Any `react` and `react-dom` the app happens to have', `\`react\` and \`react-dom\` \`${PKG.peerDependencies.react}\``, 'The peer range; older React fails the peer check'],
      ["`import '@wovenui/react/styles.css'`", '`@use "@wovenui/react/styles/index";` in the global stylesheet, after core is configured', 'The kit ships SCSS only, no prebuilt CSS'],
      ['A `\'use client\'` providers file to wrap `WovenProvider` in a Next.js layout', '`<WovenProvider>` rendered in the server root layout', 'The provider module is marked `\'use client\'`, so the layout stays a server component'],
      ['`<Button variant="primary">`', '`<Button variant="brand">`', 'Unknown variants render the default look'],
      ['`<Button isLoading>`', '`<Button loading>`', '`loading` shows the spinner, sets `aria-busy` and disables the button'],
      ['`<Button>` meant to submit a form', '`<Button type="submit">`', 'The default `type` is `button`'],
      ['`class="mt-4"`', '`className="mt-4"`', '`className` is appended to the kit classes'],
      ['`<Icon name="trash" />`', '`<Icon icon="trash" />`', 'Renders `ph ph-trash`'],
      ['`<Badge count={5} />`', '`<Badge count value={5} />`', '`count` is a boolean for the standalone count look; the number is `value`'],
      ['`<Modal isOpen={open} onHide={close}>`', '`<Modal open={open} onClose={close}>`', 'Nothing is in the DOM while `open` is false'],
      ['`<button commandfor="m" command="show-modal">` to open `Modal`', '`open` state passed to `Modal`', 'The Invoker Commands markup belongs to the plain CSS kit; `Modal` renders its `dialog` only while `open` is true'],
      ['`<Checkbox onChange={(e) => set(e.target.checked)} />`', '`<Checkbox onChange={(checked) => set(checked)} />`', 'Controls pass the new value first and the event second'],
      ['`<Input onChange={...} />` for every keystroke', '`<Input onInput={(value) => ...} />`', '`onChange` is the native change event, on blur or Enter'],
      ['`<Dropdown onChange={...} />`', '`<Dropdown onSelect={(value, option) => ...} />`', '`onChange` is the wrapper `div` event, not a pick'],
      ['`<DataTable data={rows} columns={[{ accessorKey: \'name\', header: \'Name\' }]} />`', '`<DataTable rows={rows} columns={[{ name: \'Name\', valuePath: \'name\' }]} />`', 'TanStack runs inside; the props are the kit\'s'],
      ['Rows without `id`', 'Every row has a unique `id`', 'Selection, editing and the row test hook match by `id`'],
      ['`useToast()`, `toast.success()`', '`useNotifications().success(message)`', 'Also `info`, `warning`, `error` (sticky by default), `remove`, `clear`'],
      ['`useDialogs()` in a component outside `WovenProvider`', 'Call it under `WovenProvider`', 'Throws `useDialogs() needs a <WovenProvider> above it`'],
      ['`<Tooltip content="...">`', '`data-tooltip="..."` on the trigger', 'No `Tooltip` component; `TooltipHost` reads the attribute'],
      ['`data-tooltip-light`', '`data-tooltip-theme="light"`', 'Or `"dark"`'],
      ['`<TooltipHost />` next to the default `WovenProvider`', '`<WovenProvider hosts={false}>` with each host mounted once', 'The provider already mounts the hosts'],
      ['`ref` on `Card` under React 18.3', 'A ref on your own wrapper element, or React 19', 'Server components take no `ref` on 18.3'],
      ["`import { Card } from '@wovenui/react'` in a server component", "`import { Card } from '@wovenui/react/components/card'`", 'The entry re-exports client components too'],
      ["`import ... from '@wovenui/react/components/-use-dialog'`", 'The public component or hook', '`-` prefixed modules are private; the exports map blocks them'],
    ].map((row) => row.map(cell))
  ),
].join('\n\n');

// `server` names the documented components whose source has no 'use client' line.
function llms(docs, server) {
  const pkg = PKG;
  return [
    '# WovenUI React LLM Guide',
    `**Package**: \`${pkg.name}\`. Typed React components that render \`@wovenui/components\` markup on \`@wovenui/core\` tokens.`,
    '**Purpose**: Drop this file into a project so an AI assistant writes correct WovenUI React code.',
    `Generated from each component's source. Markup contract: ${KIT_GUIDE}. Core reference: ${CORE_GUIDE}. Index of the React docs: ${SITE}/llms.txt.`,
    '## Contents',
    [
      `1. What ${pkg.name} is`,
      '2. Choosing the form',
      '3. Install',
      '4. Rules',
      '5. Components, then one section per component',
      '6. Limitations',
      '7. Anti-patterns',
      '8. Anti-hallucination table',
    ].join('\n'),
    about(docs, server),
    CHOOSING,
    '## Install',
    [
      '- `npm install @wovenui/react`, then `npm install -D sass-embedded @wovenui/core`. The kit ships runtime code, so it is a regular dependency; core and `sass-embedded` are build-time only. `@wovenui/core` is a peer dependency the app configures; `react` and `react-dom` are peers too. `@wovenui/components` is a dependency of the kit and installs with it.',
      '- In the global stylesheet, configure core first with its utility classes on and its CSS tooltips off, then load the kit once: `@use "@wovenui/core" as * with ($generate-utility-classes: true, $feature-flags: ("tooltips": false));` followed by `@use "@wovenui/react/styles/index";`. The kit markup uses core utility classes, so they must be on; with the CSS tooltips off, one tooltip shows, not two. Compile through a bundler that resolves the package `sass` exports, such as Vite.',
      '- Wrap the app once in `<WovenProvider>` (`import { WovenProvider } from \'@wovenui/react\';`). It holds the services and mounts the hosts after the app content, in this order: `ToastRegion`, `LayerHost`, `TooltipHost`, `DialogHost`. With `hosts={false}` the app mounts the four hosts itself, in the same order, inside the provider.',
      '- Icons: `Icon` and every `icon` prop that is a lowercase kebab name render Phosphor icon font classes (`ph ph-{name}`). The kit ships no icons; the app loads the Phosphor icon font.',
    ].join('\n'),
    '## Rules',
    [
      "- Components are named exports of `@wovenui/react` (`import { Button } from '@wovenui/react';`), or of their own module (`import { Button } from '@wovenui/react/components/button';`), invoked as JSX (`<Button />`). Services are hooks (`useNotifications()`, `useWovenStorage()` for `woven-storage`) that work only inside `WovenProvider`.",
      `- Server components: ${code([...server].sort())} have no state, no effects and no event handlers, and render in React Server Components. Every other component, the provider and the hooks are client modules marked \`'use client'\`.`,
      "- In server code, import a server component from its own module (`import { Card } from '@wovenui/react/components/card';`), not from `@wovenui/react`: the package entry re-exports the whole kit, so importing it there adds every client component to the page's JavaScript.",
      '- Props are only those listed for each component. Unknown values for a variant or size prop render the default look.',
      '- Callbacks are props named `onX`, passed a function (`onClick={save}`). Controlled controls take `value` or `checked` and report changes in `onInput` or `onChange`, which receive the new value first and the event second.',
      '- Named blocks are props of the same name holding nodes (`actions={<Button text="Archive" />}`); the default block is `children`. Where a block and a string prop share a name, as `icon` does, a string is the value and a node is the block.',
      '- Kit classes come from `@wovenui/components`. Pass extra classes as `className`, which is appended to the kit classes, and other attributes as plain props; each component lists under Attributes where they land (usually the root element). `ref` reaches that element: client components forward it, on React 18.3 and 19; server components take `ref` only on React 19, where it is a plain prop.',
      '- Color and emphasis words use core role names (`brand`, `success`, `danger`, `warning`, `info`). Never `primary`.',
    ].join('\n'),
    '## Components',
    index(docs),
    ...docs.map(section),
    limitations(),
    ANTI_PATTERNS,
    ANTI_HALLUCINATION,
  ].join('\n\n') + '\n';
}

// llms.txt (https://llmstxt.org): the components, services and utils by kind, then the guides. The docs site serves
// its own llms.txt with a link to each page.
function llmsIndex(docs, server) {
  const components = docs.filter((d) => d.kind === 'component').length;
  const first = (paragraphs) => paragraphs[0].split(/(?<=\.)\s/)[0];
  const GROUPS = [['component', 'Components'], ['service', 'Services'], ['util', 'Utils']];
  return [
    '# WovenUI React',
    `> \`${PKG.name}\` is a set of ${components} typed React components over the \`@wovenui/components\` CSS kit, styled by \`@wovenui/core\` tokens. ${server.length} of them are server components with no \`'use client'\` directive; dialogs use the native \`dialog\` element and menus the native \`popover\` attribute. Peer range \`react\` \`${PKG.peerDependencies.react}\`; tested on React ${REACT_TESTED}. The sibling kit for Ember is \`@wovenui/ember\` (${EMBER_SITE}).`,
    `Give an AI coding assistant [llms-full.txt](${SITE}/llms-full.txt): every component with its props, callbacks and blocks, plus rules, limitations, anti-patterns and an anti-hallucination table. Docs: ${SITE}/docs/.`,
    ...GROUPS.map(([kind, label]) => [`## ${label}`, docs.filter((d) => d.kind === kind).map((d) => `- [${d.name}](${SITE}/llms-full.txt): ${first(d.description)}`).join('\n')].join('\n\n')),
    [
      '## Guides for AI assistants',
      [
        `- [WovenUI React docs](${SITE}/docs/)`,
        `- [WovenUI React docs index](${SITE}/llms.txt): every docs page with its link`,
        `- [WovenUI React llms-full.txt](${SITE}/llms-full.txt): every React component, prop, callback, block and hook`,
        `- [WovenUI Components llms-full.txt](${KIT_GUIDE}): the CSS kit markup, modifiers, parts and states the React components render`,
        `- [WovenUI core llms-full.txt](${CORE_GUIDE}): tokens, themes, utility classes, mixins and configuration`,
      ].join('\n'),
    ].join('\n\n'),
  ].join('\n\n') + '\n';
}

function updateReadme(docs) {
  const file = join(root, 'README.md');
  if (!existsSync(file)) return;
  const text = readFileSync(file, 'utf8');
  const start = '<!-- components:start -->';
  const end = '<!-- components:end -->';
  const a = text.indexOf(start);
  const b = text.indexOf(end);
  if (a < 0 || b < a) return;
  writeFileSync(file, `${text.slice(0, a + start.length)}\n${index(docs)}\n${text.slice(b)}`);
}

// A component the package entry does not export is a part, like ButtonInner: its parent documents it.
const ENTRY = readFileSync(join(SRC, 'index.ts'), 'utf8');
function isPart(rel) {
  const module = `./${rel.replace(/\.tsx?$/, '')}`;
  return rel.startsWith('components/') && !ENTRY.includes(`'${module}'`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const allowMissing = process.argv.includes('--allow-missing');
  const docs = [];
  const problems = [];
  const missing = [];
  const server = [];
  for (const file of sourceFiles()) {
    const text = readFileSync(file, 'utf8');
    const { doc, errors } = parseFile(file, text);
    problems.push(...errors);
    const rel = relative(SRC, file);
    if (doc?.kind === 'component' && text.split('\n')[0].trim() !== "'use client';") server.push(doc.name);
    if (doc) docs.push(doc);
    else if (!isPart(rel)) missing.push(`src/${rel}: no doc block with @${KINDS[rel.split('/')[0]]}`);
  }
  problems.push(...checkRenders(docs));
  if (missing.length && !allowMissing) problems.push(...missing);
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  mkdirSync(join(root, 'generated'), { recursive: true });
  mkdirSync(join(root, 'dist'), { recursive: true });
  writeFileSync(join(root, 'generated/components.json'), JSON.stringify({ components: docs }, null, 2) + '\n');
  const support = { reactTested: REACT_TESTED, reactPeer: PKG.peerDependencies.react, components: docs.filter((d) => d.kind === 'component').length, serverComponents: server.length };
  writeFileSync(join(root, 'generated/support.json'), JSON.stringify(support, null, 2) + '\n');
  writeFileSync(join(root, 'dist/llms-full.txt'), llms(docs, server));
  writeFileSync(join(root, 'dist/llms.txt'), llmsIndex(docs, server));
  updateReadme(docs);
  console.log(`build-docs: ${docs.length} documented${missing.length ? `, ${missing.length} files without a block` : ''}`);
}
