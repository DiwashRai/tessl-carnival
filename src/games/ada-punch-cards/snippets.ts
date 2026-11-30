/**
 * The engine's punch cards: short, real code, one list per round. Brackets,
 * underscores, quotes and arrow functions are what make them hard.
 */
export interface Round {
  language: string;
  /** Seconds a card takes to sink out of sight. */
  secondsPerCard: number;
  cards: number;
  snippets: readonly string[];
}

export const ROUNDS: readonly Round[] = [
  {
    language: 'Python',
    secondsPerCard: 30,
    cards: 3,
    snippets: [
      'def __init__(self, name): self._name = name',
      "print(f'{len(cards)} cards fed')",
      'squares = [n ** 2 for n in range(10)]',
      'counts = {k: v for k, v in zip(keys, vals)}',
      "if __name__ == '__main__': main()",
      "with open('notes.txt') as f: lines = f.read()",
    ],
  },
  {
    language: 'JavaScript',
    secondsPerCard: 26,
    cards: 3,
    snippets: [
      'const add = (a, b) => a + b;',
      'const hi = (name) => `Hello, ${name}!`;',
      'items.filter((x) => x.ok).map((x) => x.id);',
      "document.querySelector('#engine').remove();",
      'const { width, height } = canvas;',
      'export default { mode: process.env.NODE_ENV };',
    ],
  },
  {
    language: 'Shell and SQL',
    secondsPerCard: 22,
    cards: 3,
    snippets: [
      "grep -rn 'TODO' src/ | wc -l",
      'for f in *.log; do gzip "$f"; done',
      'echo "${HOME}/.config" && ls -la ~',
      'SELECT name FROM users WHERE id = 42;',
      'SELECT COUNT(*) FROM cards GROUP BY deck_id;',
      "UPDATE engines SET state = 'on' WHERE id = 1;",
    ],
  },
  {
    language: 'Regex',
    secondsPerCard: 18,
    cards: 3,
    snippets: [
      '^[a-z0-9_-]{3,16}$',
      '\\d{4}-\\d{2}-\\d{2}',
      '^\\w+@[a-zA-Z_]+?\\.[a-zA-Z]{2,3}$',
      '(?<=\\$)\\d+(\\.\\d{2})?',
      '^#?([a-f0-9]{6}|[a-f0-9]{3})$',
      '<([a-z]+)([^<]+)*(?:>(.*)<\\/\\1>|\\s+\\/>)',
    ],
  },
];

/** Charles Babbage's lines for a typo. */
export const HECKLES: readonly string[] = [
  'My engine never makes that mistake.',
  'Was that a bracket or a sneeze?',
  'The card is sinking, madam. So is my hope.',
  'Even the Analytical Engine weeps.',
  'I have seen steam type more neatly.',
  'An underscore! Not a hyphen! Honestly.',
  'Count your quotes. Then count again.',
  'Ada would have had that by now.',
  'Do mind the semicolon, it bites.',
  'Is that how they type in your century?',
];
