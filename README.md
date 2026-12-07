# WovenUI React

Typed React components that render the WovenUI components kit and own its state.

**[Docs and live examples](https://wovenui.com/react/)** · [Components kit](https://wovenui.com/components/) · [WovenUI core](https://wovenui.com/)

## What it is

- **Components over the CSS kit.** Each component renders the markup of [`@wovenui/components`](https://wovenui.com/components/) (`wu-btn`, `wu-modal`, `wu-toast`) and handles props, callbacks, focus and keyboard in React.
- **Tokens from core.** Colors, spacing, radii and type come from [`@wovenui/core`](https://wovenui.com/), configured once by your app. The kit owns no colors, so it follows your theme.
- **Server components where possible.** Components with no state and no effects (`Icon`, `Spinner`) render in React Server Components; interactive components, the provider and the hooks are marked `'use client'`.
- **An SCSS layer.** `styles/index.scss` loads the components kit and adds the parts it leaves to an app (layers, tooltips, page recipes).
- **No icons shipped.** `Icon` renders icon font classes (`ph ph-{name}`); load the icon font in your app (see Icons below).
- **Tooltips from the kit.** `TooltipHost` shows a tooltip for any element with `data-tooltip`, positioned and flipped in JavaScript. Turn off the CSS tooltips of core (below), so one tooltip shows, not two.

## Install

```bash
npm install @wovenui/react
npm install -D sass-embedded @wovenui/core
```

The kit ships runtime code, so it is a regular dependency. `@wovenui/core` and `sass-embedded` are used only at build time. `@wovenui/core` is a peer dependency: your app configures it. `react` and `react-dom` are peers too. `@wovenui/components`, which provides the `wu-*` classes the components render, is a dependency of the kit and installs with it.

## Setup

### Styles

Configure core first, then load the kit once, in the global stylesheet. The kit's markup uses core utility classes, so they must be on:

```scss
// src/styles/app.scss
@use "@wovenui/core" as * with (
  $brand: #266591,
  $generate-utility-classes: true,
  $feature-flags: ("tooltips": false),
);

@use "@wovenui/react/styles/index";
```

The kit loads `@wovenui/core/mixins`, so it reads the same configuration. Compile through a bundler that resolves the package `sass` exports, such as Vite: import the stylesheet once from your entry (`import './styles/app.scss';`).

### Provider and hosts

Wrap the app once in `WovenProvider`. It holds the services behind the hooks and mounts the hosts after your content, in this order:

```tsx
// src/main.tsx
import { createRoot } from 'react-dom/client';
import { WovenProvider } from '@wovenui/react';
import App from './App';
import './styles/app.scss';

createRoot(document.getElementById('root')!).render(
  <WovenProvider>
    <App />
  </WovenProvider>,
);
```

- `ToastRegion` renders the toasts of `useNotifications`.
- `LayerHost` is the body-level layer that dropdown menus, popovers and tooltips render into. Modals and drawers carry their own layer, because an open modal dialog makes the rest of the page inert.
- `TooltipHost` comes after `LayerHost`, so a tooltip on a menu item paints above the menu.
- `DialogHost` renders the confirm dialog of `useDialogs`.

To place the hosts yourself, for example to pass `position` to `ToastRegion`, set `hosts={false}` and render them after your content, in the same order:

```tsx
<WovenProvider hosts={false}>
  <App />
  <ToastRegion position="top-end" />
  <LayerHost />
  <TooltipHost />
  <DialogHost />
</WovenProvider>
```

### Next.js App Router

Next.js compiles `.scss` files with the `sass` package by default. Point it at `sass-embedded` in `next.config.ts`; this works under Turbopack and `next build --webpack`:

```ts
// next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  sassOptions: {
    implementation: 'sass-embedded',
  },
};

export default nextConfig;
```

Import the stylesheet and render `WovenProvider` in the root layout. `WovenProvider` is a client component, so the layout stays a server component:

```tsx
// src/app/layout.tsx
import { WovenProvider } from '@wovenui/react';
import '../styles/app.scss';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <WovenProvider>{children}</WovenProvider>
      </body>
    </html>
  );
}
```

These components are server components: `Avatar`, `AvatarGroup`, `Badge`, `BtnGroup`, `Card`, `CellEmpty`, `CellLink`, `CellMuted`, `CellNumber`, `CellPerson`, `CellTag`, `CellText`, `DescList`, `DetailPage`, `Divider`, `Dot`, `EmptyState`, `FieldMessage`, `FormActions`, `Icon`, `InfoRow`, `InputGroup`, `List`, `ListItem`, `PageHeader`, `Panel`, `ProgressCircle`, `Skeleton`, `Spinner`, `Stat`, `Text`, `Timeline`, `TimelineItem`, `Title`, `Toolbar`. Every other component, the provider and the hooks are client components.

In a server component, import from the component module, not from `@wovenui/react`. The package entry re-exports the whole kit, so importing it there adds every client component to the page's JavaScript:

```tsx
// src/app/page.tsx
import { Card } from '@wovenui/react/components/card';
```

### Icons

`Icon` and the `icon` props render [Phosphor](https://phosphoricons.com/) icon font classes (`ph ph-{name}`), so an app that uses icons loads the Phosphor web font itself.

## First example

```tsx
// src/ArchiveButton.tsx
'use client';

import { Button, useDialogs, useNotifications } from '@wovenui/react';

export function ArchiveButton({ unit }: { unit: string }) {
  const dialogs = useDialogs();
  const notifications = useNotifications();

  const archive = async () => {
    const confirmed = await dialogs.confirm({
      title: 'Archive unit?',
      message: `${unit} will leave the active list.`,
      confirmText: 'Archive',
    });
    if (confirmed) notifications.success(`Archived ${unit}`);
  };

  return <Button variant="brand" icon="archive" text="Archive" onClick={archive} />;
}
```

`useDialogs` opens the confirm dialog that `DialogHost` renders and resolves with the answer. `useNotifications` queues the toast that `ToastRegion` renders.

## Components

<!-- components:start -->
- `Accordion`: Shows a stack of collapsible panels, one per item, built on native `details` and `summary`.
- `Alert`: Shows a message box with an optional title, description, action row and dismiss button.
- `Autocomplete`: Picks one record from a list filtered as the user types, local or searched remotely, with an optional create row.
- `AvatarGroup`: Overlaps several avatars into one stack, for assignees and participants.
- `Avatar`: Shows a person or entity as an image, initials or a glyph, with an optional presence dot.
- `Badge`: Shows a short label, a count or a status dot, inline or pinned to the corner of its children.
- `Breadcrumb`: Shows the path to the current page as a trail of links.
- `BtnGroup`: Lays out a run of buttons, either joined into one bar or spaced in a row.
- `Button`: Triggers an action, submits a form, or links to a page.
- `Card`: Groups related content in a bordered surface with an optional header, body and footer.
- `CellEmpty`: Shows a muted dash in a table cell that has no value.
- `CellLink`: Shows a value as a brand colored link in a table cell.
- `CellMuted`: Shows a secondary value as muted text in a table cell, with the full text as its title.
- `CellNumber`: Shows a whole number in a table cell, grouped for the locale.
- `CellPerson`: Shows a person in a table cell: an extra small avatar with initials, then the name on one line.
- `CellTag`: Shows a value as a kit tag in a table cell, cut with an ellipsis when it does not fit.
- `CellText`: Shows a value as regular text in a table cell, with the full text as its title.
- `Checkbox`: Toggles one boolean option with a native checkbox inside its label.
- `ConfirmModal`: Asks the user to confirm or cancel one action in a native modal `dialog`.
- `DataTable`: Shows rows of records in columns, with optional sorting, selection, pinning, reordering, resizing, tree rows and cell editing.
- `DescList`: Shows term and description pairs in a native description list.
- `DetailPage`: Lays out a record page: a page header with parent crumbs, title, meta and actions, then the body.
- `DialogHost`: Renders the confirm and alert dialogs opened through `useDialogs`.
- `Divider`: Separates content with a horizontal or vertical rule, optionally with a centered label.
- `Dot`: Marks a status with a small colored dot.
- `Drawer`: Slides a modal panel in from an edge of the screen for filters, edit forms and previews.
- `Dropdown`: Picks one value from a list, or opens an action menu from a custom trigger.
- `EmptyState`: Fills an empty list, table or panel with an icon, a title, a short explanation and actions.
- `FieldGroup`: Groups related controls, usually checkboxes or radios, under one legend with one message.
- `FieldMessage`: Renders the message line shared by `Field` and `FieldGroup`.
- `Field`: Wraps one control with its label and message, and wires them together.
- `FormActions`: Lines up the buttons at the end of a form.
- `Icon`: Renders a Phosphor icon by name.
- `InfoRow`: Shows one label and value pair on a line, for summaries inside a card or panel.
- `InputGroup`: Joins a control with text addons before or after it, such as a currency or a URL scheme.
- `Input`: Single-line text input, with optional prefix, suffix and clear button.
- `LayerHost`: Mounts the body-level layer that hosts dropdown menus, popovers and tooltips.
- `ListItem`: One row with main content and trailing actions, for lists built from your own items.
- `ListPage`: Lays out a record list page: header, optional summary and switcher, toolbar, body and footer.
- `List`: Renders a list of short rows from strings, labeled items or your own list items.
- `Modal`: Shows a modal dialog with a header, a body and an optional footer.
- `PageHeader`: Heads a page with its title, a subtitle, a breadcrumb row, meta facts and actions.
- `Pagination`: Pages through a long list: a range status, previous and next, page numbers and an optional per-page select.
- `Panel`: Groups related content on a padded surface with an optional header and footer.
- `Popover`: Opens a small non-modal panel anchored to a trigger, with an optional title and action row.
- `ProgressCircle`: Shows a percentage as a ring, with an optional value at its center.
- `Progress`: Shows how far a task has run as a native progress bar.
- `Radio`: One native radio with its label; a set shares a name.
- `Segmented`: Picks one option, or several, from a short row of segments.
- `Select`: A native select built from a list of options.
- `SidebarLink`: A sidebar row that runs an action instead of navigating.
- `Sidebar`: The main navigation column, with a brand header, navigation content and a footer.
- `Skeleton`: A loading placeholder in the shape of the content to come.
- `Spinner`: An indeterminate loading indicator.
- `SplitButton`: One primary action joined to a caret that opens a menu of related actions.
- `Stat`: Shows one headline figure with its label and an optional change line.
- `TableSection`: Frames a table with a heading row: title and meta on the start side, actions and the table options on the end side.
- `Tabs`: Switches between views with a tab list and one panel, controlled or uncontrolled.
- `Tag`: Labels an item with a short category, optionally removable.
- `Text`: Renders body text with a size, tone, weight and line limit.
- `Textarea`: Multi-line text control with a validation status.
- `TimelineItem`: One event on a `Timeline`: title, time, body and a trailing meta line.
- `Timeline`: Lists events in order on a vertical rail.
- `Title`: Renders a heading whose level and visual size are chosen apart.
- `ToastRegion`: Renders the toasts queued by `useNotifications`; `WovenProvider` mounts it once.
- `Toggle`: On and off switch built on a native checkbox with `role="switch"`.
- `Toolbar`: Lays out a row of controls with groups, separators and an end group.
- `TooltipHost`: Shows the one tooltip for every `data-tooltip` trigger on the page; `WovenProvider` mounts it once.
- `Topbar`: The application header: navigation toggle, brand, search, actions and the signed-in user.
- `WovenProvider`: Holds the kit services and mounts the hosts once, after the app content.

**Services**

- `useDialogs`: Opens one confirm or alert dialog at a time from code and resolves with the answer.
- `useLayer`: Hosts anchored overlays (menus, popovers, tooltips) at body level, or inside the open dialog that holds their trigger.
- `useNotifications`: Queues toast messages that `ToastRegion` renders.
- `useTooltip`: Holds the one tooltip `TooltipHost` renders, read from a trigger's `data-tooltip` attributes.
- `useWovenStorage`: Keeps kit UI state, such as data table layouts, in the browser's `localStorage` as JSON.

**Utilities**

- `constants`: Shared maps from the kit's prop words to `@wovenui/components` modifier classes.
- `dialog-focus`: Focus trap, focus restore and scroll lock shared by every modal dialog; `isTopmostDialog` tells app code whether its dialog is the one on top (for keyboard shortcuts inside a modal).
<!-- components:end -->

Every component is a named export of `@wovenui/react`, and also of its own module under `@wovenui/react/components/{name}`. Services are hooks: `useDialogs`, `useLayer`, `useNotifications`, `useTooltip`, `useWovenStorage`.

## AI guide

`llms-full.txt` ships in `dist` and is also at [wovenui.com/react/llms-full.txt](https://wovenui.com/react/llms-full.txt). Give it to an AI coding assistant so it writes correct React code: every component, its props, callbacks and blocks. `llms.txt`, beside it in `dist`, is the short index in the llmstxt.org format: every component, service and util with its first sentence. [wovenui.com/react/llms.txt](https://wovenui.com/react/llms.txt) indexes the docs pages.

## Documentation

- [React kit docs](https://wovenui.com/react/), one page per component with live examples
- [WovenUI Components](https://wovenui.com/components/), the markup and classes the kit renders
- [WovenUI core](https://wovenui.com/), tokens, themes and configuration

## Contributing

Read [CONVENTIONS.md](CONVENTIONS.md) before changing a component or a style.

## License

WovenUI React is open source under the [MIT License](LICENSE). Copyright (c) AALA IT Solutions.
