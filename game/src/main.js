// BRASSWAKE's screens and the wiring between them. One state machine: title, map,
// battle, reward, shop, bench, upgrade, remove, victory, defeat. Every screen reads
// the run; every transition writes it, so the run is the single source of truth.

import { VIEW, FONT, PALETTE } from './config.js';
import {
  createRun, battleForRoom, settleBattle, cardRewards, goldReward,
  addCard, upgradeCard, removeCard,
} from './world/run.js';
// battleForRoom comes from the run: the run owns the encounter.
import { canPlay, endTurn, checkBattleEnd, playCard } from './combat/battle.js';
import { createInput, ACTION_END_TURN, ACTION_NEW_RUN, ACTION_SKIP, ACTION_REST, ACTION_UPGRADE, ACTION_LEAVE, ACTION_REMOVE } from './input.js';
import { drawBattle, handCardRects, enemyAnchors } from './ui/battleview.js?b=3';
import { drawMap, drawReward, drawShop, drawRest, drawVictory, drawGameOver, drawTitle } from './ui/screens.js';
import { drawHud } from './ui/hud.js';
import { makeCard } from './cards/catalog.js';
import { createRandom } from './random.js';
import { relicOffers, hasRelic } from './relics/relics.js';
import { stageShot } from './shots.js';
import { drinkPotion, rollPotions } from './relics/potions.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');

function announce(message) {
  const status = document.getElementById('status');
  if (status) status.textContent = message;
}

const canvas = document.getElementById('game');
let scaleFactor = 1;
let run = createRun(seed);
let screen = 'title';
let battle = null;
let roomType = 'battle';
let reward = null;
let shop = null;
let selectedCard = -1;
let hoverIndex = -1;

function startNewRun() {
  run = createRun(Math.floor(Math.random() * 4294967296));
  screen = 'map';
  announce('A new climb begins.');
}

function enterRoom(floor, index) {
  run.floor = floor;
  run.nodeIndex = index;
  roomType = run.map.floors[floor][index].type;
  if (!run.visited.includes(`${floor}:${index}`)) run.visited.push(`${floor}:${index}`);
  if (roomType === 'battle' || roomType === 'elite' || roomType === 'boss') {
    battle = battleForRoom(run, roomType, createRandom(run.seed + floor * 31 + index));
    battle.potions = rollPotions(createRandom(run.seed + floor * 7));
    screen = 'battle';
    selectedCard = -1;
    announce(`${roomType}: ${battle.enemies.map((e) => e.name).join(', ')}.`);
  } else if (roomType === 'shop') {
    shop = openShop();
    screen = 'shop';
  } else if (roomType === 'rest') {
    screen = 'rest';
  } else if (roomType === 'treasure') {
    const random = createRandom(run.seed + floor * 17 + index);
    reward = {
      gold: goldReward('treasure', random),
      cards: hasRelic(run, 'horizonKey') ? cardRewards(random) : [],
      kind: 'treasure',
    };
    run.gold += reward.gold;
    screen = 'reward';
  }
}

function openShop() {
  const random = createRandom(run.seed + run.floor * 7);
  const discount = hasRelic(run, 'ledgerOfRust') ? 0.8 : 1;
  const cards = cardRewards(random).map((offer) => ({ ...offer, price: Math.round((45 + random.int(25)) * discount) }));
  const relics = relicOffers(run, random).slice(0, 2).map((id) => ({ id, name: relicNameOf(id), price: Math.round(90 * discount) }));
  return { cards, relics, removePrice: Math.round(35 * discount) };
}

import { RELICS } from './relics/relics.js';
function relicNameOf(id) {
  return RELICS[id]?.name ?? id;
}

function afterBattle() {
  settleBattle(run, battle);
  if (battle.done === 'lose') {
    screen = 'gameover';
    announce('The cartographer stops.');
    return;
  }
  const random = createRandom(run.seed + run.floor * 13);
  reward = {
    gold: goldReward(roomType, random),
    cards: cardRewards(random),
    kind: roomType,
    relic: roomType === 'elite' ? relicOffers(run, random)[0] : null,
  };
  run.gold += reward.gold;
  if (reward.relic) run.relics.push(reward.relic);
  screen = 'reward';
}

