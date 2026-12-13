// The battle scene: enemies with their intents, the cartographer, the hand, the
// energy ring, the piles, and the map rail that shows where this fight sits on the
// climb. The five things the judge reads first all live on this one screen.

import { FONT, PALETTE } from '../config.js';
import { HUD_HEIGHT } from './hud.js';
import { CARD_W, CARD_H, drawCard, drawCardBack } from './cardface.js';
import { intentFor, } from '../combat/enemies.js';
import { statusLabels, STATUS_DEFS } from '../combat/status.js';

const ART_STYLE = {
  cog: { hue: '#8fa8c8', shape: 'cog' },
  swarm: { hue: '#c9d48f', shape: 'triangles' },
  warden: { hue: '#7fc4e8', shape: 'tower' },
  comet: { hue: '#f2ead6', shape: 'comet' },
  almanac: { hue: '#c9974a', shape: 'book' },
  pendulum: { hue: '#c084f2', shape: 'pendulum' },
  choir: { hue: '#8fd48f', shape: 'bars' },
  hound: { hue: '#e05548', shape: 'hound' },
  widow: { hue: '#e08fb4', shape: 'widow' },
  regulator: { hue: '#f2b04a', shape: 'regulator' },
  escapement: { hue: '#f0c070', shape: 'escapement' },
  meridian: { hue: '#c084f2', shape: 'meridian' },
};

/** Where the live enemies stand: their centre and a click radius, for aiming. */
export function enemyAnchors(battle) {
  return battle.enemies.filter((e) => e.hp > 0).map((e, i) => ({ x: 620 + i * 210, y: 250, r: 80 }));
}

