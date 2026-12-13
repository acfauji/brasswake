// The Orrery's rogue mechanisms. Each enemy is a definition: its name, its art
// silhouette, its health band, and a list of intents it cycles through. The battle
// reads the pattern forward from the turn count, so an enemy is always predictable
// and a plan is always possible — the game's whole skill lives in reading them.

export const ENEMIES = {
  driftCog: {
    name: 'Drift Cog', hp: [16, 22], art: 'cog',
    intents: ['attack:5', 'attack:5', 'block:6', 'attack:7'],
  },
  pennantSwarm: {
    name: 'Pennant Swarm', hp: [10, 14], art: 'swarm',
    intents: ['attack:3', 'attack:3', 'attack:4', 'buff:self:2'],
  },
  vergeWarden: {
    name: 'Verge Warden', hp: [24, 30], art: 'warden',
    intents: ['block:8', 'attack:9', 'attack:9', 'scorch:3'],
  },
  glassComet: {
    name: 'Glass Comet', hp: [12, 18], art: 'comet',
    intents: ['attack:8', 'attack:2', 'attack:2', 'attack:10'],
  },
  tickAlmanac: {
    name: 'Tick Almanac', hp: [18, 24], art: 'almanac',
    intents: ['scorch:4', 'block:5', 'attack:6', 'buff:self:3'],
  },
  pendulumGuard: {
    name: 'Pendulum Guard', hp: [22, 28], art: 'pendulum',
    intents: ['attack:6', 'block:7', 'attack:8', 'attack:6'],
  },
  staticchoir: {
    name: 'Static Choir', hp: [14, 20], art: 'choir',
    intents: ['scorch:3', 'scorch:3', 'attack:7', 'block:6'],
  },
  gearhound: {
    name: 'Gearhound', hp: [20, 26], art: 'hound',
    intents: ['attack:4', 'attack:4', 'attack:9', 'block:4'],
  },
  // ---- elites ---------------------------------------------------------------
  brassWidow: {
    name: 'Brass Widow', hp: [48, 58], art: 'widow', elite: true,
    intents: ['attack:11', 'scorch:5', 'attack:11', 'block:10', 'buff:self:4'],
  },
  hollowRegulator: {
    name: 'Hollow Regulator', hp: [54, 64], art: 'regulator', elite: true,
    intents: ['attack:8', 'attack:8', 'block:12', 'attack:14', 'scorch:6'],
  },
  // ---- bosses ---------------------------------------------------------------
  escapement: {
    name: 'The Escapement', hp: [120, 130], art: 'escapement', boss: true,
    intents: ['attack:14', 'attack:14', 'scorch:8', 'block:16', 'attack:20', 'buff:self:6'],
  },
  meridian: {
    name: 'Meridian Prime', hp: [140, 150], art: 'meridian', boss: true,
    intents: ['attack:10', 'attack:10', 'attack:10', 'block:14', 'scorch:9', 'attack:24'],
  },
};

export const NORMAL_POOL = ['driftCog', 'pennantSwarm', 'vergeWarden', 'glassComet', 'tickAlmanac', 'pendulumGuard', 'staticchoir', 'gearhound'];
export const ELITE_POOL = ['brassWidow', 'hollowRegulator'];
export const BOSS_POOL = ['escapement', 'meridian'];

/**
 * One battle's enemies: 1 for floors 1-3, 2 for 4-8, 2-3 after, an elite on elite
 * floors, the boss on the last floor. Health rolls inside the definition's band.
 */
export function encounterFor(kind, floor, random) {
  if (kind === 'boss') {
    const def = ENEMIES[random.pick(BOSS_POOL)];
    return [spawn(def, random, floor)];
  }
  if (kind === 'elite') {
    return [spawn(ENEMIES[random.pick(ELITE_POOL)], random, floor)];
  }
  const count = floor <= 3 ? 1 : floor <= 8 ? 2 : random.chance(0.5) ? 2 : 3;
  const picked = [];
  for (let i = 0; i < count; i += 1) {
    picked.push(spawn(ENEMIES[random.pick(NORMAL_POOL)], random, floor));
  }
  return picked;
}

function spawn(def, random, floor) {
  const [lo, hi] = def.hp;
  const scale = 1 + Math.max(0, floor - 4) * 0.06;
  const hp = Math.round((lo + random.next() * (hi - lo)) * scale);
  return {
    def,
    name: def.name,
    art: def.art,
    elite: Boolean(def.elite),
    boss: Boolean(def.boss),
    hp,
    maxHp: hp,
    block: 0,
    statuses: {},
    intentIndex: 0,
  };
}

/** The intent this enemy shows for the coming turn: parsed from its pattern. */
export function intentFor(enemy) {
  const raw = enemy.def.intents[enemy.intentIndex % enemy.def.intents.length];
  const [kind, arg] = raw.split(':');
  return { kind, value: Number(arg) || 0, raw };
}

export function advanceIntent(enemy) {
  enemy.intentIndex += 1;
}