function leaveRoom() {
  if (run.floor >= run.map.floors.length - 1) {
    screen = 'victory';
    return;
  }
  run.floor += 1;
  screen = 'map';
}

function defaultTarget() {
  const anchors = enemyAnchors(battle);
  const firstAlive = anchors.findIndex((a, i) => battle.enemies.filter((e) => e.hp > 0)[i]?.hp > 0);
  return firstAlive === -1 ? 0 : firstAlive;
}

function playSelected(targetIndex) {
  if (!battle || selectedCard < 0 || battle.done) return;
  if (!canPlay(battle, selectedCard)) return;
  const card = battle.hand[selectedCard];
  const targetsEnemy = card.ops.some((o) => ['damage', 'scorch', 'frail', 'detonate'].includes(o.op));
  playCard(battle, selectedCard, targetsEnemy ? Math.max(0, targetIndex) : 0);
  selectedCard = -1;
  checkBattleEnd(battle);
  if (battle.done) afterBattle();
}

function finishTurn() {
  if (!battle || battle.done) return;
  endTurn(battle);
  selectedCard = -1;
  checkBattleEnd(battle);
  if (battle.done) afterBattle();
}

function mapNodeAt(x, y) {
  const map = run.map;
  const x0 = 240;
  const x1 = 1040;
  const y0 = 620;
  const y1 = 130;
  if (run.floor >= map.floors.length) return null;
  const rowY = y0 - ((y0 - y1) * run.floor) / (map.floors.length - 1);
  const nodes = map.floors[run.floor];
  for (let i = 0; i < nodes.length; i += 1) {
    const nx = x0 + ((x1 - x0) * i) / Math.max(1, nodes.length - 1 || 1);
    if (Math.hypot(x - nx, y - rowY) <= 34) return { floor: run.floor, index: i };
  }
  return null;
}

function handleClick(x, y) {
  if (screen === 'title') {
    startNewRun();
    return;
  }
  if (screen === 'map') {
    const hit = mapNodeAt(x, y);
    if (hit) enterRoom(hit.floor, hit.index);
    return;
  }
  if (screen === 'battle' && battle && !battle.done) {
    const rects = handCardRects(battle);
    const hoveredCard = rects.findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (hoveredCard !== -1) {
      if (selectedCard === hoveredCard) playSelected(defaultTarget());
      else {
        selectedCard = hoveredCard;
        announce(`${battle.hand[selectedCard].name} raised — click an enemy or the card again.`);
      }
      return;
    }
    const anchors = enemyAnchors(battle);
    const hoveredEnemy = anchors.findIndex((a) => Math.hypot(x - a.x, y - a.y) <= a.r);
    if (hoveredEnemy !== -1 && selectedCard >= 0) {
      playSelected(hoveredEnemy);
      return;
    }
    if (x >= 1030 && x <= 1200 && y >= 420 && y <= 472) finishTurn();
    return;
  }
  if (screen === 'reward' && reward) {
    for (let i = 0; i < reward.cards.length; i += 1) {
      const cardX = 240 + i * 280;
      if (x >= cardX && x <= cardX + 150 && y >= 320 && y <= 520) {
        addCard(run, reward.cards[i].id, reward.cards[i].upgraded);
        announce(`${reward.cards[i].id} added to the deck.`);
        leaveRoom();
        return;
      }
    }
    if (y > 600) leaveRoom();
    return;
  }
  if (screen === 'shop' && shop) {
    shop.cards.forEach((offer, i) => {
      const cardX = 150 + i * 250;
      if (x >= cardX && x <= cardX + 150 && y >= 270 && y <= 470) buyCard(i);
    });
    shop.relics.forEach((offer, i) => {
      const rx = 180 + i * 300;
      if (x >= rx && x <= rx + 240 && y >= 540 && y <= 630) buyRelic(i);
    });
    return;
  }
  if (screen === 'rest') {
    const heal = 18 + (hasRelic(run, 'quietEscapement') ? 6 : 0);
    if (x >= 340 && x <= 600 && y >= 260 && y <= 380) {
      run.hp = Math.min(run.maxHp, run.hp + heal);
      announce(`Wound and rested: +${heal} HP.`);
      leaveRoom();
    } else if (x >= 640 && x <= 900 && y >= 260 && y <= 380) {
      screen = 'upgrade';
      announce('Choose a card to upgrade.');
    }
    return;
  }
  if (screen === 'upgrade') {
    const cols = 6;
    for (let i = 0; i < run.deck.length; i += 1) {
      const cx = 90 + (i % cols) * 190;
      const cy = 120 + Math.floor(i / cols) * 230;
      if (x >= cx && x <= cx + 150 && y >= cy && y <= cy + 200) {
        if (!run.deck[i].upgraded) {
          upgradeCard(run, i);
          announce(`${run.deck[i].id} upgraded.`);
          leaveRoom();
        }
        return;
      }
    }
    return;
  }
  if (screen === 'remove') {
    const cols = 6;
    for (let i = 0; i < run.deck.length; i += 1) {
      const cx = 90 + (i % cols) * 190;
      const cy = 120 + Math.floor(i / cols) * 230;
      if (x >= cx && x <= cx + 150 && y >= cy && y <= cy + 200) {
        if (run.gold >= shop.removePrice) {
          run.gold -= shop.removePrice;
          removeCard(run, i);
          announce('Card removed.');
          leaveRoom();
        }
        return;
      }
    }
  }
}

