import { describe, expect, it } from 'vitest';
import { seededRandom } from './world';
import { createSnow, FLAKES, placeFlake, SNOW_PARALLAX, type Flake } from './snow';

const flake: Flake = { x: 0.5, y: 0.5, size: 1, speed: 20, sway: 0, phase: 0 };

describe('snow', () => {
  it('makes a fixed number of flakes', () => {
    expect(createSnow(seededRandom(1))).toHaveLength(FLAKES);
    expect(createSnow(seededRandom(1), 10)).toHaveLength(10);
  });

  it('falls over time', () => {
    const before = placeFlake(flake, 0, 400, 300, 0, 0, { x: 0, y: 0 });
    const after = placeFlake(flake, 1, 400, 300, 0, 0, { x: 0, y: 0 });
    expect(after.y - before.y).toBeCloseTo(20);
  });

  it('stays still while time does', () => {
    const first = placeFlake(flake, 3, 400, 300, 0, 0, { x: 0, y: 0 });
    const again = placeFlake(flake, 3, 400, 300, 0, 0, { x: 0, y: 0 });
    expect(again).toEqual(first);
  });

  it('drifts a little with the camera', () => {
    const before = placeFlake(flake, 0, 400, 300, 0, 0, { x: 0, y: 0 });
    const after = placeFlake(flake, 0, 400, 300, 40, 20, { x: 0, y: 0 });
    expect(before.x - after.x).toBeCloseTo(40 * SNOW_PARALLAX);
    expect(before.y - after.y).toBeCloseTo(20 * SNOW_PARALLAX);
  });

  it('wraps round so every flake stays near the view', () => {
    for (const f of createSnow(seededRandom(2))) {
      for (const t of [0, 7, 123.4]) {
        const p = placeFlake(f, t, 400, 300, -900, 5000, { x: 0, y: 0 });
        expect(p.x).toBeGreaterThanOrEqual(-8);
        expect(p.x).toBeLessThan(408);
        expect(p.y).toBeGreaterThanOrEqual(-8);
        expect(p.y).toBeLessThan(308);
      }
    }
  });

  it('writes into the point it is given', () => {
    const out = { x: 0, y: 0 };
    expect(placeFlake(flake, 1, 400, 300, 0, 0, out)).toBe(out);
  });
});
