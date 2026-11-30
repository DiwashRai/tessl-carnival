import { canvasFont, recordScore, theme, type CarnivalGame } from '../../carnival';
import { SNIPPETS, type Snippet } from './snippets';

const { width: WIDTH, height: HEIGHT } = theme.canvas;

export const QUESTIONS_PER_ROUND = 10;
/** Seconds to answer each question. */
export const QUESTION_TIME = 15;
/** Seconds Dickens spends on his reaction before the next question. */
export const REACTION_TIME = 3.5;
export const BASE_POINTS = 50;
export const POINTS_PER_SECOND = 10;

/** Where the three answer buttons sit on the canvas. */
export const OPTION_BOXES = [0, 1, 2].map((i) => ({
  x: 230,
  y: 266 + i * 58,
  width: 550,
  height: 50,
}));

const RIGHT_LINES = [
  'It was the best of guesses!',
  'Please, sir, I want some more answers like that.',
  'A tale of two operands, and you read them both.',
  'Our mutual friend, the console, agrees with you.',
  'Great expectations, greatly met!',
];
const WRONG_LINES = [
  'It was the worst of guesses.',
  'Bleak House. Bleaker answer.',
  'Hard Times. The console begs to differ.',
  'Great expectations, modest results.',
  'Bah! Humbug! Wrong chapter entirely.',
];
const TIMEOUT_LINES = [
  'The Old Curiosity Shop has closed. Time is up.',
  'I have written whole novels in less time.',
];

export interface Question extends Snippet {
  /** The options in the order they are shown, with the answer among them. */
  shown: string[];
}

export interface Reaction {
  /** The option the player picked, or null when the timer ran out. */
  picked: number | null;
  correct: boolean;
  points: number;
  line: string;
  /** Seconds left before the next question. */
  timeLeft: number;
}

export interface GreatExpectationsState {
  questions: Question[];
  index: number;
  /** Seconds left on the current question. */
  timeLeft: number;
  score: number;
  right: number;
  reaction: Reaction | null;
  phase: 'asking' | 'reacting' | 'over';
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Draws `count` different snippets from the bank, each with its options shuffled. */
export function pickQuestions(
  bank: readonly Snippet[],
  count: number,
  random: () => number = Math.random,
): Question[] {
  return shuffle(bank, random)
    .slice(0, count)
    .map((snippet) => ({ ...snippet, shown: shuffle(snippet.options, random) }));
}

export function createState(
  random: () => number = Math.random,
  bank: readonly Snippet[] = SNIPPETS,
): GreatExpectationsState {
  return {
    questions: pickQuestions(bank, QUESTIONS_PER_ROUND, random),
    index: 0,
    timeLeft: QUESTION_TIME,
    score: 0,
    right: 0,
    reaction: null,
    phase: 'asking',
  };
}

/** A right answer scores 50, plus 10 for every second left on the timer, rounded up. */
export function scoreForAnswer(correct: boolean, timeLeft: number): number {
  if (!correct) return 0;
  return BASE_POINTS + POINTS_PER_SECOND * Math.ceil(Math.max(0, timeLeft));
}

export function currentQuestion(state: GreatExpectationsState): Question | undefined {
  return state.questions[state.index];
}

function react(state: GreatExpectationsState, picked: number | null): void {
  const question = currentQuestion(state);
  if (!question) return;
  const correct = picked !== null && question.shown[picked] === question.answer;
  const points = scoreForAnswer(correct, state.timeLeft);
  const lines = correct ? RIGHT_LINES : picked === null ? TIMEOUT_LINES : WRONG_LINES;
  state.score += points;
  if (correct) state.right += 1;
  state.reaction = {
    picked,
    correct,
    points,
    line: lines[state.index % lines.length],
    timeLeft: REACTION_TIME,
  };
  state.phase = 'reacting';
}

/** The player picks option 0, 1 or 2. Returns false if the pick didn't count. */
export function answer(state: GreatExpectationsState, choice: number): boolean {
  if (state.phase !== 'asking' || ![0, 1, 2].includes(choice)) return false;
  react(state, choice);
  return true;
}

/** Ends Dickens's reaction and moves to the next question, or ends the round. */
export function advance(state: GreatExpectationsState): void {
  if (state.phase !== 'reacting') return;
  state.reaction = null;
  state.index += 1;
  state.timeLeft = QUESTION_TIME;
  state.phase = state.index >= state.questions.length ? 'over' : 'asking';
}

/** Advances the game by `dt` seconds. */
export function step(state: GreatExpectationsState, dt: number): void {
  if (state.phase === 'asking') {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft === 0) react(state, null);
  } else if (state.phase === 'reacting' && state.reaction) {
    state.reaction.timeLeft -= dt;
    if (state.reaction.timeLeft <= 0) advance(state);
  }
}

