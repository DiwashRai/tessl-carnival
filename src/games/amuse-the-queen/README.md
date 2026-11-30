# Amuse the Queen

A high striker beneath the ice. Queen Victoria is the bell at the top, and she
is very hard to amuse.

## How to play

- Press Space, or tap the canvas (there is a MASH button), as fast as you can.
  The first press starts a 4 second window.
- Each press adds power. Power fades a little all the time, so a burst at the
  start is mostly gone by the end: steady, fast mashing goes highest.
- Holding Space down does nothing: only fresh presses count, not key
  auto-repeat.
- When the window closes, the puck flies up the striker as high as your power
  sends it.
- If it reaches the top, the Queen rings and is, for once, amused. Otherwise she
  says "We are not amused."
- After a short pause, press Space or tap to try again.

## Scoring

- Each press adds 42 power, and power fades by half every 1.4 seconds or so
  (it decays at 0.5 per second).
- The puck's height is your power when the window closes, rounded, from 0 up to
  the bell at 1000.
- Your score is the height. It is saved to the carnival's score board once,
  when the puck stops, so the leaderboard is a contest over who got closest.
- Ringing the bell takes a little over 14 presses a second, held for the whole
  window. Ten a second reaches about 700.

## Files

- `game.ts`: the game logic (`createState`, `mash`, `step`, `decay`,
  `heightFor`, `rings`, `puckHeight`, `isMashKey`) and the `amuseTheQueen`
  entry, the default export the midway finds.
- `game.test.ts`: tests for the game logic, including that the bell is out of
  reach at an ordinary mashing rate and reachable at a very fast one.
