import { canvasFont, recordScore, theme, type CarnivalGame } from '../../carnival';

const { width: WIDTH, height: HEIGHT } = theme.canvas;

export const TANK_SIZE = 15;
export const SHOT_SPEED = 700;
export const CANNON = { x: WIDTH / 2, y: HEIGHT - 30 } as const;
const RAILS = [
  { y: 110, speed: 180, radius: 22 },
  { y: 200, speed: -120, radius: 28 },
  { y: 290, speed: 60, radius: 34 },
];
const TARGETS_PER_RAIL = 3;
export const LINE = 'I see no targets.';

const NELSON = { x: 540, y: 400 } as const;
/** Top of the frozen ground, below the bottom rail. */
const GROUND_Y = 345;

export interface Target {
  x: number;
  y: number;
  radius: number;
  /** Pixels per second; negative moves left. */
  speed: number;
}

export interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Splash {
  x: number;
  y: number;
  age: number;
}

export interface WaterCannonState {
  targets: Target[];
  shots: Shot[];
  splashes: Splash[];
  tank: number;
  score: number;
  phase: 'playing' | 'over';
}

export function createState(): WaterCannonState {
  const spacing = WIDTH / TARGETS_PER_RAIL;
  const targets = RAILS.flatMap((rail) =>
    Array.from({ length: TARGETS_PER_RAIL }, (_, i) => ({
      x: spacing * i + spacing / 2,
      y: rail.y,
      radius: rail.radius,
      speed: rail.speed,
    })),
  );
  return { targets, shots: [], splashes: [], tank: TANK_SIZE, score: 0, phase: 'playing' };
}

/** Faster targets are worth more: 10 points per 60 px/s, rounded up. */
export function scoreForHit(target: Target): number {
  return 10 * Math.ceil(Math.abs(target.speed) / 60);
}

export function isHit(shot: Shot, target: Target): boolean {
  return Math.hypot(shot.x - target.x, shot.y - target.y) <= target.radius;
}

/** Fires one snowball towards the aim point. Returns false if nothing fired. */
export function fire(state: WaterCannonState, aimX: number, aimY: number): boolean {
  if (state.phase !== 'playing' || state.tank === 0) return false;
  const dx = aimX - CANNON.x;
  const dy = Math.min(aimY - CANNON.y, -1);
  const length = Math.hypot(dx, dy);
  state.shots.push({
    x: CANNON.x,
    y: CANNON.y,
    vx: (dx / length) * SHOT_SPEED,
    vy: (dy / length) * SHOT_SPEED,
  });
  state.tank -= 1;
  return true;
}

/** Advances the game by `dt` seconds. */
export function step(state: WaterCannonState, dt: number): void {
  for (const target of state.targets) {
    target.x += target.speed * dt;
    if (target.x > WIDTH + target.radius) target.x = -target.radius;
    if (target.x < -target.radius) target.x = WIDTH + target.radius;
  }

  const remaining: Shot[] = [];
  for (const shot of state.shots) {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    const target = state.targets.find((t) => isHit(shot, t));
    if (target) {
      state.score += scoreForHit(target);
      state.splashes.push({ x: target.x, y: target.y, age: 0 });
      // Send the snowed-on target back to the start of its rail.
      target.x = target.speed > 0 ? -target.radius : WIDTH + target.radius;
    } else if (shot.y > -10 && shot.x > -10 && shot.x < WIDTH + 10) {
      remaining.push(shot);
    }
  }
  state.shots = remaining;

  for (const splash of state.splashes) splash.age += dt;
  state.splashes = state.splashes.filter((s) => s.age < 0.4);

  if (state.tank === 0 && state.shots.length === 0) state.phase = 'over';
}

