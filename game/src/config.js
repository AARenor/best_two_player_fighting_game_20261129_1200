// Shared tuning: the stage size, colour language and frame data of every move.
// Reach is measured in canvas pixels from the fighter's chest; recovery is the
// number of frames after the active window before another move can start.

export const VIEW = Object.freeze({ width: 1280, height: 720, ground: 588 });

export const COLORS = Object.freeze({
  ink: '#070b16',
  panel: '#0e1526',
  panelEdge: '#c39a58',
  gold: '#f3cf83',
  cream: '#fff3da',
  dim: '#8b9cb5',
  ember: '#ff8c46',
  emberLight: '#ffd08a',
  emberDark: '#8c2d24',
  tide: '#49d6d1',
  tideLight: '#b6fffa',
  tideDark: '#175c73',
  danger: '#ff5d5d',
});

// Each attack's hitbox lives for `active` frames between `startup` and
// `startup + active`, then `recovery` frames of commitment follow.
export const MOVES = Object.freeze({
  jab: {
    id: 'jab', label: 'SPARK JAB', short: 'JAB', key: 'F / J', reach: 82,
    startup: 4, active: 4, recovery: 11, damage: 6, stun: 13,
    knockback: 2.6, meter: 7, height: 76, tint: '#ffd98a',
    note: 'Fast, short, safe on block',
  },
  heavy: {
    id: 'heavy', label: 'WICK BREAKER', short: 'HEAVY', key: 'G / K', reach: 142,
    startup: 11, active: 5, recovery: 23, damage: 14, stun: 22,
    knockback: 6.4, meter: 12, height: 96, tint: '#ff8c46',
    note: 'Long reach, punishable whiff',
  },
  rush: {
    id: 'rush', label: 'COMET RUSH', short: 'RUSH', key: 'H / L', reach: 206,
    startup: 9, active: 9, recovery: 29, damage: 19, stun: 27,
    knockback: 8.2, meter: -50, height: 108, tint: '#ff5d8f',
    note: 'Costs 50 meter, crosses up',
  },
  counter: {
    id: 'counter', label: 'LANTERN PARRY', short: 'PARRY', key: 'S+F / ↓+J', reach: 66,
    startup: 2, active: 5, recovery: 18, damage: 11, stun: 24,
    knockback: 5.1, meter: 18, height: 88, tint: '#b6fffa',
    note: 'Guard then strike: wins readings',
  },
  air: {
    id: 'air', label: 'SKY CUT', short: 'AIR', key: 'W+F / ↑+J', reach: 94,
    startup: 5, active: 6, recovery: 15, damage: 9, stun: 15,
    knockback: 3.2, meter: 8, height: 82, tint: '#fff3da',
    note: 'Overheads an grounded guard',
  },
});

export const FIGHTERS = Object.freeze({
  ember: {
    id: 'ember', name: 'CINDER', title: 'LANTERN WARDEN', side: 0,
    main: COLORS.ember, light: COLORS.emberLight, dark: COLORS.emberDark,
    rushName: 'COMET RUSH', intro: 'A blade fed by bridge-fire',
  },
  tide: {
    id: 'tide', name: 'TIDE', title: 'TIDAL WARDEN', side: 1,
    main: COLORS.tide, light: COLORS.tideLight, dark: COLORS.tideDark,
    rushName: 'UNDERTOW', intro: 'A polearm heavy with rain',
  },
});

export const ROUND_SECONDS = 45;
export const ROUNDS_TO_WIN = 2;
export const FRAMES_PER_SECOND = 60;
