// Optional Foundry Spirit: a spacing-based sparring partner that guards startup,
// pokes at range, jumps occasionally and saves full flux for a readable super.

export class SparringBrain {
  constructor() { this.cooldown = 0; this.guardUntil = 0; this.tick = 0; this.seed = 98173; }
  random() { this.seed = (this.seed * 1103515245 + 12345) >>> 0; return this.seed / 4294967296; }

  decide(self, foe) {
    this.tick += 1; if (this.cooldown > 0) this.cooldown -= 1;
    const input = { left: false, right: false, jump: false, guard: false, jab: false, heavy: false, rush: false, counter: false, air: false };
    if (!self.alive || !foe.alive) return input;
    const distance = foe.x - self.x; const gap = Math.abs(distance);
    const toward = distance > 0 ? 'right' : 'left'; const away = distance > 0 ? 'left' : 'right';
    const threat = foe.attack && gap < 245 && foe.facing === Math.sign(distance);
    if (threat && this.tick >= this.guardUntil && this.random() < 0.72) {
      this.guardUntil = this.tick + 24; input.guard = true;
      if (gap < 94 && this.random() < 0.28) input.counter = true;
      return input;
    }
    if (this.tick < this.guardUntil) { input.guard = true; return input; }
    if (gap > 185) input[toward] = true;
    else if (gap < 92 && this.random() < 0.35) input[away] = true;
    else if (gap > 145 && this.random() < 0.42) input[toward] = true;
    if (this.cooldown > 0 || self.busy) return input;
    if (self.meter >= 100 && gap < 250 && this.random() < 0.035) { input.rush = true; this.cooldown = 65; }
    else if (gap < 156 && this.random() < 0.055) { input.heavy = true; this.cooldown = 37; }
    else if (gap < 100 && this.random() < 0.12) { input.jab = true; this.cooldown = 18; }
    else if (gap > 170 && this.random() < 0.012 && self.grounded) input.jump = true;
    return input;
  }
}
