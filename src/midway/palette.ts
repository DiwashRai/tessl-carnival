import { theme } from '../carnival';

const { colors } = theme;

/**
 * The midway map's daytime palette. Tent reds, creams and golds, the lakebed,
 * chalet wood and frost come from the carnival theme; the sky, ice paths and
 * other scenery shades only the map uses live here.
 */
export const palette = {
  // Under the ice: lit water just below it, darkening towards the horizon.
  skyHigh: '#16384f',
  sky: '#0a1e30',
  iceCeiling: colors.frostGlow,
  iceCeilingTop: colors.text,
  iceCrack: '#7dbbd6',
  skaterShadow: '#0c2233',

  // The frozen lakebed the fair stands on, with lighter ice trodden into paths.
  lakebed: colors.lakebed,
  lakebedDark: '#173c54',
  lakebedHaze: '#3b6a86',
  icePath: '#4f88a8',
  icePathEdge: '#3a7091',
  icePathCrack: '#2c5f80',
  snowbank: '#cfe3ee',
  snowbankDark: '#a3c2d4',
  snowbankLight: colors.text,
  hedge: '#6f9a2c',
  hedgeDark: '#5a8122',
  hedgeLight: '#86b236',
  shadow: 'rgba(40, 70, 120, 0.22)',

  red: colors.stripeA,
  fuse: colors.danger,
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
  chaletWood: colors.chaletWood,
  chaletWoodShade: '#3a2920',
  darkWood: colors.darkWood,
  frost: colors.frostGlow,
  frostShade: '#6aa6c2',
  woodDark: '#6b4429',
  woodLight: '#b7834f',
  board: '#c8955b',
  woodWeathered: '#7a6656',
  roofSnow: '#f7fbff',
  snowShade: '#d3e1f0',
  ghostGlow: '#bfeafc',
  lamplight: '#ffd27a',
  /** The inside of a booth's window, warm in lantern light. */
  windowLit: '#8c5a2e',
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
