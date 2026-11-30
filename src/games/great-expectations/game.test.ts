import { describe, expect, it } from 'vitest';
import {
  BASE_POINTS,
  OPTION_BOXES,
  QUESTIONS_PER_ROUND,
  QUESTION_TIME,
  REACTION_TIME,
  advance,
  answer,
  createState,
  currentQuestion,
  optionAt,
  pickQuestions,
  scoreForAnswer,
  step,
  type GreatExpectationsState,
} from './game';
import { SNIPPETS } from './snippets';

/** A repeatable stand-in for Math.random. */
function seeded(seed = 1) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function rightChoice(state: GreatExpectationsState): number {
  const question = currentQuestion(state)!;
  return question.shown.indexOf(question.answer);
}

function wrongChoice(state: GreatExpectationsState): number {
  const question = currentQuestion(state)!;
  return question.shown.findIndex((option) => option !== question.answer);
}

describe('great expectations', () => {
  it('starts a round of ten questions with no score', () => {
    const state = createState(seeded());
    expect(state.questions).toHaveLength(QUESTIONS_PER_ROUND);
    expect(state.index).toBe(0);
    expect(state.score).toBe(0);
    expect(state.timeLeft).toBe(QUESTION_TIME);
    expect(state.phase).toBe('asking');
  });

  it('draws different snippets from the bank, with the answer among the options', () => {
    const questions = pickQuestions(SNIPPETS, 10, seeded(7));
    expect(new Set(questions.map((q) => q.code)).size).toBe(10);
    for (const q of questions) {
      expect([...q.shown].sort()).toEqual([...q.options].sort());
    }
  });

  it('scores faster right answers higher, and wrong answers nothing', () => {
    expect(scoreForAnswer(true, QUESTION_TIME)).toBe(BASE_POINTS + 150);
    expect(scoreForAnswer(true, 0.2)).toBe(BASE_POINTS + 10);
    expect(scoreForAnswer(true, 0)).toBe(BASE_POINTS);
    expect(scoreForAnswer(false, QUESTION_TIME)).toBe(0);
  });

  it('scores a right answer by the time left, and Dickens reacts', () => {
    const state = createState(seeded());
    step(state, 4.5);
    expect(answer(state, rightChoice(state))).toBe(true);
    expect(state.score).toBe(scoreForAnswer(true, QUESTION_TIME - 4.5));
    expect(state.right).toBe(1);
    expect(state.phase).toBe('reacting');
    expect(state.reaction?.correct).toBe(true);
    expect(state.reaction?.line).not.toBe('');
  });

  it('scores nothing for a wrong answer', () => {
    const state = createState(seeded());
    answer(state, wrongChoice(state));
    expect(state.score).toBe(0);
    expect(state.reaction?.correct).toBe(false);
  });

  it('takes only one answer per question', () => {
    const state = createState(seeded());
    answer(state, wrongChoice(state));
    expect(answer(state, rightChoice(state))).toBe(false);
    expect(state.score).toBe(0);
  });

  it('ignores a choice that is not one of the three options', () => {
    const state = createState(seeded());
    expect(answer(state, 3)).toBe(false);
    expect(state.phase).toBe('asking');
  });

  it('counts running out of time as a wrong answer', () => {
    const state = createState(seeded());
    step(state, QUESTION_TIME);
    expect(state.phase).toBe('reacting');
    expect(state.reaction).toMatchObject({ picked: null, correct: false, points: 0 });
  });

  it('moves to the next question after the reaction, or sooner on advance', () => {
    const state = createState(seeded());
    answer(state, rightChoice(state));
    step(state, REACTION_TIME);
    expect(state.index).toBe(1);
    expect(state.phase).toBe('asking');
    expect(state.timeLeft).toBe(QUESTION_TIME);

    answer(state, rightChoice(state));
    advance(state);
    expect(state.index).toBe(2);
  });

  it('ends the round after the tenth question', () => {
    const state = createState(seeded());
    for (let i = 0; i < QUESTIONS_PER_ROUND; i++) {
      answer(state, rightChoice(state));
      advance(state);
    }
    expect(state.phase).toBe('over');
    expect(state.right).toBe(QUESTIONS_PER_ROUND);
    expect(state.score).toBe(QUESTIONS_PER_ROUND * scoreForAnswer(true, QUESTION_TIME));
  });

  it('finds the option button under a point', () => {
    const box = OPTION_BOXES[1];
    expect(optionAt(box.x + 10, box.y + 10)).toBe(1);
    expect(optionAt(10, 10)).toBeNull();
  });
});
