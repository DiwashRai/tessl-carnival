/**
 * The Thawed: people the ice preserved, who walk the midway on set loops and
 * speak to the player when they come close. Every character lives here, so
 * adding one is a new entry in THAWED and nothing else.
 *
 * Design reference: thawed-kit/THEME.md and thawed-kit/cast/*.svg.
 */

import { theme } from '../carnival';
import type { MidwayMap, Point } from './world';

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
  | 'french-hood'
  | 'curled-wig'
  | 'apple'
  | 'cap'
  | 'apron'
  | 'lamp'
  | 'tall-hat'
  | 'pointed-beard'
  | 'cloak'
  | 'sparkler'
  | 'stovepipe-hat'
  | 'sideburns'
  | 'frock-coat';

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
   * y 14, always are. A loop that depends on the map, such as one by the gate
   * or beside a particular booth, is a function of the map instead.
   */
  path: readonly Point[] | ((map: MidwayMap) => readonly Point[]);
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
  {
    name: 'Isaac Newton',
    line: 'Every time. Every single time.',
    look: {
      hair: colors.text,
      coat: '#8c4a3a',
      legs: '#5c6b80',
      features: ['curled-wig', 'apple'],
    },
    // Along the front of the wagons, then up and down beside the first booths.
    path: [
      { x: 1, y: 8 },
      { x: 7, y: 8 },
      { x: 7, y: 14 },
      { x: 7, y: 8 },
    ],
  },
  {
    name: 'Florence Nightingale',
    line: "Unlucky. Sit down, you'll be right as rain.",
    look: {
      hair: '#6b5a4a',
      coat: '#4a5a78',
      legs: '#4a5a78',
      features: ['gown', 'apron', 'cap', 'lamp'],
    },
    // Her rounds behind the booths on the right, before the chalet.
    path: [
      { x: 17, y: 8 },
      { x: 17, y: 12 },
      { x: 16, y: 12 },
      { x: 16, y: 8 },
    ],
  },
  {
    name: 'Guy Fawkes',
    line: 'Nothing to see here. Mind the barrels.',
    look: {
      hair: colors.chaletWood,
      coat: '#7a5638',
      legs: '#5c6b80',
      features: ['cloak', 'pointed-beard', 'tall-hat', 'sparkler'],
    },
    // On the avenue in front of The Powder Keg, or at the head of the avenue
    // when there's no such booth.
    path: (map) => {
      const keg = map.booths.find((booth) => booth.gameId === 'powder-keg');
      if (!keg) {
        return [
          { x: 10, y: 6 },
          { x: 13, y: 6 },
          { x: 13, y: 7 },
          { x: 10, y: 7 },
        ];
      }
      const x = map.avenueX;
      return [
        { x: x + 1, y: keg.y + keg.h },
        { x: x + 1, y: keg.y - 1 },
        { x, y: keg.y - 1 },
        { x, y: keg.y + keg.h },
      ];
    },
  },
  {
    name: 'I. K. Brunel',
    line: 'Mind the gap. I built the gap.',
    look: {
      hair: colors.chaletWood,
      coat: colors.darkWood,
      legs: colors.darkWood,
      features: ['frock-coat', 'sideburns', 'stovepipe-hat'],
    },
    // Greeting arrivals just inside the arch, between the ticket booth and
    // where the player starts.
    path: (map) => {
      const x = map.avenueX;
      const y = map.height - 3;
      return [
        { x: x - 1, y },
        { x: x + 2, y },
        { x: x + 2, y: y + 1 },
        { x: x - 1, y: y + 1 },
      ];
    },
  },
];
