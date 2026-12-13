// The run: the cartographer's whole climb. One run holds the deck, the relics, the
// gold, the floor and the map, and every screen reads from it — so the run's state
// is the game's state and every screen stays a pure function of it.

import { PLAYER, RUN } from '../config.js';
import { CARDS, STARTER_DECK } from '../cards/catalog.js';
import { createMap } from './map.js';
import { createRandom } from '../random.js';
import { encounterFor } from '../combat/enemies.js';
import { createBattle } from '../combat/battle.js';

export function createRun(seed) {
  const random = createRandom(seed);
  const deckCards = STARTER_DECK.map((id) => ({ id, upgraded: false }));
  const run = {
    seed,
    hp: PLAYER.hp,
    maxHp: PLAYER.hp,
    gold: RUN.goldStart,
    deck: deckCards,
    relics: ['mainspringCore'],
    map: createMap(seed),
    floor: 0,
    nodeIndex: 0,
    visited: [],
    kills: 0,
    score: 0,
    log: [],
  };
  return run;
}

/** The battle the room at the player's position holds. */
export function battleForRoom(run, roomType, random) {
  const enemies = encounterFor(roomType, run.floor, random);
  const deckState = { hp: run.hp, maxHp: run.maxHp, cards: run.deck };
  return createBattle(deckState, enemies, random);
}

/** Apply a battle's outcome to the run: hp carried forward, score banked. */
export function settleBattle(run, battle) {
  run.hp = battle.player.hp;
  if (battle.done === 'win') {
    run.kills += battle.enemies.length;
    run.score += RUN.scoreKill * battle.enemies.length;
  }
  return run;
}

export function runScore(run) {
  return run.score + run.floor * RUN.scoreFloor + run.gold;
}

export function addCard(run, id, upgraded = false) {
  run.deck.push({ id, upgraded });
}

export function upgradeCard(run, deckIndex) {
  const card = run.deck[deckIndex];
  if (card && !card.upgraded) card.upgraded = true;
}

export function removeCard(run, deckIndex) {
  run.deck.splice(deckIndex, 1);
}

/** Card rewards after a battle: three from the codex, one possibly upgraded. */
export function cardRewards(random) {
  const ids = [];
  while (ids.length < 3) {
    const id = random.pick(Object.keys(CARDS));
    if (!ids.includes(id)) ids.push(id);
  }
  return ids.map((id, i) => ({ id, upgraded: i === 2 && random.chance(0.35) }));
}

export function goldReward(roomType, random) {
  if (roomType === 'elite') return 45 + random.int(20);
  if (roomType === 'boss') return 90 + random.int(30);
  return 18 + random.int(14);
}
