/**
 * The bank of snippets Dickens asks about. Each one is real JavaScript that
 * prints one line with `console.log`; `answer` is exactly what it prints, and
 * `snippets.test.ts` runs every snippet to prove it. `options` holds the
 * answer and two plausible wrong outputs.
 */
export interface Snippet {
  code: string;
  options: readonly [string, string, string];
  answer: string;
}

export const SNIPPETS: readonly Snippet[] = [
  {
    code: `const sum = 0.1 + 0.2;
console.log(sum);`,
    options: ['0.3', '0.30000000000000004', '0.30000000000000003'],
    answer: '0.30000000000000004',
  },
  {
    code: `const scores = [10, 9, 1, 100];
console.log(scores.sort().join(' '));`,
    options: ['1 9 10 100', '1 10 100 9', '100 10 9 1'],
    answer: '1 10 100 9',
  },
  {
    code: `const ghost = null;
console.log(typeof ghost);`,
    options: ['null', 'object', 'undefined'],
    answer: 'object',
  },
  {
    code: `const fns = [];
for (var i = 0; i < 3; i++) fns.push(() => i);
console.log(fns.map((f) => f()).join(' '));`,
    options: ['0 1 2', '3 3 3', '2 2 2'],
    answer: '3 3 3',
  },
  {
    code: `const fns = [];
for (let i = 0; i < 3; i++) fns.push(() => i);
console.log(fns.map((f) => f()).join(' '));`,
    options: ['0 1 2', '3 3 3', '1 2 3'],
    answer: '0 1 2',
  },
  {
    code: `const a = '5';
console.log(a - 2, a + 2);`,
    options: ['3 7', '3 52', 'NaN 52'],
    answer: '3 52',
  },
  {
    code: `const pile = [] + {};
console.log(pile);`,
    options: ['[object Object]', '{}', '0'],
    answer: '[object Object]',
  },
  {
    code: `const x = NaN;
console.log(x === x, typeof x);`,
    options: ['true number', 'false number', 'false NaN'],
    answer: 'false number',
  },
  {
    code: `console.log(typeof pip);
var pip = 'boy';
function pip() {}`,
    options: ['undefined', 'string', 'function'],
    answer: 'function',
  },
  {
    code: `console.log(chapter);
var chapter = 1;`,
    options: ['1', 'undefined', 'ReferenceError'],
    answer: 'undefined',
  },
  {
    code: `const pip = { name: 'Pip', hi() { return this.name; } };
const estella = { name: 'Estella', hi: pip.hi };
console.log(estella.hi());`,
    options: ['Pip', 'Estella', 'undefined'],
    answer: 'Estella',
  },
  {
    code: `const pages = ['1', '2', '3'].map(parseInt);
console.log(pages.join(' '));`,
    options: ['1 2 3', '1 NaN NaN', '1 NaN 3'],
    answer: '1 NaN NaN',
  },
  {
    code: `const empty = '';
console.log(empty == 0, null == undefined, null == 0);`,
    options: ['false true false', 'true true false', 'true true true'],
    answer: 'true true false',
  },
  {
    code: `const tale = [1, 2, 3];
tale[10] = 4;
console.log(tale.length);`,
    options: ['4', '10', '11'],
    answer: '11',
  },
  {
    code: `const most = Math.max();
console.log(most);`,
    options: ['0', 'Infinity', '-Infinity'],
    answer: '-Infinity',
  },
  {
    code: `const books = ['Bleak House'];
console.log(typeof books, Array.isArray(books));`,
    options: ['array true', 'object true', 'object false'],
    answer: 'object true',
  },
  {
    code: `const a = '10';
console.log(a > '9', 10 > 9);`,
    options: ['true true', 'false true', 'true false'],
    answer: 'false true',
  },
  {
    code: `const t = true;
console.log(t + t + '1');`,
    options: ['truetrue1', '21', '3'],
    answer: '21',
  },
  {
    code: `let n = 0;
const next = () => n++;
next();
console.log(next(), n);`,
    options: ['2 2', '1 2', '1 1'],
    answer: '1 2',
  },
  {
    code: `const coins = [1, 2, 3];
coins.length = 1;
console.log(coins.join(' '), coins[2]);`,
    options: ['1 3', '1 undefined', '1 2 3 3'],
    answer: '1 undefined',
  },
];
