import { describe, expect, it } from 'vitest';
import { createIceCeiling, ICE_SPAN, windowProp } from './render';
import { seededRandom } from './world';

describe('createIceCeiling', () => {
  it('builds the same ice from the same seed', () => {
    expect(createIceCeiling(seededRandom(7))).toEqual(createIceCeiling(seededRandom(7)));
  });

  it('hangs every icicle from a point on the edge', () => {
    for (let seed = 1; seed < 20; seed++) {
      const ice = createIceCeiling(seededRandom(seed));
      expect(ice.icicles.length).toBeGreaterThan(0);
      for (const icicle of ice.icicles) {
        expect(ice.edge[icicle.at]).toBeDefined();
        expect(icicle.length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps the cracks inside the ice', () => {
    for (let seed = 1; seed < 20; seed++) {
      const ice = createIceCeiling(seededRandom(seed));
      const shallowest = Math.min(...ice.edge);
      for (const [x, y] of ice.cracks.flat()) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(ICE_SPAN);
        expect(y).toBeLessThan(shallowest);
      }
    }
  });
});

describe('windowProp', () => {
  it('hints at the game in its booth window', () => {
    expect(windowProp('water-cannon')).toBe('snowball');
    expect(windowProp('powder-keg')).toBe('barrel');
  });

  it('shows a plain lantern for any other game or a coming-soon booth', () => {
    expect(windowProp('some-new-game')).toBe('lantern');
    expect(windowProp('constructor')).toBe('lantern');
    expect(windowProp(undefined)).toBe('lantern');
  });
});
