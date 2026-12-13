// The run's screens: the ring map, the card reward, the Brassmith's shop, the
// Winding Bench, and the two ways a run ends. Each is a pure read of the run plus
// its own pending choice, so the game's state never forks between screens.

import { FONT, PALETTE, VIEW } from '../config.js';
import { ROOM_TYPES } from '../world/map.js';
import { makeCard } from '../cards/catalog.js';
import { drawCard } from './cardface.js';

export function drawMap(ctx, run, opts = {}) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  title(ctx, 'THE RING MAP', `floor ${run.floor + 1} of 12 — choose the road, the Escapement ends the run`);

  const map = run.map;
  const x0 = 240;
  const x1 = 1040;
  const y0 = 620;
  const y1 = 130;
  const rowY = (f) => y0 - ((y0 - y1) * f) / (map.floors.length - 1);

  // Edges first, then nodes, so the road reads under the rooms.
  for (let f = 0; f < map.floors.length - 1; f += 1) {
    for (const node of map.floors[f]) {
      for (const e of node.edges) {
        const target = map.floors[f + 1][e];
        const ax = x0 + ((x1 - x0) * node.index) / Math.max(1, map.floors[f].length - 1 || 1);
        const bx = x0 + ((x1 - x0) * target.index) / Math.max(1, map.floors[f + 1].length - 1 || 1);
        ctx.strokeStyle = 'rgba(201,151,74,0.6)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(ax, rowY(f));
        ctx.lineTo(bx, rowY(f + 1));
        ctx.stroke();
      }
    }
  }

  map.floors.forEach((nodes, f) => {
    nodes.forEach((node, i) => {
      const x = x0 + ((x1 - x0) * i) / Math.max(1, nodes.length - 1 || 1);
      const y = rowY(f);
      const current = f === run.floor && !opts.pending;
      const reachable = f === run.floor;
      const kind = ROOM_TYPES[node.type];
      ctx.beginPath();
      ctx.arc(x, y, current ? 30 : 24, 0, Math.PI * 2);
      ctx.fillStyle = node.type === 'boss' ? '#241f14' : PALETTE.panel;
      ctx.fill();
      ctx.strokeStyle = current ? PALETTE.brassBright : reachable ? PALETTE.brass : 'rgba(201,151,74,0.4)';
      ctx.lineWidth = current ? 4 : 2.5;
      ctx.stroke();

      // The room's glyph and label.
      ctx.fillStyle = current ? PALETTE.brassBright : PALETTE.muted;
      ctx.font = `700 ${current ? 18 : 15}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(glyphFor(node.type), x, y - 1);
      ctx.font = `600 12px ${FONT}`;
      ctx.fillText(kind.label, x, y + 40);

      // The visited tick.
      if (run.visited.includes(`${f}:${i}`)) {
        ctx.fillStyle = PALETTE.good;
        ctx.font = `700 12px ${FONT}`;
        ctx.fillText('✓', x, y - 30);
      }
      ctx.textBaseline = 'alphabetic';
    });
  });

  sideNote(ctx, [
    'Skirmish: a fight and a card reward.',
    'Elite: harder, pays a relic.',
    'Brassmith: buy cards, relics and removal.',
    'Winding Bench: heal, or upgrade a card.',
    'Cache: gold, sometimes a card.',
    'The Escapement: the boss. The run ends here.',
  ], 40, 150);
}

function glyphFor(type) {
  return { battle: '⚔', elite: '☠', shop: '⚖', rest: '♨', treasure: '❖', boss: '♛' }[type] ?? '?';
}

export function drawReward(ctx, run, reward, opts = {}) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  title(ctx, 'THE ROOM PAYS OUT', `+${reward.gold} gold · choose one card to add, or take nothing`);
  reward.cards.forEach((offer, i) => {
    const x = 240 + i * 280;
    drawCard(ctx, makeCard(offer.id, offer.upgraded), x, 520, { lift: opts.hoverIndex === i });
  });
  sideNote(ctx, [
    'Take a card: click it.',
    'Skip: press S. Gold is already yours.',
    `Deck holds ${run.deck.length} cards.`,
  ], 900, 150);
}

export function drawShop(ctx, run, shop, opts = {}) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  title(ctx, 'THE BRASSMITH', `${run.gold} gold · prices fall a fifth with the Ledger of Rust`);
  shop.cards.forEach((offer, i) => {
    const x = 150 + i * 250;
    drawCard(ctx, makeCard(offer.id, offer.upgraded), x, 470, { lift: opts.hoverIndex === i });
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = `700 14px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${offer.price}g`, x + 75, 500);
  });
  // Relic stand.
  shop.relics.forEach((offer, i) => {
    const x = 180 + i * 300;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(x, 540, 240, 90);
    ctx.strokeStyle = PALETTE.brass;
    ctx.strokeRect(x + 1, 541, 238, 88);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 14px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(offer.name, x + 120, 575);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 11px ${FONT}`;
    ctx.fillText(offer.hint, x + 120, 598);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = `700 13px ${FONT}`;
    ctx.fillText(`${offer.price}g`, x + 120, 618);
  });
  // Removal service.
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`Remove a card from your deck — ${shop.removePrice}g (press R, then click the deck list)`, 640, 668);
  sideNote(ctx, [
    'Click a card or relic to buy it.',
    'R then a card name: remove it.',
    'Leave: press L.',
  ], 40, 150);
}

