import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { DetailPage } from '../src/components/detail-page';

const ROOT = '[data-test-wu-detail-page]';
const CRUMBS = [{ label: 'Contacts', href: '/contacts' }];
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);
const $$ = (selector: string) => document.querySelectorAll<HTMLElement>(selector);

describe('DetailPage', () => {
  test('root class, parent-only crumbs and the title', () => {
    render(<DetailPage crumbs={CRUMBS} title="Ada Lovelace" data-test-page="" body={<div data-test-body="">Body</div>} />);

    expect($(ROOT)!.tagName).toBe('DIV');
    expect($(ROOT)!.className).toBe('flex col gap-6');
    expect($(ROOT)!.hasAttribute('data-test-page')).toBe(true);
    expect($(ROOT)!.hasAttribute('title'), 'title is not the native attribute').toBe(false);
    expect($$('[data-test-wu-breadcrumb-item]')).toHaveLength(1);
    expect($('[data-test-wu-breadcrumb-link]')!.textContent).toBe('Contacts');
    expect($('[data-test-wu-breadcrumb-link]')!.getAttribute('href')).toBe('/contacts');
    expect($('[data-test-wu-breadcrumb-current]')).toBeNull();
    expect($('h1')!.textContent).toBe('Ada Lovelace');
    expect($('[data-test-body]')).not.toBeNull();
    expect($('[data-test-wu-page-header-meta]')).toBeNull();
    expect($('[data-test-wu-page-header-actions]')).toBeNull();
  });

  test('the breadcrumb is compact and sits in the page header, the body after it', () => {
    render(<DetailPage crumbs={CRUMBS} title="Ada" body={<div data-test-body="">Body</div>} />);

    expect($('[data-test-wu-page-header] > [data-test-wu-breadcrumb]')!.className).toBe('wu-breadcrumb sm');
    expect($(ROOT)!.firstElementChild!.matches('[data-test-wu-page-header]')).toBe(true);
    expect($(ROOT)!.lastElementChild!.matches('[data-test-body]')).toBe(true);
  });

  test('className is appended to the column classes', () => {
    render(<DetailPage crumbs={CRUMBS} title="Ada" className="extra" />);

    expect($(ROOT)!.className).toBe('flex col gap-6 extra');
  });

  test('titleFallback names a record whose title is empty', () => {
    const { rerender } = render(<DetailPage crumbs={CRUMBS} title="" titleFallback="Unnamed contact" body="Body" />);

    expect($('h1')!.textContent).toBe('Unnamed contact');

    rerender(<DetailPage crumbs={CRUMBS} title="Ada" titleFallback="Unnamed contact" body="Body" />);
    expect($('h1')!.textContent).toBe('Ada');
  });

  test('crumb-only header has no h1', () => {
    render(<DetailPage crumbs={CRUMBS} body="Body" />);

    expect($('[data-test-wu-breadcrumb]')).not.toBeNull();
    expect($('h1')).toBeNull();
  });

  test('no crumbs renders an empty trail', () => {
    render(<DetailPage title="Ada" />);

    expect($('[data-test-wu-breadcrumb]')).not.toBeNull();
    expect($$('[data-test-wu-breadcrumb-item]')).toHaveLength(0);
  });

  test('meta, actions and subtitle slots', () => {
    render(
      <DetailPage
        crumbs={CRUMBS}
        title="Lease"
        subtitle="Unit 4"
        meta={<span data-test-meta="">Active</span>}
        actions={
          <button type="button" data-test-edit="">
            Edit
          </button>
        }
        body="Body"
      />,
    );

    expect($('[data-test-wu-page-header-meta] [data-test-meta]')).not.toBeNull();
    expect($('[data-test-wu-page-header-actions] [data-test-edit]')).not.toBeNull();
    expect($('[data-test-wu-page-header-subtitle]')!.textContent).toBe('Unit 4');
  });

  test('actions without meta', () => {
    render(
      <DetailPage
        crumbs={CRUMBS}
        title="Lease"
        actions={
          <button type="button" data-test-edit="">
            Edit
          </button>
        }
        body="Body"
      />,
    );

    expect($('[data-test-wu-page-header-actions] [data-test-edit]')).not.toBeNull();
    expect($('[data-test-wu-page-header-meta]')).toBeNull();
  });

  test('meta without actions', () => {
    render(<DetailPage crumbs={CRUMBS} title="Lease" meta={<span data-test-meta="">Active</span>} body="Body" />);

    expect($('[data-test-wu-page-header-meta] [data-test-meta]')).not.toBeNull();
    expect($('[data-test-wu-page-header-actions]')).toBeNull();
  });
});
