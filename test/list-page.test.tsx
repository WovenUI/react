import { fireEvent, render } from '@testing-library/react';
import { createRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { describe, expect, test, vi } from 'vitest';
import { Dropdown } from '../src/components/dropdown';
import { ListPage } from '../src/components/list-page';
import { Segmented } from '../src/components/segmented';
import { renderWithServices } from './helpers';

const ROOT = '[data-test-wu-list-page]';
const TOOLBAR = '[data-test-wu-list-page-toolbar]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);
const $$ = (selector: string) => document.querySelectorAll<HTMLElement>(selector);

// Stands in for the Ember DataTable, which the React kit does not have: it portals its Options
// trigger into the host it is given.
function OptionsTable({ optionsTarget }: { optionsTarget: HTMLElement | null }) {
  const trigger = (
    <button type="button" data-test-options="">
      Options
    </button>
  );
  return <table data-test-table="">{optionsTarget ? createPortal(trigger, optionsTarget) : null}</table>;
}

describe('ListPage', () => {
  test('root, order of rows and header without meta', () => {
    render(
      <ListPage
        title="Contacts"
        data-test-page=""
        action={
          <button type="button" data-test-action="">
            New
          </button>
        }
        summary={<div data-test-stats="">Stats</div>}
        switcher={<span data-test-switch="">Tabs</span>}
        toolbar={<span data-test-filter="">Filter</span>}
        body={<div data-test-body="">Body</div>}
        footer={<div data-test-footer="">Pager</div>}
      />,
    );

    const root = $(ROOT)!;
    expect(root.className).toBe('flex col gap-4');
    expect(root.hasAttribute('data-test-page')).toBe(true);
    expect(root.hasAttribute('title'), 'title is not the native attribute').toBe(false);

    const children = Array.from(root.children);
    expect(children[0]!.matches('[data-test-wu-page-header]'), 'header first').toBe(true);
    expect(children[1]!.matches('[data-test-wu-list-page-summary]'), 'summary second').toBe(true);
    expect($('[data-test-wu-list-page-summary] [data-test-stats]')).not.toBeNull();
    expect(children[2]!.matches('[data-test-wu-list-page-switcher]'), 'switcher third').toBe(true);
    expect(children[2]!.className).toBe('flex between x-center gap-3 wrap');
    expect(children[3]!.matches(TOOLBAR), 'toolbar fourth').toBe(true);
    expect(children[4]!.matches('[data-test-body]'), 'body fifth').toBe(true);
    expect(children[5]!.matches('[data-test-footer]'), 'footer last').toBe(true);
    expect(children).toHaveLength(6);

    expect($(`${TOOLBAR} > [data-test-filter]`), 'toolbar block at the start of the row').not.toBeNull();
    expect($('[data-test-wu-page-header-title]')!.textContent).toBe('Contacts');
    expect($('[data-test-wu-page-header-actions] [data-test-action]')).not.toBeNull();
    expect($('[data-test-wu-page-header-meta]')).toBeNull();
  });

  test('className is appended to the column classes', () => {
    render(<ListPage title="List" className="extra" />);

    expect($(ROOT)!.className).toBe('flex col gap-4 extra');
  });

  test('a ref reaches the page root', () => {
    const ref = createRef<HTMLDivElement>();
    render(<ListPage title="List" ref={ref} />);

    expect(ref.current).toBe($(ROOT));
  });

  test('the toolbar renders without a toolbar block, options last on the right', () => {
    render(<ListPage title="Vendors" body="Body" />);

    const toolbar = $(TOOLBAR)!;
    expect(toolbar, 'toolbar is always rendered').not.toBeNull();
    expect($('[data-test-wu-list-page-switcher]')).toBeNull();
    expect($('[data-test-wu-list-page-summary]')).toBeNull();

    const end = toolbar.lastElementChild!;
    expect(end.matches('[data-test-wu-list-page-toolbar-end]'), 'end group is the last toolbar child').toBe(true);
    expect(end.className).toBe('wu-list-page-toolbar-end flex x-center gap-3 wrap ms-auto');
    expect(end.lastElementChild!.matches('[data-test-wu-list-page-options]'), 'options host is the last control on the right').toBe(true);
  });

  test('toolbarEnd renders before the options host', () => {
    render(<ListPage title="List" toolbarEnd={<span data-test-end="">End</span>} />);

    const end = $('[data-test-wu-list-page-toolbar-end]')!;
    expect(end.firstElementChild!.matches('[data-test-end]')).toBe(true);
    expect(end.lastElementChild!.matches('[data-test-wu-list-page-options]')).toBe(true);
  });

  test('subtitle reaches the page header', () => {
    render(<ListPage title="Team" subtitle="People in this company" body="Body" />);

    expect($('[data-test-wu-page-header-subtitle]')!.textContent).toBe('People in this company');
    expect($('[data-test-wu-page-header-actions]')).toBeNull();
  });

  test('the options host receives a table Options trigger', () => {
    render(<ListPage title="List" body={({ optionsTarget }) => <OptionsTable optionsTarget={optionsTarget} />} />);

    expect($('[data-test-wu-list-page-options] [data-test-options]')).not.toBeNull();
    expect($$('[data-test-options]')).toHaveLength(1);
    expect($('[data-test-table] [data-test-options]'), 'the trigger is not inside the table').toBeNull();
  });

  test('a node body renders as is', () => {
    render(<ListPage title="List" body={<div data-test-body="">Body</div>} />);

    expect($('[data-test-body]')).not.toBeNull();
  });

  test('isEmpty swaps the body for the empty block', () => {
    const { rerender } = render(
      <ListPage
        title="List"
        isEmpty
        summary={<div data-test-stats="">Stats</div>}
        body={<div data-test-body="">Body</div>}
        empty={<div data-test-empty="">Nothing</div>}
      />,
    );

    expect($('[data-test-empty]')).not.toBeNull();
    expect($('[data-test-body]')).toBeNull();
    expect($('[data-test-stats]'), 'summary stays while empty').not.toBeNull();

    rerender(
      <ListPage
        title="List"
        isEmpty={false}
        summary={<div data-test-stats="">Stats</div>}
        body={<div data-test-body="">Body</div>}
        empty={<div data-test-empty="">Nothing</div>}
      />,
    );
    expect($('[data-test-body]')).not.toBeNull();
    expect($('[data-test-empty]')).toBeNull();
  });

  test('isEmpty skips a function body', () => {
    const body = vi.fn(() => <div data-test-body="">Body</div>);
    render(<ListPage title="List" isEmpty body={body} />);

    expect(body).not.toHaveBeenCalled();
    expect($('[data-test-body]')).toBeNull();
  });

  test('hideSwitcher drops the switcher row even with a switcher block', () => {
    const { rerender } = render(<ListPage title="List" hideSwitcher switcher={<span data-test-switch="">Tabs</span>} body="Body" />);

    expect($('[data-test-wu-list-page-switcher]')).toBeNull();
    expect($('[data-test-switch]')).toBeNull();

    rerender(<ListPage title="List" hideSwitcher={false} switcher={<span data-test-switch="">Tabs</span>} body="Body" />);
    expect($('[data-test-wu-list-page-switcher] [data-test-switch]')).not.toBeNull();
  });

  // jsdom computes no layout and does not load the kit stylesheet, so the Ember width and overflow
  // checks are covered by the classes the rules in styles/list-page.scss key on.
  test('toolbar dropdowns and a segmented control sit inside the kit toolbar classes', () => {
    renderWithServices(
      <ListPage
        title="List"
        toolbar={<Dropdown align="start" options={['Alpha', 'Beta']} placeholder="All" />}
        toolbarEnd={
          <Segmented
            options={[
              { value: 'a', label: 'First' },
              { value: 'b', label: 'Second' },
            ]}
            value="a"
          />
        }
        body="Body"
      />,
    );

    const toolbar = $(TOOLBAR)!;
    expect(toolbar.className).toBe('wu-list-page-toolbar flex x-center gap-3 wrap');
    expect($('[data-test-wu-list-page-toolbar-end]')!.classList.contains('wu-list-page-toolbar-end')).toBe(true);
    expect($('.wu-list-page-toolbar .wu-dropdown-wrap')).not.toBeNull();
    expect($('.wu-list-page-toolbar-end .wu-segmented')).not.toBeNull();
  });

  test('the yielded Pager prints the range only', () => {
    render(<ListPage title="List" body="Body" footer={({ Pager }) => <Pager page={1} limit={50} total={120} />} />);

    expect($('[data-test-wu-pagination-status]')!.textContent).toBe('1-50');
    expect($(ROOT)!.lastElementChild!.matches('[data-test-wu-pagination]'), 'the pager is the footer').toBe(true);
  });

  test('the Pager keeps the Pagination props and callbacks', () => {
    const onPageChange = vi.fn();
    function Page() {
      const [page, setPage] = useState(1);
      return (
        <ListPage
          title="List"
          footer={({ Pager }) => (
            <Pager
              page={page}
              limit={50}
              total={120}
              onPageChange={(next) => {
                onPageChange(next);
                setPage(next);
              }}
            />
          )}
        />
      );
    }
    render(<Page />);

    fireEvent.click($('[data-test-wu-pagination-next]')!);

    expect(onPageChange).toHaveBeenCalledWith(2);
    expect($('[data-test-wu-pagination-status]')!.textContent).toBe('51-100');
  });

  test('a caller rangeOnly wins over the Pager preset', () => {
    render(<ListPage title="List" footer={({ Pager }) => <Pager page={1} limit={50} total={120} rangeOnly={false} />} />);

    expect($('[data-test-wu-pagination-status]')!.textContent).toBe('1-50 of 120');
  });

  test('no footer renders nothing after the body', () => {
    render(<ListPage title="List" body={<div data-test-body="">Body</div>} />);

    expect($(ROOT)!.lastElementChild!.matches('[data-test-body]')).toBe(true);
    expect($('[data-test-wu-pagination]')).toBeNull();
  });
});
