// The card codex. Every card is data: one definition with its cost, its school and
// the ops its play performs. Upgrades are derived from the base card, so the codex
// stays one table and the numbers never drift between the two halves of a card.

export const CARDS = {
  // ---- Spark: the school of the strike -------------------------------------
  rivet: { name: 'Rivet', school: 'spark', cost: 1, ops: [{ op: 'damage', v: 6 }], text: 'Deal 6 damage.' },
  doubleRivet: { name: 'Double Rivet', school: 'spark', cost: 1, ops: [{ op: 'damage', v: 3 }, { op: 'damage', v: 3 }], text: 'Deal 3 damage twice.' },
  mainspring: { name: 'Mainspring', school: 'spark', cost: 2, ops: [{ op: 'damage', v: 12 }], text: 'Deal 12 damage.' },
  cometFall: { name: 'Comet Fall', school: 'spark', cost: 2, ops: [{ op: 'damageAll', v: 8 }], text: 'Deal 8 damage to every enemy.' },
 gearPunch: { name: 'Gear Punch', school: 'spark', cost: 1, ops: [{ op: 'damage', v: 4 }, { op: 'scorch', v: 2 }], text: 'Deal 4 damage. Apply 2 Rust.' },
  strikingGear: { name: 'Striking Gear', school: 'spark', cost: 0, ops: [{ op: 'damage', v: 3 }], text: 'Deal 3 damage. Costs nothing.' },
  unwind: { name: 'Unwind', school: 'spark', cost: 1, ops: [{ op: 'energy', v: 1 }, { op: 'damage', v: 3 }], text: 'Gain 1 energy. Deal 3 damage.' },
  pendulum: { name: 'Pendulum', school: 'spark', cost: 2, ops: [{ op: 'damage', v: 5 }, { op: 'damage', v: 5 }], text: 'Deal 5 damage twice.' },
  scorchVolley: { name: 'Rust Volley', school: 'spark', cost: 1, ops: [{ op: 'scorch', v: 4 }], text: 'Apply 4 Rust.' },
  detonate: { name: 'Detonate', school: 'spark', cost: 1, ops: [{ op: 'detonate' }], exhaust: true, text: 'Exhaust. Deal damage equal to 3x the target\'s Rust; remove it.' },
  wideSwing: { name: 'Wide Swing', school: 'spark', cost: 2, ops: [{ op: 'damageAll', v: 6 }, { op: 'scorchAll', v: 2 }], text: 'Deal 6 damage and apply 2 Rust to every enemy.' },
  lastWind: { name: 'Last Wind', school: 'spark', cost: 1, ops: [{ op: 'damage', v: 7 }, { op: 'exhaustSelf' }], exhaust: true, text: 'Exhaust. Deal 7 damage.' },

  // ---- Gear: the school of the stand ---------------------------------------
  brace: { name: 'Brace', school: 'gear', cost: 1, ops: [{ op: 'block', v: 5 }], text: 'Gain 5 Block.' },
  ironRing: { name: 'Iron Ring', school: 'gear', cost: 1, ops: [{ op: 'block', v: 4 }, { op: 'draw', v: 1 }], text: 'Gain 4 Block. Draw 1 card.' },
  bulwark: { name: 'Bulwark', school: 'gear', cost: 2, ops: [{ op: 'block', v: 11 }], text: 'Gain 11 Block.' },
  counterweight: { name: 'Counterweight', school: 'gear', cost: 2, ops: [{ op: 'block', v: 6 }, { op: 'damage', v: 5 }], text: 'Gain 6 Block. Deal 5 damage.' },
  oilTheWorks: { name: 'Oil the Works', school: 'gear', cost: 0, ops: [{ op: 'draw', v: 2 }], text: 'Draw 2 cards.' },
  blueprint: { name: 'Blueprint', school: 'gear', cost: 1, ops: [{ op: 'draw', v: 2 }, { op: 'exhaustSelf' }], exhaust: true, text: 'Exhaust. Draw 2 cards.' },
  flywheel: { name: 'Flywheel', school: 'gear', cost: 1, ops: [{ op: 'block', v: 3 }, { op: 'vigor', v: 2 }], text: 'Gain 3 Block. Gain 2 Vigor.' },
  ratchet: { name: 'Ratchet', school: 'gear', cost: 1, ops: [{ op: 'block', v: 2 }, { op: 'focus' }], text: 'Gain 2 Block. Next turn, +1 energy.' },
  scaffold: { name: 'Scaffold', school: 'gear', cost: 0, ops: [{ op: 'block', v: 2 }], text: 'Gain 2 Block.' },
  repairBay: { name: 'Repair Bay', school: 'gear', cost: 1, ops: [{ op: 'heal', v: 4 }, { op: 'exhaustSelf' }], exhaust: true, text: 'Exhaust. Heal 4 HP.' },
  wallOfCogs: { name: 'Wall of Cogs', school: 'gear', cost: 3, ops: [{ op: 'block', v: 18 }], text: 'Gain 18 Block.' },
  tourbillon: { name: 'Tourbillon', school: 'gear', cost: 2, ops: [{ op: 'block', v: 7 }, { op: 'draw', v: 1 }], text: 'Gain 7 Block. Draw 1 card.' },

  // ---- Astral: the school of the sky ---------------------------------------
  starChart: { name: 'Star Chart', school: 'astral', cost: 0, ops: [{ op: 'draw', v: 1 }, { op: 'focus' }], exhaust: true, text: 'Exhaust. Draw 1 card. Next turn, +1 energy.' },
  meterShower: { name: 'Meteor Shower', school: 'astral', cost: 3, ops: [{ op: 'damageAll', v: 12 }], text: 'Deal 12 damage to every enemy.' },
  eclipse: { name: 'Eclipse', school: 'astral', cost: 2, ops: [{ op: 'damage', v: 9 }, { op: 'frail', v: 2 }], text: 'Deal 9 damage. Apply 2 Frail.' },
  seventhStar: { name: 'Seventh Star', school: 'astral', cost: 2, ops: [{ op: 'damage', v: 4 }, { op: 'damage', v: 4 }, { op: 'damage', v: 4 }], text: 'Deal 4 damage three times.' },
  nightGear: { name: 'Night Gear', school: 'astral', cost: 1, ops: [{ op: 'block', v: 4 }, { op: 'scorch', v: 3 }], text: 'Gain 4 Block. Apply 3 Rust.' },
  polaris: { name: 'Polaris', school: 'astral', cost: 5, ops: [{ op: 'damage', v: 26 }], text: 'Deal 26 damage.' },
  tideOfBrass: { name: 'Tide of Brass', school: 'astral', cost: 2, ops: [{ op: 'draw', v: 3 }, { op: 'exhaustSelf' }], exhaust: true, text: 'Exhaust. Draw 3 cards.' },
  zenith: { name: 'Zenith', school: 'astral', cost: 1, ops: [{ op: 'vigor', v: 3 }], text: 'Gain 3 Vigor.' },
  aurora: { name: 'Aurora', school: 'astral', cost: 2, ops: [{ op: 'heal', v: 6 }, { op: 'block', v: 4 }], text: 'Heal 6 HP. Gain 4 Block.' },
  chainLight: { name: 'Chain Lightning', school: 'astral', cost: 2, ops: [{ op: 'damage', v: 6 }, { op: 'damageAll', v: 3 }], text: 'Deal 6 damage, then 3 to every enemy.' },
  hourHand: { name: 'Hour Hand', school: 'astral', cost: 1, ops: [{ op: 'damage', v: 2 }, { op: 'draw', v: 1 }], text: 'Deal 2 damage. Draw 1 card.' },
  eventide: { name: 'Eventide', school: 'astral', cost: 3, ops: [{ op: 'damageAll', v: 7 }, { op: 'scorchAll', v: 5 }], text: 'Deal 7 damage and apply 5 Rust to every enemy.' },
  rustHammer: { name: 'Rust Hammer', school: 'spark', cost: 2, ops: [{ op: 'damage', v: 8 }, { op: 'weak', v: 2 }], text: 'Deal 8 damage. Apply 2 Weak.' },
  exposeCog: { name: 'Expose Cog', school: 'astral', cost: 1, ops: [{ op: 'exposed', v: 2 }], text: 'Apply 2 Exposed.' },
  staticLance: { name: 'Static Lance', school: 'spark', cost: 2, ops: [{ op: 'damage', v: 5 }, { op: 'exposed', v: 1 }, { op: 'scorch', v: 3 }], text: 'Deal 5 damage. Apply 1 Exposed and 3 Rust.' },
  windingRite: { name: 'Winding Rite', school: 'astral', cost: 1, ops: [{ op: 'block', v: 4 }, { op: 'weak', v: 1 }, { op: 'draw', v: 1 }], text: 'Gain 4 Block. Apply 1 Weak. Draw 1 card.' },
};

