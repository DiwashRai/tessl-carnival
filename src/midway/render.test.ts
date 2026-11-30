import { describe, expect, it } from 'vitest';
import { createStars } from './render';
import { seededRandom } from './world';

describe('createStars', () => {
  it('places the same stars from the same seed', () => {
    expect(createStars(20, seededRandom(7))).toEqual(createStars(20, seededRandom(7)));
  });

  it('keeps every star inside the sky', () => {
    for (const star of createStars(200, seededRandom(3))) {
      expect(star.x).toBeGreaterThanOrEqual(0);
      expect(star.x).toBeLessThan(1);
      expect(star.y).toBeGreaterThan(0);
      expect(star.y).toBeLessThanOrEqual(1);
    }
  });
});
