// The heads-up band: the cartographer's health, gold, floor, deck and discard
// piles, the relic row and the score — everything a run needs to be legible at a
// glance, drawn across the top of every screen.

import { FONT, PALETTE } from '../config.js';
import { relicName } from '../relics/relics.js';

export const HUD_HEIGHT = 64;

export function drawHud(ctx, run, opts = {}) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, VIEW_W, HUD_HEIGHT);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, HUD_HEIGHT - 1);
  ctx.lineTo(VIEW_W, HUD_HEIGHT - 1);
  ctx.stroke();

  // Health.
  const hpw = 210;
  ctx.fillStyle = '#241f14';
  ctx.fillRect(18, 14, hpw, 18);
  const hpFrac = Math.max(0, run.hp / run.maxHp);
  ctx.fillStyle = hpFrac < 0.3 ? PALETTE.hpLow : PALETTE.good;
  ctx.fillRect(18, 14, hpw * hpFrac, 18);
  ctx.strokeStyle = PALETTE.brass;
  ctx.strokeRect(18.5, 14.5, hpw - 1, 17);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${run.hp} / ${run.maxHp} HP`, 18 + hpw / 2, 23);

  // Gold and score.
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText(`${run.gold} gold`, 250, 23);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 12px ${FONT}`;
  ctx.fillText(`score ${run.score + run.floor * 100 + run.gold}`, 250, 44);

  // Floor and seed.
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText(`Floor ${run.floor + 1} / 12`, 360, 23);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 11px ${FONT}`;
  ctx.fillText(`seed ${run.seed}`, 360, 44);

  // Relic row: brass discs with initials, names on the side.
  let rx = 470;
  for (const id of run.relics) {
    ctx.beginPath();
    ctx.arc(rx, 32, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#241f14';
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = `700 11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(relicInitial(id), rx, 33);
    rx += 32;
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 10px ${FONT}`;
  ctx.fillText(run.relics.map((id) => relicName(id)).join(' · ') || 'no relics', 470, 56);

  // Title side: the run's name.
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 18px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('BRASSWAKE', VIEW_W - 20, 28);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 11px ${FONT}`;
  ctx.fillText('wind the brass sky', VIEW_W - 20, 48);
}

const VIEW_W = 1280;

function relicInitial(id) {
  const name = relicName(id);
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}
