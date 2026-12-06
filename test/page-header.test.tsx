import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Breadcrumb } from '../src/components/breadcrumb';
import { PageHeader } from '../src/components/page-header';

const ROOT = '[data-test-wu-page-header]';
const TITLE = '[data-test-wu-page-header-title]';
const SUBTITLE = '[data-test-wu-page-header-subtitle]';
const META = '[data-test-wu-page-header-meta]';
const ACTIONS = '[data-test-wu-page-header-actions]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);

describe('PageHeader', () => {
  test('it renders a header with the kit class', () => {
    render(<PageHeader title="Marina Tower" />);

    expect($(`header${ROOT}`)!.className).toBe('wu-page-header');
    expect($(ROOT)!.hasAttribute('title'), 'title is not the native attribute').toBe(false);
  });

  test('title renders the page h1 inside the main column', () => {
    render(<PageHeader title="Marina Tower" />);

    expect($(`${ROOT} .wu-page-header-main > h1${TITLE}`)!.textContent).toBe('Marina Tower');
    expect($(TITLE)!.className).toBe('wu-page-header-title');
    expect($(SUBTITLE)).toBeNull();
  });

  test('subtitle renders the text line under the title', () => {
    render(<PageHeader title="Marina Tower" subtitle="42 units" />);

    expect($(`p${SUBTITLE}`)!.className).toBe('wu-page-header-text');
    expect($(SUBTITLE)!.textContent).toBe('42 units');
  });

  test('subtitle alone renders the main column without a title', () => {
    render(<PageHeader subtitle="42 units" />);

    expect($('.wu-page-header-main')).not.toBeNull();
    expect($(TITLE)).toBeNull();
    expect($(SUBTITLE)!.textContent).toBe('42 units');
  });

  test('no title, subtitle or meta renders no main column', () => {
    render(<PageHeader />);

    expect($(ROOT)).not.toBeNull();
    expect($('.wu-page-header-main')).toBeNull();
  });

  test('bordered adds the kit divided modifier', () => {
    const { rerender } = render(<PageHeader title="A" bordered />);
    expect($(ROOT)!.className).toBe('wu-page-header divided');

    rerender(<PageHeader title="A" bordered={false} />);
    expect($(ROOT)!.className).toBe('wu-page-header');
  });

  test('breadcrumb renders as a direct child before the main column', () => {
    render(<PageHeader title="A" breadcrumb={<nav data-test-crumbs="">Home</nav>} />);

    expect($(ROOT)!.firstElementChild).toBe($('[data-test-crumbs]'));
    expect($('[data-test-crumbs]')!.textContent).toBe('Home');
  });

  test('a Breadcrumb in the breadcrumb slot is a direct child, and a crumb-only header has no main column', () => {
    render(<PageHeader breadcrumb={<Breadcrumb items={[{ label: 'Properties', href: '/properties' }]} parentsOnly />} />);

    expect($(`${ROOT} > .wu-breadcrumb`)).not.toBeNull();
    expect($('.wu-page-header-main')).toBeNull();
  });

  test('meta renders beside the title', () => {
    render(<PageHeader title="Contacts" meta={<span data-test-meta="">38 contacts</span>} />);

    expect($(`${META} [data-test-meta]`)!.textContent).toBe('38 contacts');
    expect($(META)!.className).toBe('flex x-center gap-2 wrap text-sm text-muted');
    expect($(`${TITLE} + ${META}`), 'meta follows the title on its row').not.toBeNull();
    expect($(TITLE)!.parentElement!.className).toBe('flex x-center gap-3 wrap');
  });

  test('meta alone renders the main column without a title', () => {
    render(<PageHeader meta={<span>Draft</span>} />);

    expect($(`.wu-page-header-main ${META}`)!.textContent).toBe('Draft');
    expect($(TITLE)).toBeNull();
  });

  test('actions render in the kit actions element, last', () => {
    render(
      <PageHeader
        title="A"
        actions={
          <button type="button" data-test-act="">
            Export
          </button>
        }
      />,
    );

    expect($(ACTIONS)!.className).toBe('wu-page-header-actions');
    expect($(`${ACTIONS} [data-test-act]`)!.textContent).toBe('Export');
    expect($(ROOT)!.lastElementChild, 'actions come last').toBe($(ACTIONS));
  });

  test('no actions renders no actions element', () => {
    render(<PageHeader title="A" />);

    expect($(ACTIONS)).toBeNull();
    expect($(META)).toBeNull();
  });

  test('rest props land on the header', () => {
    render(<PageHeader title="A" className="custom" data-test-x="1" />);

    expect($(ROOT)!.className).toBe('wu-page-header custom');
    expect($(ROOT)!.getAttribute('data-test-x')).toBe('1');
  });
});
