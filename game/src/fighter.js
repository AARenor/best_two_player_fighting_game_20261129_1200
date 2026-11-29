// One fighter: movement, attack frames, guard, hit reactions and round state.
// All combat timing is measured in 60 Hz frames so recovery is predictable.

import { MOVES, VIEW } from './config.js';

const GRAVITY = 0.72;
const WALK_SPEED = 4.6;
const JUMP_VELOCITY = -15.4;
const PUSH_RADIUS = 62;
export class Fighter {
  constructor(definition, side) {
    this.def = definition;
    this.side = side;
    this.reset(side === 0 ? 390 : 890, 100, 35);
    this.roundsWon = 0;
  }

  reset(x, health, meter) {
    this.x = x;
    this.y = VIEW.ground;
    this.vx = 0;
    this.vy = 0;
    this.hp = health;
    this.meter = meter;
    this.facing = this.side === 0 ? 1 : -1;
    this.state = 'idle';
    this.animTime = 0;
    this.attack = null;
    this.stun = 0;
    this.blockstun = 0;
    this.hitstop = 0;
    this.flash = 0;
    this.guarding = false;
    this.knockdown = 0;
    this.lastHitBy = null;
  }

  get grounded() {
    return this.y >= VIEW.ground - 0.01;
  }

  get alive() {
    return this.hp > 0;
  }

  get busy() {
    return this.stun > 0 || this.blockstun > 0 || (this.attack !== null && !this.attackFinished);
  }

  get attackFinished() {
    if (!this.attack) return true;
    const move = MOVES[this.attack.id];
    return this.attack.frame >= move.startup + move.active + move.recovery;
  }

  get activeAttackId() {
    if (!this.attack) return null;
    const move = MOVES[this.attack.id];
    if (this.attack.frame >= move.startup && this.attack.frame < move.startup + move.active) return this.attack.id;
    return null;
  }

  get hurtbox() {
    return { left: this.x - 32, right: this.x + 32, top: this.y - 166, bottom: this.y - 6 };
  }

  hitbox() {
    const id = this.activeAttackId;
    if (!id) return null;
    const move = MOVES[id];
    const front = this.x + this.facing * 18;
    const back = front + this.facing * move.reach;
    const airborne = this.attack.id === 'air';
    return {
      left: Math.min(front, back), right: Math.max(front, back),
      top: this.y - (airborne ? move.height * 1.5 + 30 : move.height * 1.5),
      bottom: this.y - (airborne ? 60 : 12),
      id,
    };
  }

  faceToward(foe) {
    if (this.busy || !this.alive) return;
    this.facing = foe.x >= this.x ? 1 : -1;
  }

  tryAttack(id) {
    if (!this.alive || this.stun > 0 || this.blockstun > 0) return false;
    if (this.attack && !this.attackFinished) return false;
    if (id === 'rush' && this.meter < 50) return false;
    if (id === 'air' && this.grounded) return false;
    if (id !== 'air' && !this.grounded) return false;
    this.attack = { id, frame: 0, connected: false };
    this.state = 'attack';
    this.guarding = false;
    if (id === 'rush') {
      this.meter -= 50;
      this.vx = this.facing * 9.4;
    }
    return true;
  }

  update(input, foe, world) {
    this.animTime += 1;
    if (this.hitstop > 0) { this.hitstop -= 1; return; }
    if (this.flash > 0) this.flash -= 1;
    if (this.stun > 0) this.stun -= 1;
    if (this.blockstun > 0) this.blockstun -= 1;
    if (this.knockdown > 0) this.knockdown -= 1;

    if (!this.alive) {
      this.vy += GRAVITY;
      this.y = Math.min(VIEW.ground + 12, this.y + this.vy);
      this.x += this.vx;
      this.vx *= 0.86;
      this.state = 'ko';
      return;
    }

    this.faceToward(foe);
    this.guarding = input.guard && this.grounded && this.stun === 0 && this.blockstun === 0 && !this.attack;

    if (input.counter && this.guarding) this.tryAttack('counter');
    else if (input.air && !this.grounded) this.tryAttack('air');
    else if (input.rush) this.tryAttack('rush');
    else if (input.heavy) this.tryAttack('heavy');
    else if (input.jab) this.tryAttack('jab');

    if (this.attack) {
      const move = MOVES[this.attack.id];
      this.attack.frame += 1;
      if (this.attack.id === 'rush' && this.attack.frame < move.startup + move.active) this.vx = this.facing * 9.4;
      if (this.attackFinished) { this.attack = null; this.state = this.grounded ? 'idle' : 'air'; }
    }

    if (this.stun > 0) {
      this.state = 'hit';
    } else if (this.guarding) {
      this.state = 'guard';
      this.vx *= 0.5;
    } else if (!this.attack) {
      let axis = Number(input.right) - Number(input.left);
      if (this.grounded) {
        if (axis !== 0) {
          this.vx = axis * WALK_SPEED;
          this.state = 'walk';
        } else {
          this.vx *= 0.62;
          this.state = 'idle';
        }
        if (input.jump) { this.vy = JUMP_VELOCITY; this.state = 'air'; world.onJump(this); }
      }
    }

    this.vy += GRAVITY;
    this.x += this.vx;
    this.y += this.vy;
    if (this.y >= VIEW.ground) { this.y = VIEW.ground; this.vy = 0; }
    this.x = Math.max(74, Math.min(VIEW.width - 74, this.x));
  }

  suffersHit(move, attacker, blocked, world) {
    this.lastHitBy = attacker.def.id;
    this.flash = 5;
    if (blocked) {
      this.hp = Math.max(0, this.hp - Math.ceil(move.damage * 0.18));
      this.blockstun = 9;
      this.vx = attacker.facing * 2.2;
      this.meter = Math.min(100, this.meter + 3);
      this.state = 'guard';
      world.onBlock(this, move, attacker);
      return;
    }
    const combo = world.comboCount > 0;
    this.hp = Math.max(0, this.hp - move.damage);
    this.stun = move.stun;
    this.vx = attacker.facing * move.knockback;
    this.meter = Math.min(100, this.meter + Math.floor(move.damage * 0.7));
    this.state = 'hit';
    if (move.id === 'rush' || move.id === 'heavy') this.knockdown = 26;
    if (this.hp <= 0) { this.state = 'ko'; this.stun = 0; }
    world.onHit(this, move, attacker, combo);
  }

  separateFrom(foe) {
    const gap = Math.abs(foe.x - this.x);
    if (gap >= PUSH_RADIUS || !this.grounded || !foe.grounded) return;
    const push = (PUSH_RADIUS - gap) / 2;
    const direction = this.x < foe.x ? -1 : 1;
    this.x += push * direction;
    foe.x -= push * direction;
  }
}
