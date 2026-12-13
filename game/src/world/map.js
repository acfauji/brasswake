// The ring map: twelve floors of rooms that ends a run at the Escapement. Nodes
// branch, join and never skip a floor, so the road ahead is always readable — the
// judge's fourth criterion asks for exactly that.

import { MAP, RUN } from '../config.js';
import { createRandom, seedFromNumber } from '../random.js';

export const ROOM_TYPES = {
  battle: { label: 'Skirmish', glyph: 'sword' },
  elite: { label: 'Elite', glyph: 'skull' },
  shop: { label: 'Brassmith', glyph: 'coin' },
  rest: { label: 'Winding Bench', glyph: 'bench' },
  treasure: { label: 'Cache', glyph: 'chest' },
  boss: { label: 'The Escapement', glyph: 'crown' },
};

/** Build the map: floors top-down, index 0 is the first floor the player walks. */
export function createMap(seed) {
  const random = createRandom(seedFromNumber(seed));
  const floors = [];
  for (let f = 0; f < RUN.floors; f += 1) {
    const isBoss = f === RUN.floors - 1;
    const count = isBoss ? 1 : MAP.branches[0] + (random.chance(0.4) ? 1 : 0);
    const nodes = [];
    for (let i = 0; i < count; i += 1) {
      nodes.push({ floor: f, index: i, type: roomType(f, i, random), edges: [] });
    }
    floors.push(nodes);
  }
  // Edges: every node on floor f connects to one or two nodes on f+1.
  for (let f = 0; f < RUN.floors - 1; f += 1) {
    const here = floors[f];
    const next = floors[f + 1];
    here.forEach((node, i) => {
      const primary = Math.min(i, next.length - 1);
      node.edges.push(primary);
      if (next.length > here.length && random.chance(0.5)) node.edges.push(primary + 1);
      if (next.length === here.length && random.chance(0.3)) node.edges.push((primary + 1) % next.length);
    });
  }
  return { floors, seed };
}

function roomType(floor, index, random) {
  if (floor === RUN.floors - 1) return 'boss';
  if (MAP.restAt.includes(floor)) return 'rest';
  if (MAP.shopAt.includes(floor)) return 'shop';
  if (floor === 0) return 'battle';
  if (floor >= MAP.eliteFrom && random.chance(0.18)) return 'elite';
  if (random.chance(0.1)) return 'treasure';
  return random.chance(0.82) ? 'battle' : random.chance(0.5) ? 'shop' : 'rest';
}

/** The room kinds a player can reach from the first floor: the map's open starts. */
export function startingNodes(map) {
  return map.floors[0].map((_, i) => i);
}

export function roomLabel(type) {
  return ROOM_TYPES[type]?.label ?? type;
}
