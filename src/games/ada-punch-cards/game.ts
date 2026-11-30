import { canvasFont, recordScore, theme, type CarnivalGame } from '../../carnival';
import { HECKLES, ROUNDS } from './snippets';

const { width: WIDTH, height: HEIGHT } = theme.canvas;

/** Where a card leaves the engine, and where it sinks out of sight under the ice. */
export const CARD_TOP = 120;
export const ICE_TOP = HEIGHT - 70;
export const CARD = { x: 40, width: WIDTH - 80, height: 90 };
/** Each character gets its own cell, for a monospace look with the theme's font. */
export const CELL = Math.round(theme.font.body * 0.72);
const HECKLE_SECONDS = 2.5;

export interface Card {
  round: number;
  snippet: string;
}

export interface AdaPunchCardsState {
  /** Every card of every round, in the order they feed in. */
  cards: Card[];
  current: number;
  /** What the player has typed on the current card. */
  typed: string;
  /** Seconds the current card has been sinking. */
  cardTime: number;
  /** Seconds of play, for the speed. */
  elapsed: number;
  /** Characters typed correctly on finished cards. */
  correctChars: number;
  correctKeys: number;
  totalKeys: number;
  heckle: { index: number; age: number } | null;
  lastHeckle: number;
  phase: 'playing' | 'over';
  result: 'dropped' | 'cleared' | null;
}

/** Picks `count` snippets from the list without repeats. */
export function pickSnippets(
  snippets: readonly string[],
  count: number,
  random: () => number = Math.random,
): string[] {
  const pool = [...snippets];
  const picked: string[] = [];
  while (picked.length < count && pool.length > 0) {
    picked.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  }
  return picked;
}

export function createState(random: () => number = Math.random): AdaPunchCardsState {
  const cards = ROUNDS.flatMap((round, i) =>
    pickSnippets(round.snippets, round.cards, random).map((snippet) => ({ round: i, snippet })),
  );
  return {
    cards,
    current: 0,
    typed: '',
    cardTime: 0,
    elapsed: 0,
    correctChars: 0,
    correctKeys: 0,
    totalKeys: 0,
    heckle: null,
    lastHeckle: -1,
    phase: 'playing',
    result: null,
  };
}

export function currentCard(state: AdaPunchCardsState): Card {
  return state.cards[Math.min(state.current, state.cards.length - 1)];
}

/** Characters of `typed` that match the snippet at the same place. */
export function countCorrect(snippet: string, typed: string): number {
  let correct = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === snippet[i]) correct += 1;
  return correct;
}

/** Correct keystrokes divided by all keystrokes, from 0 to 1. No keystrokes counts as 1. */
export function accuracy(correctKeys: number, totalKeys: number): number {
  return totalKeys === 0 ? 1 : correctKeys / totalKeys;
}

/** Correct characters per minute. */
export function charsPerMinute(correctChars: number, seconds: number): number {
  return seconds <= 0 ? 0 : correctChars / (seconds / 60);
}

/** Speed times accuracy, rounded. */
export function scoreFor(
  correctChars: number,
  seconds: number,
  correctKeys: number,
  totalKeys: number,
) {
  return Math.round(charsPerMinute(correctChars, seconds) * accuracy(correctKeys, totalKeys));
}

/** Correct characters so far, the current card's included. */
export function totalCorrect(state: AdaPunchCardsState): number {
  return state.correctChars + countCorrect(currentCard(state).snippet, state.typed);
}

export function score(state: AdaPunchCardsState): number {
  return scoreFor(totalCorrect(state), state.elapsed, state.correctKeys, state.totalKeys);
}

/** A heckle that isn't the one Babbage just used. */
export function pickHeckle(
  count: number,
  last: number,
  random: () => number = Math.random,
): number {
  if (count <= 1) return 0;
  const index = Math.floor(random() * (count - 1));
  return index >= last && last >= 0 ? index + 1 : index;
}

