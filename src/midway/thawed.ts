/**
 * The Thawed: people the ice preserved, who walk the midway on set loops and
 * speak to the player when they come close. Every character lives here, so
 * adding one is a new entry in THAWED and nothing else.
 *
 * Design reference: thawed-kit/THEME.md and thawed-kit/cast/*.svg.
 */

import { theme } from '../carnival';
import type { Point } from './world';

/**
 * The signature features a character can wear, so they read at sprite size.
 * `carried-head` takes the head off the shoulders and puts it under an arm.
 */
export type Feature =
  | 'beard'
  | 'cravat'
  | 'book'
  | 'veil'
  | 'lace-collar'
  | 'crown'
  | 'frown'
  | 'gown'
  | 'carried-head'
  | 'french-hood';

export interface ThawedLook {
  hair: string;
  /** The coat, bodice or dress. A gown uses it for the skirt too. */
  coat: string;
  legs: string;
  features: readonly Feature[];
}

export interface ThawedCharacter {
  name: string;
  /** What they say when the player is near. */
  line: string;
  look: ThawedLook;
  /**
   * The corners of the loop they walk, in tiles, in walking order. They walk
   * tile by tile from each corner to the next and back round to the first.
   * Every tile on the way must be walkable on any midway, however many games
   * it has: the cross path at y 6 to 7 and the avenue at x 11 to 12, down to
   * y 14, always are.
   */
  path: readonly Point[];
}

const { colors } = theme;

export const THAWED: readonly ThawedCharacter[] = [
  {
    name: 'Charles Dickens',
    line: 'It was the best of rides, it was the worst of rides.',
    look: {
      hair: '#8e8a9c',
      coat: '#4b4468',
      legs: '#5c6b80',
      features: ['beard', 'cravat', 'book'],
    },
    path: [
      { x: 2, y: 6 },
      { x: 9, y: 6 },
      { x: 9, y: 7 },
      { x: 2, y: 7 },
    ],
  },
  {
    name: 'Queen Victoria',
    line: 'We are not amused.',
    look: {
      hair: '#6b5a4a',
      coat: '#4b4468',
      legs: '#4b4468',
      features: ['gown', 'lace-collar', 'veil', 'crown', 'frown'],
    },
    path: [
      { x: 14, y: 7 },
      { x: 14, y: 6 },
      { x: 21, y: 6 },
      { x: 21, y: 7 },
    ],
  },
  {
    name: 'Anne Boleyn',
    line: "Has anyone seen Henry? I'd like a word.",
    look: {
      hair: colors.chaletWood,
      coat: '#2f6b4f',
      legs: '#2f6b4f',
      features: ['gown', 'carried-head', 'french-hood'],
    },
    path: [
      { x: 12, y: 14 },
      { x: 12, y: 9 },
      { x: 11, y: 9 },
      { x: 11, y: 14 },
    ],
  },
];
