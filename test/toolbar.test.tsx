import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Toolbar } from '../src/components/toolbar';

const TOOLBAR = '[data-test-wu-toolbar]';
const toolbar = () => document.querySelector<HTMLElement>(TOOLBAR)!;

describe('Toolbar', () => {
  test('renders a div with the kit toolbar class', () => {
    render(<Toolbar />);

    expect(toolbar().tagName).toBe('DIV');
    expect(toolbar().className).toBe('wu-toolbar');
  });

  test('bordered adds boxed, both ways', () => {
    const { rerender } = render(<Toolbar bordered />);
    expect(toolbar().className).toBe('wu-toolbar boxed');

    rerender(<Toolbar bordered={false} />);
    expect(toolbar().className).toBe('wu-toolbar');
  });

  test('size sm adds sm', () => {
    render(<Toolbar size="sm" />);

    expect(toolbar().className).toBe('wu-toolbar sm');
  });

  test('other sizes render the default toolbar', () => {
    for (const size of ['xs', 'md', 'lg', 'xl', 'huge']) {
      const { unmount } = render(<Toolbar size={size} />);
      expect(toolbar().className, `${size} adds nothing`).toBe('wu-toolbar');
      unmount();
    }
  });

  test('bordered and size combine', () => {
    render(<Toolbar bordered size="sm" />);

    expect(toolbar().className).toBe('wu-toolbar boxed sm');
  });

  test('children render the kit parts as given', () => {
    render(
      <Toolbar>
        <div className="wu-toolbar-group" data-test-group="">
          <button type="button">Bold</button>
        </div>
        <span className="wu-toolbar-separator" aria-hidden="true" />
        <div className="wu-toolbar-end" data-test-end="">
          End
        </div>
      </Toolbar>,
    );

    expect(document.querySelector(`${TOOLBAR} > [data-test-group] button`)!.textContent).toBe('Bold');
    expect(document.querySelector(`${TOOLBAR} > .wu-toolbar-separator`)).not.toBeNull();
    expect(document.querySelector(`${TOOLBAR} > [data-test-end]`)!.textContent).toBe('End');
  });

  test('rest props land on the root', () => {
    render(<Toolbar className="extra" data-test-x="" role="toolbar" />);

    expect(toolbar().className).toBe('wu-toolbar extra');
    expect(toolbar().hasAttribute('data-test-x')).toBe(true);
    expect(toolbar().getAttribute('role')).toBe('toolbar');
  });
});