/** Types one character on the current card. Returns whether it was right. */
export function typeChar(
  state: AdaPunchCardsState,
  char: string,
  random: () => number = Math.random,
): boolean {
  const { snippet } = currentCard(state);
  if (state.phase !== 'playing' || state.typed.length >= snippet.length) return false;
  const right = snippet[state.typed.length] === char;
  state.typed += char;
  state.totalKeys += 1;
  if (right) {
    state.correctKeys += 1;
  } else {
    const index = pickHeckle(HECKLES.length, state.lastHeckle, random);
    state.heckle = { index, age: 0 };
    state.lastHeckle = index;
  }
  if (state.typed === snippet) finishCard(state);
  return right;
}

export function backspace(state: AdaPunchCardsState): void {
  if (state.phase !== 'playing') return;
  state.typed = state.typed.slice(0, -1);
}

function finishCard(state: AdaPunchCardsState) {
  state.correctChars += currentCard(state).snippet.length;
  state.typed = '';
  state.cardTime = 0;
  state.current += 1;
  if (state.current >= state.cards.length) {
    state.current = state.cards.length - 1;
    state.phase = 'over';
    state.result = 'cleared';
  }
}

/** How far the current card has sunk, from 0 (just fed in) to 1 (out of sight). */
export function sinkProgress(state: AdaPunchCardsState): number {
  const round = ROUNDS[currentCard(state).round];
  return Math.min(state.cardTime / round.secondsPerCard, 1);
}

/** Advances the game by `dt` seconds. */
export function step(state: AdaPunchCardsState, dt: number): void {
  if (state.heckle) {
    state.heckle.age += dt;
    if (state.heckle.age > HECKLE_SECONDS) state.heckle = null;
  }
  if (state.phase !== 'playing') return;
  state.elapsed += dt;
  state.cardTime += dt;
  if (sinkProgress(state) >= 1) {
    state.phase = 'over';
    state.result = 'dropped';
  }
}

/** Breaks a line into rows of at most `max` characters, at spaces. */
function wrap(text: string, max: number): string[] {
  const rows: string[] = [];
  let row = '';
  for (const word of text.split(' ')) {
    if (row && row.length + word.length + 1 > max) {
      rows.push(row);
      row = word;
    } else {
      row = row ? `${row} ${word}` : word;
    }
  }
  if (row) rows.push(row);
  return rows;
}