export function drawRest(ctx, run, opts = {}) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  title(ctx, 'THE WINDING BENCH', 'the mechanism pauses, and so do you');
  const heal = 18 + (run.relics.includes('quietEscapement') ? 6 : 0);
  const options = [
    { key: 'H', label: `Rest — heal ${heal} HP`, hint: `now ${run.hp} / ${run.maxHp}` },
    { key: 'U', label: 'Reflect — upgrade a card', hint: `${run.deck.filter((c) => !c.upgraded).length} cards can still be upgraded` },
  ];
  options.forEach((o, i) => {
    const x = 340 + i * 300;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(x, 260, 260, 120);
    ctx.strokeStyle = opts.hoverIndex === i ? PALETTE.brassBright : PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, 262, 256, 116);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 16px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(o.label, x + 130, 310);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 12px ${FONT}`;
    ctx.fillText(o.hint, x + 130, 340);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillText(`press ${o.key}`, x + 130, 364);
  });
  sideNote(ctx, ['Click a choice, or press its key.'], 40, 150);
}

export function drawVictory(ctx, run) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  title(ctx, 'THE ESCAPEMENT STANDS WOUND', 'the run ends — the sky keeps its time');
  const score = run.score + run.floor * 100 + run.gold;
  const lines = [
    `Score ${score}`,
    `Floors climbed ${run.floor + 1} of 12`,
    `Mechanisms unwound ${run.kills}`,
    `Cards in the deck ${run.deck.length}`,
    `Relics carried ${run.relics.length}`,
    `Gold unspent ${run.gold}`,
  ];
  ctx.textAlign = 'center';
  lines.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? PALETTE.brassBright : PALETTE.text;
    ctx.font = i === 0 ? `700 30px ${FONT}` : `500 16px ${FONT}`;
    ctx.fillText(line, 640, 260 + i * 44);
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 13px ${FONT}`;
  ctx.fillText('press N to wind a new run', 640, 620);
}

export function drawGameOver(ctx, run) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  title(ctx, 'THE CARTOGRAPHER STOPS', 'the run ends here — the sky keeps turning');
  const score = run.score + run.floor * 100 + run.gold;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText(`Score ${score}`, 640, 300);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `500 16px ${FONT}`;
  ctx.fillText(`Reached floor ${run.floor + 1} of 12 · deck of ${run.deck.length} · ${run.relics.length} relics`, 640, 350);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 13px ${FONT}`;
  ctx.fillText('press N to wind a new run', 640, 620);
}

export function drawTitle(ctx, run) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Brass rings behind the title.
  ctx.strokeStyle = 'rgba(201,151,74,0.25)';
  for (let r = 60; r < 420; r += 46) {
    ctx.beginPath();
    ctx.arc(640, 300, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 64px ${FONT}`;
  ctx.fillText('BRASSWAKE', 640, 280);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `italic 20px ${FONT}`;
  ctx.fillText('wind the brass sky', 640, 330);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 14px ${FONT}`;
  ctx.fillText('a roguelike deckbuilder — 72 cards, 12 floors, 12 relics, 12 mechanisms', 640, 420);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 17px ${FONT}`;
  ctx.fillText('press Space or click to begin the climb', 640, 520);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 12px ${FONT}`;
  ctx.fillText('click a card to play it · click an enemy to aim · E ends the turn', 640, 560);
}

function title(ctx, big, small) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText(big, 640, 118);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `italic 14px ${FONT}`;
  ctx.fillText(small, 640, 146);
}

function sideNote(ctx, lines, x, y) {
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 12px ${FONT}`;
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * 20));
}