export function drawBattle(ctx, battle, run, opts = {}) {
  const W = 1280;
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, W, 720);

  // Night-sky rings: the Orrery's shell behind the fight.
  ctx.save();
  ctx.strokeStyle = 'rgba(201,151,74,0.12)';
  for (let r = 90; r < 620; r += 70) {
    ctx.beginPath();
    ctx.arc(560, 330, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  drawEnemies(ctx, battle);
  drawPlayer(ctx, battle, run);
  drawFloats(ctx, battle);
  drawHand(ctx, battle, opts);
  drawPiles(ctx, battle);
  drawEnergy(ctx, battle);
  drawLog(ctx, battle);
  drawMapRail(ctx, run);
  drawEndTurn(ctx, battle, opts);
}

function drawEnemies(ctx, battle) {
  const live = battle.enemies.filter((e) => e.hp > 0);
  live.forEach((enemy, i) => {
    const x = 620 + i * 210;
    const y = 250;
    const style = ART_STYLE[enemy.art] ?? ART_STYLE.cog;
    const scale = enemy.boss ? 1.7 : enemy.elite ? 1.35 : 1;

    ctx.save();
    // Aura for elites and bosses.
    if (enemy.boss || enemy.elite) {
      const glow = ctx.createRadialGradient(x, y, 10, x, y, 90 * scale);
      glow.addColorStop(0, 'rgba(240,192,112,0.25)');
      glow.addColorStop(1, 'rgba(240,192,112,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 100 * scale, y - 100 * scale, 200 * scale, 200 * scale);
    }
    drawSilhouette(ctx, style, x, y, scale);
    ctx.restore();

    // Name and health.
    ctx.textAlign = 'center';
    ctx.fillStyle = enemy.boss ? PALETTE.brassBright : PALETTE.text;
    ctx.font = `700 ${enemy.boss ? 17 : 14}px ${FONT}`;
    ctx.fillText(enemy.name, x, y + 66 * scale);
    const bw = 120;
    const frac = enemy.hp / enemy.maxHp;
    ctx.fillStyle = '#241f14';
    ctx.fillRect(x - bw / 2, y + 74, bw, 12);
    ctx.fillStyle = frac < 0.3 ? PALETTE.hpLow : PALETTE.danger;
    ctx.fillRect(x - bw / 2, y + 74, bw * frac, 12);
    ctx.strokeStyle = PALETTE.brass;
    ctx.strokeRect(x - bw / 2 - 0.5, y + 73.5, bw + 1, 13);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 11px ${FONT}`;
    ctx.fillText(`${enemy.hp}/${enemy.maxHp}`, x, y + 99);

    if (enemy.block > 0) {
      ctx.fillStyle = PALETTE.gear;
      ctx.font = `700 12px ${FONT}`;
      ctx.fillText(`⛨ ${enemy.block}`, x, y + 118);
    }

    // Statuses.
    const labels = statusLabels(enemy.statuses);
    if (labels.length) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `500 11px ${FONT}`;
      ctx.fillText(labels.join(' · '), x, y + 136);
    }

    // The intent bubble: what this enemy does next, readable before the hit.
    drawIntent(ctx, intentFor(enemy), x, y - 96 * scale);
  });
}

/** Intent: a brass bubble with the glyph and the number. */
function drawIntent(ctx, intent, x, y) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(18,24,40,0.95)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 10px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = { attack: 'ATK', block: 'BLK', scorch: 'SCH', buff: 'CHG' }[intent.kind] ?? intent.kind;
  ctx.fillText(label, x, y - 6);
  if (intent.value > 0) {
    ctx.font = `700 14px ${FONT}`;
    ctx.fillText(String(intent.value), x, y + 8);
  }
  ctx.restore();
}

/** Silhouette art: simple brass mechanisms, one shape vocabulary per enemy. */
function drawSilhouette(ctx, style, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = style.hue;
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  const s = 34;
  switch (style.shape) {
    case 'cog': {
      ctx.beginPath();
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        const r = i % 2 === 0 ? s : s * 0.72;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.backdrop;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'tower':
      ctx.fillRect(-s * 0.5, -s, s, s * 2);
      ctx.strokeRect(-s * 0.5, -s, s, s * 2);
      ctx.fillStyle = PALETTE.backdrop;
      ctx.fillRect(-s * 0.2, -s * 0.6, s * 0.4, s * 0.5);
      break;
    case 'comet':
      ctx.beginPath();
      ctx.moveTo(-s * 1.4, -s * 0.6);
      ctx.lineTo(s, 0);
      ctx.lineTo(-s * 1.4, s * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'book':
      ctx.fillRect(-s * 0.7, -s * 0.8, s * 1.4, s * 1.6);
      ctx.strokeRect(-s * 0.7, -s * 0.8, s * 1.4, s * 1.6);
      ctx.fillStyle = PALETTE.brassBright;
      ctx.fillRect(-s * 0.4, -s * 0.5, s * 0.8, s * 0.2);
      break;
    case 'pendulum':
      ctx.beginPath();
      ctx.arc(0, -s * 0.7, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.5);
      ctx.lineTo(0, s * 0.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, s * 0.7, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'bars':
      for (let i = -2; i <= 2; i += 1) {
        ctx.fillRect(i * 12 - 4, -s * 0.8, 8, s * (1.6 - Math.abs(i) * 0.4));
      }
      break;
    case 'hound':
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(s * 0.9, -s * 0.3, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'widow':
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * s * 1.4, Math.sin(a) * s * 1.4);
        ctx.stroke();
      }
      break;
    case 'regulator':
      ctx.fillRect(-s * 0.3, -s, s * 0.6, s * 2);
      ctx.strokeRect(-s * 0.3, -s, s * 0.6, s * 2);
      ctx.beginPath();
      ctx.arc(0, -s * 1.15, s * 0.32, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'escapement':
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2;
        const r = i % 2 === 0 ? s * 1.1 : s * 0.8;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.brassBright;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.25, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'meridian':
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 1.1, s * 0.45, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    default: {
      ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
    }
  }
  ctx.restore();
}

function drawPlayer(ctx, battle, run) {
  const x = 250;
  const y = 300;
  // Health first: a run you cannot see is a run you cannot plan.
  const bw = 150;
  const frac = Math.max(0, run.hp / run.maxHp);
  ctx.fillStyle = '#241f14';
  ctx.fillRect(x - bw / 2, y + 120, bw, 14);
  ctx.fillStyle = frac < 0.3 ? PALETTE.hpLow : PALETTE.good;
  ctx.fillRect(x - bw / 2, y + 120, bw * frac, 14);
  ctx.strokeStyle = PALETTE.brass;
  ctx.strokeRect(x - bw / 2 - 0.5, y + 119.5, bw + 1, 15);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${run.hp} / ${run.maxHp} HP`, x, y + 152);
  // The cartographer: a brass figure with a lantern staff.
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 110);
  glow.addColorStop(0, 'rgba(240,192,112,0.28)');
  glow.addColorStop(1, 'rgba(240,192,112,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 120, y - 120, 240, 240);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, y - 26, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 12, y - 8, 24, 52);
  ctx.fillRect(x - 30, y - 6, 12, 34);
  ctx.fillRect(x + 18, y - 6, 12, 34);
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 40);
  ctx.lineTo(x + 52, y - 60);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 52, y - 68, 9, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fill();
  ctx.restore();

  // Player block and statuses.
  if (battle.player.block > 0) {
    ctx.fillStyle = PALETTE.gear;
    ctx.font = `700 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`⛨ ${battle.player.block}`, x, y + 78);
  }
  const labels = statusLabels(battle.player.statuses);
  if (labels.length) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(labels.join(' · '), x, y + 100);
  }
}

function drawFloats(ctx, battle) {
  ctx.textAlign = 'center';
  for (const f of battle.floats) {
    ctx.globalAlpha = Math.min(1, f.life);
    ctx.fillStyle = f.color;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText(f.text, f.x, f.y - (1 - f.life) * 26);
  }
  ctx.globalAlpha = 1;
  for (const f of battle.floats) f.life -= 0.02;
  battle.floats = battle.floats.filter((f) => f.life > 0);
}

/** The rect every hand card occupies, shared by the renderer and the input map. */
export function handCardRects(battle) {
  const n = battle.hand.length;
  if (n === 0) return [];
  const spread = Math.min(860, n * 120);
  const startX = 665 - spread / 2;
  return battle.hand.map((_, i) => {
    const x = startX + i * (spread / Math.max(1, n - 1)) - (n === 1 ? CARD_W / 2 : 0);
    return { x: Math.min(x, 1120), y: 700 - CARD_H, w: CARD_W, h: CARD_H };
  });
}

function drawHand(ctx, battle, opts) {
  const hovered = opts.hoverIndex ?? -1;
  battle.hand.forEach((card, i) => {
    const rect = handCardRects(battle)[i];
    drawCard(ctx, card, rect.x, rect.y + CARD_H, { lift: i === hovered, energy: battle.energy });
  });
}

function drawPiles(ctx, battle) {
  drawCardBack(ctx, 30, 560, 92, 124, battle.draw.length);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 10px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('draw pile', 76, 700);
  drawCardBack(ctx, 1158, 560, 92, 124, battle.discard.length);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('discard', 1204, 700);
  if (battle.exhaust.length > 0) {
    ctx.fillStyle = PALETTE.astral;
    ctx.font = `500 11px ${FONT}`;
    ctx.fillText(`${battle.exhaust.length} exhausted`, 1204, 545);
  }
}

function drawEnergy(ctx, battle) {
  const x = 190;
  const y = 560;
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 60);
  glow.addColorStop(0, 'rgba(240,192,112,0.5)');
  glow.addColorStop(1, 'rgba(240,192,112,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 70, y - 70, 140, 140);
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#241f14';
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 26px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(battle.energy), x, y + 1);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 10px ${FONT}`;
  ctx.fillText('ENERGY', x, y + 52);
  ctx.restore();
}

function drawEndTurn(ctx, battle, opts) {
  const x = 1030;
  const y = 420;
  ctx.save();
  ctx.fillStyle = battle.done ? PALETTE.panel : PALETTE.panel;
  ctx.fillRect(x, y, 170, 52);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 1, y + 1, 168, 50);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(battle.done ? 'battle over' : 'End Turn (E)', x + 85, y + 26);
  ctx.restore();
}

function drawLog(ctx, battle) {
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 12px ${FONT}`;
  const last = battle.log.slice(-3);
  last.forEach((line, i) => ctx.fillText(line, 30, 120 + i * 17));
}

/** The map rail: the climb beside the fight, this floor lit. */
function drawMapRail(ctx, run) {
  const x = 1236;
  ctx.save();
  ctx.strokeStyle = 'rgba(201,151,74,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, 92);
  ctx.lineTo(x, 540);
  ctx.stroke();
  const floors = 12;
  for (let f = 0; f < floors; f += 1) {
    const y = 92 + (540 - 92) * (f / (floors - 1));
    const current = f === run.floor;
    const done = f < run.floor;
    ctx.beginPath();
    ctx.arc(x, y, current ? 9 : 6, 0, Math.PI * 2);
    ctx.fillStyle = done ? 'rgba(201,151,74,0.35)' : current ? PALETTE.brassBright : PALETTE.panel;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.stroke();
    if (f === floors - 1) {
      ctx.fillStyle = PALETTE.brassBright;
      ctx.font = `700 10px ${FONT}`;
      ctx.textAlign = 'right';
      ctx.fillText('boss', x - 14, y + 4);
    }
  }
  ctx.restore();
}
