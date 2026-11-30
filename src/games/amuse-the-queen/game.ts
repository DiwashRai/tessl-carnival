import { canvasFont, recordScore, theme, type CarnivalGame } from '../../carnival';

const { width: WIDTH, height: HEIGHT } = theme.canvas;

/** How long the mashing window lasts, in seconds. */
export const ROUND_SECONDS = 4;
/** Power one press adds. */
export const MASH_POWER = 42;
/** How fast power fades, per second: a burst early on is mostly gone by the end. */
export const DECAY_RATE = 0.5;
/** The height of the bell. Only a puck that reaches it rings the Queen. */
export const BELL_HEIGHT = 1000;
/** How long the puck takes to fly up the striker, in seconds. */
export const FLIGHT_SECONDS = 1.2;
/** A short pause after a round, so the last frantic presses don't start the next one. */
export const RESTART_DELAY = 1;

export interface AmuseTheQueenState {
  phase: 'ready' | 'mashing' | 'flying' | 'over';
  power: number;
  /** Seconds left in the mashing window. */
  timeLeft: number;
  /** Where the puck is now, from 0 to BELL_HEIGHT. */
  puck: number;
  /** The height the puck reaches, set when the window ends. */
  height: number;
  rang: boolean;
  /** Seconds since the puck stopped. */
  overTime: number;
  flightTime: number;
}

export function createState(): AmuseTheQueenState {
  return {
    phase: 'ready',
    power: 0,
    timeLeft: ROUND_SECONDS,
    puck: 0,
    height: 0,
    rang: false,
    overTime: 0,
    flightTime: 0,
  };
}

/** Only a fresh press of Space counts: holding it down (key auto-repeat) doesn't. */
export function isMashKey(event: { code: string; repeat: boolean }): boolean {
  return event.code === 'Space' && !event.repeat;
}

/** Power left after `dt` seconds without a press. */
export function decay(power: number, dt: number): number {
  return power * Math.exp(-DECAY_RATE * dt);
}

/** The height the puck reaches for a given power, capped at the bell. */
export function heightFor(power: number): number {
  return Math.min(BELL_HEIGHT, Math.round(power));
}

export function rings(height: number): boolean {
  return height >= BELL_HEIGHT;
}

/** The puck's height `t` seconds into its flight: fast off the pad, slowing at the top. */
export function puckHeight(height: number, t: number): number {
  const progress = Math.min(Math.max(t / FLIGHT_SECONDS, 0), 1);
  return height * (1 - (1 - progress) ** 3);
}

/** One press. The first press starts the window. Returns false if it didn't count. */
export function mash(state: AmuseTheQueenState): boolean {
  if (state.phase === 'ready') state.phase = 'mashing';
  if (state.phase !== 'mashing') return false;
  state.power += MASH_POWER;
  return true;
}

export function canRestart(state: AmuseTheQueenState): boolean {
  return state.phase === 'over' && state.overTime >= RESTART_DELAY;
}

/** Advances the game by `dt` seconds. */
export function step(state: AmuseTheQueenState, dt: number): void {
  if (state.phase === 'mashing') {
    state.power = decay(state.power, dt);
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft === 0) {
      state.height = heightFor(state.power);
      state.rang = rings(state.height);
      state.phase = 'flying';
    }
  } else if (state.phase === 'flying') {
    state.flightTime += dt;
    state.puck = puckHeight(state.height, state.flightTime);
    if (state.flightTime >= FLIGHT_SECONDS) {
      state.puck = state.height;
      state.phase = 'over';
    }
  } else if (state.phase === 'over') {
    state.overTime += dt;
  }
}

/** The round's score: the height the puck reached. */
export function scoreFor(state: AmuseTheQueenState): number {
  return state.height;
}

const TOWER = { x: WIDTH / 2, top: 150, bottom: HEIGHT - 50, width: 26 } as const;
const QUEEN = { x: WIDTH / 2, y: 82 } as const;
const BUTTON = { x: WIDTH - 170, y: HEIGHT - 110, width: 140, height: 56 } as const;

function puckY(height: number): number {
  return TOWER.bottom - (height / BELL_HEIGHT) * (TOWER.bottom - TOWER.top);
}

