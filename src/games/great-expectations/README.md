# Great Expectations

Charles Dickens, thawed and frost-pale, shows you a tiny JavaScript snippet and
three possible outputs. Pick what it really prints: expected versus actual.

## How to play

- Each question shows a snippet of two to four lines and three answers.
- Click an answer, or press `1`, `2` or `3`.
- You have 15 seconds per question. The bar under the answers shows the time left.
- Dickens reacts: a flourish for a right answer, a joke and the real output for
  a wrong one. The next question comes after a few seconds, or sooner if you
  click or press Enter or Space.
- A round is ten snippets, drawn at random from the bank in `snippets.ts`.
- Click or press Enter on the end screen to play another round.

## Scoring

A right answer scores 50 points, plus 10 points for every second left on its
timer, rounded up. An instant right answer scores 200; one in the last second
scores 60. A wrong answer, or running out of time, scores nothing.

Your final score is saved to the carnival's score board when the round ends.

## Adding snippets

Add an entry to `SNIPPETS` in `snippets.ts`: the code, three options and the
answer. Each snippet must print exactly one line with `console.log`, using
plain values rather than objects or arrays. `snippets.test.ts` runs every
snippet and fails if its answer is not what it prints.

## Files

- `game.ts`: the game logic (`createState`, `pickQuestions`, `answer`,
  `advance`, `step`, `scoreForAnswer`, `optionAt`) and the `greatExpectations`
  entry, the default export the midway finds.
- `snippets.ts`: the bank of snippets, options and answers.
- `game.test.ts`: tests for the game logic.
- `snippets.test.ts`: runs every snippet and checks its answer.
