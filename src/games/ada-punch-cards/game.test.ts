import { describe, expect, it } from 'vitest';
import {
  CARD,
  CELL,
  accuracy,
  backspace,
  charsPerMinute,
  countCorrect,
  createState,
  currentCard,
  pickHeckle,
  pickSnippets,
  score,
  scoreFor,
  sinkProgress,
  step,
  typeChar,
  type AdaPunchCardsState,
} from './game';
import { HECKLES, ROUNDS } from './snippets';

const typeAll = (state: AdaPunchCardsState, text: string) => {
  for (const char of text) typeChar(state, char);
};

describe("ada's punch cards", () => {
  it('starts on the first Python card with nothing typed', () => {
    const state = createState();
    expect(state.phase).toBe('playing');
    expect(state.typed).toBe('');
    expect(ROUNDS[currentCard(state).round].language).toBe('Python');
  });

  it('runs its rounds from Python to regex, with less time per card each round', () => {
    expect(ROUNDS.map((r) => r.language)).toEqual([
      'Python',
      'JavaScript',
      'Shell and SQL',
      'Regex',
    ]);
    for (let i = 1; i < ROUNDS.length; i++) {
      expect(ROUNDS[i].secondsPerCard).toBeLessThan(ROUNDS[i - 1].secondsPerCard);
    }
  });

  it('deals every round its cards, in round order', () => {
    const state = createState();
    expect(state.cards.map((c) => c.round)).toEqual(
      ROUNDS.flatMap((r, i) => Array.from({ length: r.cards }, () => i)),
    );
  });

  it('has enough snippets for every round, each fitting on one card', () => {
    for (const round of ROUNDS) {
      expect(round.snippets.length).toBeGreaterThanOrEqual(round.cards);
      for (const snippet of round.snippets) {
        expect(snippet.length * CELL, snippet).toBeLessThanOrEqual(CARD.width - 40);
      }
    }
  });

  it('picks snippets without repeats', () => {
    const picked = pickSnippets(['a', 'b', 'c'], 3, () => 0.99);
    expect([...picked].sort()).toEqual(['a', 'b', 'c']);
  });

  it('counts the characters typed in the right place', () => {
    expect(countCorrect('x => x', 'x =< x')).toBe(5);
    expect(countCorrect('abc', '')).toBe(0);
  });

  it('marks right and wrong keystrokes, and backspace takes the last one back', () => {
    const state = createState();
    const { snippet } = currentCard(state);
    expect(typeChar(state, snippet[0])).toBe(true);
    expect(typeChar(state, '§')).toBe(false);
    expect(state.correctKeys).toBe(1);
    expect(state.totalKeys).toBe(2);
    backspace(state);
    expect(state.typed).toBe(snippet[0]);
    expect(state.totalKeys).toBe(2);
  });

  it('feeds the next card once a snippet is typed exactly', () => {
    const state = createState();
    const first = currentCard(state);
    state.cardTime = 5;
    typeAll(state, first.snippet);
    expect(state.current).toBe(1);
    expect(state.typed).toBe('');
    expect(state.cardTime).toBe(0);
    expect(state.correctChars).toBe(first.snippet.length);
  });

  it('has Babbage heckle a typo, never twice in a row with the same line', () => {
    const state = createState();
    typeChar(state, '§', () => 0);
    expect(state.heckle?.index).toBe(0);
    backspace(state);
    typeChar(state, '§', () => 0);
    expect(state.heckle?.index).not.toBe(0);
    for (let last = 0; last < HECKLES.length; last++) {
      for (const r of [0, 0.5, 0.999]) {
        const next = pickHeckle(HECKLES.length, last, () => r);
        expect(next).not.toBe(last);
        expect(next).toBeLessThan(HECKLES.length);
      }
    }
  });

  it('ends the game when a card sinks untyped', () => {
    const state = createState();
    const seconds = ROUNDS[0].secondsPerCard;
    step(state, seconds / 2);
    expect(sinkProgress(state)).toBeCloseTo(0.5);
    expect(state.phase).toBe('playing');
    step(state, seconds / 2);
    expect(state.phase).toBe('over');
    expect(state.result).toBe('dropped');
  });

  it('ends the game when the last regex card is cleared', () => {
    const state = createState();
    for (const card of [...state.cards]) {
      step(state, 1);
      typeAll(state, card.snippet);
    }
    expect(state.phase).toBe('over');
    expect(state.result).toBe('cleared');
    const total = state.cards.reduce((sum, c) => sum + c.snippet.length, 0);
    expect(state.correctChars).toBe(total);
    expect(score(state)).toBe(Math.round(total / (state.cards.length / 60)));
  });

  it('ignores typing once the game is over', () => {
    const state = createState();
    state.phase = 'over';
    expect(typeChar(state, currentCard(state).snippet[0])).toBe(false);
    expect(state.totalKeys).toBe(0);
  });

  it('scores speed times accuracy, rounded', () => {
    expect(charsPerMinute(100, 30)).toBe(200);
    expect(charsPerMinute(100, 0)).toBe(0);
    expect(accuracy(3, 4)).toBe(0.75);
    expect(accuracy(0, 0)).toBe(1);
    // 200 characters a minute at 75% accuracy.
    expect(scoreFor(100, 30, 3, 4)).toBe(150);
    expect(scoreFor(10, 7, 9, 10)).toBe(Math.round((10 / (7 / 60)) * 0.9));
  });

  it('counts the correct part of a sunk card towards the score', () => {
    const state = createState();
    const { snippet } = currentCard(state);
    step(state, 6);
    typeAll(state, snippet.slice(0, 5));
    step(state, ROUNDS[0].secondsPerCard);
    expect(state.phase).toBe('over');
    expect(score(state)).toBe(scoreFor(5, state.elapsed, 5, 5));
  });
});
