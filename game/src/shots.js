// The screenshot scenes behind ?shot=cover|map|reward|boss. Each stages the real
// game forward with seeded state, so the frame is what a run really looks like and
// the same seed always gives the same frame. Nothing here is edited afterwards —
// the renderer draws what the state holds.

import { createRandom } from './random.js';
import { cardRewards } from './world/run.js';
import { battleForRoom } from './world/run.js';
import { makeCard } from './cards/catalog.js';

const SEED = 7;

/** Stage the named scene on the live game through its controller. */
export function stageShot(name, ctl) {
  if (name === 'cover') {
    stageCover(ctl);
  } else if (name === 'map') {
    stageMap(ctl);
  } else if (name === 'reward') {
    stageReward(ctl);
  } else if (name === 'boss') {
    stageBoss(ctl);
  }
}

/** The cover: a mid-battle frame with every element the game is, on one screen. */
function stageCover(ctl) {
  ctl.seededRun(SEED);
  ctl.getRun().floor = 5;
  ctl.getRun().visited.push('0:0', '1:1', '2:0', '3:1', '4:0');
  ctl.getRun().hp = 41;
  ctl.getRun().gold = 96;
  ctl.enterBattle('battle');
  const battle = ctl.getBattle();
  // A hand worth reading: an attack, a block, a scorch, a draw and a finisher.
  battle.hand = [
    makeCard('polaris', false),
    makeCard('bulwark', true),
    makeCard('rustHammer', false),
    makeCard('exposeCog', false),
    makeCard('staticLance', true),
  ];
  battle.energy = 2;
  battle.player.block = 9;
  battle.player.statuses = { vigor: 2, focus: 1 };
  battle.synchrony = 2;
  battle.schoolPlays = { spark: 2 };
  battle.turn = 6;
  battle.potions = ['quicksilver', 'lacquer'];
  battle.exhaust = [makeCard('blueprint', false), makeCard('lastWind', false)];
  const [first, second] = battle.enemies;
  if (first) {
    first.hp = Math.max(1, Math.round(first.maxHp * 0.55));
    first.statuses = { scorch: 3, exposed: 2 };
  }
  if (second) {
    second.hp = Math.max(1, Math.round(second.maxHp * 0.8));
    second.block = 6;
    second.statuses = { weak: 1 };
  }
  battle.floats = [
    { x: 640, y: 285, text: '-8', color: '#f2b04a', life: 0.85 },
    { x: 830, y: 300, text: '-8', color: '#f2b04a', life: 0.75 },
    { x: 250, y: 470, text: '-5', color: '#e05548', life: 0.7 },
  ];
  battle.log = ['Synchrony winds to 2.', 'Eclipse played — Fatigue 2.', 'Comet Fall swept both.'];
  ctl.setScreen('battle');
}

/** The map: the whole ring, the road taken marked, the road ahead open. */
function stageMap(ctl) {
  ctl.seededRun(SEED);
  const run = ctl.getRun();
  run.floor = 6;
  run.visited = ['0:0', '1:0', '2:1', '3:0', '4:0', '5:1'];
  run.gold = 118;
  run.hp = 47;
  ctl.setScreen('map');
}

/** The reward: three codex cards and gold after an elite. */
function stageReward(ctl) {
  ctl.seededRun(SEED);
  const run = ctl.getRun();
  run.floor = 7;
  run.hp = 38;
  run.gold = 156;
  run.relics = ['mainspringCore', 'brassFeather'];
  const random = createRandom(SEED + 5);
  const reward = {
    gold: 52,
    cards: cardRewards(random),
    kind: 'elite',
    relic: 'cogWhistle',
  };
  ctl.setReward(reward);
  ctl.setScreen('reward');
}

/** The boss: the Escapement itself, late in the fight. */
function stageBoss(ctl) {
  ctl.seededRun(SEED);
  ctl.getRun().floor = 11;
  ctl.getRun().visited = ['0:0', '1:0', '2:0', '3:0', '4:0', '5:0', '6:0', '7:0', '8:0', '9:0', '10:0'];
  ctl.getRun().hp = 29;
  ctl.getRun().gold = 210;
  ctl.enterBattle('boss');
  const battle = ctl.getBattle();
  battle.hand = [
    makeCard('polaris', false),
    makeCard('wallOfCogs', true),
    makeCard('detonate', false),
    makeCard('starChart', false),
    makeCard('eventide', false),
  ];
  battle.energy = 3;
  battle.player.block = 12;
  battle.turn = 9;
  battle.synchrony = 1;
  battle.potions = ['starWater', null];
  battle.exhaust = [makeCard('tideOfBrass', false)];
  const boss = battle.enemies[0];
  boss.hp = Math.round(boss.maxHp * 0.62);
  boss.statuses = { scorch: 5 };
  battle.floats = [
    { x: 780, y: 280, text: '-14', color: '#f2b04a', life: 0.9 },
    { x: 250, y: 470, text: 'Warded', color: '#7fc4e8', life: 0.6 },
  ];
  battle.log = ['Polaris played.', 'The Escapement winds up.', 'Rust eats.'];
  ctl.setScreen('battle');
}