function drawNelson(ctx: CanvasRenderingContext2D) {
  const { colors } = theme;
  const { x, y } = NELSON;

  // Legs and naval coat.
  ctx.fillStyle = colors.text;
  ctx.fillRect(x - 10, y + 44, 8, 24);
  ctx.fillRect(x + 2, y + 44, 8, 24);
  ctx.fillStyle = colors.surface;
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 10);
  ctx.lineTo(x + 18, y - 10);
  ctx.lineTo(x + 24, y + 48);
  ctx.lineTo(x - 24, y + 48);
  ctx.closePath();
  ctx.fill();

  // Gold buttons and epaulettes, with snow on the shoulders.
  ctx.fillStyle = colors.accent;
  for (const dy of [4, 16, 28]) {
    ctx.beginPath();
    ctx.arc(x, y + dy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(x - 24, y - 12, 12, 5);
  ctx.fillRect(x + 12, y - 12, 12, 5);
  ctx.fillStyle = colors.text;
  for (const dx of [-17, 17]) {
    ctx.beginPath();
    ctx.ellipse(x + dx, y - 13, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Frost-pale face with pale eyes.
  const headY = y - 26;
  ctx.fillStyle = colors.frostSkin;
  ctx.beginPath();
  ctx.arc(x, headY, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colors.background;
  for (const dx of [-5, 5]) {
    ctx.beginPath();
    ctx.arc(x + dx, headY - 1, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bicorne hat, worn side to side.
  ctx.fillStyle = colors.darkWood;
  ctx.beginPath();
  ctx.ellipse(x, headY - 13, 26, 10, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colors.accent;
  ctx.fillRect(x - 2, headY - 21, 4, 8);

  // Telescope, raised towards the targets.
  ctx.save();
  ctx.translate(x - 5, headY - 1);
  ctx.rotate(-2.5);
  ctx.fillStyle = colors.accent;
  ctx.fillRect(0, -3, 22, 6);
  ctx.fillStyle = colors.wood;
  ctx.fillRect(18, -4, 16, 8);
  ctx.restore();
}

function drawBubble(ctx: CanvasRenderingContext2D) {
  const { colors } = theme;
  ctx.font = canvasFont('small');
  const width = ctx.measureText(LINE).width + 28;
  const left = NELSON.x + 34;
  const top = NELSON.y - 54;
  ctx.fillStyle = colors.surface;
  ctx.beginPath();
  ctx.roundRect(left, top, width, 36, theme.radius);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(left, top + 14);
  ctx.lineTo(left, top + 28);
  ctx.lineTo(left - 14, top + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = colors.text;
  ctx.textAlign = 'center';
  ctx.fillText(LINE, left + width / 2, top + 23);
}

function draw(
  ctx: CanvasRenderingContext2D,
  state: WaterCannonState,
  aim: { x: number; y: number },
) {
  const { colors } = theme;

  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Snow-capped chalet roof.
  ctx.fillStyle = colors.darkWood;
  ctx.fillRect(0, 0, WIDTH, 40);
  ctx.fillStyle = colors.text;
  ctx.fillRect(0, 0, WIDTH, 12);
  for (let x = 0; x <= WIDTH; x += 50) {
    ctx.beginPath();
    ctx.arc(x, 12, 9, 0, Math.PI);
    ctx.fill();
  }

  // Frozen lakebed under the cannon.
  ctx.fillStyle = colors.lakebed;
  ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);

  for (const rail of RAILS) {
    ctx.fillStyle = colors.chaletWood;
    ctx.fillRect(0, rail.y + rail.radius + 4, WIDTH, 6);
  }

  for (const target of state.targets) {
    ctx.fillStyle = colors.frostGlow;
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors.lakebed;
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors.accent;
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = colors.text;
  for (const shot of state.shots) {
    ctx.beginPath();
    ctx.arc(shot.x, shot.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Puffs of snow where a snowball lands.
  ctx.fillStyle = colors.text;
  for (const splash of state.splashes) {
    ctx.globalAlpha = 1 - splash.age / 0.4;
    const spread = 8 + splash.age * 80;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(
        splash.x + Math.cos(angle) * spread,
        splash.y + Math.sin(angle) * spread,
        4,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  drawNelson(ctx);
  drawBubble(ctx);

  // Cannon, pointing at the aim.
  const angle = Math.atan2(Math.min(aim.y - CANNON.y, -1), aim.x - CANNON.x);
  ctx.save();
  ctx.translate(CANNON.x, CANNON.y);
  ctx.rotate(angle);
  ctx.fillStyle = colors.darkWood;
  ctx.fillRect(0, -8, 46, 16);
  ctx.fillStyle = colors.text;
  ctx.fillRect(40, -9, 6, 18);
  ctx.restore();
  ctx.fillStyle = colors.surface;
  ctx.beginPath();
  ctx.arc(CANNON.x, CANNON.y, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = colors.text;
  ctx.font = canvasFont('body', 'bold');
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${state.score}`, 16, HEIGHT - 20);
  ctx.textAlign = 'right';
  ctx.fillText(`Snowballs ${state.tank}/${TANK_SIZE}`, WIDTH - 16, HEIGHT - 20);

  if (state.phase === 'over') {
    ctx.fillStyle = colors.background;
    ctx.globalAlpha = 0.8;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.accent;
    ctx.font = canvasFont('title', 'bold');
    ctx.fillText(`Out of snowballs! You scored ${state.score}`, WIDTH / 2, HEIGHT / 2);
    ctx.fillStyle = colors.text;
    ctx.font = canvasFont('body');
    ctx.fillText('Click to play again', WIDTH / 2, HEIGHT / 2 + 40);
  }
}

export const waterCannon: CarnivalGame = {
  id: 'water-cannon',
  name: "Nelson's Snowball Cannon",
  description: 'Pelt the targets with snowballs before you run out. Faster targets score more.',

  start(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    let state = createState();
    let scoreRecorded = false;
    const aim = { x: WIDTH / 2, y: 0 };

    const toCanvas = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * WIDTH,
        y: ((event.clientY - rect.top) / rect.height) * HEIGHT,
      };
    };
    const onMove = (event: PointerEvent) => Object.assign(aim, toCanvas(event));
    const onDown = (event: PointerEvent) => {
      Object.assign(aim, toCanvas(event));
      if (state.phase === 'over') {
        state = createState();
        scoreRecorded = false;
      } else {
        fire(state, aim.x, aim.y);
      }
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);

    let frame = 0;
    let last = performance.now();
    const loop = (time: number) => {
      // Cap the step so a background tab doesn't teleport everything.
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      step(state, dt);
      if (state.phase === 'over' && !scoreRecorded) {
        recordScore(waterCannon.id, state.score);
        scoreRecorded = true;
      }
      draw(ctx, state, aim);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
    };
  },
};

export default waterCannon;
