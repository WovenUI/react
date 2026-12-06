// Sidebar groups, shared by the shell, the landing page and the overview page index.
// A path is the page under /react/docs/; the empty path is the overview.
export interface NavItem {
  path: string;
  label: string;
  icon: string;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    label: 'Getting started',
    items: [
      { path: '', label: 'Overview', icon: '⌂' },
      { path: 'internals', label: 'Hosts and services', icon: '⚙' },
      { path: 'utilities', label: 'Utilities', icon: '⇥' },
    ],
  },
  {
    label: 'Actions',
    items: [{ path: 'button', label: 'Button', icon: '▭' }],
  },
  {
    label: 'Data display',
    items: [
      { path: 'avatar', label: 'Avatar', icon: '👤' },
      { path: 'badge', label: 'Badge', icon: '◉' },
      { path: 'list', label: 'List', icon: '☰' },
      { path: 'tag', label: 'Tag', icon: '🏷' },
      { path: 'timeline', label: 'Timeline', icon: '⋮' },
    ],
  },
  {
    label: 'Feedback and status',
    items: [
      { path: 'alert', label: 'Alert', icon: '⚠' },
      { path: 'indicators', label: 'Dot, Spinner, Skeleton', icon: '◌' },
      { path: 'empty-state', label: 'Empty state', icon: '∅' },
      { path: 'progress', label: 'Progress', icon: '▰' },
    ],
  },
  {
    label: 'Surfaces and text',
    items: [
      { path: 'card', label: 'Card and Stat', icon: '▢' },
      { path: 'code', label: 'Code', icon: '‹›' },
      { path: 'divider', label: 'Divider', icon: '―' },
      { path: 'panel', label: 'Panel and Toolbar', icon: '▦' },
      { path: 'typography', label: 'Typography', icon: 'A' },
    ],
  },
  {
    label: 'Navigation and layout',
    items: [
      { path: 'breadcrumb', label: 'Breadcrumb', icon: '›' },
      { path: 'page-header', label: 'Page header', icon: '⌂' },
      { path: 'pagination', label: 'Pagination', icon: '⋯' },
      { path: 'shell', label: 'Shell', icon: '▣' },
    ],
  },
  {
    label: 'Forms',
    items: [
      { path: 'checkbox', label: 'Checkbox, Radio, Toggle', icon: '☑' },
      { path: 'field', label: 'Field and layout', icon: '▣' },
      { path: 'form', label: 'Form', icon: '▤' },
      { path: 'input', label: 'Input, Textarea, Select', icon: '▤' },
      { path: 'segmented', label: 'Segmented', icon: '⇄' },
    ],
  },
  {
    label: 'Overlays and disclosure',
    items: [
      { path: 'accordion', label: 'Accordion', icon: '▤' },
      { path: 'confirm', label: 'Confirm dialog', icon: '◫' },
      { path: 'drawer', label: 'Drawer', icon: '▥' },
      { path: 'dropdown', label: 'Dropdown', icon: '▾' },
      { path: 'modal', label: 'Modal', icon: '▢' },
      { path: 'popover', label: 'Popover', icon: '◈' },
      { path: 'tooltip', label: 'Tooltip', icon: '◭' },
    ],
  },
  {
    label: 'Interactive components',
    items: [
      { path: 'table', label: 'Table', icon: '▦' },
      { path: 'tabs', label: 'Tabs', icon: '▤' },
    ],
  },
  {
    label: 'Patterns',
    items: [{ path: 'recipes', label: 'Page recipes', icon: '▤' }],
  },
];

export const PAGES = NAV_SECTIONS.flatMap((group) => group.items);

// The router URL of a docs page. Each page is prerendered as a folder with an index.html, so its URL ends in a slash.
export const docsPath = (path: string) => (path ? `/docs/${path}/` : '/docs/');
