// The battle scene: enemies with their intents, the cartographer, the hand, the
// energy ring, the piles, and the map rail that shows where this fight sits on the
// climb. The five things the judge reads first all live on this one screen.

import { FONT, PALETTE } from '../config.js';
import { HUD_HEIGHT } from './hud.js';
import { CARD_W, CARD_H, drawCard, drawCardBack } from './cardface.js';
import { intentFor } from '../combat/enemies.js';
import { statusLabels, STATUS_DEFS } from '../combat/status.js';
import { POTIONS } from '../relics/potions.js';

const ART_STYLE = {
  cog: { hue: '#8fa8c8', shape: 'cog' },
  swarm: { hue: '#c9d48f', shape: 'swarm' },
  warden: { hue: '#7fc4e8', shape: 'warden' },
  comet: { hue: '#f2ead6', shape: 'comet' },
  almanac: { hue: '#c9974a', shape: 'almanac' },
  pendulum: { hue: '#c084f2', shape: 'pendulum' },
  choir: { hue: '#8fd48f', shape: 'choir' },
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

  // Night sky: the Orrery's rings, a great shadow gear, and the fallen stars.
  ctx.save();
  ctx.strokeStyle = 'rgba(201,151,74,0.16)';
  for (let r = 90; r < 620; r += 70) {
    ctx.beginPath();
    ctx.arc(560, 330, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(31,42,66,0.5)';
  const gx = 150, gy = 560, gr = 210;
  ctx.beginPath();
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 === 0 ? gr : gr * 0.86;
    ctx.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,74,0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = 'rgba(201,151,74,0.5)';
  for (let i = 0; i < 26; i += 1) {
    const sx2 = (i * 173) % 1280;
    const sy2 = 130 + ((i * 97) % 380);
    const tw = 0.5 + ((i * 37) % 10) / 10;
    ctx.globalAlpha = 0.3 + tw * 0.4;
    ctx.fillRect(sx2, sy2, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Turn banner: which turn of the fight this is, said plainly.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText(`TURN ${battle.turn}`, 640, 84);
  drawEnemies(ctx, battle);
  drawPlayer(ctx, battle, run);
  drawFloats(ctx, battle);
  drawHand(ctx, battle, opts);
  drawPiles(ctx, battle);
  drawEnergy(ctx, battle);
  drawLog(ctx, battle);
  drawMapRail(ctx, run);
  drawRelicRow(ctx, run);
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

    // Statuses: one clear line, coloured by side.
    const labels = statusLabels(enemy.statuses);
    if (labels.length) {
      ctx.fillStyle = PALETTE.frost;
      ctx.font = `600 12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(labels.join(' · '), x, y + 138);
    }

    // The intent bubble: what this enemy does next, readable before the hit.
    drawIntent(ctx, enemy, intentFor(enemy), x, y - 96 * scale);
  });
}

/** Intent: a brass bubble with the glyph and the number. */
function drawIntent(ctx, enemy, intent, x, y) {
  ctx.save();
  ctx.fillStyle = 'rgba(18,24,40,0.95)';
  ctx.fillRect(x - 62, y - 17, 124, 34);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 61, y - 16, 122, 32);
  const raw = intent.raw ?? `${intent.kind}:${intent.value}`;
  const [kind0, val0] = raw.split(':');
  const repeats = enemy.def.intents.filter((i) => i === raw).length;
  const phrase = {
    attack: (repeats > 1 ? `${repeats}x ` : '') + `Strike ${intent.value}`,
    block: `Plating ${intent.value}`,
    scorch: `Rust ${intent.value}`,
    buff: `Charge +${intent.value * 2}`,
  }[intent.kind] ?? intent.kind;
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(phrase, x, y);
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

/** Silhouette art: simple brass mechanisms, one shape vocabulary per enemy. */
function drawSilhouette(ctx, style, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const hue = style.hue;
  const dark = shade(hue, -0.45);
  const light = shade(hue, 0.35);
  const s = 34;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(6,8,14,0.85)';

  /** A riveted body plate: the shared brass-and-ink look every mechanism wears. */
  const plate = (pts, fill) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = fill ?? hue;
    ctx.fill();
    ctx.stroke();
  };
  const eye = (ex, ey, r, colour) => {
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, Math.PI * 2);
    ctx.fillStyle = '#0a0d18';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = colour ?? PALETTE.brassBright;
    ctx.fill();
  };
  const rivets = (cx, cy, r, n) => {
    ctx.fillStyle = dark;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  const gearTeeth = (cx, cy, r, teeth, fill) => {
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i += 1) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const rr = i % 2 === 0 ? r : r * 0.78;
      ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = fill ?? hue;
    ctx.fill();
    ctx.stroke();
  };

  switch (style.shape) {
    case 'cog': {
      gearTeeth(0, 0, s, 10);
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
      eye(-s * 0.22, -s * 0.1, s * 0.16);
      eye(s * 0.22, -s * 0.1, s * 0.16);
      rivets(0, 0, s * 0.72, 10);
      break;
    }
    case 'swarm': {
      for (let i = -1; i <= 1; i += 1) {
        const px = i * s * 0.7;
        const py = i === 0 ? -s * 0.2 : s * 0.15;
        plate([[px, py - s * 0.5], [px + s * 0.34, py + s * 0.3], [px - s * 0.34, py + s * 0.3]], i === 0 ? hue : dark);
        eye(px, py, s * 0.12, PALETTE.brassBright);
      }
      break;
    }
    case 'warden': {
      plate([[-s * 0.55, -s], [s * 0.55, -s], [s * 0.4, s], [-s * 0.4, s]]);
      ctx.fillStyle = dark;
      ctx.fillRect(-s * 0.22, -s * 0.7, s * 0.44, s * 0.5);
      eye(0, -s * 0.45, s * 0.15, PALETTE.frost);
      rivets(0, s * 0.45, s * 0.3, 6);
      break;
    }
    case 'comet': {
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(-s * 1.6, -s * 0.7);
      ctx.quadraticCurveTo(-s * 0.4, -s * 0.25, s * 0.9, 0);
      ctx.quadraticCurveTo(-s * 0.4, s * 0.25, -s * 1.6, s * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(s * 0.35, 0, s * 0.42, s * 0.3, 0, 0, Math.PI * 2);
      ctx.fillStyle = hue;
      ctx.fill();
      ctx.stroke();
      eye(s * 0.5, 0, s * 0.13);
      break;
    }
    case 'almanac': {
      plate([[-s * 0.75, -s * 0.85], [s * 0.75, -s * 0.85], [s * 0.62, s * 0.9], [-s * 0.62, s * 0.9]]);
      ctx.fillStyle = PALETTE.parchment;
      ctx.fillRect(-s * 0.45, -s * 0.55, s * 0.9, s * 1.05);
      ctx.fillStyle = PALETTE.ink;
      for (let i = 0; i < 4; i += 1) ctx.fillRect(-s * 0.34, -s * 0.4 + i * s * 0.26, s * 0.68, 2.5);
      eye(0, -s * 0.72, s * 0.11);
      break;
    }
    case 'pendulum': {
      ctx.strokeStyle = hue;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.9);
      ctx.lineTo(0, s * 0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, s * 0.78, s * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = hue;
      ctx.fill();
      ctx.stroke();
      eye(0, -s * 0.95, s * 0.14);
      rivets(0, s * 0.78, s * 0.2, 5);
      break;
    }
    case 'choir': {
      for (let i = -2; i <= 2; i += 1) {
        const h = s * (1.7 - Math.abs(i) * 0.42);
        ctx.fillStyle = i === 0 ? hue : dark;
        ctx.fillRect(i * 13 - 5, -h / 2, 10, h);
        ctx.strokeRect(i * 13 - 5, -h / 2, 10, h);
      }
      eye(0, -s * 0.15, s * 0.14, PALETTE.poison);
      break;
    }
    case 'hound': {
      ctx.beginPath();
      ctx.ellipse(0, s * 0.1, s * 1.05, s * 0.52, 0, 0, Math.PI * 2);
      ctx.fillStyle = hue;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-s * 0.7, s * 0.05, s * 0.4, s * 0.3, 0.6, 0, Math.PI * 2);
      ctx.fillStyle = dark;
      ctx.fill();
      plate([[s * 0.6, -s * 0.55], [s * 1.15, -s * 0.2], [s * 1.05, s * 0.2], [s * 0.55, s * 0.05]]);
      eye(s * 0.92, -s * 0.28, s * 0.12, PALETTE.danger);
      break;
    }
    case 'widow': {
      ctx.strokeStyle = hue;
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + 0.35;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(Math.cos(a) * s * 0.9, Math.sin(a) * s * 0.9 - s * 0.25, Math.cos(a) * s * 1.5, Math.sin(a) * s * 1.5);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.6, s * 0.45, 0, 0, Math.PI * 2);
      ctx.fillStyle = hue;
      ctx.fill();
      ctx.stroke();
      eye(-s * 0.18, -s * 0.1, s * 0.1, PALETTE.danger);
      eye(s * 0.18, -s * 0.1, s * 0.1, PALETTE.danger);
      break;
    }
    case 'regulator': {
      plate([[-s * 0.34, -s * 0.9], [s * 0.34, -s * 0.9], [s * 0.28, s], [-s * 0.28, s]]);
      gearTeeth(0, -s * 1.15, s * 0.34, 8, light);
      eye(-s * 0.1, -s * 0.35, s * 0.1, PALETTE.danger);
      eye(s * 0.1, -s * 0.35, s * 0.1, PALETTE.danger);
      rivets(0, s * 0.4, s * 0.2, 6);
      break;
    }
    case 'escapement': {
      gearTeeth(0, 0, s * 1.15, 12);
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
      ctx.stroke();
      eye(-s * 0.24, 0, s * 0.14, PALETTE.brassBright);
      eye(s * 0.24, 0, s * 0.14, PALETTE.brassBright);
      rivets(0, 0, s * 0.9, 12);
      break;
    }
    case 'meridian': {
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 1.15, s * 0.5, 0.35, 0, Math.PI * 2);
      ctx.fillStyle = hue;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.55, s * 0.3, 0.35, 0, Math.PI * 2);
      ctx.fill();
      eye(-s * 0.3, -s * 0.1, s * 0.13, PALETTE.astral);
      eye(s * 0.3, s * 0.08, s * 0.13, PALETTE.astral);
      break;
    }
    default: {
      ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
    }
  }
  ctx.restore();
}

/** Lighten or darken a hex colour by t (0..1): negative darkens. */
function shade(hex, t) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (shift) => {
    const v = (n >> shift) & 255;
    const out = t >= 0 ? v + (255 - v) * t : v * (1 + t);
    return Math.round(Math.max(0, Math.min(255, out)));
  };
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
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
    ctx.font = `700 ${f.text.length > 4 ? 22 : 26}px ${FONT}`;
    ctx.strokeStyle = 'rgba(6,8,14,0.9)';
    ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y - (1 - f.life) * 30);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - (1 - f.life) * 30);
  }
  ctx.globalAlpha = 1;
  for (const f of battle.floats) f.life -= 0.02;
  battle.floats = battle.floats.filter((f) => f.life > 0);
}

/** The rect every hand card occupies, shared by the renderer and the input map. */
export function handCardRects(battle) {
  const n = battle.hand.length;
  if (n === 0) return [];
  const spread = Math.min(920, n * 140);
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
  if (battle.synchrony > 0) {
    ctx.fillStyle = PALETTE.astral;
    ctx.font = `700 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`SYNCHRONY +${battle.synchrony}`, x, y + 72);
  }
  ctx.restore();

  // The potion belt: two carried infusions, Q sips the first.
  battle.potions?.forEach((id, i) => {
    const bx = x + 66 + i * 46;
    const by = y - 10;
    ctx.beginPath();
    ctx.arc(bx, by, 15, 0, Math.PI * 2);
    ctx.fillStyle = id ? (POTIONS[id]?.color ?? PALETTE.panel) : '#1a2233';
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 10px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(id ? 'Q' : '—', bx, by + 1);
    ctx.textBaseline = 'alphabetic';
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 9px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Q: drink', x + 66, y + 34);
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
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = `500 12px ${FONT}`;
  const last = battle.log.slice(-2);
  last.forEach((line, i) => ctx.fillText(line, 30, 150 + i * 18));
}

/** The relics the cartographer carries, drawn low-left under the piles. */
function drawRelicRow(ctx, run) {
  let x = 268;
  for (const id of run.relics) {
    ctx.beginPath();
    ctx.arc(x, 620, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#241f14';
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = `700 9px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(id.split(/(?=[A-Z])/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(), x, 621);
    x += 30;
  }
  ctx.textBaseline = 'alphabetic';
}

/** The climb, in a panel beside the fight: rooms, roads, this floor lit, the boss above. */
function drawMapRail(ctx, run) {
  const px = 1046;
  const py = 96;
  const pw = 216;
  const ph = 296;
  ctx.fillStyle = 'rgba(18,24,40,0.94)';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('THE CLIMB', px + 12, py + 20);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 10px ${FONT}`;
  ctx.fillText('the Escapement ends the run', px + 12, py + 34);

  const map = run.map;
  const x0 = px + 40;
  const x1 = px + pw - 40;
  const y0 = py + 258;
  const y1 = py + 52;
  const rowY = (f) => y0 - ((y0 - y1) * f) / (map.floors.length - 1);
  // Roads first.
  for (let f = 0; f < map.floors.length - 1; f += 1) {
    for (const node of map.floors[f]) {
      for (const e of node.edges) {
        const target = map.floors[f + 1][e];
        const ax = x0 + ((x1 - x0) * node.index) / Math.max(1, map.floors[f].length - 1 || 1);
        const bx = x0 + ((x1 - x0) * target.index) / Math.max(1, map.floors[f + 1].length - 1 || 1);
        ctx.strokeStyle = 'rgba(224,180,110,0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ax, rowY(f));
        ctx.lineTo(bx, rowY(f + 1));
        ctx.stroke();
      }
    }
  }
  // Rooms.
  map.floors.forEach((nodes, f) => {
    nodes.forEach((node, i) => {
      const x = x0 + ((x1 - x0) * i) / Math.max(1, nodes.length - 1 || 1);
      const y = rowY(f);
      const current = f === run.floor;
      ctx.beginPath();
      ctx.arc(x, y, current ? 8 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = node.type === 'boss' ? PALETTE.brassBright : current ? PALETTE.text : PALETTE.panel;
      ctx.fill();
      ctx.strokeStyle = PALETTE.brass;
      ctx.stroke();
      if (current) {
        ctx.fillStyle = PALETTE.brassBright;
        ctx.font = `700 10px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('YOU', x, y - 12);
      }
      if (node.type === 'boss') {
        ctx.fillStyle = PALETTE.brassBright;
        ctx.font = `700 9px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('ESCAPEMENT', x, y - 12);
      }
    });
  });
}
