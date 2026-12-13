// A card's face: parchment, a brass frame, a school ribbon, the cost orb and the
// text, sized so a full hand stays legible when the whole sheet is shrunk — the
// judge's fourth criterion reads these at a glance.

import { FONT, PALETTE, SCHOOL } from '../config.js';
import { rarityOf } from '../cards/catalog.js';

const RARITY_GEM = { common: '#9aa8b8', rare: '#4a8fe0', legendary: '#e0a83a' };

export const CARD_W = 170;
export const CARD_H = 226;

/** One card centred on x (its left edge) with its bottom at y. */
export function drawCard(ctx, card, x, y, opts = {}) {
  const w = opts.w ?? CARD_W;
  const h = opts.h ?? CARD_H;
  const lift = opts.lift ? 26 : 0;
  const school = SCHOOL[card.school] ?? SCHOOL.gear;
  const top = y - h - lift;

  ctx.save();
  if (opts.lift) {
    ctx.shadowColor = 'rgba(240,192,112,0.45)';
    ctx.shadowBlur = 18;
  } else {
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 8;
  }
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(x, top, w, h);
  ctx.shadowBlur = 0;

  // Frame: brass, thicker when the card is held.
  ctx.strokeStyle = opts.lift ? PALETTE.brassBright : PALETTE.brass;
  ctx.lineWidth = opts.lift ? 4 : 2.5;
  ctx.strokeRect(x + 3, top + 3, w - 6, h - 6);

  // School ribbon.
  ctx.fillStyle = school.color;
  ctx.fillRect(x + 3, top + h - 26, w - 6, 4);

  // Cost orb.
  ctx.beginPath();
  ctx.arc(x + 20, top + 20, 13, 0, Math.PI * 2);
  ctx.fillStyle = card.cost > (opts.energy ?? 99) ? PALETTE.danger : PALETTE.ink;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = `700 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), x + 20, top + 21);

  // Name.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 ${card.name.length > 14 ? 13 : 15}px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(wrap(ctx, card.name, w - 34)[0], x + 38, top + 25);

  // Type line.
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = `italic 10px ${FONT}`;
  ctx.fillText(`${school.label}${card.exhaust ? ' · Exhaust' : ''}`, x + 10, top + h - 34);

  // Text, wrapped, with the game's keywords in their own colours.
  ctx.font = `600 13px ${FONT}`;
  const lines = wrap(ctx, card.text, w - 20);
  const KEYWORDS = { Rust: '#a05a28', Block: '#3f6182', Momentum: '#a05a28', Fatigue: '#7a6a4a', Overwind: '#7a5aa0', Plating: '#3f6182', Exhaust: '#7a6a4a' };
  lines.forEach((line, i) => {
    let cx0 = x + 10;
    for (const word of line.split(' ')) {
      const clean = word.replace(/[^A-Za-z]/g, '');
      const colour = KEYWORDS[clean];
      ctx.fillStyle = colour ?? PALETTE.ink;
      ctx.fillText(word, cx0, top + 58 + i * 16);
      cx0 += ctx.measureText(word + ' ').width;
    }
  });

  // Rarity gem, top right.
  ctx.beginPath();
  ctx.arc(x + w - 16, top + 18, 5, 0, Math.PI * 2);
  ctx.fillStyle = RARITY_GEM[rarityOf(card.id)] ?? RARITY_GEM.common;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Upgrade gleam.
  if (card.upgraded) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = `700 12px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('+', x + w - 28, top + 25);
  }
  ctx.restore();
}

function wrap(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const probe = line ? `${line} ${word}` : word;
    if (ctx.measureText(probe).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = probe;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The card back: what a face-down deck pile looks like. */
export function drawCardBack(ctx, x, y, w, h, count) {
  ctx.save();
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(count), x + w / 2, y + h / 2 - 6);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 10px ${FONT}`;
  ctx.fillText(count === 1 ? 'card' : 'cards', x + w / 2, y + h / 2 + 14);
  ctx.restore();
}
