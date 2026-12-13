// The battle engine: turns, energy, the hand, and every op a card can perform.
// Pure state in, events out — the renderer reads the state, the log records the
// events so damage numbers and reads land where the player is looking.

import { PLAYER, RUN } from '../config.js';
import { makeCard } from '../cards/catalog.js';
import { intentFor, advanceIntent } from './enemies.js';
import { addStatus, hasStatus, statusCount, decayAfterTurn } from './status.js';

export function createBattle(deck, enemies, seedRandom) {
  const state = {
    player: { hp: deck.hp, maxHp: deck.maxHp, block: 0, statuses: {} },
    enemies,
    energy: PLAYER.energy,
    energyPerTurn: PLAYER.energy,
    turn: 1,
    hand: [],
    synchrony: 0,
    schoolPlays: {},
    draw: seedRandom.shuffle(deck.cards.map((c) => makeCard(c.id, c.upgraded))),
    discard: [],
    exhaust: [],
    log: [],
    potions: [null, null],
    events: [],
    floats: [],
    done: null,          // 'win' | 'lose'
    targetIndex: 0,
  };
  drawCards(state, PLAYER.drawPerTurn);
  return state;
}

export function logEvent(state, text) {
  state.log.push(text);
  if (state.log.length > 60) state.log.shift();
}

function pushFloat(state, x, y, text, color) {
  state.floats.push({ x, y, text, color, life: 1 });
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i += 1) {
    if (state.hand.length >= PLAYER.handMax) return;
    if (state.draw.length === 0) {
      if (state.discard.length === 0) return;
      state.draw = state.discard;
      state.discard = [];
    }
    state.hand.push(state.draw.pop());
  }
}

/** True when the card is playable this turn: affordable and its target exists. */
export function canPlay(state, handIndex) {
  const card = state.hand[handIndex];
  if (!card || state.done) return false;
  if (card.cost > state.energy) return false;
  return true;
}

/** Play the card at handIndex; attacks need a live target index. */
export function playCard(state, handIndex, targetIndex) {
  const card = state.hand[handIndex];
  if (!canPlay(state, handIndex)) return false;
  state.energy -= card.cost;
  state.hand.splice(handIndex, 1);
  state.targetIndex = targetIndex;
  // Synchrony: repeat a school inside a turn and the Orrery winds — attacks gain its count.
  state.schoolPlays[card.school] = (state.schoolPlays[card.school] ?? 0) + 1;
  if (state.schoolPlays[card.school] === 2) {
    state.synchrony += 1;
    pushFloat(state, 190, 505, `SYNCHRONY ${state.synchrony}`, '#c084f2');
    logEvent(state, `Synchrony winds to ${state.synchrony}.`);
  }

  for (const op of card.ops) {
    applyOp(state, op, card);
  }
  if (card.exhaust || card.ops.some((o) => o.op === 'exhaustSelf')) {
    state.exhaust.push(card);
  } else {
    state.discard.push(card);
  }
  logEvent(state, `${card.name} played.`);
  checkBattleEnd(state);
  return true;
}

function applyOp(state, op, card) {
  const enemies = state.enemies.filter((e) => e.hp > 0);
  switch (op.op) {
    case 'damage': {
      const target = enemies[state.targetIndex] ?? enemies[0];
      if (!target) return;
      dealToEnemy(state, target, op.v + statusCount(state.player.statuses, 'vigor'));
      if (statusCount(state.player.statuses, 'vigor') > 0) state.player.statuses.vigor = 0;
      break;
    }
    case 'damageAll':
      for (const enemy of enemies) dealToEnemy(state, enemy, op.v);
      break;
    case 'block':
      state.player.block += op.v;
      pushFloat(state, 240, 470, `+${op.v} Block`, '#8fa8c8');
      break;
    case 'draw':
      drawCards(state, op.v);
      break;
    case 'energy':
      state.energy += op.v;
      break;
    case 'focus':
      addStatus(state.player.statuses, 'focus', 1);
      break;
    case 'vigor':
      addStatus(state.player.statuses, 'vigor', op.v);
      break;
    case 'heal':
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + op.v);
      pushFloat(state, 240, 470, `+${op.v} HP`, '#7fd48f');
      break;
    case 'scorch': {
      const target = enemies[state.targetIndex] ?? enemies[0];
      if (target) {
        addStatus(target.statuses, 'scorch', op.v);
        pushFloat(state, enemyX(state, target), 300, `Rust ${op.v}`, '#f2b04a');
      }
      break;
    }
    case 'scorchAll':
      for (const enemy of enemies) addStatus(enemy.statuses, 'scorch', op.v);
      break;
    case 'frail': {
      const target = enemies[state.targetIndex] ?? enemies[0];
      if (target) addStatus(target.statuses, 'frail', op.v);
      break;
    }
    case 'weak': {
      const target = enemies[state.targetIndex] ?? enemies[0];
      if (target) addStatus(target.statuses, 'weak', op.v);
      break;
    }
    case 'exposed': {
      const target = enemies[state.targetIndex] ?? enemies[0];
      if (target) addStatus(target.statuses, 'exposed', op.v);
      pushFloat(state, enemyX(state, target), 285, `Exposed ${op.v}`, '#e08fb4');
      break;
    }
    case 'detonate': {
      const target = enemies[state.targetIndex] ?? enemies[0];
      if (!target) return;
      const scorch = statusCount(target.statuses, 'scorch');
      const damage = scorch * 3;
      target.statuses.scorch = 0;
      if (damage > 0) {
        dealToEnemy(state, target, damage);
        pushFloat(state, enemyX(state, target), 260, 'SHATTER!', '#c084f2');
      }
      break;
    }
    case 'exhaustSelf':
      break;
    default:
      break;
  }
}

