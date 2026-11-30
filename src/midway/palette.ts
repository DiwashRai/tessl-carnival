import { theme } from '../carnival';

const { colors } = theme;

/**
 * The midway map's daytime palette. Tent reds, creams and golds come from the
 * carnival theme; the sky, snow, ice paths and other scenery shades only the map
 * uses live here.
 */
export const palette = {
  // Under the ice: lit water just below it, darkening towards the horizon.
  skyHigh: '#16384f',
  sky: '#0a1e30',
  iceCeiling: colors.frostGlow,
  iceCeilingTop: colors.text,
  iceCrack: '#7dbbd6',
  skaterShadow: '#0c2233',
  haze: '#8794a8',

  snow: '#e8eef5',
  snowDark: '#cdd8e6',
  snowEdge: '#b9c7d8',
  snowLight: '#f6f9fc',
  ice: '#c9d6e2',
  iceShade: '#a9bacb',
  snowbank: '#e4ebf3',
  snowbankDark: '#c3d0e0',
  snowbankLight: '#fbfdff',
  hedge: '#6f9a2c',
  hedgeDark: '#5a8122',
  hedgeLight: '#86b236',
  shadow: 'rgba(40, 70, 120, 0.22)',

  red: colors.stripeA,
  redShade: '#b8283a',
  cream: colors.stripeB,
  creamShade: '#e3d9c2',
  gold: colors.accent,
  goldShade: '#e0a91c',
  blue: '#2b8ccc',
  blueShade: '#1f6aa0',
  sky2: colors.water,
  pink: '#f59ac0',
  pinkShade: '#e076a4',
  purple: '#c084fc',
  wood: colors.wood,
  woodDark: '#6b4429',
  woodLight: '#b7834f',
  board: '#c8955b',
  woodWeathered: '#7a6656',
  roofSnow: '#f7fbff',
  snowShade: '#d3e1f0',
  ghostGlow: '#bfeafc',
  lamplight: '#ffd27a',
  metal: '#e9e4f2',
  metalShade: '#b9b0cc',
  ink: colors.background,
  opening: '#4a2a28',
  closed: '#a99cc4',
  closedShade: '#8a7daa',
  white: '#ffffff',

  skins: ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#ffdbac'],
  hairs: ['#3b2219', '#1b1035', '#a55728', '#e6c35c', '#6b4429'],
  shirts: [colors.water, '#7bd389', '#b48ee0', colors.danger, '#2b8ccc', colors.stripeB],
  pants: ['#2d3a6b', '#3b2a4f', '#5a4a3a'],
  // Fairy lights: mostly warm white and amber, with the odd coloured bulb.
  lights: [
    '#fff1c9',
    '#ffb347',
    '#fff1c9',
    colors.stripeA,
    '#ffb347',
    '#fff1c9',
    '#ffb347',
    '#7fd4ff',
    '#fff1c9',
    '#ffb347',
    '#9be38a',
  ],
  balloons: [colors.stripeA, colors.accent, '#2b8ccc', colors.water, '#f59ac0'],
  /** Paper lanterns drifting up into the sky: amber and red. */
  lanterns: ['#f5a83a', '#f08a24', '#e0452f', colors.stripeA],
  lanternCap: '#4a2a28',
  lanternLight: 'rgba(255, 236, 170, 0.75)',
  lanternGlow: 'rgba(255, 190, 90, 0.18)',
  snowflake: 'rgba(255, 255, 255, 0.85)',
} as const;