function buyCard(index) {
  const offer = shop.cards[index];
  if (!offer || run.gold < offer.price) return;
  run.gold -= offer.price;
  addCard(run, offer.id, offer.upgraded);
  shop.cards.splice(index, 1);
  announce(`${offer.id} bought.`);
}

function buyRelic(index) {
  const offer = shop.relics[index];
  if (!offer || run.gold < offer.price) return;
  run.gold -= offer.price;
  run.relics.push(offer.id);
  shop.relics.splice(index, 1);
  announce(`${offer.name} bought.`);
}

const input = createInput(canvas);

function frame() {
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  ctx.scale(scaleFactor, scaleFactor);

  const actions = input.takeActions();
  const clicked = input.takeClick();
  const p = input.pointer();

  if (screen === 'victory' || screen === 'gameover') {
    if (actions & ACTION_NEW_RUN) startNewRun();
  }
  if (screen === 'title' && (actions & ACTION_NEW_RUN || actions & ACTION_END_TURN)) startNewRun();
  if (screen === 'battle') {
    if (actions & ACTION_END_TURN) finishTurn();
    if (actions & ACTION_SKIP && battle && !battle.done) drinkPotion(battle, 0);
    const digit = input.takeNumber();
    if (digit >= 0 && battle && !battle.done && canPlay(battle, digit)) playSelected(defaultTarget());
  }
  if (screen === 'reward' && actions & ACTION_SKIP) leaveRoom();
  if (screen === 'rest' && actions & ACTION_REST) {
    const heal = 18 + (hasRelic(run, 'quietEscapement') ? 6 : 0);
    run.hp = Math.min(run.maxHp, run.hp + heal);
    announce(`Wound and rested: +${heal} HP.`);
    leaveRoom();
  }
  if (screen === 'rest' && actions & ACTION_UPGRADE) screen = 'upgrade';
  if (screen === 'shop' && actions & ACTION_LEAVE) leaveRoom();
  if (screen === 'shop' && actions & ACTION_REMOVE) {
    screen = 'remove';
    announce('Click a card in your deck to remove it.');
  }
  if (clicked) handleClick(p.x, p.y);

  drawScreen(ctx, p);

  ctx.restore();
  requestAnimationFrame(frame);
}

