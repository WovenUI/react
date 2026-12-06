import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { AvatarGroup } from '../src/components/avatar-group';
import { Avatar } from '../src/components/avatar';
import { Badge } from '../src/components/badge';
import { BtnGroup } from '../src/components/btn-group';
import { ButtonInner } from '../src/components/button-inner';
import { Card } from '../src/components/card';
import { CellEmpty } from '../src/components/cell-empty';
import { CellLink } from '../src/components/cell-link';
import { CellMuted } from '../src/components/cell-muted';
import { CellNumber } from '../src/components/cell-number';
import { CellPerson } from '../src/components/cell-person';
import { CellTag } from '../src/components/cell-tag';
import { CellText } from '../src/components/cell-text';
import { StackedLabel } from '../src/components/data-table-stacked-label';
import { DescList } from '../src/components/desc-list';
import { DetailPage } from '../src/components/detail-page';
import { Divider } from '../src/components/divider';
import { Dot } from '../src/components/dot';
import { EmptyState } from '../src/components/empty-state';
import { FieldMessage } from '../src/components/field-message';
import { FormActions } from '../src/components/form-actions';
import { Icon } from '../src/components/icon';
import { InfoRow } from '../src/components/info-row';
import { InputGroup } from '../src/components/input-group';
import { ListItem } from '../src/components/list-item';
import { List } from '../src/components/list';
import { PageHeader } from '../src/components/page-header';
import { Panel } from '../src/components/panel';
import { ProgressCircle } from '../src/components/progress-circle';
import { Skeleton } from '../src/components/skeleton';
import { Spinner } from '../src/components/spinner';
import { StatInner } from '../src/components/stat-inner';
import { Stat } from '../src/components/stat';
import { Text } from '../src/components/text';
import { TimelineItem } from '../src/components/timeline-item';
import { Timeline } from '../src/components/timeline';
import { Title } from '../src/components/title';
import { Toolbar } from '../src/components/toolbar';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../src/components');

// The component files without 'use client' on line 1: the ones that must render as server components.
const serverFiles = readdirSync(dir)
  .filter((name) => name.endsWith('.tsx') && readFileSync(join(dir, name), 'utf8').split('\n')[0]!.trim() !== "'use client';")
  .sort();

// File name, the component, its props and a piece of the markup it must render.
type AnyComponent = (props: any) => ReactElement | null;
const cases: [string, AnyComponent, Record<string, unknown>, string][] = [
  ['avatar-group.tsx', AvatarGroup, { children: 'A' }, 'wu-avatar-group'],
  ['avatar.tsx', Avatar, { initials: 'AB', status: 'online' }, 'wu-avatar'],
  ['badge.tsx', Badge, { value: 3, children: 'Inbox' }, 'wu-badge'],
  ['btn-group.tsx', BtnGroup, { attached: true, children: 'B' }, 'wu-btn-group'],
  ['button-inner.tsx', ButtonInner, { iconName: 'plus', loading: false, iconAtEnd: false, iconOnly: false, label: 'Add' }, 'Add'],
  ['card.tsx', Card, { title: 'Title', body: 'Body', footer: 'Foot' }, 'wu-card'],
  ['cell-empty.tsx', CellEmpty, {}, 'data-test-wu-cell-empty'],
  ['cell-link.tsx', CellLink, { value: 'Open', href: '/a' }, 'href="/a"'],
  ['cell-muted.tsx', CellMuted, { value: 'Muted' }, 'Muted'],
  ['cell-number.tsx', CellNumber, { value: 1234, locale: 'en-US' }, '1,234'],
  ['cell-person.tsx', CellPerson, { name: 'Ada Lovelace' }, 'Ada Lovelace'],
  ['cell-tag.tsx', CellTag, { value: 'Paid', variant: 'success' }, 'Paid'],
  ['cell-text.tsx', CellText, { value: 'Plain' }, 'Plain'],
  ['data-table-stacked-label.tsx', StackedLabel, { column: { name: 'Name' } }, 'wu-table-label'],
  ['desc-list.tsx', DescList, { items: [{ term: 'Term', description: 'Desc' }] }, 'Desc'],
  ['detail-page.tsx', DetailPage, { crumbs: [{ label: 'Home', href: '/' }], title: 'Unit', body: 'Body' }, 'Unit'],
  ['divider.tsx', Divider, { label: 'Or' }, 'wu-divider'],
  ['dot.tsx', Dot, { variant: 'success', pulse: true }, 'wu-dot'],
  ['empty-state.tsx', EmptyState, { title: 'Nothing', description: 'Empty', actions: 'Act' }, 'Nothing'],
  ['field-message.tsx', FieldMessage, { hint: 'Hint', status: 'warning', hintId: 'h' }, 'wu-field-message'],
  ['form-actions.tsx', FormActions, { align: 'end', children: 'Save' }, 'wu-form-actions'],
  ['icon.tsx', Icon, { icon: 'house' }, 'ph-house'],
  ['info-row.tsx', InfoRow, { label: 'Label', value: 'Value' }, 'Value'],
  ['input-group.tsx', InputGroup, { prepend: '$', children: 'input' }, 'wu-input-group'],
  ['list-item.tsx', ListItem, { main: 'Main', actions: 'Act' }, 'Main'],
  ['list.tsx', List, { items: ['One', { label: 'Two' }] }, 'Two'],
  ['page-header.tsx', PageHeader, { title: 'Page', subtitle: 'Sub', actions: 'Act' }, 'Page'],
  ['panel.tsx', Panel, { title: 'Panel', body: 'Body' }, 'wu-panel'],
  ['progress-circle.tsx', ProgressCircle, { value: 40, showText: true }, 'wu-progress-circle'],
  ['skeleton.tsx', Skeleton, { lines: 2 }, 'wu-skeleton'],
  ['spinner.tsx', Spinner, { size: 'lg' }, 'wu-spinner'],
  ['stat-inner.tsx', StatInner, { label: 'Revenue', value: '10', delta: '+1', deltaClass: 'up' }, 'Revenue'],
  ['stat.tsx', Stat, { label: 'Revenue', value: '10', href: '/r' }, 'wu-stat'],
  ['text.tsx', Text, { text: 'Hello' }, 'Hello'],
  ['timeline-item.tsx', TimelineItem, { title: 'Event', timestamp: 'Today' }, 'Event'],
  ['timeline.tsx', Timeline, { children: 'T' }, 'wu-timeline'],
  ['title.tsx', Title, { text: 'Heading' }, 'Heading'],
  ['toolbar.tsx', Toolbar, { bordered: true, children: 'Tools' }, 'wu-toolbar'],
];

describe('server components', () => {
  test('every component file without a directive is rendered here', () => {
    expect(cases.map(([file]) => file).sort()).toEqual(serverFiles);
  });

  test.each(cases)('%s calls no hook and renders to static markup', (_file, Component, props, expected) => {
    // Called outside a render, React has no hook dispatcher, so any hook in the body throws.
    expect(() => Component(props)).not.toThrow();
    expect(renderToStaticMarkup(<Component {...props} />)).toContain(expected);
  });
});
