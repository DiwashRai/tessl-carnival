import { describe, expect, it } from 'vitest';
import {
  CHARACTER_SPEED,
  createCharacter,
  isNear,
  loopTiles,
  SPEAK_RANGE,
  updateCharacter,
  VOICE_FADE,
} from './characters';
import { THAWED, type ThawedCharacter } from './thawed';
import { isBlocked, layoutMidway, type Point } from './world';

const SQUARE: ThawedCharacter = {
  name: 'Test',
  line: 'Hello.',
  look: { hair: '', coat: '', legs: '', features: [] },
  path: [
    { x: 2, y: 6 },
    { x: 4, y: 6 },
    { x: 4, y: 7 },
    { x: 2, y: 7 },
  ],
};

const FAR: Point = { x: 100, y: 100 };

describe('loopTiles', () => {
  it('visits every tile round the loop once, starting at the first corner', () => {
    expect(loopTiles(SQUARE.path)).toEqual([
      { x: 2, y: 6 },
      { x: 3, y: 6 },
      { x: 4, y: 6 },
      { x: 4, y: 7 },
      { x: 3, y: 7 },
      { x: 2, y: 7 },
    ]);
  });

  it('only ever steps to a neighbouring tile, including back to the start', () => {
    const tiles = loopTiles([
      { x: 0, y: 0 },
      { x: 3, y: 2 },
      { x: 0, y: 4 },
    ]);
    tiles.forEach((tile, i) => {
      const next = tiles[(i + 1) % tiles.length];
      expect(Math.max(Math.abs(next.x - tile.x), Math.abs(next.y - tile.y))).toBe(1);
    });
  });
});

describe('the Thawed', () => {
  it('includes Dickens, Victoria and Anne Boleyn with their lines', () => {
    const lines = Object.fromEntries(THAWED.map((c) => [c.name, c.line]));
    expect(lines['Charles Dickens']).toBe('It was the best of rides, it was the worst of rides.');
    expect(lines['Queen Victoria']).toBe('We are not amused.');
    expect(lines['Anne Boleyn']).toBe("Has anyone seen Henry? I'd like a word.");
  });

  const games = (count: number) => Array.from({ length: count }, (_, i) => `game-${i}`);
  for (const count of [0, 1, 2, 5, 20]) {
    it(`walk only on walkable tiles of a midway with ${count} games`, () => {
      const map = layoutMidway(games(count));
      for (const character of THAWED) {
        const tiles = loopTiles(character.path);
        expect(tiles.length).toBeGreaterThan(1);
        tiles.forEach((tile, i) => {
          expect(isBlocked(map, tile.x, tile.y), `${character.name} at ${tile.x},${tile.y}`).toBe(
            false,
          );
          // A diagonal step mustn't cut the corner of something in the way.
          const next = tiles[(i + 1) % tiles.length];
          if (next.x !== tile.x && next.y !== tile.y) {
            expect(isBlocked(map, next.x, tile.y)).toBe(false);
            expect(isBlocked(map, tile.x, next.y)).toBe(false);
          }
        });
      }
    });
  }
});

describe('updateCharacter', () => {
  it('walks the loop and comes back round to where it started', () => {
    const character = createCharacter(SQUARE);
    const start = { x: character.x, y: character.y };
    // The loop is six tiles long.
    const lap = 6 / CHARACTER_SPEED;
    const dt = 1 / 60;
    const seen = new Set<string>();
    for (let t = 0; t < lap - dt / 2; t += dt) {
      updateCharacter(character, FAR, dt);
      seen.add(`${Math.floor(character.x)},${Math.floor(character.y)}`);
    }
    expect(character.x).toBeCloseTo(start.x, 1);
    expect(character.y).toBeCloseTo(start.y, 1);
    expect(seen.size).toBe(6);
  });

  it('keeps walking lap after lap without leaving the loop', () => {
    const character = createCharacter(SQUARE);
    const allowed = new Set(loopTiles(SQUARE.path).map((t) => `${t.x},${t.y}`));
    for (let i = 0; i < 2000; i++) {
      updateCharacter(character, FAR, 1 / 30);
      expect(character.walking).toBe(true);
      expect(allowed.has(`${Math.floor(character.x)},${Math.floor(character.y)}`)).toBe(true);
    }
  });

  it('speaks while the player is near, and falls silent once they leave', () => {
    const character = createCharacter(SQUARE);
    for (let t = 0; t < VOICE_FADE * 2; t += 1 / 60) updateCharacter(character, character, 1 / 60);
    expect(character.voice).toBe(1);
    for (let t = 0; t < VOICE_FADE * 2; t += 1 / 60) updateCharacter(character, FAR, 1 / 60);
    expect(character.voice).toBe(0);
  });

  it('stays silent while the player is out of range', () => {
    const character = createCharacter(SQUARE);
    const player = { x: character.x + SPEAK_RANGE + 2, y: character.y + 2 };
    for (let i = 0; i < 60; i++) updateCharacter(character, player, 1 / 60);
    expect(character.voice).toBe(0);
  });
});

describe('isNear', () => {
  it('counts anything within the speaking range', () => {
    expect(isNear({ x: 0, y: 0 }, { x: SPEAK_RANGE, y: 0 })).toBe(true);
    expect(isNear({ x: 0, y: 0 }, { x: SPEAK_RANGE, y: 0.5 })).toBe(false);
  });
});
