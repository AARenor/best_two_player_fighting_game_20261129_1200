// Hit resolution, guard / parry rules, projectiles and the small effects that
// give a strike weight: hitstop, knock-back, sparks and a readable callout.

import { MOVES, PALETTE, PARRY_WINDOW_FRAMES, VIEW } from './config.js';

export class CombatSystem {
  constructor() {
    this.particles = [];
    this.projectiles = [];
    this.banner = { text: '', life: 0, color: PALETTE.amber };
    this.status = '';
    this.shake = 0;
    this.hitstop = 0;
    this.combo = 0;
    this.lastHitFrame = -100;
    this.frame = 0;
    this.biggest = 0;
    this.star = null;
  }

  reset() {
    this.particles.length = 0;
    this.projectiles.length = 0;
    this.banner = { text: '', life: 0, color: PALETTE.amber };
    this.status = '';
    this.shake = 0;
    this.hitstop = 0;
    this.combo = 0;
    this.biggest = 0;
    this.star = null;
  }

  setBanner(text, color = PALETTE.amber, life = 65) {
    this.banner = { text, color, life };
  }

  note(text) {
    this.status = text;
  }

  burst(x, y, color, count = 16, speed = 6) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.17;
      const power = speed * (0.45 + ((i * 37) % 10) / 12);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * power,
        vy: Math.sin(angle) * power - 1,
        life: 18 + (i % 7),
        maxLife: 25,
        color,
        size: 2 + (i % 4),
      });
    }
    if (count >= 15) this.star = { x, y, color, life: 13 };
  }

  updateEffects() {
    this.frame += 1;
    if (this.banner.life > 0) this.banner.life -= 1;
    if (this.shake > 0) this.shake *= 0.78;
    if (this.shake < 0.2) this.shake = 0;
    if (this.star && this.star.life > 0) this.star.life -= 1;
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.24;
      p.life -= 1;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  // Called once per simulation frame after both fighters have stepped.
  resolve(match) {
    const [left, right] = match.fighters;
    this.clash(left, right, match);
    this.clash(right, left, match);
    this.moveProjectiles(match);
    this.updateEffects();
  }

  clash(attacker, defender, match) {
    const move = attacker.activeMove();
    if (!move || attacker.attack.connected) return;
    if (move.projectile) {
      if (attacker.attack.frame === move.startup) {
        this.projectiles.push({
          x: attacker.x + attacker.facing * 52,
          y: VIEW.ground - 112,
          vx: attacker.facing * 11,
          owner: attacker,
          life: 90,
          color: attacker.info.color,
        });
        attacker.attack.connected = true;
        this.burst(attacker.x + attacker.facing * 58, VIEW.ground - 112, attacker.info.color, 10, 4);
      }
      return;
    }
    const gap = (defender.x - attacker.x) * attacker.facing;
    const vertical = move.low ? defender.y > VIEW.ground - 46 : defender.y > VIEW.ground - 230;
    if (gap < -24 || gap > move.reach || !vertical || defender.state === 'ko') return;
    attacker.attack.connected = true;
    this.impact(attacker, defender, move, match);
  }

  moveProjectiles(match) {
    for (const shot of this.projectiles) {
      shot.x += shot.vx;
      shot.life -= 1;
      if (Math.abs(shot.x - shot.owner.x) > 900) shot.life = 0;
      const target = shot.owner === match.fighters[0] ? match.fighters[1] : match.fighters[0];
      if (shot.life > 0 && Math.abs(shot.x - target.x) < 40 && shot.y > target.y - 190 && shot.y < target.y) {
        const move = MOVES.ember;
        this.impact(shot.owner, target, move, match, shot.x, shot.y);
        shot.life = 0;
      }
    }
    this.projectiles = this.projectiles.filter((shot) => shot.life > 0);
  }

  impact(attacker, defender, move, match, x = defender.x, y = VIEW.ground - 112) {
    const correctGuard = defender.guarding && (!move.low || defender.guardLow);
    const freshGuard = defender.guardFrames <= PARRY_WINDOW_FRAMES;
    const direction = attacker.x < defender.x ? 1 : -1;

    if (correctGuard && freshGuard && defender.state !== 'ko') {
      defender.parryFlash = 16;
      defender.meter = Math.min(100, defender.meter + 20);
      attacker.stun = 26;
      attacker.state = 'hit';
      attacker.attack = null;
      attacker.vx = -direction * 5;
      this.hitstop = 8;
      this.shake = 7;
      this.burst(x, y, PALETTE.teal, 22, 7);
      this.setBanner('PARRY!', PALETTE.teal);
      this.note(`${defender.info.name} TURNED THE STRIKE · +20 METEOR`);
      return;
    }

    if (correctGuard) {
      const chip = move.chip ?? 0;
      defender.takeBlock(move.blockstun, move.push, direction, chip);
      attacker.meter = Math.min(100, attacker.meter + 2);
      this.hitstop = 2;
      this.shake = 2;
      this.burst(x, y, PALETTE.steel, 9, 4);
      this.setBanner(move.low && !defender.guardLow ? 'GUARD BROKEN' : 'GUARDED', PALETTE.steel, 38);
      this.note(`${defender.info.name} HOLDS THE LINE · CHIP ${chip}`);
      return;
    }

    defender.takeHit(move.damage, move.stun, move.push, direction, move.low);
    attacker.meter = Math.min(100, attacker.meter + move.meter);
    defender.meter = Math.min(100, defender.meter + Math.round(move.damage / 2));
    this.hitstop = move.hitstop;
    this.shake = 4 + move.damage * 0.35;
    this.burst(x, y, move.projectile ? PALETTE.amber : attacker.info.accent, 20 + move.damage, 5 + move.damage * 0.2);
    this.biggest = Math.max(this.biggest, move.damage);

    if (this.frame - this.lastHitFrame < 100) this.combo += 1;
    else this.combo = 1;
    this.lastHitFrame = this.frame;
    const label = move.projectile ? 'EMBER CONNECTION' : `${move.label} · ${move.damage} DAMAGE`;
    this.setBanner(this.combo > 1 ? `${label}  x${this.combo}` : label, attacker.info.color, 58);
    this.note(`${attacker.info.name} FINDS THE GAP · ${move.damage} DMG`);
    match.onDamage();
  }
}
