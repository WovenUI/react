import type { ReactNode } from 'react';

// Ember's has-block: null, undefined and booleans (from `cond && <x />`) count as no content.
export function hasNode(node: ReactNode): boolean {
  return node !== null && node !== undefined && typeof node !== 'boolean';
}
