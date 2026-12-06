import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test } from 'vitest';
import { Accordion, type AccordionItem } from '../src/components/accordion';

const ITEMS: AccordionItem[] = [
  { id: 'a', title: 'Alpha', content: 'Alpha body' },
  { id: 'b', title: 'Beta', content: 'Beta body' },
  { id: 'c', title: 'Gamma', content: 'Gamma body', disabled: true },
];

const item = (id: string) => document.querySelector<HTMLDetailsElement>(`[data-test-wu-accordion-item="${id}"]`)!;
const summary = (id: string) => document.querySelector<HTMLElement>(`[data-test-wu-accordion-trigger="${id}"]`)!;
const root = () => document.querySelector<HTMLElement>('[data-test-wu-accordion]')!;

// The native toggle event is queued, so wait for it to reach the component.
async function toggle(id: string, open: boolean) {
  fireEvent.click(summary(id));
  await waitFor(() => expect(item(id).open).toBe(open));
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
}

describe('Accordion', () => {
  test('renders the CSS kit details grammar', () => {
    render(<Accordion items={ITEMS} />);

    expect(root().className).toBe('wu-accordion animated');
    expect(document.querySelectorAll('details.wu-accordion-item')).toHaveLength(3);
    expect(document.querySelectorAll('details > summary.wu-accordion-trigger')).toHaveLength(3);
    expect(document.querySelectorAll('details > .wu-accordion-body')).toHaveLength(3);
    expect(document.querySelector('[data-test-wu-accordion-panel="a"]')!.textContent).toBe('Alpha body');
    expect(summary('a').textContent).toBe('Alpha');
    expect(document.querySelector('[class*="is-"]')).toBeNull();
    expect(document.querySelector('[class*="__"]')).toBeNull();
    expect(summary('c').getAttribute('aria-disabled')).toBe('true');
    expect(summary('c').getAttribute('tabindex')).toBe('-1');
    expect(summary('a').hasAttribute('aria-disabled')).toBe(false);
    expect(summary('a').hasAttribute('tabindex')).toBe(false);
  });

  test('no items renders an empty accordion', () => {
    render(<Accordion />);

    expect(root().childElementCount).toBe(0);
  });

  test('animated false drops the animated modifier, and rest props land on the root', () => {
    render(<Accordion items={ITEMS} animated={false} className="extra" data-test-x="" />);

    expect(root().className).toBe('wu-accordion extra');
    expect(root().hasAttribute('data-test-x')).toBe(true);
  });

  test('a ref reaches the wu-accordion element', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Accordion items={ITEMS} ref={ref} />);

    expect(ref.current).toBe(root());
  });

  test('defaultExpanded opens items through the open attribute', () => {
    render(<Accordion items={ITEMS} multiple defaultExpanded={['a', 'b']} />);

    expect(item('a').hasAttribute('open')).toBe(true);
    expect(item('b').hasAttribute('open')).toBe(true);
    expect(item('c').hasAttribute('open')).toBe(false);
  });

  test('single open: opening one item closes the others', async () => {
    render(<Accordion items={ITEMS} defaultExpanded="a" />);
    expect(item('a').open).toBe(true);

    await toggle('b', true);
    expect(item('b').open, 'b opened').toBe(true);
    expect(item('a').open, 'a closed').toBe(false);

    await toggle('b', false);
    expect(item('b').open, 'b closed again').toBe(false);
    expect(item('a').open, 'a stays closed').toBe(false);
  });

  test('multiple: items open independently', async () => {
    render(<Accordion items={ITEMS} multiple />);

    await toggle('a', true);
    await toggle('b', true);
    expect(item('a').open).toBe(true);
    expect(item('b').open).toBe(true);
  });

  test('a disabled item does not open', async () => {
    render(<Accordion items={ITEMS} />);

    fireEvent.click(summary('c'));
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));

    expect(item('c').open).toBe(false);
  });

  test('the block receives the item', () => {
    render(
      <Accordion items={ITEMS} defaultExpanded="a">
        {(entry) => (
          <span data-test-block="">
            {entry.id} {entry.expanded ? 'open' : 'closed'}
          </span>
        )}
      </Accordion>,
    );

    expect(document.querySelector('[data-test-wu-accordion-panel="a"] [data-test-block]')!.textContent).toBe('a open');
    expect(document.querySelector('[data-test-wu-accordion-panel="b"] [data-test-block]')!.textContent).toBe('b closed');
  });

  test('a node block replaces the content of every item', () => {
    render(
      <Accordion items={ITEMS}>
        <em data-test-node="">Same</em>
      </Accordion>,
    );

    expect(document.querySelectorAll('[data-test-node]')).toHaveLength(3);
    expect(document.querySelector('[data-test-wu-accordion-panel="a"]')!.textContent).toBe('Same');
  });
});
