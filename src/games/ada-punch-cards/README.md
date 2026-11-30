# Ada's Punch Cards

Real code feeds through Ada Lovelace's engine on punch cards. Type each snippet
exactly before its card sinks under the ice, while Charles Babbage heckles every
typo.

## How to play

- A punch card with one short snippet of code comes out of the engine and starts
  to sink. Type the snippet exactly, spaces and all. The next card feeds in as
  soon as you finish one.
- What you type shows over the snippet: correct characters are lit, wrong ones are
  marked red. Backspace takes back the last character.
- Keys pressed with Ctrl, Alt or Cmd held are ignored, so the browser's own
  shortcuts still work.
- There are four rounds of three cards, each with less time per card:

  | Round | Code          | Seconds per card |
  | ----- | ------------- | ---------------- |
  | 1     | Python        | 30               |
  | 2     | JavaScript    | 26               |
  | 3     | Shell and SQL | 22               |
  | 4     | Regex         | 18               |

- The game ends when a card sinks before you finish it, or when you clear the
  last regex card. Press Enter or click to play again.

## Scoring

Your score is your speed times your accuracy, rounded:

- **Speed** is correct characters per minute: every character of each card you
  finished, plus the characters in the right place on a card that sank, divided by
  the minutes you played.
- **Accuracy** is correct keystrokes divided by all keystrokes, so a typo still
  counts against you after you backspace over it.

For example, 200 characters a minute at 75% accuracy scores 150. Your final
score is saved to the carnival's score board when the game ends.

## Files

- `game.ts`: the game logic (`createState`, `typeChar`, `backspace`, `step`, and
  the scoring functions `countCorrect`, `accuracy`, `charsPerMinute` and
  `scoreFor`) and the `adaPunchCards` entry, the default export the midway finds.
- `snippets.ts`: the rounds, their code snippets and Babbage's heckles.
- `game.test.ts`: tests for the game logic.
