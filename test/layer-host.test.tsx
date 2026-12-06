import { act, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, test } from 'vitest';
import { ConfirmModal } from '../src/components/confirm-modal';
import { LayerHost } from '../src/components/layer-host';
import { renderWithServices } from './helpers';
import { allowConsoleError } from './setup';

const HOST = '[data-test-wu-layer]';
const host = () => document.querySelector<HTMLElement>(HOST)!;

describe('LayerHost', () => {
  test('it renders an empty kit layer', () => {
    renderWithServices(<LayerHost />);

    expect(host().getAttribute('class')).toBe('wu-layer');
    expect(host().childElementCount).toBe(0);
  });

  test('it registers itself as the body layer of the service', () => {
    const { services } = renderWithServices(<LayerHost />);

    expect(services.layer.host, 'the service holds the host').toBe(host());
    expect(services.layer.element, 'element resolves to the host').toBe(host());
    expect(services.layer.elementFor(null), 'no trigger resolves to the host').toBe(host());
  });

  test('a trigger outside any dialog resolves to the body layer', () => {
    const { services } = renderWithServices(
      <>
        <LayerHost />
        <button type="button" data-test-outside="">
          Outside
        </button>
      </>,
    );

    expect(services.layer.elementFor(document.querySelector('[data-test-outside]'))).toBe(host());
  });

  test('it unregisters when unmounted, and the service falls back to a body layer', () => {
    function App({ show }: { show: boolean }) {
      return show ? <LayerHost /> : null;
    }
    const { services, rerender } = renderWithServices(<App show />);
    const mounted = host();
    expect(services.layer.host).toBe(mounted);

    rerender(<App show={false} />);

    expect(services.layer.host, 'the host is cleared').toBeNull();
    const fallback = services.layer.element;
    expect(fallback, 'the removed host is not returned').not.toBe(mounted);
    expect(fallback.classList.contains('wu-layer'), 'the fallback is a kit layer').toBe(true);
    expect(fallback.parentElement, 'on the body').toBe(document.body);
    expect(services.layer.element, 'the fallback is created once').toBe(fallback);
  });

  test('unregistering another element keeps the host', () => {
    const { services } = renderWithServices(<LayerHost />);

    services.layer.unregister(document.createElement('div'));

    expect(services.layer.host).toBe(host());
  });

  test('a trigger inside an open modal resolves to the dialog layer', () => {
    const { services } = renderWithServices(
      <>
        <LayerHost />
        <ConfirmModal open title="Edit">
          <button type="button" data-test-inside="">
            Inside
          </button>
        </ConfirmModal>
      </>,
    );

    const dialog = document.querySelector('[data-test-wu-modal]')!;
    const dialogLayer = dialog.querySelector<HTMLElement>(':scope > .wu-layer')!;
    expect(services.layer.elementFor(document.querySelector('[data-test-inside]')), 'the dialog layer wins').toBe(dialogLayer);
    expect(services.layer.dialogLayers.get(dialog), 'the modal registered it').toBe(dialogLayer);
  });

  test('closing the modal unregisters its layer', () => {
    function App({ open }: { open: boolean }) {
      return (
        <>
          <LayerHost />
          <ConfirmModal open={open} title="Edit" />
        </>
      );
    }
    const { services, rerender } = renderWithServices(<App open />);
    const dialog = document.querySelector('[data-test-wu-modal]')!;
    expect(services.layer.dialogLayers.has(dialog)).toBe(true);

    rerender(<App open={false} />);

    expect(services.layer.dialogLayers.has(dialog), 'the dialog layer is gone').toBe(false);
  });

  test('a disconnected dialog layer falls back to the body layer', () => {
    const { services } = renderWithServices(<LayerHost />);
    const dialog = document.createElement('dialog');
    dialog.setAttribute('open', '');
    const trigger = document.createElement('button');
    dialog.append(trigger);
    document.body.append(dialog);
    services.layer.registerDialogLayer(dialog, document.createElement('div'));

    expect(services.layer.elementFor(trigger)).toBe(host());
    dialog.remove();
  });

  test('unmounting the provider removes the fallback layer', () => {
    const { services, unmount } = renderWithServices(null);
    const fallback = services.layer.element;
    expect(fallback.isConnected).toBe(true);

    act(() => unmount());

    expect(fallback.isConnected).toBe(false);
  });

  test('rest props land on the layer', () => {
    renderWithServices(<LayerHost className="custom" data-test-x="1" />);

    expect(host().getAttribute('class')).toBe('wu-layer custom');
    expect(host().getAttribute('data-test-x')).toBe('1');
  });

  test('a ref reaches the layer, and the layer still registers', () => {
    const ref = createRef<HTMLDivElement>();
    const { services } = renderWithServices(<LayerHost ref={ref} />);

    expect(ref.current).toBe(host());
    expect(services.layer.host).toBe(host());
  });

  test('outside a WovenProvider it throws a clear error', () => {
    // React 18 logs the thrown error; React 19 does not.
    allowConsoleError(/The above error occurred in the <LayerHost> component/);
    expect(() => render(<LayerHost />)).toThrow('useLayer() needs a <WovenProvider> above it');
  });
});
