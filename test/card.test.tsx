import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { Card } from '../src/components/card';

const CARD = '[data-test-wu-card]';
const HEADER = '[data-test-wu-card-header]';
const BODY = '[data-test-wu-card-body]';
const FOOTER = '[data-test-wu-card-footer]';
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);

describe('Card', () => {
  test('an empty card renders only the root', () => {
    render(<Card />);

    expect($(CARD)!.className).toBe('wu-card');
    expect($(HEADER)).toBeNull();
    expect($(BODY)).toBeNull();
    expect($(FOOTER)).toBeNull();
  });

  test('title renders an h3 kit title in the header', () => {
    render(<Card title="Marina Tower" />);

    expect($(HEADER)!.className).toBe('wu-card-header');
    expect($(`${HEADER} h3[data-test-wu-card-title]`)!.textContent).toBe('Marina Tower');
    expect($('[data-test-wu-card-title]')!.className).toBe('wu-card-title');
    expect($('[data-test-wu-card-subtitle]')).toBeNull();
    expect($(CARD)!.hasAttribute('title'), 'title is not the native attribute').toBe(false);
  });

  test('subtitle renders a muted line under the title', () => {
    render(<Card title="Marina Tower" subtitle="Unit 204" />);

    expect($('[data-test-wu-card-subtitle]')!.textContent).toBe('Unit 204');
    expect($('[data-test-wu-card-subtitle]')!.className).toBe('text-sm text-muted');
  });

  test('subtitle alone still renders the header, without a title', () => {
    render(<Card subtitle="Unit 204" />);

    expect($(HEADER)).not.toBeNull();
    expect($('[data-test-wu-card-title]')).toBeNull();
    expect($('[data-test-wu-card-subtitle]')!.textContent).toBe('Unit 204');
  });

  test('header replaces the title and subtitle header', () => {
    render(<Card title="Ignored" subtitle="Ignored too" header={<span data-test-custom-header="">Custom</span>} />);

    expect(document.querySelectorAll(HEADER)).toHaveLength(1);
    expect($(`${HEADER} [data-test-custom-header]`)!.textContent).toBe('Custom');
    expect($('[data-test-wu-card-title]')).toBeNull();
    expect($('[data-test-wu-card-subtitle]')).toBeNull();
  });

  test('children render into the kit body', () => {
    render(
      <Card>
        <p data-test-content="">Sea-facing</p>
      </Card>,
    );

    expect($(BODY)!.className).toBe('wu-card-body');
    expect($(`${BODY} [data-test-content]`)!.textContent).toBe('Sea-facing');
  });

  test('body renders into the kit body', () => {
    render(<Card body={<p data-test-named-body="">Named</p>} />);

    expect(document.querySelectorAll(BODY)).toHaveLength(1);
    expect($(`${BODY} [data-test-named-body]`)!.textContent).toBe('Named');
  });

  test('body wins over children', () => {
    render(
      <Card body={<p data-test-named-body="">Named</p>}>
        <p data-test-default="">Default</p>
      </Card>,
    );

    expect(document.querySelectorAll(BODY)).toHaveLength(1);
    expect($('[data-test-named-body]')).not.toBeNull();
    expect($('[data-test-default]')).toBeNull();
  });

  test('footer renders the kit footer', () => {
    render(
      <Card
        title="Occupancy"
        footer={
          <button type="button" data-test-action="">
            View
          </button>
        }
      />,
    );

    expect($(FOOTER)!.className).toBe('wu-card-footer');
    expect($(`${FOOTER} [data-test-action]`)!.textContent).toBe('View');
    expect($(BODY), 'a footer alone adds no body').toBeNull();
  });

  test('header, body and footer render in that order', () => {
    render(<Card title="T" body={<>B</>} footer={<>F</>} />);

    const children = [...$(CARD)!.children].map((el) => el.className);
    expect(children).toEqual(['wu-card-header', 'wu-card-body', 'wu-card-footer']);
  });

  test('rest props land on the root', () => {
    render(<Card className="extra" data-test-x="" />);

    expect($(CARD)!.className).toBe('wu-card extra');
    expect($(CARD)!.hasAttribute('data-test-x')).toBe(true);
  });
});
