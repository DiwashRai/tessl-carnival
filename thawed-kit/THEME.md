# Carnival of the Dead: The Fair Beneath the Ice

Design reference for re-theming Tessl Carnival. The SVGs in this kit are flat
vector sketches that set direction. They are not final sprites: redraw them in
the repo's existing pixel-art style and sprite sizes.

## Premise

A Victorian frost fair on the frozen Thames fell through the ice centuries ago
and carried on underneath. The sky is the underside of the ice, with skaters'
shadows passing overhead. The fair-goers are "the Thawed": people the ice
preserved.

## The Thawed (characters)

- NOT ghosts. No sheet shapes, no translucent blobs.
- Real bodies with recognisable faces, hair and period dress.
- Frost-pale skin, pale eyes, snow on the shoulders.
- One or two signature features per person so they read at sprite size.
- Only historical figures who died roughly a century or more ago. No living
  people. No copyrighted fictional characters.
- Invented lines must read as obvious jokes. Real quotes only where famous.

| Character                        | Signature features                                      | Stall                      | Line                                                   |
| -------------------------------- | ------------------------------------------------------- | -------------------------- | ------------------------------------------------------ |
| Charles Dickens                  | Long beard, swept grey hair, red cravat, book           | Train of Christmas Past    | "It was the best of rides, it was the worst of rides." |
| Queen Victoria                   | Veil, lace collar, small crown, frown                   | Amuse the Queen            | "We are not amused."                                   |
| Anne Boleyn                      | Green Tudor gown, carries her own head in a French hood | Heads Will Roll            | "Has anyone seen Henry? I'd like a word."              |
| Isaac Newton                     | Long curled wig, russet coat, apple on his head         | Newton's Gravity Drop      | "Every time. Every single time."                       |
| Florence Nightingale             | White cap, apron, lamp                                  | Lamp-Lit Maze              | "Unlucky. Sit down, you'll be right as rain."          |
| Guy Fawkes                       | Tall hat, pointed beard, cloak, sparkler                | The Powder Keg             | "Nothing to see here. Mind the barrels."               |
| I. K. Brunel                     | Stovepipe hat, sideburns, frock coat                    | Greeter at the tunnel arch | "Mind the gap. I built the gap."                       |
| Horatio Nelson                   | Naval coat, telescope                                   | Nelson's Snowball Cannon   | (to write)                                             |
| Ada Lovelace and Charles Babbage | Bickering pair beside a steam engine                    | The Difference Engine      | (to write)                                             |

Characters wander the midway and show a speech bubble with their line when the
player is nearby.

## Environment

- Ice ceiling across the top of the scene: pale ice, cracks, icicles, skaters'
  shadows drifting across it.
- Ground is a frozen lakebed, with lighter ice paths between stalls.
- Tents become snow-capped wooden chalets with lantern-lit windows. One prop in
  the window tells you the game.
- The ferris wheel stays, with a frost-blue frame and lantern-amber gondolas.
- Low fog and drifting snow specks.
- Entrance gate with a sign and two lanterns.

## Stalls

| Stall                    | Game                                                  |
| ------------------------ | ----------------------------------------------------- |
| Nelson's Snowball Cannon | The existing Water Cannon, reskinned. Same mechanics. |
| The Powder Keg           | One-button timing: stop the fuse as late as you dare. |
| Heads Will Roll          | Bowling: three throws, ten pins.                      |
| Newton's Gravity Drop    | Catch the apples before they land on Isaac.           |
| Amuse the Queen          | High striker. Victoria is the bell and rarely rings.  |
| The Difference Engine    | Not a game. The spot where new booths arrive.         |

## Arrival sequence (first visit only, about 8 seconds, skippable)

1. Skate the surface of the frost fair at night. Movement keys already work.
2. The ice cracks with a one-frame screen shake.
3. Sink: camera looks up at the ice and skaters' shadows; lanterns appear below.
4. Land at a brick tunnel arch. Brunel hands over a ticket reading
   "Admit One, Slightly Damp". Control returns; the arch is the spawn point.

Workshop moment: when a new booth ships, a crate splashes through the ice
ceiling and sinks onto The Difference Engine.

## Palette

| Name            | Hex     | Use                         |
| --------------- | ------- | --------------------------- |
| Deep water      | #071521 | Background                  |
| Panel           | #0E2638 | HUD panels                  |
| Lakebed ice     | #1E4A66 | Ground                      |
| Frost glow      | #9FD8F0 | Outlines, wheel, highlights |
| Pale text       | #BFE6F5 | Secondary text              |
| Snow white      | #E6F4FA | Main text, snow             |
| Lantern         | #F2B45A | Headings, windows, accents  |
| Chalet wood     | #4A3428 | Stall walls                 |
| Dark wood       | #2B1D17 | Roofs, props                |
| Frost-pale skin | #B9D6CC | Character skin              |
| Warning red     | #C9553F | Apples, fuses, cravats      |

Heading font in the mockups is Pixelify Sans; body is Inter. Keep the repo's
existing fonts if it already has a pixel font.

## Files in this kit

- `scene/midway.svg`: the full game screen direction.
- `cast/*.svg`: six characters.
- `stalls/*.svg`: six chalet stalls.
- `arrival/*.svg`: four storyboard panels for the arrival sequence.
