import { render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { Spinner } from '../src/components/spinner';

const spinner = () => document.querySelector<HTMLElement>('[data-test-wu-spinner]')!;

describe('Spinner', () => {
  test('renders a span with the kit spinner class', () => {
    render(<Spinner />);

    expect(spinner().tagName).toBe('SPAN');
    expect(spinner().getAttribute('class')).toBe('wu-spinner');
  });

  test('announces itself as a loading status', () => {
    render(<Spinner />);

    expect(spinner().getAttribute('role')).toBe('status');
    expect(spinner().getAttribute('aria-label')).toBe('Loading');
  });

  test('sizes fold into sm and lg', () => {
    const cases = { xs: 'sm', sm: 'sm', lg: 'lg', xl: 'lg' };
    for (const [size, modifier] of Object.entries(cases)) {
      const { unmount } = render(<Spinner size={size} />);
      expect(spinner().getAttribute('class'), `${size} renders ${modifier}`).toBe(`wu-spinner ${modifier}`);
      unmount();
    }
  });

  test('md and unknown sizes render the default spinner', () => {
    for (const size of ['md', 'huge']) {
      const { unmount } = render(<Spinner size={size} />);
      expect(spinner().getAttribute('class'), `${size} renders the default`).toBe('wu-spinner');
      unmount();
    }
  });

  test('an aria-label passed in replaces Loading', () => {
    render(<Spinner aria-label="Saving" />);

    expect(spinner().getAttribute('aria-label')).toBe('Saving');
  });

  test('rest props land on the span and className is appended', () => {
    render(<Spinner className="extra" data-test-x="" />);

    expect(spinner().getAttribute('class')).toBe('wu-spinner extra');
    expect(spinner().hasAttribute('data-test-x')).toBe(true);
  });

  test('renders on the server with no client code', () => {
    expect(renderToStaticMarkup(<Spinner size="lg" />)).toBe(
      '<span role="status" aria-label="Loading" data-test-wu-spinner="" class="wu-spinner lg"></span>',
    );
  });
});