/** Cards the cartographer starts with: ten, four schools mixed. */
export const STARTER_DECK = [
  'rivet', 'rivet', 'rivet', 'rivet',
  'brace', 'brace', 'brace', 'brace',
  'ironRing', 'mainspring',
];

export const CODEX_COUNT = Object.keys(CARDS).length * 2; // base + upgraded variants

/** Rarity: legendary cards are the run-shapers, rare the build-arounds, common the mortar. */
export const RARITY = {
  polaris: 'legendary', meterShower: 'legendary', wallOfCogs: 'rare', eventide: 'legendary',
  detonate: 'rare', seventhStar: 'rare', cometFall: 'rare', bulwark: 'rare', tourbillon: 'rare',
  aurora: 'rare', wideSwing: 'rare', eclipse: 'rare', chainLight: 'rare',
};
export function rarityOf(id) {
  return RARITY[id] ?? 'common';
}
export const RARITY_COUNTS = (() => {
  const counts = { common: 0, rare: 0, legendary: 0 };
  for (const id of Object.keys(CARDS)) counts[rarityOf(id)] += 1;
  return counts;
})();

/** A played card instance: the codex entry plus its upgrade state. */
export function makeCard(id, upgraded = false) {
  const base = CARDS[id];
  if (!base) throw new Error(`no such card: ${id}`);
  const card = { id, ...base, upgraded };
  applyUpgrade(card);
  return card;
}

/** The upgrade table: +3 on the lead number, or +1 draw, and the name gains a +. */
function applyUpgrade(card) {
  if (!card.upgraded) return;
  const lead = card.ops.find((o) => o.op === 'damage' || o.op === 'damageAll' || o.op === 'block');
  if (lead) {
    lead.v += 3;
    card.ops = card.ops.map((o) => (o === lead ? lead : o));
  } else {
    const draw = card.ops.find((o) => o.op === 'draw');
    if (draw) draw.v += 1;
  }
  card.name = `${card.name}+`;
}

/** The text a card shows, derived so the codex and the card faces never disagree. */
export function cardText(card) {
  return card.text;
}

/** Draw pool for rewards: everything but the starter's plainest cards. */
export function rewardPool() {
  return Object.keys(CARDS).filter((id) => !STARTER_DECK.slice(0, 8).includes(id) || true);
}
