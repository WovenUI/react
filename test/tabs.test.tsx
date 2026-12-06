import { fireEvent, render } from '@testing-library/react';
import { createRef, useState } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { Tabs, type TabItem } from '../src/components/tabs';

const ROOT = '[data-test-wu-tabs]';
const LIST = '[role="tablist"]';
const PANEL = '[role="tabpanel"]';
const trigger = (id: string) => document.querySelector<HTMLButtonElement>(`[data-test-wu-tabs-trigger="${id}"]`)!;
const root = () => document.querySelector<HTMLElement>(ROOT)!;
const list = () => document.querySelector<HTMLElement>(LIST)!;
const key = (k: string) => fireEvent.keyDown(list(), { key: k });

function threeTabs(): TabItem[] {
  return [
    { id: 'all', label: 'All' },
    { id: 'open', label: 'Open' },
    { id: 'closed', label: 'Closed' },
  ];
}

describe('Tabs', () => {
  let tabs: TabItem[];

  beforeEach(() => {
    tabs = threeTabs();
  });

  test('renders the kit tabs root, list and one tab per item', () => {
    render(<Tabs tabs={tabs} />);

    expect(root().getAttribute('class')).toBe('wu-tabs');
    expect(list().className).toBe('wu-tabs-list');
    expect(document.querySelectorAll('[role="tab"]')).toHaveLength(3);
    expect(trigger('all').className).toBe('wu-tabs-tab');
    expect(trigger('all').getAttribute('type')).toBe('button');
    expect(trigger('open').querySelector('span')!.textContent).toBe('Open');
  });

  test('no tabs renders an empty list', () => {
    render(<Tabs />);

    expect(list()).not.toBeNull();
    expect(document.querySelector('[role="tab"]')).toBeNull();
  });

  test('variant enclosed renders card and pills renders boxed', () => {
    const { rerender } = render(<Tabs tabs={tabs} variant="enclosed" />);
    expect(root().getAttribute('class')).toBe('wu-tabs card');

    rerender(<Tabs tabs={tabs} variant="pills" />);
    expect(root().getAttribute('class')).toBe('wu-tabs boxed');
  });

  test('underline and unknown variants render the default tabs', () => {
    for (const variant of ['underline', 'line', 'toString']) {
      const { unmount } = render(<Tabs tabs={tabs} variant={variant} />);
      expect(root().getAttribute('class'), variant).toBe('wu-tabs');
      unmount();
    }
  });

  test('vertical adds vertical and flips aria-orientation', () => {
    const { rerender } = render(<Tabs tabs={tabs} />);
    expect(list().getAttribute('aria-orientation')).toBe('horizontal');
    expect(root().classList.contains('vertical')).toBe(false);

    rerender(<Tabs tabs={tabs} vertical variant="enclosed" />);
    expect(list().getAttribute('aria-orientation')).toBe('vertical');
    expect(root().getAttribute('class')).toBe('wu-tabs card vertical');
  });

  test('uncontrolled, the first tab starts selected and tabbable', () => {
    render(<Tabs tabs={tabs} />);

    expect(trigger('all').getAttribute('aria-selected')).toBe('true');
    expect(trigger('all').getAttribute('tabindex')).toBe('0');
    expect(trigger('open').getAttribute('aria-selected')).toBe('false');
    expect(trigger('open').getAttribute('tabindex')).toBe('-1');
  });

  test('uncontrolled, a disabled first tab is skipped for the start', () => {
    tabs[0]!.disabled = true;
    render(<Tabs tabs={tabs} />);

    expect(trigger('all').disabled).toBe(true);
    expect(trigger('all').getAttribute('aria-selected')).toBe('false');
    expect(trigger('open').getAttribute('aria-selected')).toBe('true');
    expect(trigger('open').disabled).toBe(false);
  });

  test('clicking a tab selects it and calls onChange with the id and tab', () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} onChange={onChange} />);

    fireEvent.click(trigger('closed'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0]).toBe('closed');
    expect(onChange.mock.calls[0]![1].label).toBe('Closed');
    expect(trigger('closed').getAttribute('aria-selected')).toBe('true');
    expect(trigger('closed').getAttribute('tabindex')).toBe('0');
    expect(trigger('all').getAttribute('aria-selected')).toBe('false');
  });

  test('clicking works without onChange', () => {
    render(<Tabs tabs={tabs} />);

    fireEvent.click(trigger('open'));

    expect(trigger('open').getAttribute('aria-selected')).toBe('true');
  });

  test('a disabled tab cannot be clicked', () => {
    const onChange = vi.fn();
    tabs[2]!.disabled = true;
    render(<Tabs tabs={tabs} onChange={onChange} />);

    fireEvent.click(trigger('closed'));

    expect(onChange).not.toHaveBeenCalled();
    expect(trigger('closed').getAttribute('aria-selected')).toBe('false');
  });

  test('controlled by activeTab, a click reports but does not move the selection', () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} activeTab="open" onChange={onChange} />);
    expect(trigger('open').getAttribute('aria-selected')).toBe('true');

    fireEvent.click(trigger('closed'));

    expect(onChange.mock.calls.map(([id]) => id)).toEqual(['closed']);
    expect(trigger('open').getAttribute('aria-selected')).toBe('true');
    expect(trigger('closed').getAttribute('aria-selected')).toBe('false');
  });

  test('changing activeTab moves the selection', () => {
    const { rerender } = render(<Tabs tabs={tabs} activeTab="all" />);
    expect(trigger('all').getAttribute('aria-selected')).toBe('true');

    rerender(<Tabs tabs={tabs} activeTab="closed" />);

    expect(trigger('closed').getAttribute('aria-selected')).toBe('true');
    expect(trigger('all').getAttribute('aria-selected')).toBe('false');
  });

  test('a caller keeping activeTab in state follows onChange', () => {
    function App() {
      const [active, setActive] = useState('open');
      return <Tabs tabs={tabs} activeTab={active} onChange={setActive} />;
    }
    render(<App />);

    fireEvent.click(trigger('closed'));

    expect(trigger('closed').getAttribute('aria-selected')).toBe('true');
  });

  test('ArrowRight and ArrowLeft move and wrap, and focus follows', () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} onChange={onChange} />);

    key('ArrowRight');
    expect(trigger('open').getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(trigger('open'));

    key('ArrowLeft');
    key('ArrowLeft');
    expect(trigger('closed').getAttribute('aria-selected'), 'wraps to the end').toBe('true');
    expect(document.activeElement).toBe(trigger('closed'));

    key('ArrowRight');
    expect(trigger('all').getAttribute('aria-selected'), 'wraps to the start').toBe('true');
    expect(onChange.mock.calls.map(([id]) => id)).toEqual(['open', 'all', 'closed', 'all']);
  });

  test('Home and End jump to the first and last enabled tab', () => {
    render(<Tabs tabs={tabs} />);

    key('End');
    expect(trigger('closed').getAttribute('aria-selected')).toBe('true');

    key('Home');
    expect(trigger('all').getAttribute('aria-selected')).toBe('true');
  });

  test('the arrow keys skip disabled tabs', () => {
    tabs[1]!.disabled = true;
    render(<Tabs tabs={tabs} />);

    key('ArrowRight');

    expect(trigger('closed').getAttribute('aria-selected')).toBe('true');
    expect(trigger('open').getAttribute('aria-selected')).toBe('false');
  });

  test('other keys do nothing', () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} onChange={onChange} />);

    key('ArrowDown');
    key('Enter');

    expect(onChange).not.toHaveBeenCalled();
    expect(trigger('all').getAttribute('aria-selected')).toBe('true');
  });

  test('vertical uses ArrowDown and ArrowUp, not the horizontal arrows', () => {
    render(<Tabs tabs={tabs} vertical />);

    key('ArrowRight');
    expect(trigger('all').getAttribute('aria-selected'), 'ArrowRight is ignored').toBe('true');

    key('ArrowDown');
    expect(trigger('open').getAttribute('aria-selected')).toBe('true');

    key('ArrowUp');
    expect(trigger('all').getAttribute('aria-selected')).toBe('true');
  });

  test('in a right to left document ArrowLeft moves forward', () => {
    document.documentElement.dir = 'rtl';
    render(<Tabs tabs={tabs} />);

    key('ArrowLeft');
    expect(trigger('open').getAttribute('aria-selected')).toBe('true');

    key('ArrowRight');
    expect(trigger('all').getAttribute('aria-selected')).toBe('true');
  });

  test('a tab with count renders a badge, including zero', () => {
    render(
      <Tabs
        tabs={[
          { id: 'all', label: 'All', count: 1200 },
          { id: 'none', label: 'None', count: 0 },
          { id: 'plain', label: 'Plain' },
        ]}
        locale="en-US"
      />,
    );

    const all = document.querySelector('[data-test-wu-tabs-count="all"]')!;
    expect(all.className).toBe('wu-badge');
    expect(all.textContent).toBe('1,200');
    expect(document.querySelector('[data-test-wu-tabs-count="none"]')!.textContent).toBe('0');
    expect(document.querySelector('[data-test-wu-tabs-count="plain"]')).toBeNull();
  });

  test('locale groups the count for that locale, and the browser language is the default', () => {
    const { unmount } = render(<Tabs tabs={[{ id: 'all', label: 'All', count: 1200 }]} locale="de-DE" />);
    expect(document.querySelector('[data-test-wu-tabs-count="all"]')!.textContent).toBe('1.200');
    unmount();

    render(<Tabs tabs={[{ id: 'all', label: 'All', count: 1200 }]} />);
    expect(document.querySelector('[data-test-wu-tabs-count="all"]')!.textContent).toBe(new Intl.NumberFormat(navigator.language).format(1200));
  });

  test('a tab icon renders a hidden Icon', () => {
    render(
      <Tabs
        tabs={[
          { id: 'all', label: 'All', icon: 'house' },
          { id: 'x', label: 'X' },
        ]}
      />,
    );

    expect(trigger('all').querySelector('i.ph.ph-house')!.getAttribute('aria-hidden')).toBe('true');
    expect(trigger('x').querySelector('i')).toBeNull();
  });

  test('the icon block replaces the tab icon and receives the tab', () => {
    const iconTabs = [
      { id: 'all', label: 'All', icon: 'house' },
      { id: 'x', label: 'X' },
    ];
    const { unmount } = render(<Tabs tabs={iconTabs} icon={(tab) => <b data-test-own-icon={tab.id}>*</b>} />);

    expect(trigger('all').querySelector('[data-test-own-icon="all"]')).not.toBeNull();
    expect(trigger('x').querySelector('[data-test-own-icon="x"]')).not.toBeNull();
    expect(trigger('all').querySelector('i')).toBeNull();
    expect(document.querySelector(PANEL), 'a named block alone renders no panel').toBeNull();
    unmount();

    render(<Tabs tabs={iconTabs} icon={<b data-test-node-icon="">*</b>} />);
    expect(document.querySelectorAll('[data-test-node-icon]'), 'a node renders in every tab').toHaveLength(2);
  });

  test('without children there is no panel and no aria-controls', () => {
    render(<Tabs tabs={tabs} />);

    expect(document.querySelector(PANEL)).toBeNull();
    expect(trigger('all').hasAttribute('aria-controls')).toBe(false);
  });

  test('children render the panel, receive the current tab and wire the ids', () => {
    render(<Tabs tabs={tabs}>{(current) => <p data-test-current="">{current}</p>}</Tabs>);

    const panel = document.querySelector<HTMLElement>(PANEL)!;
    expect(panel.className).toBe('wu-tabs-panel');
    expect(panel.getAttribute('tabindex')).toBe('0');
    expect(panel.getAttribute('data-test-wu-tabs-panel')).toBe('all');
    expect(panel.getAttribute('aria-labelledby')).toBe(trigger('all').id);
    expect(trigger('all').getAttribute('aria-controls')).toBe(panel.id);
    expect(document.querySelector('[data-test-current]')!.textContent).toBe('all');

    fireEvent.click(trigger('closed'));

    expect(document.querySelector('[data-test-current]')!.textContent).toBe('closed');
    expect(document.querySelector(PANEL)!.getAttribute('data-test-wu-tabs-panel')).toBe('closed');
    expect(document.querySelector(PANEL)!.getAttribute('aria-labelledby')).toBe(trigger('closed').id);
  });

  test('node children render in the panel as given', () => {
    render(
      <Tabs tabs={tabs}>
        <p data-test-static="">Static</p>
      </Tabs>,
    );

    expect(document.querySelector(`${PANEL} [data-test-static]`)).not.toBeNull();
  });

  test('two tab sets get distinct ids', () => {
    render(
      <>
        <Tabs tabs={tabs} data-test-set="a">
          {(c) => c}
        </Tabs>
        <Tabs tabs={tabs} data-test-set="b">
          {(c) => c}
        </Tabs>
      </>,
    );

    const a = document.querySelector(`[data-test-set="a"] ${PANEL}`)!.id;
    const b = document.querySelector(`[data-test-set="b"] ${PANEL}`)!.id;
    expect(a).not.toBe(b);
  });

  test('rest props land on the root', () => {
    render(<Tabs tabs={tabs} className="extra" data-test-x="" />);

    expect(root().className).toBe('wu-tabs extra');
    expect(root().hasAttribute('data-test-x')).toBe(true);
  });

  test('a ref reaches the root, and arrow keys still move focus', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Tabs tabs={tabs} ref={ref} />);
    expect(ref.current).toBe(root());

    key('ArrowRight');
    expect(document.activeElement).toBe(trigger('open'));
  });

  test('arrow keys do nothing when every tab is disabled', () => {
    const onChange = vi.fn();
    render(
      <Tabs
        tabs={[
          { id: 'a', label: 'A', disabled: true },
          { id: 'b', label: 'B', disabled: true },
        ]}
        onChange={onChange}
      />,
    );

    key('ArrowRight');
    key('End');

    expect(onChange).not.toHaveBeenCalled();
    expect(document.querySelector('[role="tab"][aria-selected="true"]')).toBeNull();
  });
});
