import { canvasFont, recordScore, theme, type CarnivalGame } from '../../carnival';

const { width: WIDTH, height: HEIGHT } = theme.canvas;

export const ROUNDS = 3;
export const MIN_BURN_TIME = 3;
export const MAX_BURN_TIME = 8;
/** A round scores the fraction of the fuse burned times this, rounded down. */
export const MAX_ROUND_SCORE = 100;
export const LINE = 'Nothing to see here. Mind the barrels.';

const FUSE = { startX: 80, endX: 470, y: 330 } as const;
const BARREL = { x: 520, y: 330, width: 100, height: 120 } as const;
const GUY = { x: 660, y: 380 } as const;
/** Centre of the prompts, clear of Guy's speech bubble. */
const TEXT_X = 280;

/** Seconds the fuse takes to reach the barrel, between 3 and 8. */
export function randomBurnTime(random: () => number = Math.random): number {
  return MIN_BURN_TIME + random() * (MAX_BURN_TIME - MIN_BURN_TIME);
}

export interface PowderKegState {
  /** Picks each round's burn time. Tests pass a fixed one. */
  pickBurnTime: () => number;
  /** Seconds this round's fuse takes to reach the barrel. */
  burnTime: number;
  /** Seconds this round's fuse has been burning. */
  elapsed: number;
  /** The score of every finished round, in order. */
  rounds: number[];
  /** `burning` while the fuse burns, `stopped` between rounds, `over` after the last round. */
  phase: 'burning' | 'stopped' | 'over';
  /** Whether the last finished round reached the barrel. */
  exploded: boolean;
}

export function createState(pickBurnTime: () => number = randomBurnTime): PowderKegState {
  return {
    pickBurnTime,
    burnTime: pickBurnTime(),
    elapsed: 0,
    rounds: [],
    phase: 'burning',
    exploded: false,
  };
}

/** How far the spark has burned along the fuse, from 0 to 1 at the barrel. */
export function progress(state: PowderKegState): number {
  return Math.min(state.elapsed / state.burnTime, 1);
}

/**
 * Scores a spark stopped at `fraction` of the way along the fuse: the closer to
 * the barrel, the higher, up to 99. Reaching the barrel scores zero.
 */
export function scoreForStop(fraction: number): number {
  if (fraction >= 1) return 0;
  return Math.floor(Math.max(fraction, 0) * MAX_ROUND_SCORE);
}

/** The game's score: the best of the rounds played. */
export function bestRound(state: PowderKegState): number {
  return state.rounds.length === 0 ? 0 : Math.max(...state.rounds);
}

function endRound(state: PowderKegState, score: number, exploded: boolean) {
  state.rounds.push(score);
  state.exploded = exploded;
  state.phase = state.rounds.length >= ROUNDS ? 'over' : 'stopped';
}

/** Advances the fuse by `dt` seconds. */
export function step(state: PowderKegState, dt: number): void {
  if (state.phase !== 'burning') return;
  state.elapsed += dt;
  if (state.elapsed >= state.burnTime) {
    state.elapsed = state.burnTime;
    endRound(state, 0, true);
  }
}

/**
 * The action key. Stops the fuse while it burns, lights the next fuse between
 * rounds, and starts a new game once the last round is over.
 */
export function press(state: PowderKegState): PowderKegState {
  if (state.phase === 'burning') {
    endRound(state, scoreForStop(progress(state)), false);
  } else if (state.phase === 'stopped') {
    state.burnTime = state.pickBurnTime();
    state.elapsed = 0;
    state.exploded = false;
    state.phase = 'burning';
  } else {
    return createState(state.pickBurnTime);
  }
  return state;
}

