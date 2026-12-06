import { cleanup } from '@testing-library/react';
import { format } from 'node:util';
import { afterAll, afterEach } from 'vitest';
import { resetDialogStateForTesting } from '../src/utils/dialog-focus';

// jsdom has HTMLDialogElement but not its methods; this shim keeps only the `open` attribute.
// Tests dispatch `cancel` and `close` themselves.
if (typeof HTMLDialogElement.prototype.showModal !== 'function') {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
}

// With WOVEN_STRICT_CONSOLE set (scripts/try.mjs sets it), any console.error or console.warn fails
// the test, React warnings included, unless the test expects it through allowConsoleError().
const strict = Boolean(process.env.WOVEN_STRICT_CONSOLE);
const allowed: RegExp[] = [];
const unexpected: string[] = [];

export function allowConsoleError(pattern: RegExp) {
  allowed.push(pattern);
}

if (strict) {
  for (const level of ['error', 'warn'] as const) {
    const original = console[level];
    console[level] = (...args: unknown[]) => {
      const message = format(...args);
      if (!allowed.some((pattern) => pattern.test(message))) unexpected.push(`console.${level}: ${message.split('\n')[0]}`);
      original(...args);
    };
  }
}

function checkConsole() {
  const messages = unexpected.splice(0);
  if (messages.length) throw new Error(`Unexpected console output under WOVEN_STRICT_CONSOLE:\n${messages.join('\n')}`);
}

afterEach(() => {
  cleanup();
  resetDialogStateForTesting();
  document.documentElement.removeAttribute('dir');
  allowed.length = 0;
  checkConsole();
});

afterAll(checkConsole);
