// Shared tuning and palette for the Skyforge duel.
// Moves carry their own startup, active window, recovery, reach and damage so
// each option has a distinct risk and a distinct range on the bridge.

export const VIEW = { width: 1280, height: 720, ground: 606, left: 78, right: 1202 };

export const PALETTE = {
  ink: '#0a0c18',
  panel: '#141728',
  panelLight: '#1e2338',
  amber: '#f4bd69',
  coral: '#ff7a59',
  teal: '#69d3de',
  steel: '#9fb3c9',
  paper: '#f6e8cf',
  dim: '#8a94ad',
  crimson: '#e9525b',
};

export const MOVES = {
  snap: {
    label: 'SNAP', startup: 4, active: 3, recovery: 9, damage: 6, reach: 104,
    stun: 12, blockstun: 5, hitstop: 3, push: 7, meter: 7, low: false, cost: 0,
    description: 'Quick jab. Short reach, tiny recovery.',
  },
  crush: {
    label: 'CRUSH', startup: 12, active: 4, recovery: 21, damage: 17, reach: 158,
    stun: 22, blockstun: 12, hitstop: 8, push: 18, meter: 12, low: false, cost: 0,
    description: 'Long heavy. Punishable if it whiffs.',
  },
  sweep: {
    label: 'SWEEP', startup: 9, active: 5, recovery: 18, damage: 10, reach: 132,
    stun: 25, blockstun: 8, hitstop: 5, push: 12, meter: 9, low: true, cost: 0,
    description: 'Low attack that breaks a standing guard.',
  },
  ember: {
    label: 'EMBER', startup: 11, active: 2, recovery: 24, damage: 15, reach: 1080,
    stun: 24, blockstun: 14, hitstop: 6, push: 15, meter: 0, low: false,
    cost: 35, chip: 3, projectile: true, description: 'Crossing flame. Costs 35 meter.',
  },
  dive: {
    label: 'DIVE', startup: 6, active: 8, recovery: 12, damage: 9, reach: 92,
    stun: 16, blockstun: 7, hitstop: 4, push: 9, meter: 8, low: false, cost: 0,
    description: 'Air strike. Beats a grounded sweep.',
  },
};

export const MOVE_ORDER = ['snap', 'crush', 'sweep', 'ember'];

export const FIGHTER_INFO = [
  { name: 'LARK', title: 'the wire-dancer', color: PALETTE.coral, accent: PALETTE.amber },
  { name: 'ANVIL', title: 'the bridge-warden', color: PALETTE.teal, accent: PALETTE.steel },
];

export const CONTROLS = [
  { move: 'A / D', jump: 'W', guard: 'S', attacks: ['F', 'G', 'H', 'J'] },
  { move: '\u2190 / \u2192', jump: '\u2191', guard: '\u2193', attacks: ['1', '2', '3', '4'] },
];

// Frames, not seconds: the simulation is a fixed 60 Hz step.
export const ROUND_SECONDS = 35;
export const INPUT_BUFFER_FRAMES = 8;
export const PARRY_WINDOW_FRAMES = 5;
