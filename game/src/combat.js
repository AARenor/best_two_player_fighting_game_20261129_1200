// Hit resolution, hit-stop, guard feedback, particles and original synth cues.

import { COLORS, MOVES } from './config.js';

function overlaps(box, hurt) {
  return box.right >= hurt.left && box.left <= hurt.right && box.bottom >= hurt.top && box.top <= hurt.bottom;
}

export class CombatDirector {
  constructor(synth = null) {
    this.synth = synth; this.particles = []; this.rings = []; this.labels = [];
    this.hitstop = 0; this.impact = null; this.shake = 0; this.comboCount = 0;
    this.comboTimer = 0; this.banner = ''; this.bannerTimer = 0;
    this.log = ['FOUNDRY ONLINE', 'READ YOUR RANGE']; this.seed = 7331;
  }

  random() { this.seed = (this.seed * 1664525 + 1013904223) >>> 0; return this.seed / 4294967296; }
  announce(text, frames = 70) { this.banner = text; this.bannerTimer = frames; }
  note(text) { this.log.unshift(text); if (this.log.length > 4) this.log.pop(); }

  burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const angle = this.random() * Math.PI * 2;
      const velocity = speed * (0.35 + this.random() * 0.85);
      this.particles.push({ x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity - 1.4,
        life: 12 + Math.floor(this.random() * 18), color, width: 1.5 + this.random() * 3.5 });
    }
  }

  onJump(fighter) { this.burst(fighter.x, fighter.y - 4, fighter.def.main, 6, 2.2); }

  onBlock(defender, move) {
    const x = defender.x - defender.facing * 25; const y = defender.y - 83;
    this.burst(x, y, COLORS.nyxLight, 13, 4.4);
    this.impact = { x, y, life: 10, size: 0.65, color: COLORS.nyxLight };
    this.rings.push({ x, y, r: 15, life: 18, color: COLORS.nyxLight, width: 4 });
    this.shake = Math.max(this.shake, 3); this.hitstop = Math.max(this.hitstop, 3);
    this.comboCount = 0; this.synth?.block();
    this.labels.push({ x, y: y - 24, text: `GUARD · CHIP ${Math.ceil(move.damage * 0.12)}`, color: COLORS.nyxLight, life: 42, size: 18 });
    this.announce('GUARD READ', 36); this.note(`${defender.def.name} GUARDS ${move.short}`);
  }

  onHit(defender, move, attacker, wasCombo, armored = false) {
    const x = (attacker.x + defender.x) / 2 + attacker.facing * 8;
    const y = defender.y - (move.id === 'air' ? 122 : move.id === 'rush' ? 104 : 84);
    const superMove = move.id === 'rush';
    this.hitstop = superMove ? 14 : move.id === 'counter' ? 11 : move.id === 'jab' ? 5 : 8;
    this.shake = superMove ? 20 : move.id === 'jab' ? 5 : 11;
    this.impact = { x, y, life: superMove ? 24 : 14, size: superMove ? 2.1 : move.id === 'jab' ? 0.8 : 1.35, color: move.tint };
    this.rings.push({ x, y, r: 12, life: 22, color: move.tint, width: superMove ? 11 : 5 });
    this.rings.push({ x, y, r: 5, life: 14, color: COLORS.cream, width: 4 });
    if (superMove) {
      this.rings.push({ x, y, r: 20, life: 38, color: COLORS.violet, width: 7 });
      this.burst(x, y, COLORS.violetLight, 55, 12);
    }
    this.comboCount = wasCombo ? this.comboCount + 1 : 1; this.comboTimer = 64;
    const verb = superMove ? 'RIFT BREAK!' : move.id === 'counter' ? 'PARRY PUNISH' : move.id === 'air' ? 'OVERHEAD!' : armored ? 'RIFT ARMOR' : 'CLEAVER COUNTER';
    this.announce(this.comboCount > 1 ? `${verb} · x${this.comboCount}` : verb, superMove ? 90 : 62);
    this.labels.push({ x, y: y - 32, text: armored ? `ARMOR -${Math.ceil(move.damage * 0.55)}` : `-${move.damage}`, color: COLORS.cream, life: 54, size: superMove ? 39 : 30 });
    this.note(`${attacker.def.name} · ${move.label}`);
    this.synth?.hit(superMove || move.id === 'heavy');
    if (superMove) this.synth?.burst();
    if (move.id === 'counter') this.synth?.parry();
  }

  resolve(fighters) {
    const candidates = [];
    for (const attacker of fighters) {
      const defender = fighters[attacker.side === 0 ? 1 : 0];
      if (!attacker.alive || !defender.alive || attacker.attack?.connected) continue;
      const box = attacker.hitbox();
      if (box && overlaps(box, defender.hurtbox)) candidates.push({ attacker, defender, box });
    }
    // An active parry wins the exchange and cancels the strike it catches.
    candidates.sort((a, b) => Number(b.attacker.attack.id === 'counter') - Number(a.attacker.attack.id === 'counter'));
    for (const { attacker, defender, box } of candidates) {
      if (attacker.attack.connected || !defender.alive || !overlaps(box, defender.hurtbox)) continue;
      attacker.attack.connected = true;
      const move = MOVES[attacker.attack.id];
      if (move.id === 'counter' && defender.attack) defender.attack.connected = true;
      const frontBlock = defender.guarding && Math.sign(attacker.x - defender.x) === defender.facing;
      defender.suffersHit(move, attacker, frontBlock && move.id !== 'air', this);
    }
  }

  update() {
    if (this.hitstop > 0) this.hitstop -= 1;
    if (this.shake > 0) this.shake *= 0.86;
    if (this.bannerTimer > 0) this.bannerTimer -= 1;
    if (this.impact) { this.impact.life -= 1; if (this.impact.life <= 0) this.impact = null; }
    if (this.comboTimer > 0) this.comboTimer -= 1; else this.comboCount = 0;
    for (const p of this.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.24; p.vx *= 0.95; p.life -= 1; }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const r of this.rings) { r.r += superRadius(r); r.life -= 1; }
    this.rings = this.rings.filter((r) => r.life > 0);
    for (const l of this.labels) { l.y -= 0.85; l.life -= 1; }
    this.labels = this.labels.filter((l) => l.life > 0);
  }
}

function superRadius(ring) { return ring.width > 6 ? 6.5 : 3.4; }