export function enemyX(state, enemy) {
  const live = state.enemies.filter((e) => e.hp > 0);
  const i = live.indexOf(enemy);
  return 560 + i * 220;
}

function dealToEnemy(state, enemy, raw) {
  let damage = raw + (state.synchrony ?? 0);
  if (hasStatus(enemy.statuses, 'exposed')) damage = Math.round(damage * 2);
  if (hasStatus(enemy.statuses, 'frail')) damage = Math.round(damage * 1.5);
  const absorbed = Math.min(enemy.block, damage);
  enemy.block -= absorbed;
  const hurt = damage - absorbed;
  enemy.hp = Math.max(0, enemy.hp - hurt);
  pushFloat(state, enemyX(state, enemy), 300, hurt > 0 ? `-${hurt}` : 'Blocked', hurt > 0 ? '#f2b04a' : '#8fa8c8');
  if (enemy.hp === 0) {
    pushFloat(state, enemyX(state, enemy), 250, 'UNWOUND!', '#c084f2');
    logEvent(state, `${enemy.name} unwound.`);
  }
}

/** End the turn: the enemies act, the player's statuses tick, a new hand is drawn. */
export function endTurn(state) {
  if (state.done) return;
  state.discard.push(...state.hand);
  state.hand = [];

  // Enemies act in order, each from its shown intent.
  for (const enemy of state.enemies) {
    if (enemy.hp <= 0) continue;
    const intent = intentFor(enemy);
    advanceIntent(enemy);
    if (intent.kind === 'attack') {
      let damage = intent.value;
      if (hasStatus(state.player.statuses, 'weak')) damage = Math.round(damage * 0.75);
      if (hasStatus(enemy.statuses, 'frail')) damage = Math.round(damage * 1.5);
      if (hasStatus(state.player.statuses, 'ward')) {
        state.player.statuses.ward -= 1;
        if (state.player.statuses.ward <= 0) delete state.player.statuses.ward;
        pushFloat(state, 240, 470, 'Warded', '#7fc4e8');
        continue;
      }
      const absorbed = Math.min(state.player.block, damage);
      state.player.block -= absorbed;
      const hurt = damage - absorbed;
      if (hurt > 0) {
        state.player.hp = Math.max(0, state.player.hp - hurt);
        pushFloat(state, 240, 470, `-${hurt}`, '#e05548');
      } else {
        pushFloat(state, 240, 470, 'Blocked', '#8fa8c8');
      }
    } else if (intent.kind === 'block') {
      enemy.block += intent.value;
      pushFloat(state, enemyX(state, enemy), 300, `+${intent.value}`, '#8fa8c8');
    } else if (intent.kind === 'scorch') {
      addStatus(state.player.statuses, 'scorch', intent.value);
      pushFloat(state, 240, 470, `Rust ${intent.value}`, '#f2b04a');
    } else if (intent.kind === 'buff') {
      enemy.block += intent.value * 2;
      pushFloat(state, enemyX(state, enemy), 300, 'Charged', '#c084f2');
    }
  }

  // The player's clocks: scorch burns, then the turn turns over.
  const scorch = statusCount(state.player.statuses, 'scorch');
  if (scorch > 0) {
    state.player.hp = Math.max(0, state.player.hp - scorch);
    pushFloat(state, 240, 520, `-${scorch} Rust`, '#f2b04a');
  }
  decayAfterTurn(state.player.statuses);
  for (const enemy of state.enemies) decayAfterTurn(enemy.statuses);
  if (hasStatus(state.player.statuses, 'focus')) {
    state.player.statuses.focus -= 1;
    if (state.player.statuses.focus <= 0) delete state.player.statuses.focus;
    state.energy += 1;
  }

  state.turn += 1;
  state.synchrony = 0;
  state.schoolPlays = {};
  state.player.block = 0; // Block falls at the start of the player's turn
  state.energy = state.energyPerTurn;
  drawCards(state, PLAYER.drawPerTurn);
  checkBattleEnd(state);
}

export function checkBattleEnd(state) {
  if (state.enemies.every((e) => e.hp <= 0)) state.done = 'win';
  else if (state.player.hp <= 0) state.done = 'lose';
  return state.done;
}

/** Cards the player holds that can be played now, for the renderer's glow. */
export function playableIndexes(state) {
  return state.hand.map((_, i) => i).filter((i) => canPlay(state, i));
}

export function battleScore(state) {
  return state.enemies.length * RUN.scoreKill;
}
