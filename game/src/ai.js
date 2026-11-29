// A reading-based sparring partner for one-player mode. It keeps a preferred
// spacing, guards when it sees startup, and sometimes punishes a whiff.

export class SparringBrain {
  constructor() {
    this.cooldown = 0;
    this.guardUntil = 0;
    this.tick = 0;
    this.seed = 98765;
  }

  random() {
    this.seed = (this.seed * 1103515245 + 12345) >>> 0;
    return this.seed / 4294967296;
  }

  decide(self, foe) {
    this.tick += 1;
    if (this.cooldown > 0) this.cooldown -= 1;
    const input = { left: false, right: false, jump: false, guard: false, jab: false, heavy: false, rush: false, counter: false, air: false };
    if (!self.alive || !foe.alive) return input;

    const distance = foe.x - self.x;
    const gap = Math.abs(distance);
    const toward = distance > 0 ? 'right' : 'left';
    const away = distance > 0 ? 'left' : 'right';

    const foeMove = foe.attack ? foe.attack.id : null;
    const threat = foeMove && gap < 235 && foe.facing === (distance > 0 ? 1 : -1) ? true : false;
    if (threat && this.tick >= this.guardUntil) {
      if (this.random() < 0.72) {
        this.guardUntil = this.tick + 22;
        input.guard = true;
        if (gap < 95 && this.random() < 0.35) input.counter = true;
        return input;
      }
    }
    if (this.tick < this.guardUntil) {
      input.guard = true;
      if (gap < 92 && this.random() < 0.12) input.counter = true;
      return input;
    }

    if (gap > 190) input[toward] = true;
    else if (gap < 92) {
      if (this.random() < 0.35) input[away] = true;
      else input.guard = true;
    } else if (gap > 150 && this.random() < 0.45) input[toward] = true;

    if (this.cooldown > 0 || self.busy) return input;
    if (self.meter >= 50 && gap < 205 && this.random() < 0.018) {
      input.rush = true; this.cooldown = 44;
    } else if (gap < 140 && this.random() < 0.055) {
      input.heavy = true; this.cooldown = 30;
    } else if (gap < 88 && this.random() < 0.11) {
      input.jab = true; this.cooldown = 16;
    } else if (gap > 170 && this.random() < 0.008 && self.grounded) {
      input.jump = true;
    }
    return input;
  }
}
