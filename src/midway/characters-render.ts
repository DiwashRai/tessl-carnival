/**
 * Drawing the Thawed: frost-pale people in period dress, each with the
 * signature features from their look in thawed.ts, and the speech bubbles
 * they say their lines in. World pixels, like render.ts.
 */

import { canvasFont, theme } from '../carnival';
import type { Character } from './characters';
import { drawWalker, oval, poly, stroke } from './render';
import { toScreen } from './world';

type Ctx = CanvasRenderingContext2D;

const { colors } = theme;

export function drawCharacter(ctx: Ctx, character: Character) {
  const { look } = character.who;
  const has = (feature: (typeof look.features)[number]) => look.features.includes(feature);
  const carried = has('carried-head');
  const back = character.facing === 'back';
  const dir = character.flipped ? -1 : 1;
  const { x, y } = toScreen(character.x, character.y);

  drawWalker(ctx, character, {
    skin: colors.frostSkin,
    hair: look.hair,
    shirt: look.coat,
    pants: look.legs,
    eyes: colors.lakebed,
    headless: carried,
  });

  if (has('gown')) {
    poly(
      ctx,
      [
        [x - 3.5, y - 11],
        [x + 3.5, y - 11],
        [x + 6, y - 0.5],
        [x - 6, y - 0.5],
      ],
      look.coat,
    );
  }
  // Snow settled on the shoulders.
  oval(ctx, x - 3, y - 16.4, 1.8, 0.9, colors.text);
  oval(ctx, x + 3, y - 16.4, 1.8, 0.9, colors.text);
  if (has('lace-collar') && !back) {
    for (let i = -2; i <= 2; i++) oval(ctx, x + i * 1.2, y - 16, 0.9, 0.9, colors.text);
  }

  // The head: on the shoulders, or tucked under an arm.
  const head = carried ? { x: x - dir * 6, y: y - 10, r: 3.4 } : { x, y: y - 20.5, r: 4 };
  if (carried) {
    oval(ctx, head.x, head.y, head.r, head.r, colors.frostSkin);
    if (!back) {
      oval(ctx, head.x - 1.2 - dir * 0.5, head.y + 0.3, 0.55, 0.65, colors.lakebed);
      oval(ctx, head.x + 1.2 - dir * 0.5, head.y + 0.3, 0.55, 0.65, colors.lakebed);
    }
  }
  if (has('veil')) {
    for (const side of [-1, 1]) {
      stroke(
        ctx,
        [
          [head.x + side * (head.r + 0.3), head.y - 1.5],
          [head.x + side * (head.r + 1), head.y + 5],
        ],
        colors.text,
        1.4,
      );
    }
  }
  if (has('beard') && !back) {
    poly(
      ctx,
      [
        [head.x - 3.2, head.y + 1.2],
        [head.x + 3.2, head.y + 1.2],
        [head.x + 1.6, head.y + 6.5],
        [head.x - 1.6, head.y + 6.5],
      ],
      look.hair,
    );
  }
  if (has('cravat') && !back) {
    poly(
      ctx,
      [
        [x - 1.3, y - 14],
        [x + 1.3, y - 14],
        [x, y - 11.8],
      ],
      colors.danger,
    );
  }
  if (has('frown') && !back) {
    ctx.strokeStyle = colors.background;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(head.x + dir, head.y + 3, 1.3, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
  }
  if (has('french-hood')) {
    ctx.fillStyle = colors.darkWood;
    ctx.beginPath();
    ctx.arc(head.x, head.y - 0.2, head.r + 0.6, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(head.x, head.y, head.r - 0.4, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }
  if (has('crown')) {
    const b = head.y - head.r + 0.6;
    poly(
      ctx,
      [
        [head.x - 2.2, b],
        [head.x - 2.2, b - 2.2],
        [head.x - 1.1, b - 1.1],
        [head.x, b - 2.8],
        [head.x + 1.1, b - 1.1],
        [head.x + 2.2, b - 2.2],
        [head.x + 2.2, b],
      ],
      colors.accent,
    );
  }
  if (has('book')) {
    const bx = x + dir * 5.5;
    ctx.fillStyle = colors.accent;
    ctx.fillRect(bx - 1.6, y - 11, 3.2, 3.2);
    stroke(
      ctx,
      [
        [bx, y - 11],
        [bx, y - 7.8],
      ],
      colors.background,
      0.5,
    );
  }
}

/**
 * A speech bubble with the speaker's name over their line, its tail pointing
 * down at a screen point. Solid and squared off, unlike the crowd's cloudy
 * thought bubbles.
 */
export function speechBubble(
  ctx: Ctx,
  name: string,
  text: string,
  x: number,
  y: number,
  alpha: number,
) {
  const { radius } = theme;
  ctx.globalAlpha = alpha;
  ctx.font = canvasFont('small', 'bold');
  const nameWidth = ctx.measureText(name).width;
  ctx.font = canvasFont('small');
  const width = Math.max(nameWidth, ctx.measureText(text).width) + 24;
  const line = theme.font.small + 4;
  const height = line * 2 + 12;
  const top = y - 12 - height;
  ctx.fillStyle = colors.surface;
  ctx.strokeStyle = colors.frostGlow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - width / 2, top, width, height, Math.min(radius, height / 4));
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 7, top + height - 1);
  ctx.lineTo(x, y - 2);
  ctx.lineTo(x + 7, top + height - 1);
  ctx.fill();
  ctx.stroke();
  // Cover the seam between the box and its tail.
  ctx.fillRect(x - 6, top + height - 3, 12, 3);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colors.accent;
  ctx.font = canvasFont('small', 'bold');
  ctx.fillText(name, x, top + 6 + line / 2);
  ctx.fillStyle = colors.text;
  ctx.font = canvasFont('small');
  ctx.fillText(text, x, top + 6 + line * 1.5);
  ctx.globalAlpha = 1;
}
