// Round and match flow: best of three, 35-second rounds, intro and K.O. holds,
// a single winner, plus an optional CPU opponent for solo practice.

import { Fighter } from './fighter.js';
import { CombatSystem } from './combat.js';
import { cpuCommand } from './ai.js';
import { ROUND_SECONDS } from './config.js';

export class Match {
  constructor(input, sound) {
    this.input = input;
    this.sound = sound;
    this.fighters = [new Fighter(0), new Fighter(1)];
    this.combat = new CombatSystem();
    this.scene = 'menu';
    this.phase = 'intro';
    this.phaseFrames = 0;
    this.round = 1;
    this.timeFrames = ROUND_SECONDS * 60;
    this.winner = null;
    this.roundWinner = null;
    this.shotMode = false;
    this.paused = false;
    this.cpuMode = false;
    this.frame = 0;
    this.demo = false;
  }

  startMatch(cpuMode = false) {
    this.cpuMode = cpuMode;
    this.scene = 'fight';
    this.winner = null;
    this.fighters.forEach((f, i) => f.reset(400 + i * 480, 100, i === 1 ? 18 : 0));
    this.fighters.forEach((f) => { f.roundsWon = 0; });
    this.startRound();
  }

  startRound() {
    this.combat.reset();
    this.fighters[0].reset(438, 100, Math.max(this.fighters[0].meter, 0));
    this.fighters[1].reset(842, 100, Math.max(this.fighters[1].meter, 18));
    this.fighters.forEach((f) => { f.facing = f.index === 0 ? 1 : -1; });
    this.timeFrames = ROUND_SECONDS * 60;
    this.scene = 'fight';
    this.phase = 'intro';
    this.phaseFrames = 80;
    this.roundWinner = null;
    this.combat.setBanner(`ROUND ${this.round}`, '#f4bd69', 72);
  }

  onDamage() {
    this.sound.hit();
  }

  endRound(loserIndex, reason) {
    if (this.phase === 'ko') return;
    const winner = this.fighters[1 - loserIndex];
    this.roundWinner = winner;
    winner.roundsWon += 1;
    this.scene = 'roundEnd';
    this.phase = 'ko';
    this.phaseFrames = 112;
    this.combat.setBanner(reason, '#f4bd69', 110);
    this.combat.note(`${winner.info.name} TAKES ROUND ${this.round}`);
    this.combat.burst(winner.x, VIEW_GROUND - 100, winner.info.color, 26, 7);
    this.sound.ko();
  }

  finishMatch() {
    this.scene = 'matchEnd';
    this.winner = this.roundWinner;
    this.sound.victory();
  }

  step() {
    if (this.shotMode) return;
    const flags = this.input.takeSystem();
    if (this.scene === 'menu') {
      if (flags.start || flags.cpu || flags.rematch) this.startMatch(Boolean(flags.cpu));
      this.input.endFrame();
      return;
    }
    if (flags.pause && this.scene !== 'matchEnd') this.paused = !this.paused;
    if (this.scene === 'matchEnd') {
      if (flags.start || flags.rematch) this.startMatch(this.cpuMode);
      this.input.endFrame();
      return;
    }
    if (this.paused) return;

    if (this.phase === 'intro' || this.phase === 'ko') {
      this.phaseFrames -= 1;
      this.combat.updateEffects();
      if (this.phase === 'intro' && this.phaseFrames <= 0) {
        this.phase = 'fight';
        this.combat.setBanner('FIGHT!', '#ff7a59', 34);
      } else if (this.phase === 'ko' && this.phaseFrames <= 0) {
        if (this.roundWinner && this.roundWinner.roundsWon >= 2) this.finishMatch();
        else {
          this.round += 1;
          this.startRound();
        }
      }
      this.input.endFrame();
      return;
    }

    if (this.combat.hitstop > 0) {
      this.combat.hitstop -= 1;
      this.combat.updateEffects();
      this.input.endFrame();
      return;
    }

    this.timeFrames -= 1;
    const commands = [
      this.demo ? cpuCommand(this.fighters[0], this.fighters[1], this.frame) : this.input.commandFor(0, this.fighters[0]),
      (this.cpuMode || this.demo) ? cpuCommand(this.fighters[1], this.fighters[0], this.frame + 31) : this.input.commandFor(1, this.fighters[1]),
    ];
    this.fighters[0].step(commands[0], this.fighters[1]);
    this.fighters[1].step(commands[1], this.fighters[0]);
    this.combat.resolve(this);
    this.frame += 1;

    if (this.fighters[0].hp === 0) this.endRound(0, 'K.O.');
    else if (this.fighters[1].hp === 0) this.endRound(1, 'K.O.');
    else if (this.timeFrames <= 0) {
      const loser = this.fighters[0].hp <= this.fighters[1].hp ? 0 : 1;
      if (this.fighters[0].hp === this.fighters[1].hp) {
        // A drawn clock gives the round to the fighter with more meter.
        this.endRound(this.fighters[0].meter < this.fighters[1].meter ? 0 : 1, 'TIME OVER');
      } else this.endRound(loser, 'TIME OVER');
    }
    this.input.endFrame();
  }
}

const VIEW_GROUND = 606;