function drawBarrel(ctx: CanvasRenderingContext2D) {
  const { colors } = theme;
  const left = BARREL.x;
  const top = BARREL.y - BARREL.height / 2;
  ctx.fillStyle = colors.wood;
  ctx.beginPath();
  ctx.roundRect(left, top, BARREL.width, BARREL.height, 24);
  ctx.fill();
  ctx.strokeStyle = colors.surface;
  ctx.lineWidth = 6;
  for (const y of [top + 28, top + BARREL.height - 28]) {
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(left + BARREL.width, y);
    ctx.stroke();
  }
  ctx.fillStyle = colors.stripeB;
  ctx.font = canvasFont('body', 'bold');
  ctx.textAlign = 'center';
  ctx.fillText('XXX', left + BARREL.width / 2, BARREL.y + 6);
}

function drawGuy(ctx: CanvasRenderingContext2D) {
  const { colors } = theme;
  const { x, y } = GUY;

  // Legs and cloak.
  ctx.fillStyle = colors.muted;
  ctx.fillRect(x - 14, y + 30, 10, 40);
  ctx.fillRect(x + 4, y + 30, 10, 40);
  ctx.fillStyle = colors.wood;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 40);
  ctx.quadraticCurveTo(x, y - 56, x + 30, y - 40);
  ctx.lineTo(x + 44, y + 36);
  ctx.lineTo(x - 44, y + 36);
  ctx.closePath();
  ctx.fill();

  // Snow on the shoulders.
  ctx.fillStyle = colors.stripeB;
  for (const dx of [-26, 26]) {
    ctx.beginPath();
    ctx.ellipse(x + dx, y - 42, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Frost-pale face.
  const headY = y - 76;
  ctx.fillStyle = colors.water;
  ctx.beginPath();
  ctx.arc(x, headY, 28, 0, Math.PI * 2);
  ctx.fill();

  // Eyes, moustache and pointed beard.
  ctx.fillStyle = colors.stripeB;
  for (const dx of [-11, 11]) {
    ctx.beginPath();
    ctx.arc(x + dx, headY - 2, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = colors.background;
  for (const dx of [-11, 11]) {
    ctx.beginPath();
    ctx.arc(x + dx, headY - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = colors.background;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 14, headY + 14);
  ctx.quadraticCurveTo(x, headY + 6, x + 14, headY + 14);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = colors.background;
  ctx.beginPath();
  ctx.moveTo(x - 8, headY + 18);
  ctx.lineTo(x + 8, headY + 18);
  ctx.lineTo(x, headY + 40);
  ctx.closePath();
  ctx.fill();

  // Tall hat with a wide brim.
  ctx.fillStyle = colors.muted;
  ctx.beginPath();
  ctx.moveTo(x - 16, headY - 70);
  ctx.lineTo(x + 16, headY - 70);
  ctx.lineTo(x + 24, headY - 26);
  ctx.lineTo(x - 24, headY - 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 46, headY - 30, 92, 9);
}

function drawBubble(ctx: CanvasRenderingContext2D) {
  const { colors } = theme;
  ctx.font = canvasFont('small');
  const width = ctx.measureText(LINE).width + 28;
  const right = WIDTH - 16;
  const top = 64;
  ctx.fillStyle = colors.surface;
  ctx.beginPath();
  ctx.roundRect(right - width, top, width, 36, theme.radius);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(GUY.x - 6, top + 36);
  ctx.lineTo(GUY.x + 10, top + 36);
  ctx.lineTo(GUY.x, top + 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = colors.text;
  ctx.textAlign = 'center';
  ctx.fillText(LINE, right - width / 2, top + 23);
}

function draw(ctx: CanvasRenderingContext2D, state: PowderKegState) {
  const { colors } = theme;

  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Booth awning.
  const stripe = WIDTH / 16;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? colors.stripeA : colors.stripeB;
    ctx.fillRect(i * stripe, 0, stripe, 40);
  }

  // Floorboards.
  ctx.fillStyle = colors.surface;
  ctx.fillRect(0, BARREL.y + BARREL.height / 2, WIDTH, HEIGHT);

  // The fuse: burned part dark, the rest still to go.
  const sparkX = FUSE.startX + (FUSE.endX - FUSE.startX) * progress(state);
  ctx.lineWidth = 5;
  ctx.strokeStyle = colors.surface;
  ctx.beginPath();
  ctx.moveTo(FUSE.startX, FUSE.y);
  ctx.lineTo(sparkX, FUSE.y);
  ctx.stroke();
  ctx.strokeStyle = colors.muted;
  ctx.beginPath();
  ctx.moveTo(sparkX, FUSE.y);
  ctx.lineTo(BARREL.x, FUSE.y);
  ctx.stroke();

  drawBarrel(ctx);
  drawGuy(ctx);
  drawBubble(ctx);

  if (state.exploded) {
    ctx.fillStyle = colors.danger;
    ctx.beginPath();
    ctx.arc(BARREL.x + BARREL.width / 2, BARREL.y, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors.accent;
    ctx.beginPath();
    ctx.arc(BARREL.x + BARREL.width / 2, BARREL.y, 55, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = state.phase === 'burning' ? colors.accent : colors.muted;
    ctx.beginPath();
    ctx.arc(sparkX, FUSE.y, 9, 0, Math.PI * 2);
    ctx.fill();
    if (state.phase === 'burning') {
      ctx.fillStyle = colors.danger;
      ctx.beginPath();
      ctx.arc(sparkX, FUSE.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Round scores.
  ctx.fillStyle = colors.text;
  ctx.font = canvasFont('body', 'bold');
  ctx.textAlign = 'left';
  const shown = Array.from({ length: ROUNDS }, (_, i) => state.rounds[i] ?? '-');
  ctx.fillText(`Rounds ${shown.join('  ')}`, 16, HEIGHT - 20);
  ctx.textAlign = 'right';
  ctx.fillText(`Best ${bestRound(state)}`, WIDTH - 16, HEIGHT - 20);

  ctx.textAlign = 'center';
  ctx.font = canvasFont('body');
  if (state.phase === 'burning') {
    ctx.fillText('Press Space to stop the fuse', TEXT_X, 180);
  } else if (state.phase === 'stopped') {
    const last = state.rounds[state.rounds.length - 1];
    ctx.fillStyle = state.exploded ? colors.danger : colors.accent;
    ctx.font = canvasFont('title', 'bold');
    ctx.fillText(state.exploded ? 'Boom! 0 points' : `${last} points`, TEXT_X, 140);
    ctx.fillStyle = colors.text;
    ctx.font = canvasFont('body');
    ctx.fillText('Press Space to light the next fuse', TEXT_X, 180);
  } else {
    ctx.fillStyle = colors.background;
    ctx.globalAlpha = 0.8;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
    ctx.fillStyle = colors.accent;
    ctx.font = canvasFont('title', 'bold');
    ctx.fillText(`Best round: ${bestRound(state)}`, WIDTH / 2, HEIGHT / 2);
    ctx.fillStyle = colors.text;
    ctx.font = canvasFont('body');
    ctx.fillText('Press Space to play again', WIDTH / 2, HEIGHT / 2 + 40);
  }
}

const ACTION_KEYS = new Set(['Space', 'Enter']);

export const powderKeg: CarnivalGame = {
  id: 'powder-keg',
  name: 'The Powder Keg',
  description: 'Stop the fuse as late as you dare. Reach the barrel and you score nothing.',

  start(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    let state = createState();
    let scoreRecorded = false;

    const act = () => {
      state = press(state);
      if (state.phase !== 'over') scoreRecorded = false;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!ACTION_KEYS.has(event.code) || event.repeat) return;
      event.preventDefault();
      act();
    };
    window.addEventListener('keydown', onKeyDown);
    canvas.addEventListener('pointerdown', act);

    let frame = 0;
    let last = performance.now();
    const loop = (time: number) => {
      // Cap the step so a background tab doesn't burn the fuse in one go.
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      step(state, dt);
      if (state.phase === 'over' && !scoreRecorded) {
        recordScore(powderKeg.id, bestRound(state));
        scoreRecorded = true;
      }
      draw(ctx, state);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('pointerdown', act);
    };
  },
};

export default powderKeg;
