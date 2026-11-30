/**
 * The Thawed on the midway: walking their loops and noticing the player.
 * Plain functions with no canvas or DOM, so Vitest can run them. Who they are
 * lives in thawed.ts.
 */

import type { ThawedCharacter } from './thawed';
import { createWalker, followPath, type MidwayMap, type Point, type Walker } from './world';

/** How close, in tiles, the player must be for a character to speak. */
export const SPEAK_RANGE = 3;
/** The Thawed are in no hurry: a little slower than the crowd. */
export const CHARACTER_SPEED = 1.2;
/** Seconds a speech bubble takes to fade in or out. */
export const VOICE_FADE = 0.3;

export interface Character extends Walker {
  who: ThawedCharacter;
  /** The centre of every tile on the loop, in walking order, starting at the first corner. */
  route: Point[];
  /** How visible the speech bubble is, from 0 (silent) to 1 (speaking). */
  voice: number;
}

/**
 * Every tile a loop crosses, in walking order, starting at its first corner.
 * Between corners it steps one tile at a time, diagonally while both x and y
 * still differ.
 */
export function loopTiles(corners: readonly Point[]): Point[] {
  if (corners.length === 0) return [];
  const tiles: Point[] = [{ x: corners[0].x, y: corners[0].y }];
  for (let i = 0; i < corners.length; i++) {
    const to = corners[(i + 1) % corners.length];
    let { x, y } = tiles[tiles.length - 1];
    while (x !== to.x || y !== to.y) {
      x += Math.sign(to.x - x);
      y += Math.sign(to.y - y);
      tiles.push({ x, y });
    }
  }
  // The walk ends back at the first corner, which is already the first tile.
  if (tiles.length > 1) tiles.pop();
  return tiles;
}

/** The corners of a character's loop on this midway. */
export function cornersOn(who: ThawedCharacter, map: MidwayMap): readonly Point[] {
  return typeof who.path === 'function' ? who.path(map) : who.path;
}

export function createCharacter(who: ThawedCharacter, map: MidwayMap): Character {
  const route = loopTiles(cornersOn(who, map)).map((t) => ({ x: t.x + 0.5, y: t.y + 0.5 }));
  return { ...createWalker(route[0]), who, route, voice: 0 };
}

/** Whether two points are within speaking range of each other. */
export function isNear(a: Point, b: Point, range = SPEAK_RANGE): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) <= range;
}

/**
 * Walks a character round their loop for `dt` seconds, and fades their
 * speech bubble in while the player is near and out once they leave.
 */
export function updateCharacter(character: Character, player: Point, dt: number) {
  if (character.path.length === 0 && character.route.length > 1) {
    // Back at the first corner: set off round the loop again.
    character.path = [...character.route.slice(1), character.route[0]];
  }
  followPath(character, dt, CHARACTER_SPEED);
  const step = dt / VOICE_FADE;
  character.voice = Math.max(
    0,
    Math.min(1, character.voice + (isNear(character, player) ? step : -step)),
  );
}
