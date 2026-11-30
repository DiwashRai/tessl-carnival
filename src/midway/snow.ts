/**
 * Snow falling over the midway, in screen space. Plain functions with no
 * canvas or DOM, so Vitest can run them. The flakes are made once and a frame
 * only reads them, so snowing allocates nothing.
 */

/** How many flakes fall over the view, whatever its size. */
export const FLAKES = 140;
/** How far the snow shifts for each pixel the camera moves. */
export const SNOW_PARALLAX = 0.25;
/** Pixels past each edge of the view a flake wraps round from, so none pop in. */
const MARGIN = 8;

export interface Flake {
  /** Where the flake starts across and down the view, from 0 to 1. */
  x: number;
  y: number;
  /** Radius in CSS pixels. */
  size: number;
  /** Fall speed in CSS pixels a second. */
  speed: number;
  /** How far it sways side to side, in CSS pixels. */
  sway: number;
  phase: number;
}

export function createSnow(random: () => number, count = FLAKES): Flake[] {
  return Array.from({ length: count }, () => ({
    x: random(),
    y: random(),
    size: 0.8 + random() * 1.6,
    speed: 14 + random() * 22,
    sway: 4 + random() * 10,
    phase: random() * Math.PI * 2,
  }));
}

const wrap = (value: number, size: number) =>
  ((((value + MARGIN) % (size + MARGIN * 2)) + size + MARGIN * 2) % (size + MARGIN * 2)) - MARGIN;

/**
 * Where a flake is on screen at time `t`, in CSS pixels, for a view `w` by `h`
 * and a camera at `cameraX`, `cameraY` CSS pixels. Writes into `out` and
 * returns it, so drawing a frame allocates nothing. Pass a fixed `t` to keep
 * the snow still.
 */
export function placeFlake(
  flake: Flake,
  t: number,
  w: number,
  h: number,
  cameraX: number,
  cameraY: number,
  out: { x: number; y: number },
): { x: number; y: number } {
  const x = flake.x * w + Math.sin(t * 0.7 + flake.phase) * flake.sway - cameraX * SNOW_PARALLAX;
  const y = flake.y * h + t * flake.speed - cameraY * SNOW_PARALLAX;
  out.x = wrap(x, w);
  out.y = wrap(y, h);
  return out;
}
