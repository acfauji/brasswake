// Statuses: the small clocks that make plans matter. Rust eats at the start of
// the owner's turn, Frail raises the damage the owner takes, Vigor raises the next
// attack the owner makes, Focus pays an extra energy next turn, Ward blocks a hit.

export const STATUS_DEFS = {
  scorch: { label: 'Rust', good: false, hint: 'eats its count at the turn\'s start, then falls by one' },
  frail: { label: 'Fatigue', good: false, hint: 'takes half again as much damage' },
  vigor: { label: 'Momentum', good: true, hint: 'the next attack deals its count more' },
  focus: { label: 'Overwind', good: true, hint: '+1 energy next turn' },
  ward: { label: 'Plating', good: true, hint: 'the next hit is shrugged off' },
  weak: { label: 'Weak', good: false, hint: 'deals a quarter less damage' },
  exposed: { label: 'Exposed', good: false, hint: 'takes double damage' },
};

export function newStatuses() {
  return {};
}

export function addStatus(statuses, key, value) {
  if (!STATUS_DEFS[key] || value <= 0) return;
  statuses[key] = (statuses[key] ?? 0) + value;
}

export function hasStatus(statuses, key) {
  return (statuses[key] ?? 0) > 0;
}

export function statusCount(statuses, key) {
  return statuses[key] ?? 0;
}

/** Rust ticks down by one after it burns; the others persist until spent. */
export function decayAfterTurn(statuses) {
  if (statuses.scorch) {
    statuses.scorch = Math.max(0, statuses.scorch - 1);
    if (statuses.scorch === 0) delete statuses.scorch;
  }
}

export function statusLabels(statuses) {
  return Object.entries(statuses)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${(STATUS_DEFS[k] ?? { label: k }).label} ${v}`);
}
