import { describe, expect, it } from 'vitest';
import {
  BELL_HEIGHT,
  FLIGHT_SECONDS,
  MASH_POWER,
  RESTART_DELAY,
  ROUND_SECONDS,
  canRestart,
  createState,
  decay,
  heightFor,
  isMashKey,
  mash,
  puckHeight,
  rings,
  scoreFor,
  step,
} from './game';

const DT = 1 / 60;

/** Plays the mashing window, pressing whenever `pressesBy(t)` says another press is due. */
function playWindow(pressesBy: (t: number) => number) {
  const state = createState();
  let presses = 0;
  let t = 0;
  while (state.phase === 'ready' || state.phase === 'mashing') {
    while (presses < pressesBy(t)) {
      mash(state);
      presses += 1;
    }
    step(state, DT);
    t += DT;
  }
  return state;
}

/** Steady mashing at `rate` presses per second for the whole window. */
const steady = (rate: number) => playWindow((t) => Math.floor(t * rate) + 1);

describe('amuse the queen', () => {
  it('starts ready, with no power and a full window', () => {
    const state = createState();
    expect(state.phase).toBe('ready');
    expect(state.power).toBe(0);
    expect(state.timeLeft).toBe(ROUND_SECONDS);
  });

  it('waits for the first press before the clock runs', () => {
    const state = createState();
    step(state, 2);
    expect(state.phase).toBe('ready');
    expect(state.timeLeft).toBe(ROUND_SECONDS);
    expect(mash(state)).toBe(true);
    expect(state.phase).toBe('mashing');
    expect(state.power).toBe(MASH_POWER);
  });

  it('counts a fresh press of Space but not key auto-repeat', () => {
    expect(isMashKey({ code: 'Space', repeat: false })).toBe(true);
    expect(isMashKey({ code: 'Space', repeat: true })).toBe(false);
    expect(isMashKey({ code: 'Enter', repeat: false })).toBe(false);
  });

  it('lets power fade a little when mashing stops', () => {
    expect(decay(100, 1)).toBeLessThan(100);
    expect(decay(100, 1)).toBeGreaterThan(50);
    expect(decay(100, 0)).toBe(100);
  });

  it('caps the height at the bell', () => {
    expect(heightFor(123.4)).toBe(123);
    expect(heightFor(BELL_HEIGHT * 2)).toBe(BELL_HEIGHT);
    expect(rings(BELL_HEIGHT - 1)).toBe(false);
    expect(rings(BELL_HEIGHT)).toBe(true);
  });

  it('flies the puck up to its height and stops there', () => {
    expect(puckHeight(500, 0)).toBe(0);
    expect(puckHeight(500, FLIGHT_SECONDS / 2)).toBeGreaterThan(250);
    expect(puckHeight(500, FLIGHT_SECONDS)).toBe(500);
    expect(puckHeight(500, FLIGHT_SECONDS * 3)).toBe(500);
  });

  it('ignores presses once the window has closed', () => {
    const state = steady(6);
    expect(state.phase).toBe('flying');
    const power = state.power;
    expect(mash(state)).toBe(false);
    expect(state.power).toBe(power);
  });

  it('ends the round with the height as the score', () => {
    const state = steady(6);
    const height = state.height;
    while (state.phase === 'flying') step(state, DT);
    expect(state.phase).toBe('over');
    expect(state.puck).toBe(height);
    expect(scoreFor(state)).toBe(height);
  });

  it('keeps the bell out of reach at an ordinary mashing rate', () => {
    for (const rate of [5, 8, 10, 12]) {
      const state = steady(rate);
      expect(state.rang, `${rate} presses a second`).toBe(false);
      expect(state.height).toBeLessThan(BELL_HEIGHT);
    }
  });

  it('rings the bell at a very fast mashing rate', () => {
    const state = steady(15);
    expect(state.rang).toBe(true);
    expect(state.height).toBe(BELL_HEIGHT);
  });

  it('scores higher for faster mashing', () => {
    expect(steady(10).height).toBeGreaterThan(steady(6).height);
  });

  it('rewards steady mashing over a burst', () => {
    // The same 32 presses: all in the first second, or spread over the window.
    const burst = playWindow((t) => Math.min(32, Math.floor(t * 32) + 1));
    const even = steady(8);
    expect(even.height).toBeGreaterThan(burst.height);
  });

  it('waits a moment before the next round can start', () => {
    const state = steady(6);
    while (state.phase === 'flying') step(state, DT);
    expect(canRestart(state)).toBe(false);
    step(state, RESTART_DELAY);
    expect(canRestart(state)).toBe(true);
  });
});