/** The option button at a canvas point, or null. */
export function optionAt(x: number, y: number): number | null {
  const index = OPTION_BOXES.findIndex(
    (box) => x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height,
  );
  return index === -1 ? null : index;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, theme.radius);
}

function drawDickens(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const { colors } = theme;
  // Legs and coat.
  ctx.fillStyle = colors.surface;
  ctx.fillRect(x - 14, y + 110, 11, 50);
  ctx.fillRect(x + 3, y + 110, 11, 50);
  ctx.fillStyle = colors.lakebed;
  ctx.beginPath();
  ctx.moveTo(x - 30, y + 40);
  ctx.quadraticCurveTo(x, y + 24, x + 30, y + 40);
  ctx.lineTo(x + 36, y + 120);
  ctx.lineTo(x - 36, y + 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 46, y + 40, 14, 54);
  ctx.fillRect(x + 32, y + 40, 14, 54);
  // Hands, and the book.
  ctx.fillStyle = colors.frostSkin;
  ctx.beginPath();
  ctx.arc(x - 39, y + 98, 8, 0, Math.PI * 2);
  ctx.arc(x + 39, y + 98, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colors.accent;
  ctx.fillRect(x + 30, y + 80, 34, 26);
  ctx.fillStyle = colors.background;
  ctx.fillRect(x + 46, y + 80, 2, 26);
  // Head, swept grey hair and the long beard.
  ctx.fillStyle = colors.frostSkin;
  ctx.beginPath();
  ctx.arc(x, y, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colors.muted;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 2);
  ctx.quadraticCurveTo(x - 26, y - 36, x + 6, y - 30);
  ctx.quadraticCurveTo(x + 30, y - 30, x + 30, y - 2);
  ctx.quadraticCurveTo(x + 16, y - 20, x, y - 16);
  ctx.quadraticCurveTo(x - 18, y - 20, x - 30, y - 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 14);
  ctx.quadraticCurveTo(x, y + 24, x + 16, y + 14);
  ctx.lineTo(x + 10, y + 42);
  ctx.quadraticCurveTo(x, y + 56, x - 10, y + 42);
  ctx.closePath();
  ctx.fill();
  // Red cravat.
  ctx.fillStyle = colors.danger;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 44);
  ctx.lineTo(x + 8, y + 44);
  ctx.lineTo(x, y + 60);
  ctx.closePath();
  ctx.fill();
  // Pale eyes.
  ctx.fillStyle = colors.text;
  ctx.strokeStyle = colors.background;
  ctx.lineWidth = 2;
  for (const dx of [-11, 11]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Snow on the shoulders.
  ctx.fillStyle = colors.stripeB;
  ctx.beginPath();
  ctx.ellipse(x - 30, y + 38, 12, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 30, y + 38, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function draw(ctx: CanvasRenderingContext2D, state: GreatExpectationsState) {
  const { colors } = theme;

  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Booth awning.
  const stripe = WIDTH / 16;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? colors.stripeA : colors.stripeB;
    ctx.fillRect(i * stripe, 0, stripe, 40);
  }

  // The lectern Dickens stands behind.
  ctx.fillStyle = colors.chaletWood;
  ctx.fillRect(40, 400, 170, 40);
  drawDickens(ctx, 125, 140);

  const question = currentQuestion(state);
  if (question) {
    // The snippet.
    ctx.fillStyle = colors.surface;
    roundRect(ctx, 230, 56, 550, 150);
    ctx.fill();
    ctx.fillStyle = colors.text;
    ctx.font = canvasFont('body');
    ctx.textAlign = 'left';
    question.code.split('\n').forEach((line, i) => ctx.fillText(line, 250, 90 + i * 30));

    // Dickens's line, or the prompt.
    ctx.textAlign = 'left';
    if (state.reaction) {
      ctx.fillStyle = state.reaction.correct ? colors.accent : colors.danger;
      ctx.font = canvasFont('body', 'bold');
      ctx.fillText(`"${state.reaction.line}"`, 230, 236);
      ctx.fillStyle = colors.muted;
      ctx.font = canvasFont('small');
      const result = state.reaction.correct
        ? `+${state.reaction.points} points`
        : `It actually prints: ${question.answer}`;
      ctx.fillText(result, 230, 256);
    } else {
      ctx.fillStyle = colors.muted;
      ctx.font = canvasFont('body');
      ctx.fillText('What does it print? Click an answer, or press 1, 2 or 3.', 230, 242);
    }

    // The three answers.
    question.shown.forEach((option, i) => {
      const box = OPTION_BOXES[i];
      const reaction = state.reaction;
      const isAnswer = option === question.answer;
      ctx.fillStyle = colors.surface;
      roundRect(ctx, box.x, box.y, box.width, box.height);
      ctx.fill();
      if (reaction && (isAnswer || reaction.picked === i)) {
        ctx.strokeStyle = isAnswer ? colors.accent : colors.danger;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.fillStyle = colors.accent;
      ctx.font = canvasFont('body', 'bold');
      ctx.fillText(`${i + 1}`, box.x + 18, box.y + 32);
      ctx.fillStyle = colors.text;
      ctx.font = canvasFont('body');
      ctx.fillText(option, box.x + 50, box.y + 32);
    });

    // The timer.
    ctx.fillStyle = colors.surface;
    ctx.fillRect(230, 444, 550, 8);
    ctx.fillStyle = state.timeLeft < 5 ? colors.danger : colors.water;
    ctx.fillRect(230, 444, 550 * (state.timeLeft / QUESTION_TIME), 8);
  }

  ctx.fillStyle = colors.text;
  ctx.font = canvasFont('body', 'bold');
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${state.score}`, 16, HEIGHT - 20);
  ctx.textAlign = 'right';
  const shown = Math.min(state.index + 1, state.questions.length);
  ctx.fillText(`Question ${shown}/${state.questions.length}`, WIDTH - 16, HEIGHT - 20);

  if (state.phase === 'over') {
    ctx.fillStyle = colors.background;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.accent;
    ctx.font = canvasFont('title', 'bold');
    ctx.fillText(`The end. You scored ${state.score}`, WIDTH / 2, HEIGHT / 2 - 20);
    ctx.fillStyle = colors.text;
    ctx.font = canvasFont('body');
    ctx.fillText(
      `${state.right} of ${state.questions.length} right. "Reader, I marked them."`,
      WIDTH / 2,
      HEIGHT / 2 + 20,
    );
    ctx.fillText('Click or press Enter to play again', WIDTH / 2, HEIGHT / 2 + 56);
  }
}

export const greatExpectations: CarnivalGame = {
  id: 'great-expectations',
  name: 'Great Expectations',
  description:
    'Charles Dickens shows a tiny JavaScript snippet: guess what it prints. Faster right answers score more.',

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

    const onDown = (event: PointerEvent) => {
      if (state.phase === 'over') return restart();
      if (state.phase === 'reacting') return advance(state);
      const rect = canvas.getBoundingClientRect();
      const choice = optionAt(
        ((event.clientX - rect.left) / rect.width) * WIDTH,
        ((event.clientY - rect.top) / rect.height) * HEIGHT,
      );
      if (choice !== null) answer(state, choice);
    };
    const onKey = (event: KeyboardEvent) => {
      if (['1', '2', '3'].includes(event.key)) {
        answer(state, Number(event.key) - 1);
      } else if (event.key === 'Enter' || event.key === ' ') {
        if (state.phase === 'over') restart();
        else advance(state);
      } else {
        return;
      }
      event.preventDefault();
    };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);

    let frame = 0;
    let last = performance.now();
    const loop = (time: number) => {
      // Cap the step so a background tab doesn't eat the whole timer at once.
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      step(state, dt);
      if (state.phase === 'over' && !scoreRecorded) {
        recordScore(greatExpectations.id, state.score);
        scoreRecorded = true;
      }
      draw(ctx, state);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  },
};

export default greatExpectations;
