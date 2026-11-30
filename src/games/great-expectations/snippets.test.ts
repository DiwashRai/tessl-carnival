import { describe, expect, it } from 'vitest';
import { SNIPPETS } from './snippets';

/** Runs a snippet and returns each line it prints with `console.log`. */
function run(code: string): string[] {
  const printed: string[] = [];
  const log = (...args: unknown[]) => {
    for (const arg of args) {
      // Objects print differently in each console, so the bank sticks to plain values.
      expect(arg === null || typeof arg !== 'object', `logged an object in:\n${code}`).toBe(true);
    }
    printed.push(args.map(String).join(' '));
  };
  new Function('console', code)({ log });
  return printed;
}

describe('great expectations snippets', () => {
  it('has enough snippets for a round', () => {
    expect(SNIPPETS.length).toBeGreaterThanOrEqual(10);
  });

  it.each(SNIPPETS.map((s) => [s.code, s] as const))('%s', (code, snippet) => {
    expect(run(code)).toEqual([snippet.answer]);
  });

  it('keeps every snippet two to four lines long', () => {
    for (const { code } of SNIPPETS) {
      expect(code.split('\n').length, code).toBeGreaterThanOrEqual(2);
      expect(code.split('\n').length, code).toBeLessThanOrEqual(4);
    }
  });

  it('offers three different options, one of them the answer', () => {
    for (const { code, options, answer } of SNIPPETS) {
      expect(new Set(options).size, code).toBe(3);
      expect(options, code).toContain(answer);
    }
  });

  it('never repeats a snippet', () => {
    expect(new Set(SNIPPETS.map((s) => s.code)).size).toBe(SNIPPETS.length);
  });
});
