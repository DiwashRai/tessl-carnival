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

  // A cloak hangs behind the body, or over it from behind.
  const cloak = () =>
    poly(
      ctx,
      [
        [x - 5, y - 17],
        [x + 5, y - 17],
        [x + 6.5, y - 2.5],
        [x - 6.5, y - 2.5],
      ],
      colors.chaletWood,
    );
  if (has('cloak') && !back) cloak();

  drawWalker(ctx, character, {
    skin: colors.frostSkin,
    hair: look.hair,
    shirt: look.coat,
    pants: look.legs,
    eyes: colors.lakebed,
    headless: carried,
  });

  if (has('cloak') && back) cloak();
  if (has('frock-coat')) {
    poly(
      ctx,
      [
        [x - 4, y - 9],
        [x + 4, y - 9],
        [x + 4.8, y - 4],
        [x - 4.8, y - 4],
      ],
      look.coat,
    );
  }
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
  if (has('apron') && !back) {
    poly(
      ctx,
      [
        [x - 2.4, y - 14.5],
        [x + 2.4, y - 14.5],
        [x + 3.8, y - 1.5],
        [x - 3.8, y - 1.5],
      ],
      colors.text,
    );
  }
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
  if (has('curled-wig')) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        oval(ctx, head.x + side * 3.8, head.y - 0.5 + i * 2.4, 1.7, 1.5, look.hair);
      }
    }
  }
  if (has('sideburns') && !back) {
    for (const side of [-1, 1]) oval(ctx, head.x + side * 3.3, head.y + 1, 0.9, 1.9, look.hair);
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
  if (has('pointed-beard') && !back) {
    poly(
      ctx,
      [
        [head.x - 2, head.y + 2.4],
        [head.x + 2, head.y + 2.4],
        [head.x + dir * 0.4, head.y + 6.8],
      ],
      look.hair,
    );
    stroke(
      ctx,
      [
        [head.x - 2 + dir, head.y + 2.2],
        [head.x + 2 + dir, head.y + 2.2],
      ],
      look.hair,
      1,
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
  if (has('cap')) {
    ctx.fillStyle = colors.text;
    ctx.beginPath();
    ctx.arc(head.x, head.y - 0.8, head.r + 0.5, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // The top of the head, where a hat or an apple sits.
  const crown = head.y - head.r + 0.4;
  if (has('apple')) {
    oval(ctx, head.x, crown - 1.6, 1.9, 1.8, colors.danger);
    stroke(
      ctx,
      [
        [head.x, crown - 3.2],
        [head.x + 0.8, crown - 4.6],
      ],
      colors.chaletWood,
      0.7,
    );
  }
  if (has('tall-hat')) {
    oval(ctx, head.x, crown, 6, 1.6, colors.wood);
    poly(
      ctx,
      [
        [head.x - 3.6, crown],
        [head.x + 3.6, crown],
        [head.x + 2.4, crown - 7],
        [head.x - 2.4, crown - 7],
      ],
      colors.wood,
    );
  }
  if (has('stovepipe-hat')) {
    ctx.fillStyle = colors.background;
    ctx.fillRect(head.x - 3, crown - 9, 6, 9);
    ctx.fillRect(head.x - 4.8, crown - 0.8, 9.6, 1.6);
    // Snow settled on top of it.
    ctx.fillStyle = colors.text;
    ctx.fillRect(head.x - 3, crown - 9.6, 6, 1);
  }
  if (has('lamp')) {
    const lx = x + dir * 6;
    ctx.globalAlpha = 0.3;
    oval(ctx, lx, y - 8, 5, 5, colors.accent);
    ctx.globalAlpha = 1;
    ctx.fillStyle = colors.accent;
    ctx.fillRect(lx - 1.3, y - 9.5, 2.6, 3.2);
    stroke(
      ctx,
      [
        [lx - 1.3, y - 9.6],
        [lx, y - 11],
        [lx + 1.3, y - 9.6],
      ],
      colors.frostGlow,
      0.6,
    );
  }
  if (has('sparkler')) {
    const sx = x + dir * 5.5;
    const tip: [number, number] = [sx + dir * 2, y - 17];
    stroke(ctx, [[sx, y - 9], tip], colors.frostGlow, 0.6);
    // The sparks turn as he walks.
    const turn = character.stride * 3;
    for (let i = 0; i < 4; i++) {
      const a = turn + (i * Math.PI) / 4;
      stroke(
        ctx,
        [
          [tip[0] - Math.cos(a) * 2.4, tip[1] - Math.sin(a) * 2.4],
          [tip[0] + Math.cos(a) * 2.4, tip[1] + Math.sin(a) * 2.4],
        ],
        colors.accent,
        0.5,
      );
    }
    oval(ctx, tip[0], tip[1], 0.9, 0.9, colors.text);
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
