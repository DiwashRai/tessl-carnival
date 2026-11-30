/**
 * Thought bubbles over the visitors on the midway. Plain functions with no
 * canvas or DOM, so Vitest can run them.
 *
 * Bubbles come one at a time at a quick, irregular pace, so several visitors
 * across the screen are thinking at once, but never so many that they bury the
 * midway in chatter.
 */

import type { Look } from './render';
import type { Point } from './world';

/**
 * Who a visitor is: what they think about and, for a famous visitor, how they
 * look. Ordinary visitors share the crowd's persona.
 */
export interface Persona {
  name: string;
  thoughts: readonly string[];
  /** Overrides the visitor's generated look, for someone recognisable. */
  look?: Look;
}

export const CROWD: Persona = {
  name: 'Visitor',
  thoughts: [
    'Is it rude to eat two candy flosses?',
    'I could win that. Probably.',
    'Ooh, popcorn!',
    'Where did I park?',
    'That ferris wheel is SO tall.',
    'I am 40% cotton candy now.',
    'Best. Day. Ever.',
    'Do the clowns have a union?',
    'One more go. Then home.',
    'My feet hurt, but in a fun way.',
    'Was that balloon mine?',
    'I wonder who runs this place.',
    'Wheee!',
    'I love it here.',
    'The carousel horse winked at me.',
    'Note to self: fewer churros.',
  ],
};

/**
 * Famous visitors who stroll the midway as well as the crowd, each with their
 * own thoughts and look. Add one here and they turn up on the next visit.
 */
export const FAMOUS_VISITORS: readonly Persona[] = [];

/** The most bubbles on screen at once, however many visitors there are. */
export const MAX_BUBBLES = 5;
/** Seconds between one bubble appearing and the next: somewhere in this range. */
export const MIN_GAP = 0.6;
export const MAX_GAP = 2;
/** Seconds a bubble stays up. */
export const BUBBLE_TIME = 4.5;
/** Two bubbles never sit closer than this many tiles, so they don't overlap. */
export const BUBBLE_SPACING = 3;

export interface Bubble {
  /** Which visitor is thinking, by index. */
  visitor: number;
  text: string;
  age: number;
}

export interface Thoughts {
  bubbles: Bubble[];
  /** Seconds until the next bubble may appear. */
  next: number;
  /** The visitor who thought last, so the same one doesn't go twice in a row. */
  last?: number;
}

export function createThoughts(random: () => number): Thoughts {
  return { bubbles: [], next: MIN_GAP + random() * (MAX_GAP - MIN_GAP) };
}

/** Pairs each visitor with a persona: the famous visitors first, then the crowd. */
export function castPersonas(
  count: number,
  famous: readonly Persona[] = FAMOUS_VISITORS,
): Persona[] {
  return Array.from({ length: count }, (_, i) => famous[i] ?? CROWD);
}

/**
 * Ages the bubbles, drops the finished ones, and now and then gives a visitor
 * a new thought. `personas[i]` is who `visitors[i]` is. `canThink` says which
 * visitors the player can see, so bubbles only go to someone in view.
 */
export function updateThoughts(
  thoughts: Thoughts,
  visitors: readonly Point[],
  personas: readonly Persona[],
  dt: number,
  random: () => number,
  canThink: (index: number) => boolean = () => true,
) {
  for (const bubble of thoughts.bubbles) bubble.age += dt;
  thoughts.bubbles = thoughts.bubbles.filter((b) => b.age < BUBBLE_TIME);

  thoughts.next -= dt;
  if (thoughts.next > 0 || thoughts.bubbles.length >= MAX_BUBBLES) return;

  const busy = thoughts.bubbles.map((b) => visitors[b.visitor]).filter(Boolean);
  const free = visitors
    .map((at, index) => ({ at, index }))
    .filter(
      ({ at, index }) =>
        index !== thoughts.last &&
        (personas[index]?.thoughts.length ?? 0) > 0 &&
        canThink(index) &&
        busy.every((b) => Math.hypot(b.x - at.x, b.y - at.y) >= BUBBLE_SPACING),
    );
  if (free.length === 0) {
    // Nobody suitable in view: look again soon.
    thoughts.next = 1;
    return;
  }

  const { index } = free[Math.floor(random() * free.length)];
  const lines = personas[index].thoughts;
  thoughts.bubbles.push({
    visitor: index,
    text: lines[Math.floor(random() * lines.length)],
    age: 0,
  });
  thoughts.last = index;
  thoughts.next = MIN_GAP + random() * (MAX_GAP - MIN_GAP);
}

/** How opaque a bubble is: it fades in, holds, then fades out. */
export function bubbleAlpha(bubble: Bubble): number {
  const fade = 0.4;
  return Math.max(0, Math.min(1, bubble.age / fade, (BUBBLE_TIME - bubble.age) / fade));
}
