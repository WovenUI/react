import { render } from '@testing-library/react';
import { createRef } from 'react';
import { createPortal } from 'react-dom';
import { describe, expect, test } from 'vitest';
import { TableSection } from '../src/components/table-section';

const HEAD = '[data-test-wu-table-section-head]';
const el = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

function OptionsTrigger({ target }: { target: HTMLElement | null }) {
  return target
    ? createPortal(
        <button type="button" data-test-options="">
          Options
        </button>,
        target,
      )
    : null;
}

describe('TableSection', () => {
  test('heading row: title with icon on the start side, actions then options on the end side', () => {
    render(
      <TableSection
        title="History"
        icon="clock"
        data-test-section=""
        actions={
          <button type="button" data-test-action="">
            Add
          </button>
        }
        body={<div data-test-body="">Body</div>}
      />,
    );

    const root = el('[data-test-wu-table-section]');
    expect(root.tagName).toBe('SECTION');
    expect(root.getAttribute('class')).toBe('flex col gap-3');
    expect(root.hasAttribute('data-test-section')).toBe(true);
    expect(root.firstElementChild!.matches(HEAD), 'heading row first').toBe(true);
    expect(root.lastElementChild!.matches('[data-test-body]'), 'body directly under the heading row').toBe(true);

    expect(el(HEAD).getAttribute('class')).toBe('flex between x-center gap-3 wrap wu-table-section-head');
    const title = el('[data-test-wu-table-section-title]');
    expect(title.tagName).toBe('H2');
    expect(title.getAttribute('class')).toBe('text-md font-bold');
    expect(title.textContent!.trim()).toBe('History');
    const icon = title.querySelector('.ph-clock')!;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(title.firstElementChild, 'the icon comes before the title text').toBe(icon);

    const end = el('[data-test-wu-table-section-end]');
    expect(end.getAttribute('class')).toBe('flex x-center gap-3 wrap ms-auto');
    expect(end.firstElementChild!.matches('[data-test-action]')).toBe(true);
    expect(end.lastElementChild!.matches('[data-test-wu-table-section-options]'), 'options host is the last control').toBe(true);
    expect(el('[data-test-wu-table-section-options]').getAttribute('class')).toBe('wu-table-section-options');
  });

  test('icon needs title', () => {
    render(<TableSection icon="clock" body={<div>Body</div>} />);

    expect(document.querySelector('.ph-clock')).toBeNull();
    expect(document.querySelector('[data-test-wu-table-section-start]')).toBeNull();
  });

  test('a title without icon renders no icon', () => {
    render(<TableSection title="History" />);

    expect(el('[data-test-wu-table-section-title]').querySelector('i')).toBeNull();
  });

  test('meta renders beside the title, before the end group', () => {
    render(
      <TableSection
        title="Prices"
        meta={<span data-test-meta="">Healthy</span>}
        actions={
          <button type="button" data-test-action="">
            Add
          </button>
        }
        body={<div data-test-body="">Body</div>}
      />,
    );

    const start = el('[data-test-wu-table-section-start]');
    expect(start.getAttribute('class')).toBe('flex x-center gap-2 wrap');
    expect(start.firstElementChild!.matches('[data-test-wu-table-section-title]')).toBe(true);
    expect(start.lastElementChild!.matches('[data-test-meta]'), 'meta follows the title').toBe(true);
    expect(start.nextElementSibling!.matches('[data-test-wu-table-section-end]')).toBe(true);
    expect(document.querySelector('[data-test-wu-table-section-end] [data-test-meta]')).toBeNull();
  });

  test('meta alone renders the start group and keeps the row', () => {
    render(<TableSection meta={<span data-test-meta="">Healthy</span>} />);

    expect(el('[data-test-wu-table-section-start] [data-test-meta]')).not.toBeNull();
    expect(document.querySelector('[data-test-wu-table-section-title]')).toBeNull();
    expect(el(HEAD).classList.contains('is-bare')).toBe(false);
  });

  test('actions alone keep the row', () => {
    render(<TableSection actions={<button type="button">Add</button>} />);

    expect(el(HEAD).classList.contains('is-bare')).toBe(false);
  });

  test('a function body receives the options host, and a table can render into it', () => {
    const targets: Array<HTMLElement | null> = [];
    render(
      <TableSection
        body={({ optionsTarget }) => {
          targets.push(optionsTarget);
          return <OptionsTrigger target={optionsTarget} />;
        }}
      />,
    );

    expect(targets[0], 'null until mounted').toBeNull();
    expect(targets.at(-1)).toBe(el('[data-test-wu-table-section-options]'));
    expect(el('[data-test-wu-table-section-options] [data-test-options]')).not.toBeNull();
    expect(document.querySelectorAll('[data-test-options]')).toHaveLength(1);
    expect(document.querySelector('[data-test-wu-table-section-title]')).toBeNull();
  });

  test('no title, meta or actions marks the heading row bare', () => {
    render(<TableSection body={<div data-test-body="">Body</div>} />);

    expect(el(HEAD).getAttribute('class')).toBe('flex between x-center gap-3 wrap wu-table-section-head is-bare');
    expect(document.querySelector('[data-test-body]')).not.toBeNull();
  });

  test('className is appended to the layout classes', () => {
    render(<TableSection className="extra" />);

    expect(el('[data-test-wu-table-section]').getAttribute('class')).toBe('flex col gap-3 extra');
  });

  test('a ref reaches the section', () => {
    const ref = createRef<HTMLElement>();
    render(<TableSection ref={ref} />);

    expect(ref.current).toBe(el('[data-test-wu-table-section]'));
  });
});
