// Potions: the cartographer's carried infusions. Two slots, one sip each per battle,
// each an instant effect that does not cost a card or energy — the resource you keep
// for the turn the plan needs it.

export const POTIONS = {
  quicksilver: { name: 'Quicksilver Draught', hint: 'Gain 2 energy.', color: '#c084f2' },
  planktonTonic: { name: 'Plankton Tonic', hint: 'Heal 10 HP.', color: '#7fd48f' },
  lacquer: { name: 'Brass Lacquer', hint: 'Gain 12 Block.', color: '#8fa8c8' },
  starWater: { name: 'Star Water', hint: 'Draw 3 cards.', color: '#7fc4e8' },
  rustEater: { name: 'Rust-Eater', hint: 'Remove all Rust from you.', color: '#f2b04a' },
};

export const POTION_IDS = Object.keys(POTIONS);

export function potionSlots() {
  return 2;
}

/** Drink the potion in `slot`: applies its effect and empties the slot. */
export function drinkPotion(battle, slot) {
  const id = battle.potions[slot];
  if (!id) return false;
  battle.potions[slot] = null;
  switch (id) {
    case 'quicksilver':
      battle.energy += 2;
      break;
    case 'planktonTonic':
      battle.player.hp = Math.min(battle.player.maxHp, battle.player.hp + 10);
      break;
    case 'lacquer':
      battle.player.block += 12;
      break;
    case 'starWater':
      battle.draw = battle.discard.concat(battle.draw);
      battle.discard = [];
      for (let i = 0; i < 3; i += 1) {
        if (battle.draw.length && battle.hand.length < 10) battle.hand.push(battle.draw.pop());
      }
      break;
    case 'rustEater':
      battle.player.statuses.scorch = 0;
      delete battle.player.statuses.scorch;
      break;
    default:
      break;
  }
  battle.log.push(`${POTIONS[id].name} drunk.`);
  return true;
}

/** A starting belt: two of the five, seeded. */
export function rollPotions(random) {
  const ids = random.shuffle(POTION_IDS);
  return [ids[0], ids[1]];
}
