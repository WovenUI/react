import { render } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { WovenStorageService, useWovenStorage } from '../src/services/woven-storage';
import { allowConsoleError } from './setup';

function Probe() {
  useWovenStorage();
  return null;
}

describe('useWovenStorage', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  test('set, get and remove use JSON under the default prefix', () => {
    const storage = new WovenStorageService();
    storage.set('table-units', { hidden: ['email'] });

    expect(localStorage.getItem('woven-table-units')).toBe('{"hidden":["email"]}');
    expect(storage.get('table-units')).toEqual({ hidden: ['email'] });

    storage.remove('table-units');
    expect(storage.get('table-units', {})).toEqual({});
    expect(storage.get('table-units')).toBeNull();
  });

  test('keyPrefix scopes every key', () => {
    const storage = new WovenStorageService();
    storage.keyPrefix = 'woven-7-';
    storage.set('layout', 1);

    expect(localStorage.getItem('woven-7-layout')).toBe('1');
  });

  test('storage errors are swallowed', () => {
    const storage = new WovenStorageService();
    localStorage.setItem('woven-bad', '{not json');
    expect(storage.get('bad', 'fallback'), 'an unparsable value returns the default').toBe('fallback');

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('unavailable');
    });
    expect(() => storage.set('x', 1)).not.toThrow();
    expect(() => storage.remove('x')).not.toThrow();
  });

  test('outside a WovenProvider the hook throws a clear error', () => {
    // React 18 logs the thrown error; React 19 does not.
    allowConsoleError(/The above error occurred in the <Probe> component/);
    expect(() => render(<Probe />)).toThrow('useWovenStorage() needs a <WovenProvider> above it');
  });
});
