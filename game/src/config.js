// BRASSWAKE — every number and colour the game uses, in one place. The playfield is a
// fixed 1280x720 logical area scaled to the window, so no rule depends on screen size.

export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  backdrop: '#131b2e',        // deep indigo night
  panel: '#1c2540',
  panelEdge: '#6b5628',       // brass edge
  brass: '#c9974a',
  brassBright: '#f0c070',
  parchment: '#f2e8d0',
  parchmentDim: '#b8a888',
  ink: '#1a1408',
  text: '#f2ead6',
  muted: '#c2b492',
  danger: '#e05548',
  poison: '#8fd48f',
  frost: '#7fc4e8',
  spark: '#f2b04a',
  gear: '#8fa8c8',
  astral: '#c084f2',
  hpLow: '#e05548',
  good: '#7fd48f',
};

export const FONT = 'Georgia, "Times New Roman", serif';

/** The player cartographer. */
export const PLAYER = {
  hp: 72,
  energy: 3,
  drawPerTurn: 5,
  handMax: 10,
};

/** The climb: twelve floors of the Brasswake, ending at the Escapement. */
export const RUN = {
  floors: 12,
  goldStart: 60,
  scoreFloor: 100,
  scoreKill: 40,
};

/** Room odds per floor band on the ring map. */
export const MAP = {
  branches: [2, 3],    // nodes per floor: two, a third half the time
  eliteFrom: 4,        // first floor an elite may appear on
  restAt: [4, 8],      // guaranteed rest floors
  shopAt: [3, 9],      // guaranteed shop floors
};

/** School colours: a card's frame tells its school before its text is read. */
export const SCHOOL = {
  gear: { color: '#8fa8c8', label: 'Gear' },
  spark: { color: '#f2b04a', label: 'Spark' },
  astral: { color: '#c084f2', label: 'Astral' },
};
