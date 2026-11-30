// Rift Rivals tuning: a shared 60 Hz clock, original fighters, and explicit
// startup/active/recovery windows so every exchange can be learned.

export const VIEW = Object.freeze({ width: 1280, height: 720, ground: 586 });

export const COLORS = Object.freeze({
  ink: '#080d1c', deep: '#111b31', panel: '#152139', edge: '#3b4d68',
  cream: '#fff1d2', muted: '#9aaec4', gold: '#ffc96b', danger: '#ff6675',
  sol: '#ff705f', solLight: '#ffd39b', solDark: '#7d2c45',
  nyx: '#66e0cc', nyxLight: '#c6fff0', nyxDark: '#22556d',
  violet: '#ab8cff', violetLight: '#e0d1ff', sky: '#70b9ff',
});

// Reach is measured from the chest. Damage trades against startup and recovery.
// Rift Break consumes the whole flux gauge; a parry is fast but loses to a read.
export const MOVES = Object.freeze({
  jab: {
    id: 'jab', label: 'SUN NEEDLE', short: 'NEEDLE', key: 'F / J', reach: 88,
    startup: 4, active: 4, recovery: 12, damage: 7, stun: 14,
    knockback: 2.8, meter: 9, height: 82, tint: '#ffd39b',
    note: '4f startup · safe pressure',
  },
  heavy: {
    id: 'heavy', label: 'MOON CLEAVER', short: 'CLEAVER', key: 'G / K', reach: 148,
    startup: 12, active: 6, recovery: 25, damage: 16, stun: 24,
    knockback: 6.5, meter: 15, height: 106, tint: '#ffc96b',
    note: '148 reach · punish the whiff',
  },
  rush: {
    id: 'rush', label: 'RIFT BREAK', short: 'RIFT BREAK', key: 'H / L', reach: 228,
    startup: 16, active: 10, recovery: 36, damage: 29, stun: 34,
    knockback: 11, meter: -100, height: 150, tint: '#d8b8ff',
    note: 'Full flux · arena-wide finisher',
  },
  counter: {
    id: 'counter', label: 'PRISM PARRY', short: 'PARRY', key: 'S+F / ↓+J', reach: 72,
    startup: 2, active: 5, recovery: 21, damage: 12, stun: 28,
    knockback: 6, meter: 24, height: 92, tint: '#c6fff0',
    note: '2f parry · high risk, high reward',
  },
  air: {
    id: 'air', label: 'FALLING STAR', short: 'OVERHEAD', key: 'W+F / ↑+J', reach: 100,
    startup: 5, active: 7, recovery: 17, damage: 10, stun: 18,
    knockback: 4.2, meter: 11, height: 94, tint: '#fff1d2',
    note: 'Jump + blade · beats standing guard',
  },
});

export const FIGHTERS = Object.freeze({
  sol: {
    id: 'sol', name: 'SOL', title: 'THE DAWN BLADE', side: 0,
    main: COLORS.sol, light: COLORS.solLight, dark: COLORS.solDark,
    weapon: 'sun glaive', intro: 'Coral armour · broad cleaver',
  },
  nyx: {
    id: 'nyx', name: 'NYX', title: 'THE DUSK WEAVER', side: 1,
    main: COLORS.nyx, light: COLORS.nyxLight, dark: COLORS.nyxDark,
    weapon: 'crescent staff', intro: 'Teal silhouette · long crescent',
  },
});

export const ROUND_SECONDS = 30;
export const ROUNDS_TO_WIN = 2;
export const FRAMES_PER_SECOND = 60;
