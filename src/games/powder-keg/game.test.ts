import { describe, expect, it } from 'vitest';
import {
  MAX_BURN_TIME,
  MIN_BURN_TIME,
  ROUNDS,
  bestRound,
  createState,
  press,
  progress,
  randomBurnTime,
  scoreForStop,
  step,
} from './game';

/** A fuse that always takes `seconds` to reach the barrel. */
const fixed = (seconds: number) => () => seconds;

describe('powder keg', () => {
  it('starts with the fuse burning and no rounds played', () => {
    const state = createState(fixed(4));
    expect(state.phase).toBe('burning');
    expect(state.burnTime).toBe(4);
    expect(state.rounds).toEqual([]);
    expect(progress(state)).toBe(0);
  });

  it('picks a burn time between 3 and 8 seconds', () => {
    expect(randomBurnTime(() => 0)).toBe(MIN_BURN_TIME);
    expect(randomBurnTime(() => 0.5)).toBe(5.5);
    expect(randomBurnTime(() => 0.999)).toBeLessThan(MAX_BURN_TIME);
  });

  it('scores more the closer the spark stops to the barrel', () => {
    expect(scoreForStop(0)).toBe(0);
    expect(scoreForStop(0.5)).toBe(50);
    expect(scoreForStop(0.99)).toBe(99);
    expect(scoreForStop(0.9)).toBeGreaterThan(scoreForStop(0.6));
  });

  it('scores the round where the spark stopped', () => {
    const state = createState(fixed(4));
    step(state, 3);
    press(state);
    expect(state.rounds).toEqual([75]);
    expect(state.phase).toBe('stopped');
  });

  it('scores zero when the spark reaches the barrel', () => {
    const state = createState(fixed(4));
    step(state, 4);
    expect(state.rounds).toEqual([0]);
    expect(state.exploded).toBe(true);
    expect(state.phase).toBe('stopped');
    expect(scoreForStop(1)).toBe(0);
  });

  it('stops burning between rounds and lights a new fuse on the next press', () => {
    const burnTimes = [4, 6];
    const state = createState(() => burnTimes.shift()!);
    step(state, 2);
    press(state);
    step(state, 10);
    expect(state.rounds).toEqual([50]);
    press(state);
    expect(state.phase).toBe('burning');
    expect(state.burnTime).toBe(6);
    expect(progress(state)).toBe(0);
    expect(state.exploded).toBe(false);
  });

  it('ends after three rounds with the best round as the score', () => {
    const state = createState(fixed(10));
    for (const seconds of [6, 9, 10]) {
      step(state, seconds);
      if (state.phase === 'burning') press(state);
      if (state.rounds.length < ROUNDS) press(state);
    }
    expect(state.rounds).toEqual([60, 90, 0]);
    expect(state.phase).toBe('over');
    expect(bestRound(state)).toBe(90);
  });

  it('starts a new game when pressed after the last round', () => {
    let state = createState(fixed(4));
    for (let i = 0; i < ROUNDS; i++) {
      step(state, 4);
      if (i < ROUNDS - 1) press(state);
    }
    expect(state.phase).toBe('over');
    state = press(state);
    expect(state.phase).toBe('burning');
    expect(state.rounds).toEqual([]);
    expect(bestRound(state)).toBe(0);
  });
});
