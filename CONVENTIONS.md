# @wovenui/react conventions

Read this, then `src/components/button.tsx`, `src/components/spinner.tsx` and `test/button.test.tsx`, before writing a component. They are the reference. Match them. The behavior reference is the Ember kit (`ember/src/components/<name>.gjs`): read the `.gjs` file and port it, never rewrite from memory. The shared rules for every framework kit are in `notes/FRAMEWORK_KITS.md`.

## File layout

```
src/index.ts                 named re-exports only, never 'use client'
src/components/<name>.tsx    one component per file, the Ember file name (button.gjs becomes button.tsx)
src/components/-<name>.ts    private shared code (hooks, helpers); no doc block
src/services/<name>.ts       a service class plus its hook (dialogs.ts holds DialogsService and useDialogs)
src/services/-context.ts     WovenContext and useService(); every hook goes through it
src/utils/<name>.ts          public helpers with a @util block (constants.ts, dialog-focus.ts)
src/utils/-<name>.ts         private helpers (classNames, hasNode)
styles/                      index.scss and the kit parts the CSS kit lacks, same layout as ember/styles
test/<name>.test.tsx         one file per component, named after it; hooks are use-<name>.test.tsx
scripts/                     build-docs.mjs, check-coverage.mjs and try.mjs
generated/                   components.json and support.json from build-docs.mjs (gitignored), read by check-coverage.mjs and the docs site
```

A new component is a named export in `src/index.ts`. A part that only its parent uses (`button-inner.tsx`) is not exported from `src/index.ts`, carries no doc block and is documented and tested in its parent.

Imports between source files are relative and extensionless (`'../utils/constants'`).

## Client or server

- No state, no effects, no context, no refs, no event handlers: no directive. The component renders in React Server Components (`Icon`, `Spinner`, `ButtonInner`).
- Anything else starts with `'use client';` on line 1, before the imports: interactive components, hosts, the provider, every hook and every file that calls a hook.
- `test/dist-directives.test.ts` builds the package and checks every dist file against its source. A new server component also goes into that test's server list.
- Nothing runs at import: a module-level library call (`forwardRef`, `createContext`, `tableFeatures`) carries `/* @__PURE__ */` and nothing is assigned after a declaration, because `package.json` `sideEffects` names only `styles`; `test/tree-shake.test.ts` fails when a Spinner-only consumer bundle keeps another component.
- `-` prefixed files are private: the `package.json` exports map blocks `./components/-*`, `./services/-*` and `./utils/-*`.
- Refs, for the React floor of 18.3: a client component that spreads rest props on an element is wrapped in `forwardRef` (`export const Name = /* @__PURE__ */ Object.assign(/* @__PURE__ */ forwardRef<Element, NameProps>(function Name(props, callerRef) {...}), { displayName: 'Name' })`) and puts `callerRef` on the element the `@attribute ...rest` line names; where the component keeps its own ref there, one callback ref sets both through `assignRef` (`src/components/-use-native-change.ts`). Its test checks that a ref reaches that element. A server component never uses `forwardRef`, a client API: it takes no ref on React 18.3, and on React 19, where `ref` is a prop, the ref reaches the root through the rest props.

## Props from Ember arguments

- The word stays the same: `@variant` is `variant`, `@onClick` is `onClick`, `@text` is `text`.
- The default block is `children`. A named block is a prop of the same name holding a node (`<:actions>` is `actions`). Where a block and a string argument share a name (`@icon` and `<:icon>`), it is one prop: a string is the value, a node is the block.
- `...attributes` is `...rest`, spread on the element the doc block names, after the kit's own attributes so callers override them. `className` is not overridden but appended to the kit classes with `classNames()`, as Glimmer merges `class`.
- Ember-only arguments with no React meaning are dropped (Button's `route`, `model`, `models`, `query`: the kit has no router). Say so in the doc block description.
- Enum props are typed as their words plus `(string & {})`, and checked at runtime with `lookup()` against a frozen map or a list: an unknown word renders the default look, never an unstyled element.
- Optional callbacks are called only when given: `onClick?.(event)`.
- Class strings come from `@wovenui/components` and the kit styles only. Never invent a class. A missing style is reported, not added.

## Services

A service is a class extending `Store` (`src/services/-store.ts`): plain fields, the Ember methods with the same names and bodies, and `this.notify()` after every change, where Ember set a tracked field. The hook is `use<Name>()` and returns `useService('<name>', 'use<Name>')`, which re-renders the caller on change and throws outside `WovenProvider`. `WovenProvider` creates one of each and cleans up timers on unmount. Ember's `runTask` becomes `setTimeout`, cleared in `destroy()`.

Ember modifiers become private hooks (`-use-dialog.ts` is the `dialog` modifier) or functions (`-tooltip-fit.ts`), never a public `@modifier`.

## Doc block

One `/** ... */` block per public file, above the component or hook, in the grammar of `FRAMEWORK_KITS.md` section 2. `scripts/build-docs.mjs` parses it; a malformed block fails.

```tsx
/**
 * @component Spinner
 * An indeterminate loading indicator.
 *
 * More description paragraphs.
 *
 * @renders wu-spinner
 * @arg size {xs | sm | lg | xl} - Kit `sm` or `lg`; xs renders `sm`, xl renders `lg`; omit for the default size
 * @attribute ...rest - Lands on the `span`; `className` is appended to the kit classes
 * @example tsx
 *   <Spinner />
 * @since 1.0.0
 */
```

- Heads: `@component Name` (the JSX name), `@service useName` (the hook), `@util name` (the file name).
- `@arg name {type} [default] - text` documents a prop, `@callback onX (args) - text` a function prop, `@block default - text` the children and `@block name - text` a node prop. `@example` is `tsx` or `ts`.
- No em dashes, no arrows, American English. Run `pnpm run docs` after changing a block (`pnpm docs` alone is a pnpm built-in).

## Test hooks

`data-test-wu-<name>=""` on the root and `data-test-wu-<name>-<part>=""` on every interactive part, copied from the Ember markup (React needs the empty string value).

## Tests

- Vitest with jsdom and React Testing Library. Port the Ember test file case by case: each documented prop, callback and block is exercised, every enum word is checked, and an unknown word is checked to render the default.
- Assert through `data-test-wu-*` hooks and kit classes.
- Components that need a service render with `renderWithServices()` from `test/helpers.tsx`, which returns the provider's services.
- jsdom has no layout, no `checkVisibility` and no `showModal`: set rectangles by hand, use `stubVisibility()`, and rely on the dialog shim in `test/setup.ts`. Never install a browser.
- A test is never deleted or weakened to pass.

Commands:

```bash
pnpm test                              # every test, the dist build check and the style compile included
pnpm vitest run test/button.test.tsx   # one file
pnpm test:coverage                     # gate one: 100 percent of statements, branches, functions and lines in src
pnpm run docs                          # generated/components.json and support.json, dist/llms-full.txt and llms.txt, README list
pnpm check:coverage                    # gate two: every documented prop, callback and block in its test file
pnpm try                               # version matrix: typecheck and the suite on each React line, in copies under the temp folder; any console error or warning fails
pnpm typecheck
pnpm lint:publish                      # build and docs, then publint and attw on the packed tarball
```
