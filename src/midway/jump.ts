/**
 * The player's jump on the midway: a cartoon hop with a stretch on the way up,
 * a squash on landing, a yelp, and now and then a showing-off somersault.
 * Plain functions with no canvas or DOM, so Vitest can run them.
 */

/** Seconds from leaving the ground to landing. */
export const JUMP_TIME = 0.55;
/** Seconds the player stays squashed after landing. */
export const SQUASH_TIME = 0.18;
/** How high the player's feet rise at the top of a jump, in world pixels. */
export const JUMP_HEIGHT = 16;
/** Every this many jumps in a row, the player tries a somersault. */
export const FLIP_EVERY = 5;
/** Seconds the player's yelp stays up. */
export const YELP_TIME = 1.4;

export const YELPS: readonly string[] = [
  'Boing!',
  'Wheee!',
  'Hup!',
  'I can see my house!',
  'Gravity is optional.',
  'My knees!',
  'Look, no hands!',
  'Did anyone see that?',
  'Weeeooo!',
  'Too much candy floss.',
];
export const FLIP_YELP = 'Ta-da!';

export interface Jump {
  /** Seconds since this jump started, or undefined when on the ground. */
  age?: number;
  /** Whether this jump is a somersault. */
  flip: boolean;
  /** Jumps so far, which decides when the next somersault comes. */
  count: number;
  yelp?: string;
  /** Seconds since the yelp appeared. */
  yelpAge: number;
}

/** How to draw the player mid-jump. */
export interface Pose {
  /** How far the feet are off the ground, in world pixels. */
  lift: number;
  /** Rotation in radians, for a somersault. */
  spin: number;
  /** Vertical scale: above 1 stretches the player tall, below 1 squashes them. */
  stretch: number;
}

export function createJump(): Jump {
  return { flip: false, count: 0, yelpAge: YELP_TIME };
}

/** Whether the player is off the ground, or still squashed from landing. */
export function isJumping(jump: Jump): boolean {
  return jump.age !== undefined;
}

/**
 * Starts a jump, unless the player is already in one. Every `FLIP_EVERY`th
 * jump is a somersault. Returns true when a jump started.
 */
export function startJump(jump: Jump, random: () => number): boolean {
  if (isJumping(jump)) return false;
  jump.count += 1;
  jump.age = 0;
  jump.flip = jump.count % FLIP_EVERY === 0;
  jump.yelp = jump.flip ? FLIP_YELP : YELPS[Math.floor(random() * YELPS.length)];
  jump.yelpAge = 0;
  return true;
}

export function updateJump(jump: Jump, dt: number) {
  jump.yelpAge += dt;
  if (jump.age === undefined) return;
  jump.age += dt;
  if (jump.age >= JUMP_TIME + SQUASH_TIME) jump.age = undefined;
}

/** Where the player is in their jump, as something `drawWalker` can draw. */
export function jumpPose(jump: Jump): Pose {
  const age = jump.age;
  if (age === undefined) return { lift: 0, spin: 0, stretch: 1 };
  if (age < JUMP_TIME) {
    const p = age / JUMP_TIME;
    return {
      lift: 4 * JUMP_HEIGHT * p * (1 - p),
      spin: jump.flip ? p * Math.PI * 2 : 0,
      // Tall and thin while rising and falling fast, normal at the top.
      stretch: 1 + 0.25 * Math.abs(1 - 2 * p),
    };
  }
  // Squashed flat on landing, springing back.
  const p = (age - JUMP_TIME) / SQUASH_TIME;
  return { lift: 0, spin: 0, stretch: 0.65 + 0.35 * p };
}

/** How opaque the yelp is: it holds, then fades out. */
export function yelpAlpha(jump: Jump): number {
  if (!jump.yelp) return 0;
  return Math.max(0, Math.min(1, (YELP_TIME - jump.yelpAge) / 0.4));
}
