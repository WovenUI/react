import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Panel } from '../src/components/panel';

const ROOT = '[data-test-wu-panel]';
const HEADER = '[data-test-wu-panel-header]';
const BODY = '[data-test-wu-panel-body]';
const FOOTER = '[data-test-wu-panel-footer]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);

describe('Panel', () => {
  test('it renders the kit panel', () => {
    render(<Panel>Body</Panel>);

    expect($(ROOT)!.className).toBe('wu-panel');
  });

  test('title renders an h3 in the header', () => {
    render(<Panel title="Filters">Body</Panel>);

    expect($(HEADER)!.className).toBe('wu-panel-header');
    const title = $(`${HEADER} h3[data-test-wu-panel-title]`)!;
    expect(title.className).toBe('wu-panel-title');
    expect(title.textContent).toBe('Filters');
    expect($(ROOT)!.hasAttribute('title'), 'title is not the native attribute').toBe(false);
  });

  test('no title and no header renders no header', () => {
    render(<Panel>Body</Panel>);

    expect($(HEADER)).toBeNull();
  });

  test('header replaces the title header', () => {
    render(<Panel title="Ignored" header={<span data-test-own-head="">Custom</span>} body="Body" />);

    expect($(`${HEADER} [data-test-own-head]`)!.textContent).toBe('Custom');
    expect($('[data-test-wu-panel-title]')).toBeNull();
    expect(document.querySelectorAll(HEADER)).toHaveLength(1);
  });

  test('children render in the body', () => {
    render(
      <Panel title="T">
        <p data-test-content="">Text</p>
      </Panel>,
    );

    expect($(BODY)!.className).toBe('wu-panel-body');
    expect($(`${BODY} [data-test-content]`)!.textContent).toBe('Text');
  });

  test('body renders in the body and wins over children', () => {
    render(
      <Panel body={<p data-test-content="">Named</p>}>
        <p data-test-default="">Default</p>
      </Panel>,
    );

    expect($(`${BODY} [data-test-content]`)!.textContent).toBe('Named');
    expect(document.querySelectorAll(BODY)).toHaveLength(1);
    expect($('[data-test-default]')).toBeNull();
  });

  test('no body or children renders no body', () => {
    render(<Panel title="T" />);

    expect($(BODY)).toBeNull();
  });

  test('footer renders the footer, and none without it', () => {
    const { unmount } = render(
      <Panel
        body="Body"
        footer={
          <button type="button" data-test-save="">
            Save
          </button>
        }
      />,
    );
    expect($(FOOTER)!.className).toBe('wu-panel-footer');
    expect($(`${FOOTER} [data-test-save]`)!.textContent).toBe('Save');
    unmount();

    render(<Panel>Body</Panel>);
    expect($(FOOTER)).toBeNull();
  });

  test('header, body and footer render in order', () => {
    render(<Panel title="T" body="B" footer="F" />);

    const parts = [...$(ROOT)!.children].map((el) => el.className);
    expect(parts).toEqual(['wu-panel-header', 'wu-panel-body', 'wu-panel-footer']);
  });

  test('rest props land on the panel', () => {
    render(
      <Panel className="custom" data-test-x="1">
        Body
      </Panel>,
    );

    expect($(ROOT)!.className).toBe('wu-panel custom');
    expect($(ROOT)!.getAttribute('data-test-x')).toBe('1');
  });
});
