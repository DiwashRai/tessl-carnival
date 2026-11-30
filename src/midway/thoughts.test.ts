import { describe, expect, it } from 'vitest';
import { seededRandom, type Point } from './world';
import {
  BUBBLE_SPACING,
  BUBBLE_TIME,
  bubbleAlpha,
  castPersonas,
  createThoughts,
  CROWD,
  MAX_BUBBLES,
  MAX_GAP,
  MIN_GAP,
  updateThoughts,
  type Persona,
} from './thoughts';

/** A crowd spread out far enough that spacing never gets in the way. */
const spreadOut = (count: number): Point[] =>
  Array.from({ length: count }, (_, i) => ({ x: i * BUBBLE_SPACING * 2, y: 0 }));

/** Runs the midway's thoughts for a while, returning when each bubble appeared. */
function run(visitors: Point[], personas: Persona[], seconds: number, seed = 1) {
  const random = seededRandom(seed);
  const thoughts = createThoughts(random);
  const started: number[] = [];
  let most = 0;
  const dt = 1 / 30;
  for (let t = 0; t < seconds; t += dt) {
    updateThoughts(thoughts, visitors, personas, dt, random);
    // A bubble that appeared this step hasn't aged yet.
    if (thoughts.bubbles.some((b) => b.age === 0)) started.push(t);
    most = Math.max(most, thoughts.bubbles.length);
  }
  return { thoughts, started, most };
}

describe('updateThoughts', () => {
  it('never shows more than a few bubbles, however big the crowd', () => {
    const visitors = spreadOut(200);
    const { most } = run(visitors, castPersonas(visitors.length), 120);
    expect(most).toBeGreaterThan(0);
    expect(most).toBeLessThanOrEqual(MAX_BUBBLES);
  });

  it('keeps several visitors thinking at once, with new thoughts coming', () => {
    const visitors = spreadOut(50);
    const random = seededRandom(2);
    const thoughts = createThoughts(random);
    const dt = 1 / 30;
    let started = 0;
    let busy = 0;
    for (let t = 0; t < 120; t += dt) {
      updateThoughts(thoughts, visitors, castPersonas(visitors.length), dt, random);
      if (thoughts.bubbles.some((b) => b.age === 0)) started++;
      // After the first few seconds, count the time three or more are up.
      if (t > 10 && thoughts.bubbles.length >= 3) busy += dt;
    }
    expect(started).toBeGreaterThan(120 / MAX_GAP);
    expect(busy).toBeGreaterThan(110 / 2);
  });

  it('spaces new thoughts out at an irregular pace', () => {
    const visitors = spreadOut(50);
    const { started } = run(visitors, castPersonas(visitors.length), 300);
    const gaps = started.slice(1).map((t, i) => t - started[i]);
    expect(gaps.length).toBeGreaterThan(10);
    for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(MIN_GAP - 0.05);
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeGreaterThan(1);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(MAX_GAP + 0.05);
  });

  it('lets each bubble go after a while', () => {
    const random = seededRandom(3);
    const thoughts = createThoughts(random);
    thoughts.next = 0;
    updateThoughts(thoughts, spreadOut(3), castPersonas(3), 0.01, random);
    expect(thoughts.bubbles).toHaveLength(1);
    thoughts.next = 100;
    updateThoughts(thoughts, spreadOut(3), castPersonas(3), BUBBLE_TIME, random);
    expect(thoughts.bubbles).toHaveLength(0);
  });

  it('only gives thoughts to visitors the player can see', () => {
    const visitors = spreadOut(10);
    const random = seededRandom(5);
    const thoughts = createThoughts(random);
    for (let i = 0; i < 600; i++) {
      updateThoughts(thoughts, visitors, castPersonas(10), 0.1, random, (n) => n === 4);
      for (const b of thoughts.bubbles) expect(b.visitor).toBe(4);
    }
  });

  it('keeps bubbles apart so they never overlap', () => {
    const visitors = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ];
    const { most } = run(visitors, castPersonas(2), 120);
    expect(most).toBe(1);
  });

  it('says what each visitor would think', () => {
    const queen: Persona = { name: 'The Queen', thoughts: ['One is amused.'] };
    const visitors = spreadOut(5);
    const random = seededRandom(7);
    const thoughts = createThoughts(random);
    const personas = castPersonas(5, [queen]);
    const said = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      updateThoughts(thoughts, visitors, personas, 0.1, random);
      for (const b of thoughts.bubbles) {
        expect(personas[b.visitor].thoughts).toContain(b.text);
        said.add(b.text);
      }
    }
    expect(said).toContain('One is amused.');
    expect([...said].some((text) => CROWD.thoughts.includes(text))).toBe(true);
  });
});

describe('castPersonas', () => {
  it('puts famous visitors first and fills the rest from the crowd', () => {
    const queen: Persona = { name: 'The Queen', thoughts: ['One is amused.'] };
    expect(castPersonas(3, [queen])).toEqual([queen, CROWD, CROWD]);
    expect(castPersonas(2, [])).toEqual([CROWD, CROWD]);
  });
});

describe('bubbleAlpha', () => {
  it('fades in, holds, then fades out', () => {
    expect(bubbleAlpha({ visitor: 0, text: '', age: 0 })).toBe(0);
    expect(bubbleAlpha({ visitor: 0, text: '', age: BUBBLE_TIME / 2 })).toBe(1);
    expect(bubbleAlpha({ visitor: 0, text: '', age: BUBBLE_TIME })).toBe(0);
  });
});
