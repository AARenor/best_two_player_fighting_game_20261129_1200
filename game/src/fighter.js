// Fighter state machine: movement, guard, jump, attack phases, hitstun and
// knock-down. Physics and animation are plain integers so replays are stable.

import { FIGHTER_INFO, MOVES, VIEW } from './config.js';

export class Fighter {
  constructor(index) {
    this.index = index;
    this.info = FIGHTER_INFO[index];
    this.reset(400 + index * 480, 100, 0);
    this.roundsWon = 0;
  }

  reset(x, hp, meter) {
    this.x = x;
    this.y = VIEW.ground;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.index === 0 ? 1 : -1;
    this.hp = hp;
    this.meter = meter;
    this.state = 'idle';
    this.attack = null;
    this.stun = 0;
    this.blockstun = 0;
    this.flash = 0;
    this.guardFrames = 0;
    this.guarding = false;
    this.guardLow = false;
    this.parryFlash = 0;
    this.knockdown = 0;
    this.anim = 0;
    this.hitCount = 0;
    this.lastHitFrame = -100;
  }

  get grounded() {
    return this.y >= VIEW.ground - 0.1;
  }

  totalAttackFrames() {
    if (!this.attack) return 0;
    const move = MOVES[this.attack.id];
    return move.startup + move.active + move.recovery;
  }

  canAct() {
    return this.state !== 'ko' && this.stun === 0 && this.blockstun === 0 && this.knockdown === 0 && !this.attack;
  }

  beginAttack(id) {
    const move = MOVES[id];
    if (!move || this.meter < move.cost) return false;
    this.meter -= move.cost;
    this.attack = { id, frame: 0, connected: false };
    this.state = 'attack';
    this.guarding = false;
    return true;
  }

  takeHit(damage, stun, push, direction, knockDown) {
    this.hp = Math.max(0, this.hp - damage);
    this.stun = stun;
    this.state = 'hit';
    this.attack = null;
    this.vx = direction * push;
    this.flash = 6;
    if (knockDown) {
      this.knockdown = 34;
      this.vy = -8;
    }
    if (this.hp === 0) {
      this.state = 'ko';
      this.knockdown = 120;
      this.vy = -6;
    }
  }

  takeBlock(blockstun, push, direction, chip) {
    this.hp = Math.max(1, this.hp - chip);
    this.blockstun = blockstun;
    this.state = 'block';
    this.vx = direction * push;
    this.meter = Math.min(100, this.meter + 3);
  }

  // One fixed frame of intent and physics. Combat resolution follows that
  // frame, so an attack's active window always lines up with its hitbox.
  step(command, opponent) {
    this.anim += 1;
    if (this.flash > 0) this.flash -= 1;
    if (this.parryFlash > 0) this.parryFlash -= 1;
    if (this.stun > 0) this.stun -= 1;
    if (this.blockstun > 0) this.blockstun -= 1;
    if (this.knockdown > 0) this.knockdown -= 1;

    if (this.state !== 'ko') {
      const away = opponent.x < this.x ? 1 : -1;
      const holdingBack = command.direction === away;
      this.guarding = holdingBack && this.grounded && this.stun === 0 && this.blockstun === 0 && !this.attack;
      this.guardLow = this.guarding && command.down;
      this.guardFrames = this.guarding ? this.guardFrames + 1 : 0;
    } else {
      this.guarding = false;
    }

    if (this.canAct() && !this.guarding && command.attack) {
      const id = command.jump && !this.grounded ? 'dive' : command.attack;
      this.beginAttack(id);
    }

    if (this.canAct() && !this.guarding) {
      const speed = this.grounded ? 4.3 : 3.1;
      if (command.direction !== 0 && !command.attack) {
        this.vx = command.direction * speed;
        if (this.state !== 'attack') this.state = 'walk';
      } else if (this.grounded) {
        this.vx *= 0.72;
        if (Math.abs(this.vx) < 0.2) this.vx = 0;
        if (this.state === 'walk') this.state = 'idle';
      }
      if (command.jump && this.grounded && !command.attack) {
        this.vy = -17.4;
        this.state = 'jump';
      }
    } else if (this.attack || this.stun > 0 || this.blockstun > 0) {
      this.vx *= 0.86;
    }

    if (this.guarding && this.grounded) this.vx *= 0.5;
    if (this.state === 'ko') this.vx *= 0.9;

    this.x += this.vx;
    this.y += this.vy;
    if (!this.grounded || this.vy < 0) this.vy += 0.86;
    if (this.y > VIEW.ground) {
      this.y = VIEW.ground;
      this.vy = 0;
      if (this.state === 'jump') this.state = 'idle';
    }
    if (this.knockdown > 0 && this.y === VIEW.ground && this.state === 'hit') this.state = 'hit';
    this.x = Math.max(VIEW.left, Math.min(VIEW.right, this.x));
    if (this.state !== 'attack' && this.state !== 'hit' && this.state !== 'block' && this.state !== 'ko') {
      if (this.guarding) this.state = 'guard';
      else if (!this.grounded) this.state = 'jump';
      else if (Math.abs(this.vx) < 0.2) this.state = 'idle';
    }

    if (this.attack) {
      this.attack.frame += 1;
      if (this.attack.frame >= this.totalAttackFrames()) {
        this.attack = null;
        if (this.state === 'attack') this.state = 'idle';
      } else if (!this.grounded && this.attack.id === 'dive') {
        this.vy += 0.35;
      }
    }

    // Fighters always face one another while they can still act.
    if (this.state !== 'ko' && !this.attack) this.facing = opponent.x < this.x ? -1 : 1;
  }

  activeMove() {
    if (!this.attack) return null;
    const move = MOVES[this.attack.id];
    const frame = this.attack.frame;
    if (frame >= move.startup && frame < move.startup + move.active) return move;
    return null;
  }
}
