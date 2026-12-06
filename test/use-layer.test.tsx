import { describe, expect, test } from 'vitest';
import { LayerService } from '../src/services/layer';

describe('useLayer', () => {
  test('without a host the service creates one fallback layer on the body', () => {
    const layer = new LayerService();
    const fallback = layer.element;

    expect(fallback.className).toBe('wu-layer');
    expect(fallback.parentElement).toBe(document.body);
    expect(layer.element).toBe(fallback);

    layer.destroy();
    expect(fallback.isConnected).toBe(false);
    expect(layer.element, 'a new fallback after destroy').not.toBe(fallback);
    layer.destroy();
  });

  test('register and unregister notify listeners only when the host changes', () => {
    const layer = new LayerService();
    const host = document.createElement('div');
    let heard = 0;
    layer.subscribe(() => (heard += 1));

    layer.register(host);
    layer.unregister(document.createElement('div'));
    layer.unregister(host);

    expect(heard).toBe(2);
    expect(layer.host).toBeNull();
  });

  test('elementFor picks the registered layer of the open dialog holding the trigger', () => {
    const layer = new LayerService();
    const host = document.createElement('div');
    layer.register(host);
    const dialog = document.createElement('dialog');
    const dialogLayer = document.createElement('div');
    const trigger = document.createElement('button');
    dialog.append(trigger, dialogLayer);
    document.body.append(dialog);

    expect(layer.elementFor(trigger), 'a closed dialog does not count').toBe(host);
    dialog.setAttribute('open', '');
    expect(layer.elementFor(trigger), 'an unregistered dialog does not count').toBe(host);
    layer.registerDialogLayer(dialog, dialogLayer);
    expect(layer.elementFor(trigger)).toBe(dialogLayer);
    layer.unregisterDialogLayer(dialog);
    expect(layer.elementFor(trigger)).toBe(host);
    expect(layer.elementFor(undefined)).toBe(host);
    dialog.remove();
  });
});
