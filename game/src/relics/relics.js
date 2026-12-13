// Relics: the passive brass the cartographer carries. Each relic is a hook the run
// reads at one moment — a battle's start, a battle's end, or the shop's counter.

export const RELICS = {
  mainspringCore: { name: 'Mainspring Core', hint: 'Start each battle with 1 extra energy.' },
  glassCompass: { name: 'Glass Compass', hint: 'The first map choice each floor is revealed.' },
  woundEscapement: { name: 'Wound Escapement', hint: 'Heal 3 HP after every battle.' },
  ledgerOfRust: { name: 'Ledger of Rust', hint: 'Shop prices are a fifth lower.' },
  pendulumHeart: { name: 'Pendulum Heart', hint: 'Draw 1 extra card each turn.' },
  brassFeather: { name: 'Brass Feather', hint: 'The first attack each battle deals 4 more.' },
  cogWhistle: { name: 'Cog Whistle', hint: 'Elites grant a relic as well as gold.' },
  starLubricant: { name: 'Star Lubricant', hint: 'Scorch you apply lasts one turn longer.' },
  quietEscapement: { name: 'Quiet Escapement', hint: 'Rest heals 6 more HP.' },
  horizonKey: { name: 'Horizon Key', hint: 'Caches hold a card as well as gold.' },
};

export const RELIC_IDS = Object.keys(RELICS);

export function relicName(id) {
  return RELICS[id]?.name ?? id;
}

export function relicHint(id) {
  return RELICS[id]?.hint ?? '';
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

/** Relics the shop and caches offer: anything the run does not already carry. */
export function relicOffers(run, random) {
  return random.shuffle(RELIC_IDS.filter((id) => !run.relics.includes(id)));
}
