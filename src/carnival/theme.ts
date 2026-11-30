/**
 * The carnival's colours, fonts and sizes. Games draw with these rather than
 * their own values, so every booth on the midway looks like it belongs.
 */
export const theme = {
  colors: {
    // The Fair Beneath the Ice palette (thawed-kit/THEME.md).
    background: '#071521', // Deep water
    surface: '#0e2638', // Panel
    text: '#e6f4fa', // Snow white
    muted: '#bfe6f5', // Pale text
    accent: '#f2b45a', // Lantern
    danger: '#c9553f', // Warning red
    stripeA: '#c8303f',
    stripeB: '#f7f2e6',
    water: '#9fd8f0', // Frost glow
    wood: '#7b5a40',
    lakebed: '#1e4a66', // Lakebed ice
    frostGlow: '#9fd8f0',
    chaletWood: '#4a3428',
    darkWood: '#2b1d17',
    frostSkin: '#b9d6cc', // Frost-pale skin
  },
  font: {
    family: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif',
    small: 14,
    body: 18,
    title: 32,
  },
  radius: 12,
  canvas: {
    width: 800,
    height: 500,
  },
} as const;

/** Canvas font string, e.g. canvasFont('title') → 'bold 32px "Trebuchet MS", …'. */
export function canvasFont(size: 'small' | 'body' | 'title', weight: 'normal' | 'bold' = 'normal') {
  return `${weight} ${theme.font[size]}px ${theme.font.family}`;
}

/** Exposes the theme to CSS as custom properties, e.g. --color-accent. */
export function applyTheme(root: HTMLElement = document.documentElement) {
  for (const [name, value] of Object.entries(theme.colors)) {
    root.style.setProperty(`--color-${name}`, value);
  }
  root.style.setProperty('--font-family', theme.font.family);
  root.style.setProperty('--radius', `${theme.radius}px`);
}
