import { describe, expect, it } from 'vitest';
import { seededRandom } from './world';
import {
  createJump,
  FLIP_EVERY,
  FLIP_YELP,
  isJumping,
  JUMP_HEIGHT,
  JUMP_TIME,
  jumpPose,
  SQUASH_TIME,
  startJump,
  updateJump,
  YELP_TIME,
  yelpAlpha,
  YELPS,
} from './jump';

/** Jumps once and lets the jump play out to the end. */
function hop(jump = createJump(), random = seededRandom(1)) {
  startJump(jump, random);
  updateJump(jump, JUMP_TIME + SQUASH_TIME + 0.01);
  return jump;
}

describe('the player jump', () => {
  it('stands still on the ground until a jump starts', () => {
    const jump = createJump();
    expect(isJumping(jump)).toBe(false);
    expect(jumpPose(jump)).toEqual({ lift: 0, spin: 0, stretch: 1 });
    expect(yelpAlpha(jump)).toBe(0);
  });

  it('rises to its full height halfway through, then lands', () => {
    const jump = createJump();
    expect(startJump(jump, seededRandom(1))).toBe(true);
    updateJump(jump, JUMP_TIME / 2);
    expect(jumpPose(jump).lift).toBeCloseTo(JUMP_HEIGHT);
    updateJump(jump, JUMP_TIME / 2 + 0.01);
    expect(jumpPose(jump).lift).toBe(0);
  });

  it('stretches tall in the air and squashes flat on landing', () => {
    const jump = createJump();
    startJump(jump, seededRandom(1));
    updateJump(jump, JUMP_TIME * 0.1);
    expect(jumpPose(jump).stretch).toBeGreaterThan(1);
    updateJump(jump, JUMP_TIME * 0.9 + 0.01);
    expect(jumpPose(jump).stretch).toBeLessThan(1);
  });

  it('is back on the ground once the squash springs back', () => {
    const jump = hop();
    expect(isJumping(jump)).toBe(false);
    expect(jumpPose(jump)).toEqual({ lift: 0, spin: 0, stretch: 1 });
  });

  it("can't jump again in mid-air", () => {
    const jump = createJump();
    startJump(jump, seededRandom(1));
    updateJump(jump, JUMP_TIME / 2);
    expect(startJump(jump, seededRandom(1))).toBe(false);
    expect(jump.count).toBe(1);
  });

  it('yelps something silly with each jump, then the yelp fades', () => {
    const jump = createJump();
    startJump(jump, seededRandom(3));
    expect(YELPS).toContain(jump.yelp);
    expect(yelpAlpha(jump)).toBe(1);
    updateJump(jump, YELP_TIME);
    expect(yelpAlpha(jump)).toBe(0);
  });

  it(`somersaults every ${FLIP_EVERY}th jump, and only then`, () => {
    const jump = createJump();
    const random = seededRandom(2);
    for (let i = 1; i < FLIP_EVERY; i++) {
      hop(jump, random);
      expect(jump.flip).toBe(false);
    }
    startJump(jump, random);
    expect(jump.flip).toBe(true);
    expect(jump.yelp).toBe(FLIP_YELP);
    updateJump(jump, JUMP_TIME / 2);
    expect(jumpPose(jump).spin).toBeCloseTo(Math.PI);
  });
});
