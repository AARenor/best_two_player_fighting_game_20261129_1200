// Hit resolution, hit-stop, sparks and the on-screen event log. Keeping the
// fight's feel here lets moves in fighter.js stay pure frame data.

import { COLORS, MOVES } from './config.js';

function overlaps(box, hurt) {
  return box.right >= hurt.left && box.left <= hurt.right && box.bottom >= hurt.top && box.top <= hurt.bottom;
}

export class CombatDirector {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.labels = [];
    this.hitstop = 0;
    this.impact = null;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.banner = '';
    this.bannerTimer = 0;
    this.log = ['BRIDGE READY', 'READ YOUR RANGE'];
    this.seed = 1337;
  }

  random() {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  announce(text, frames = 84) {
    this.banner = text;
    this.bannerTimer = frames;
  }

  note(text) {
    this.log.unshift(text);
    if (this.log.length > 4) this.log.pop();
  }

  onJump(fighter) {
    this.burst(fighter.x, fighter.y - 4, fighter.def.main, 5, 2.2);
  }

  onBlock(defender, move, attacker) {
    const x = defender.x - defender.facing * 22;
    const y = defender.y - 78;
    this.burst(x, y, COLORS.tideLight, 9, 4.2);
    this.impact = { x, y, life: 10, size: 0.65, color: COLORS.tideLight };
    this.shake = Math.max(this.shake, 3);
    this.hitstop = Math.max(this.hitstop, 3);
    this.comboCount = 0;
    this.labels.push({ x, y: y - 18, text: 'GUARD', color: COLORS.tideLight, life: 40, size: 22 });
    this.note(`${defender.def.name} GUARDS`);
    this.announce('BLOCKED', 38);
  }

  onHit(defender, move, attacker, wasCombo) {
    const x = (attacker.x + defender.x) / 2 + attacker.facing * 8;
    const y = defender.y - (move.id === 'air' ? 104 : 76);
    this.hitstop = move.id === 'rush' ? 11 : move.id === 'jab' ? 5 : 7;
    this.shake = move.id === 'jab' ? 5 : 11;
    this.impact = { x, y, life: 14, size: move.id === 'jab' ? 0.7 : 1.25, color: move.tint };
    this.rings.push({ x, y, r: 10, life: 20, color: move.tint });
    this.rings.push({ x, y, r: 4, life: 13, color: COLORS.cream });
    this.comboCount = wasCombo ? this.comboCount + 1 : 1;
    this.comboTimer = 62;
    const verb = move.id === 'rush' ? 'COMET STRIKE' : move.id === 'heavy' ? 'HEAVY HIT' : move.id === 'air' ? 'SKY CUT' : 'COUNTER HIT';
    const label = this.comboCount > 1 ? `CHAIN x${this.comboCount}` : verb;
    this.announce(label, 66);
    this.labels.push({ x, y: y - 26, text: `-${move.damage}`, color: COLORS.cream, life: 54, size: 30 });
    this.note(`${attacker.def.name} · ${move.label}`);
  }

  burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const angle = this.random() * Math.PI * 2;
      const velocity = speed * (0.35 + this.random() * 0.85);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 1.4,
        life: 12 + Math.floor(this.random() * 16),
        maxLife: 28,
        color,
        width: 1.5 + this.random() * 3,
      });
    }
  }

  resolve(fighters) {
    for (let i = 0; i < fighters.length; i++) {
      const attacker = fighters[i];
      const defender = fighters[1 - i];
      if (!attacker.alive || !defender.alive || attacker.attack?.connected) continue;
      const box = attacker.hitbox();
      if (!box) continue;
      if (!overlaps(box, defender.hurtbox)) continue;
      const move = MOVES[attacker.attack.id];
      attacker.attack.connected = true;
      const frontBlock = defender.guarding && Math.sign(attacker.x - defender.x) === defender.facing;
      const overhead = attacker.attack.id === 'air';
      const blocked = frontBlock && !overhead;
      defender.suffersHit(move, attacker, blocked, this);
    }
  }

  update() {
    if (this.hitstop > 0) this.hitstop -= 1;
    if (this.shake > 0) this.shake *= 0.86;
    if (this.bannerTimer > 0) this.bannerTimer -= 1;
    if (this.impact) { this.impact.life -= 1; if (this.impact.life <= 0) this.impact = null; }
    if (this.comboTimer > 0) this.comboTimer -= 1;
    else this.comboCount = 0;
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.24; p.vx *= 0.95; p.life -= 1;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const r of this.rings) { r.r += 3.4; r.life -= 1; }
    this.rings = this.rings.filter((r) => r.life > 0);
    for (const l of this.labels) { l.y -= 0.85; l.life -= 1; }
    this.labels = this.labels.filter((l) => l.life > 0);
  }
}