function drawQueen(ctx: CanvasRenderingContext2D, amused: boolean, shake: number) {
  const { colors } = theme;
  const x = QUEEN.x + shake;
  const y = QUEEN.y;

  // Veil, behind the head.
  ctx.fillStyle = colors.muted;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 22);
  ctx.quadraticCurveTo(x - 52, y + 20, x - 42, y + 52);
  ctx.lineTo(x + 42, y + 52);
  ctx.quadraticCurveTo(x + 52, y + 20, x + 30, y - 22);
  ctx.closePath();
  ctx.fill();

  // Dress and lace collar.
  ctx.fillStyle = colors.surface;
  ctx.fillRect(x - 38, y + 36, 76, 24);
  ctx.fillStyle = colors.stripeB;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(x + i * 10, y + 38, 6, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillRect(x - 34, y + 30, 68, 8);

  // Frost-pale face.
  ctx.fillStyle = colors.water;
  ctx.beginPath();
  ctx.ellipse(x, y, 24, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair parted in the middle.
  ctx.fillStyle = colors.wood;
  ctx.beginPath();
  ctx.ellipse(x, y - 18, 24, 12, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Small crown.
  ctx.fillStyle = colors.accent;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 26);
  ctx.lineTo(x - 12, y - 40);
  ctx.lineTo(x - 6, y - 32);
  ctx.lineTo(x, y - 44);
  ctx.lineTo(x + 6, y - 32);
  ctx.lineTo(x + 12, y - 40);
  ctx.lineTo(x + 12, y - 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = colors.stripeA;
  ctx.fillRect(x - 2, y - 32, 4, 4);

  // Pale eyes and brows, lowered when she isn't amused.
  ctx.fillStyle = colors.background;
  ctx.fillRect(x - 11, y - 4, 6, 4);
  ctx.fillRect(x + 5, y - 4, 6, 4);
  ctx.strokeStyle = colors.background;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (amused) {
    ctx.moveTo(x - 13, y - 12);
    ctx.lineTo(x - 4, y - 13);
    ctx.moveTo(x + 4, y - 13);
    ctx.lineTo(x + 13, y - 12);
  } else {
    ctx.moveTo(x - 13, y - 12);
    ctx.lineTo(x - 4, y - 8);
    ctx.moveTo(x + 4, y - 8);
    ctx.lineTo(x + 13, y - 12);
  }
  ctx.stroke();

  // The mouth: a royal frown, or, rarely, a smile.
  ctx.beginPath();
  if (amused) ctx.arc(x, y + 6, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  else ctx.arc(x, y + 18, 8, 1.2 * Math.PI, 1.8 * Math.PI);
  ctx.stroke();
}

function drawBubble(ctx: CanvasRenderingContext2D, text: string) {
  const { colors } = theme;
  ctx.font = canvasFont('body', 'bold');
  const width = ctx.measureText(text).width + 28;
  const x = QUEEN.x + 70;
  const y = QUEEN.y - 40;
  ctx.fillStyle = colors.stripeB;
  ctx.beginPath();
  ctx.roundRect(x, y, width, 40, theme.radius);
  ctx.moveTo(x + 4, y + 26);
  ctx.lineTo(x - 16, y + 42);
  ctx.lineTo(x + 20, y + 34);
  ctx.fill();
  ctx.fillStyle = colors.background;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 14, y + 26);
}

function draw(ctx: CanvasRenderingContext2D, state: AmuseTheQueenState, time: number) {
  const { colors } = theme;
  const celebrating = state.phase === 'over' && state.rang;
  const flash = celebrating && Math.floor(time * 6) % 2 === 0;

  ctx.fillStyle = flash ? colors.surface : colors.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // The booth's floor and the striker's frame.
  ctx.fillStyle = colors.wood;
  ctx.fillRect(0, TOWER.bottom, WIDTH, HEIGHT - TOWER.bottom);
  ctx.fillRect(TOWER.x - TOWER.width / 2 - 8, TOWER.top, 8, TOWER.bottom - TOWER.top);
  ctx.fillRect(TOWER.x + TOWER.width / 2, TOWER.top, 8, TOWER.bottom - TOWER.top);
  ctx.fillStyle = colors.surface;
  ctx.fillRect(TOWER.x - TOWER.width / 2, TOWER.top, TOWER.width, TOWER.bottom - TOWER.top);

  // Height marks up the side.
  ctx.fillStyle = colors.muted;
  ctx.font = canvasFont('small');
  ctx.textAlign = 'right';
  for (let mark = 0; mark <= BELL_HEIGHT; mark += 200) {
    const y = puckY(mark);
    ctx.fillRect(TOWER.x - TOWER.width / 2 - 22, y - 1, 14, 2);
    ctx.fillText(String(mark), TOWER.x - TOWER.width / 2 - 28, y + 5);
  }

  // The pad and the mallet waiting beside it.
  ctx.fillStyle = colors.stripeA;
  ctx.fillRect(TOWER.x - 40, TOWER.bottom - 10, 80, 10);
  ctx.fillStyle = colors.wood;
  ctx.fillRect(TOWER.x + 60, TOWER.bottom - 22, 50, 16);
  ctx.save();
  ctx.translate(TOWER.x + 110, TOWER.bottom - 14);
  ctx.rotate(-0.9);
  ctx.fillRect(0, -3, 60, 6);
  ctx.restore();

  // The puck.
  const puck = state.phase === 'ready' || state.phase === 'mashing' ? 0 : state.puck;
  ctx.fillStyle = colors.accent;
  ctx.fillRect(TOWER.x - 20, puckY(puck) - 10, 40, 12);

  // Ringing: sound waves and sparks around the Queen.
  if (celebrating) {
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const age = (state.overTime * 1.5 + i / 3) % 1;
      ctx.globalAlpha = 1 - age;
      ctx.beginPath();
      ctx.arc(QUEEN.x, QUEEN.y, 50 + age * 140, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2 + state.overTime;
      const reach = 70 + ((state.overTime * 220 + i * 37) % 260);
      ctx.fillStyle = i % 2 === 0 ? colors.accent : colors.stripeA;
      ctx.fillRect(QUEEN.x + Math.cos(angle) * reach, QUEEN.y + Math.sin(angle) * reach, 6, 6);
    }
  }

  const shake = celebrating ? Math.sin(time * 60) * 3 : 0;
  drawQueen(ctx, celebrating, shake);
  if (state.phase === 'over') drawBubble(ctx, state.rang ? 'We are amused!' : 'We are not amused.');

  // Power meter, on the left.
  const meter = { x: 40, y: TOWER.top, width: 30, height: TOWER.bottom - TOWER.top };
  ctx.fillStyle = colors.surface;
  ctx.fillRect(meter.x, meter.y, meter.width, meter.height);
  const fill = Math.min(state.power / BELL_HEIGHT, 1) * meter.height;
  ctx.fillStyle = state.power >= BELL_HEIGHT ? colors.accent : colors.stripeA;
  ctx.fillRect(meter.x, meter.y + meter.height - fill, meter.width, fill);
  ctx.fillStyle = colors.text;
  ctx.font = canvasFont('small', 'bold');
  ctx.textAlign = 'left';
  ctx.fillText('Power', meter.x - 4, meter.y - 10);

  // Timer and height.
  ctx.font = canvasFont('body', 'bold');
  ctx.textAlign = 'left';
  ctx.fillText(`Time ${state.timeLeft.toFixed(1)}s`, 110, HEIGHT - 20);
  ctx.textAlign = 'right';
  ctx.fillText(`Height ${Math.round(puck)} / ${BELL_HEIGHT}`, WIDTH - 16, HEIGHT - 20);

  // The button, for touch.
  if (state.phase === 'ready' || state.phase === 'mashing') {
    ctx.fillStyle = colors.accent;
    ctx.beginPath();
    ctx.roundRect(BUTTON.x, BUTTON.y, BUTTON.width, BUTTON.height, theme.radius);
    ctx.fill();
    ctx.fillStyle = colors.background;
    ctx.textAlign = 'center';
    ctx.font = canvasFont('title', 'bold');
    ctx.fillText('MASH', BUTTON.x + BUTTON.width / 2, BUTTON.y + 40);
  }

  ctx.fillStyle = colors.text;
  ctx.textAlign = 'center';
  ctx.font = canvasFont('body');
  if (state.phase === 'ready') {
    ctx.fillText('Mash Space, or tap, as fast as you can.', WIDTH / 2 + 200, 230);
    ctx.fillText(`You have ${ROUND_SECONDS} seconds from the first press.`, WIDTH / 2 + 200, 260);
  } else if (state.phase === 'over') {
    ctx.fillStyle = colors.accent;
    ctx.font = canvasFont('title', 'bold');
    ctx.fillText(
      state.rang ? 'DING! The Queen is amused!' : `${state.height} of ${BELL_HEIGHT}`,
      WIDTH / 2 + (state.rang ? 0 : 200),
      state.rang ? 290 : 250,
    );
    if (canRestart(state)) {
      ctx.fillStyle = colors.text;
      ctx.font = canvasFont('body');
      ctx.fillText('Press Space or tap to try again', WIDTH / 2 + 200, 330);
    }
  }
}

export const amuseTheQueen: CarnivalGame = {
  id: 'amuse-the-queen',
  name: 'Amuse the Queen',
  description:
    'Mash to send the puck up the striker. Queen Victoria is the bell, and she is rarely amused.',

  start(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    let state = createState();
    let scoreRecorded = false;

    const press = () => {
      if (canRestart(state)) {
        state = createState();
        scoreRecorded = false;
      } else {
        mash(state);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return;
      event.preventDefault();
      if (isMashKey(event)) press();
    };
    const onDown = (event: PointerEvent) => {
      event.preventDefault();
      press();
    };
    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onDown);

    let frame = 0;
    let last = performance.now();
    const loop = (time: number) => {
      // Cap the step so a background tab doesn't skip the round.
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      step(state, dt);
      if (state.phase === 'over' && !scoreRecorded) {
        recordScore(amuseTheQueen.id, scoreFor(state));
        scoreRecorded = true;
      }
      draw(ctx, state, time / 1000);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
      canvas.removeEventListener('pointerdown', onDown);
    };
  },
};

export default amuseTheQueen;