function drawScreen(ctx, p) {
  if (screen === 'title') {
    drawTitle(ctx, run);
    return;
  }
  if (screen === 'battle' && battle) {
    hoverIndex = -1;
    handCardRects(battle).forEach((r, i) => {
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) hoverIndex = i;
    });
    drawBattle(ctx, battle, run, { hoverIndex });
    if (selectedCard >= 0) {
      ctx.fillStyle = PALETTE.brassBright;
      ctx.font = `600 13px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText('aimed — click an enemy', 20, 195);
    }
    return;
  }
  if (screen === 'map') drawMap(ctx, run);
  else if (screen === 'reward' && reward) drawReward(ctx, run, reward);
  else if (screen === 'shop' && shop) drawShop(ctx, run, shop);
  else if (screen === 'rest') drawRest(ctx, run);
  else if (screen === 'upgrade') drawUpgrade(ctx);
  else if (screen === 'remove') drawRemove(ctx);
  else if (screen === 'victory') drawVictory(ctx, run);
  else if (screen === 'gameover') drawGameOver(ctx, run);
  // The band paints last: the screens fill their background and the band sits on top.
  drawHud(ctx, run);
}

function gridRect(i) {
  const cols = 6;
  return { x: 90 + (i % cols) * 190, y: 120 + Math.floor(i / cols) * 230 };
}

function drawUpgrade(ctx) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 26px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('CHOOSE A CARD TO UPGRADE', 640, 70);
  run.deck.forEach((card, i) => {
    const r = gridRect(i);
    drawCard(ctx, makeCard(card.id, card.upgraded), r.x, r.y + 200, {});
    if (card.upgraded) {
      ctx.fillStyle = PALETTE.good;
      ctx.font = `600 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('upgraded', r.x + 75, r.y - 8);
    }
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 12px ${FONT}`;
  ctx.fillText('click an unupgraded card — the bench then closes', 640, 700);
}

function drawRemove(ctx) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 26px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('CHOOSE A CARD TO REMOVE', 640, 70);
  run.deck.forEach((card, i) => {
    const r = gridRect(i);
    drawCard(ctx, makeCard(card.id, card.upgraded), r.x, r.y + 200, {});
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 12px ${FONT}`;
  ctx.fillText(`click a card — the Brassmith charges ${shop.removePrice} gold (${run.gold} in the purse)`, 640, 700);
}

function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  scaleFactor = Math.min((canvas.width / ratio) / VIEW.width, (canvas.height / ratio) / VIEW.height);
  ctx.translate((canvas.width / ratio - VIEW.width * scaleFactor) / 2, (canvas.height / ratio - VIEW.height * scaleFactor) / 2);
}

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);

// Screenshot scenes: the staged frames the maker takes of the game itself.
const controller = {
  newRun: startNewRun,
  seededRun(s) {
    run = createRun(s);
    screen = 'map';
  },
  enterBattle(kind) {
    roomType = kind;
    battle = battleForRoom(run, kind, createRandom(run.seed + run.floor * 31));
    screen = 'battle';
  },
  enterRoom,
  openShop,
  setScreen(v) { screen = v; },
  getScreen() { return screen; },
  setBattle(v) { battle = v; },
  getBattle() { return battle; },
  setReward(v) { reward = v; },
  getRun() { return run; },
  getBattleRef() { return battle; },
};
window.__errs = [];
window.addEventListener('error', (e) => window.__errs.push((e.error && e.error.stack ? e.error.stack.split('\n')[1] : String(e.message))));
if (shot) {
  stageShot(shot, controller);
  window.__dbg = () => ({ screen, hand: battle && battle.hand ? battle.hand.length : -1, turn: battle && battle.turn, potions: battle && battle.potions });
  // A running loop always reaches a composited frame; flag it once the first lands.
  function flagShot() {
    window.__shotReady = true;
    requestAnimationFrame(flagShot);
  }
  requestAnimationFrame(flagShot);
}
