import { describe, expect, it } from 'vitest';
import {
  CHARACTER_SPEED,
  cornersOn,
  createCharacter,
  isNear,
  loopTiles,
  SPEAK_RANGE,
  updateCharacter,
  VOICE_FADE,
} from './characters';
import { THAWED, type ThawedCharacter } from './thawed';
import { distanceToRect, isBlocked, layoutMidway, type Point } from './world';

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
const MAP = layoutMidway([]);
const SQUARE_TILES = loopTiles(cornersOn(SQUARE, MAP));

describe('loopTiles', () => {
  it('visits every tile round the loop once, starting at the first corner', () => {
    expect(SQUARE_TILES).toEqual([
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
    expect(lines['Isaac Newton']).toBe('Every time. Every single time.');
    expect(lines['Florence Nightingale']).toBe("Unlucky. Sit down, you'll be right as rain.");
    expect(lines['Guy Fawkes']).toBe('Nothing to see here. Mind the barrels.');
    expect(lines['I. K. Brunel']).toBe('Mind the gap. I built the gap.');
  });

  const byName = (name: string) => THAWED.find((c) => c.name === name)!;
  const games = (count: number) => Array.from({ length: count }, (_, i) => `game-${i}`);
  // The Powder Keg at every slot of a small midway and a big one, and nowhere.
  const midways = [0, 1, 2, 5, 20].map((count) => games(count));
  for (const count of [1, 5, 20]) {
    for (let at = 0; at < count; at++) {
      const ids = games(count);
      ids[at] = 'powder-keg';
      midways.push(ids);
    }
  }
  for (const ids of midways) {
    const keg = ids.indexOf('powder-keg');
    const where = keg < 0 ? '' : ` and The Powder Keg in slot ${keg}`;
    it(`walk only on walkable tiles of a midway with ${ids.length} games${where}`, () => {
      const map = layoutMidway(ids);
      for (const character of THAWED) {
        const tiles = loopTiles(cornersOn(character, map));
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

  it('puts Guy Fawkes in front of The Powder Keg wherever it is', () => {
    for (const ids of midways.filter((ids) => ids.includes('powder-keg'))) {
      const map = layoutMidway(ids);
      const keg = map.booths.find((b) => b.gameId === 'powder-keg')!;
      for (const tile of loopTiles(cornersOn(byName('Guy Fawkes'), map))) {
        expect(distanceToRect({ x: tile.x + 0.5, y: tile.y + 0.5 }, keg)).toBeLessThan(SPEAK_RANGE);
      }
    }
  });

  it('keeps Brunel by the gate, in speaking range of where the player starts', () => {
    for (const count of [0, 1, 5, 20]) {
      const map = layoutMidway(games(count));
      const brunel = createCharacter(byName('I. K. Brunel'), map);
      for (const tile of brunel.route) expect(tile.y).toBeGreaterThan(map.height - 4);
      expect(brunel.route.some((tile) => isNear(tile, map.spawn))).toBe(true);
    }
  });
});

describe('updateCharacter', () => {
  it('walks the loop and comes back round to where it started', () => {
    const character = createCharacter(SQUARE, MAP);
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
    const character = createCharacter(SQUARE, MAP);
    const allowed = new Set(SQUARE_TILES.map((t) => `${t.x},${t.y}`));
    for (let i = 0; i < 2000; i++) {
      updateCharacter(character, FAR, 1 / 30);
      expect(character.walking).toBe(true);
      expect(allowed.has(`${Math.floor(character.x)},${Math.floor(character.y)}`)).toBe(true);
    }
  });

  it('speaks while the player is near, and falls silent once they leave', () => {
    const character = createCharacter(SQUARE, MAP);
    for (let t = 0; t < VOICE_FADE * 2; t += 1 / 60) updateCharacter(character, character, 1 / 60);
    expect(character.voice).toBe(1);
    for (let t = 0; t < VOICE_FADE * 2; t += 1 / 60) updateCharacter(character, FAR, 1 / 60);
    expect(character.voice).toBe(0);
  });

  it('stays silent while the player is out of range', () => {
    const character = createCharacter(SQUARE, MAP);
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
