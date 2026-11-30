# Nelson's Snowball Cannon

Pelt the targets on the three rails with snowballs before you run out. Horatio
Nelson stands by the cannon with his telescope raised: "I see no targets."

The booth's id is still `water-cannon`, so it plays at `#/play/water-cannon` and
keeps the scores saved under that name.

## How to play

- Move the mouse to aim the cannon, and click to fire a snowball.
- You have 15 snowballs. The game ends when they are all gone and the last one
  has landed.
- Click again on the game over screen to play another round.

## Scoring

Each target scores 10 points for every 60 px/s of speed, rounded up:

| Rail   | Speed    | Points |
| ------ | -------- | ------ |
| Top    | 180 px/s | 30     |
| Middle | 120 px/s | 20     |
| Bottom | 60 px/s  | 10     |

A target you hit goes back to the start of its rail. Your final score is saved
to the carnival's score board when the game ends.

## Files

- `game.ts`: the game logic (`createState`, `fire`, `step`, `scoreForHit`) and the
  `waterCannon` entry, the default export the midway finds.
- `game.test.ts`: tests for the game logic.
