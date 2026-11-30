# The Powder Keg

A fuse burns toward a barrel, and Guy Fawkes stands beside it: "Nothing to see
here. Mind the barrels." Stop the fuse as late as you dare.

## How to play

- Each round a fuse is lit. It takes a random 3 to 8 seconds to reach the
  barrel, and you don't know which.
- Press Space or Enter, or click the game, to stop the fuse.
- Press again to light the next fuse. A game is three rounds.
- After the third round, press again to play another game.

## Scoring

- A round scores how far along the fuse the spark stopped, from 0 at the start
  to 99 just before the barrel: `floor(fraction burned × 100)`.
- If the spark reaches the barrel, the barrel goes up and the round scores 0.
- Your score is your best round. It is saved to the carnival's score board once,
  after the third round.

## Files

- `game.ts`: the game logic (`createState`, `step`, `press`, `scoreForStop`,
  `bestRound`, `randomBurnTime`) and the `powderKeg` entry, the default export
  the midway finds. `createState` takes the function that picks each round's
  burn time, so tests can fix it.
- `game.test.ts`: tests for the game logic.
