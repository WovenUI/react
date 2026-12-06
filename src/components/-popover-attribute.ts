import type { HTMLAttributes } from 'react';

// The `popover` attribute, spread onto an element. @types/react 18 lacks the prop; React 18 and 19
// both render the lowercase attribute without a warning.
export const POPOVER_AUTO = { popover: '' } as HTMLAttributes<HTMLElement>;
export const POPOVER_MANUAL = { popover: 'manual' } as HTMLAttributes<HTMLElement>;
