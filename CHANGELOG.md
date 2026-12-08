# Changelog

## [1.0.1] - 2026-12-08

Requires `@wovenui/components` 1.4.4 and `@wovenui/core` 2.6.1.

### Added

- `Modal` and `Drawer` `bodyLabel`: names a scrolling body with no focusable control; the body gets `role="region"`, `tabindex="0"` and this `aria-label` (WCAG 2.1.1).
- `useNotifications()` `pause()` and `unpause()`: hold and resume every auto-dismiss timer, keeping the time each toast has left.

### Fixed

- `ToastRegion`: auto-dismiss pauses while the pointer is over the region or focus is inside it, and resumes on leave (WCAG 2.2.1). Dismissing a toast from the keyboard resumes the timers. Handlers passed by the caller still run.
- Avatar away status and the unsorted table sort arrow reach 3:1, from `@wovenui/components` 1.4.4.
- `DataTable` grab buttons: a compact six-dot grip in `text-muted` (4.5:1), no longer stretched to the header height.

### Documentation

- `Text` `subtle` uses `text-subtle`, below 4.5:1: for non-essential text only (icons, separators, meta).

## [1.0.0] - 2026-12-06

First public release: typed React components that render the WovenUI components CSS kit on WovenUI core, with a provider and hooks for dialogs, layers, toasts and tooltips, an SCSS layer for the parts the CSS kit leaves to an app, and a generated guide for AI agents in `llms-full.txt`.