function drawEngine(ctx: CanvasRenderingContext2D, time: number) {
  const { colors } = theme;
  const x = 290;
  const w = 220;

  ctx.fillStyle = colors.wood;
  ctx.fillRect(x, 20, w, 90);
  ctx.fillStyle = colors.stripeB;
  ctx.beginPath();
  ctx.moveTo(x - 16, 24);
  ctx.lineTo(x + w / 2, 0);
  ctx.lineTo(x + w + 16, 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = colors.accent;
  ctx.fillRect(x + 24, 36, w - 48, 50);

  // Turning gears in the window.
  ctx.strokeStyle = colors.surface;
  ctx.setLineDash([5, 4]);
  for (const gear of [
    { x: x + 80, y: 61, r: 15, turn: 1 },
    { x: x + 130, y: 64, r: 11, turn: -1.4 },
  ]) {
    ctx.lineWidth = 6;
    ctx.lineDashOffset = time * 20 * gear.turn;
    ctx.beginPath();
    ctx.arc(gear.x, gear.y, gear.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;

  // The slot the cards feed out of.
  ctx.fillStyle = colors.background;
  ctx.fillRect(CARD.x - 6, CARD_TOP - 14, CARD.width + 12, 10);
  ctx.fillStyle = colors.wood;
  ctx.fillRect(CARD.x - 10, CARD_TOP - 18, CARD.width + 20, 6);

  // Steam from the roof.
  ctx.fillStyle = colors.water;
  for (let i = 0; i < 3; i++) {
    const rise = (time * 0.4 + i / 3) % 1;
    ctx.globalAlpha = 0.5 * (1 - rise);
    ctx.beginPath();
    ctx.arc(x + w - 30 + rise * 10, 10 - rise * 10 + i, 5 + rise * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBabbage(ctx: CanvasRenderingContext2D, state: AdaPunchCardsState) {
  const { colors } = theme;
  const x = 735;

  // Frock coat, frost-pale face and a stovepipe hat.
  ctx.fillStyle = colors.surface;
  ctx.fillRect(x - 20, 62, 40, 44);
  ctx.fillStyle = colors.stripeB;
  ctx.fillRect(x - 4, 62, 8, 18);
  ctx.fillStyle = colors.water;
  ctx.beginPath();
  ctx.arc(x, 46, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colors.muted;
  ctx.fillRect(x - 16, 48, 6, 12);
  ctx.fillRect(x + 10, 48, 6, 12);
  ctx.fillStyle = colors.background;
  ctx.fillRect(x - 14, 8, 28, 26);
  ctx.fillRect(x - 20, 32, 40, 4);

  ctx.font = canvasFont('small');
  ctx.textAlign = 'center';
  ctx.fillStyle = colors.muted;
  ctx.fillText('Babbage', x, 102 + theme.font.small);

  if (!state.heckle) return;
  const rows = wrap(HECKLES[state.heckle.index], 24);
  const bubble = { x: 528, y: 16, w: 176, h: 16 + rows.length * (theme.font.small + 4) };
  ctx.globalAlpha = Math.min(1, (HECKLE_SECONDS - state.heckle.age) * 3);
  ctx.fillStyle = colors.stripeB;
  ctx.beginPath();
  ctx.roundRect(bubble.x, bubble.y, bubble.w, bubble.h, theme.radius);
  ctx.moveTo(bubble.x + bubble.w - 4, bubble.y + 16);
  ctx.lineTo(x - 18, 44);
  ctx.lineTo(bubble.x + bubble.w - 4, bubble.y + 30);
  ctx.fill();
  ctx.fillStyle = colors.background;
  ctx.textAlign = 'left';
  rows.forEach((row, i) => {
    ctx.fillText(row, bubble.x + 10, bubble.y + 8 + (i + 1) * (theme.font.small + 4) - 4);
  });
  ctx.globalAlpha = 1;
}

function drawCard(ctx: CanvasRenderingContext2D, state: AdaPunchCardsState, time: number) {
  const { colors } = theme;
  const { snippet } = currentCard(state);
  const y = CARD_TOP + sinkProgress(state) * (ICE_TOP - CARD_TOP);

  ctx.fillStyle = colors.stripeB;
  ctx.beginPath();
  ctx.roundRect(CARD.x, y, CARD.width, CARD.height, 4);
  ctx.fill();

  // Punched holes along the top and bottom rows.
  ctx.fillStyle = colors.muted;
  for (let i = 0; i < 40; i++) {
    const hx = CARD.x + 20 + i * 17;
    if ((i * 7 + snippet.length) % 3 !== 0) ctx.fillRect(hx, y + 8, 6, 10);
    if ((i * 5 + snippet.length) % 4 === 0) ctx.fillRect(hx, y + CARD.height - 18, 6, 10);
  }

  // The snippet, one cell per character, with what's been typed over it.
  const left = WIDTH / 2 - (snippet.length * CELL) / 2;
  const baseline = y + CARD.height / 2 + theme.font.body / 3;
  ctx.font = canvasFont('body', 'bold');
  ctx.textAlign = 'center';
  for (let i = 0; i < snippet.length; i++) {
    const cx = left + i * CELL;
    const typed = state.typed[i];
    if (typed !== undefined) {
      const right = typed === snippet[i];
      ctx.fillStyle = right ? colors.accent : colors.danger;
      ctx.fillRect(cx, y + 26, CELL, CARD.height - 52);
      ctx.fillStyle = right ? colors.background : colors.stripeB;
      ctx.fillText(right || typed === ' ' ? snippet[i] : typed, cx + CELL / 2, baseline);
    } else {
      ctx.fillStyle = colors.surface;
      ctx.fillText(snippet[i], cx + CELL / 2, baseline);
    }
  }
  if (state.phase === 'playing' && Math.floor(time * 2) % 2 === 0) {
    ctx.fillStyle = colors.stripeA;
    ctx.fillRect(left + state.typed.length * CELL, y + CARD.height - 28, CELL, 3);
  }
}

function draw(ctx: CanvasRenderingContext2D, state: AdaPunchCardsState, time: number) {
  const { colors } = theme;
  const card = currentCard(state);
  const round = ROUNDS[card.round];

  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  drawCard(ctx, state, time);
  drawEngine(ctx, time);
  drawBabbage(ctx, state);

  // Round and card, top left.
  const roundCards = state.cards.filter((c) => c.round === card.round);
  const cardInRound = roundCards.indexOf(card) + 1;
  ctx.textAlign = 'left';
  ctx.fillStyle = colors.accent;
  ctx.font = canvasFont('body', 'bold');
  ctx.fillText(`Round ${card.round + 1} of ${ROUNDS.length}`, 16, 32);
  ctx.fillStyle = colors.text;
  ctx.fillText(round.language, 16, 58);
  ctx.fillStyle = colors.muted;
  ctx.font = canvasFont('small');
  ctx.fillText(`Card ${cardInRound} of ${roundCards.length}`, 16, 82);
  ctx.fillText(`${round.secondsPerCard}s a card`, 16, 102);

  // The ice the cards sink under.
  ctx.fillStyle = colors.water;
  ctx.fillRect(0, ICE_TOP, WIDTH, HEIGHT - ICE_TOP);
  ctx.fillStyle = colors.stripeB;
  ctx.fillRect(0, ICE_TOP, WIDTH, 4);

  const speed = Math.round(charsPerMinute(totalCorrect(state), state.elapsed));
  const acc = Math.round(accuracy(state.correctKeys, state.totalKeys) * 100);
  ctx.fillStyle = colors.background;
  ctx.font = canvasFont('body', 'bold');
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${score(state)}`, 16, HEIGHT - 26);
  ctx.textAlign = 'right';
  ctx.fillText(`${speed} cpm  ·  ${acc}% accurate`, WIDTH - 16, HEIGHT - 26);

  if (state.phase === 'over') {
    ctx.fillStyle = colors.background;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.accent;
    ctx.font = canvasFont('title', 'bold');
    const headline =
      state.result === 'cleared' ? 'Every card typed!' : 'The card sank under the ice!';
    ctx.fillText(headline, WIDTH / 2, HEIGHT / 2 - 20);
    ctx.fillStyle = colors.text;
    ctx.font = canvasFont('body');
    ctx.fillText(
      `${speed} cpm × ${acc}% accurate = ${score(state)} points`,
      WIDTH / 2,
      HEIGHT / 2 + 20,
    );
    ctx.fillText('Press Enter or click to play again', WIDTH / 2, HEIGHT / 2 + 56);
  }
}

export const adaPunchCards: CarnivalGame = {
  id: 'ada-punch-cards',
  name: "Ada's Punch Cards",
  description: 'Type the code on each punch card before it sinks under the ice.',

  start(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    let state = createState();
    let scoreRecorded = false;
    const restart = () => {
      state = createState();
      scoreRecorded = false;
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (state.phase === 'over') {
        if (event.key === 'Enter') {
          event.preventDefault();
          restart();
        }
        return;
      }
      if (event.key === 'Backspace') {
        event.preventDefault();
        backspace(state);
      } else if (event.key.length === 1) {
        event.preventDefault();
        typeChar(state, event.key);
      }
    };
    const onDown = () => {
      if (state.phase === 'over') restart();
    };
    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onDown);

    let frame = 0;
    let last = performance.now();
    const loop = (time: number) => {
      // Cap the step so a background tab doesn't sink the card at once.
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      step(state, dt);
      if (state.phase === 'over' && !scoreRecorded) {
        recordScore(adaPunchCards.id, score(state));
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

export default adaPunchCards;
