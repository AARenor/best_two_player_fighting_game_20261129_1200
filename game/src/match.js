// Match flow: title, best-of-three rounds, round transitions, winner screen,
// mouse buttons and the render order of stage, fighters, effects and HUD.

import { FIGHTERS, MOVES, ROUND_SECONDS, ROUNDS_TO_WIN, VIEW } from './config.js';
import { Input } from './input.js';
import { SparringBrain } from './ai.js';
import { Fighter } from './fighter.js';
import { CombatDirector } from './combat.js';
import { drawStage } from './stage.js';
import { drawCombatEffects, drawFighter, drawReachMarker } from './art.js';
import { drawFightHud, drawTitleScreen, drawTrainingChart, drawVictoryScreen, drawBannerCentre } from './hud.js';

export class Match {
  constructor() {
    this.fighters = [new Fighter(FIGHTERS.ember, 0), new Fighter(FIGHTERS.tide, 1)];
    this.combat = new CombatDirector();
    this.brain = new SparringBrain();
    this.scene = 'title';
    this.mode = 'solo';
    this.round = 1;
    this.timeFrames = 0;
    this.transition = 0;
    this.winner = null;
    this.biggestHit = 0;
    this.chart = false;
    this.time = 0;
    this.lastInputs = [null, null];
  }

  start(mode = this.mode) {
    this.mode = mode;
    this.fighters.forEach((fighter) => { fighter.roundsWon = 0; });
    this.round = 1;
    this.winner = null;
    this.biggestHit = 0;
    this.combat = new CombatDirector();
    this.setupRound();
  }

  setupRound() {
    this.fighters[0].reset(410, 100, Math.max(35, this.fighters[0].meter));
    this.fighters[1].reset(870, 100, Math.max(35, this.fighters[1].meter));
    this.timeFrames = 0;
    this.transition = 0;
    this.scene = 'fight';
    this.combat.announce(`ROUND ${this.round} · FIGHT!`, 90);
    this.combat.note(`ROUND ${this.round} BEGIN`);
  }

  onHit(defender, move, attacker, wasCombo) {
    this.biggestHit = Math.max(this.biggestHit, move.damage);
    this.combat.onHit(defender, move, attacker, wasCombo);
  }

  onBlock(defender, move, attacker) {
    this.combat.onBlock(defender, move, attacker);
  }

  onJump(fighter) {
    this.combat.onJump(fighter);
  }

  handleClicks() {
    for (const click of Input.consumeClicks()) {
      if (this.chart) { this.chart = false; continue; }
      if (this.scene === 'title') {
        if (click.x >= 380 && click.x <= 610 && click.y >= 460 && click.y <= 518) this.start('solo');
        else if (click.x >= 670 && click.x <= 900 && click.y >= 460 && click.y <= 518) this.start('versus');
      } else if (this.scene === 'matchEnd') {
        if (click.x >= 470 && click.x <= 810 && click.y >= 512 && click.y <= 562) this.start(this.mode);
      }
    }
  }

  step() {
    this.time += 1;
    this.handleClicks();
    if (Input.pressed('sound')) this.soundEnabled = !this.soundEnabled;
    if (Input.pressed('chart')) this.chart = !this.chart;
    if (this.chart) return;

    if (this.scene === 'title') {
      if (Input.pressed('confirm')) this.start(this.mode);
      return;
    }
    if (this.scene === 'matchEnd') {
      if (Input.pressed('confirm') || Input.pressed('rematch')) this.start(this.mode);
      return;
    }
    if (this.scene === 'roundEnd') {
      this.transition -= 1;
      if (this.transition <= 0) {
        if (this.winner) this.scene = 'matchEnd';
        else { this.round += 1; this.setupRound(); }
      }
      return;
    }

    // Fight scene.
    this.timeFrames += 1;
    if (this.combat.hitstop > 0) { this.combat.update(); return; }
    const p1 = Input.readFighterInput(0);
    const p2 = this.mode === 'solo' ? this.brain.decide(this.fighters[1], this.fighters[0]) : Input.readFighterInput(1);
    this.lastInputs = [p1, p2];
    this.fighters[0].update(p1, this.fighters[1], this);
    this.fighters[1].update(p2, this.fighters[0], this);
    this.combat.resolve(this.fighters);
    this.combat.update();
    this.fighters[0].separateFrom(this.fighters[1]);
    if (!this.fighters[0].alive || !this.fighters[1].alive || this.timeFrames >= ROUND_SECONDS * 60) this.finishRound();
  }

  finishRound() {
    let victor;
    if (!this.fighters[0].alive && !this.fighters[1].alive) victor = this.fighters[0].hp >= this.fighters[1].hp ? this.fighters[0] : this.fighters[1];
    else if (!this.fighters[0].alive) victor = this.fighters[1];
    else if (!this.fighters[1].alive) victor = this.fighters[0];
    else victor = this.fighters[0].hp >= this.fighters[1].hp ? this.fighters[0] : this.fighters[1];
    victor.roundsWon += 1;
    this.winner = victor.roundsWon >= ROUNDS_TO_WIN ? victor : null;
    this.scene = 'roundEnd';
    this.transition = this.winner ? 180 : 150;
    this.combat.announce('K.O.', 150);
    this.combat.burst(victor.x, VIEW.ground - 90, victor.def.light, 42, 10);
    this.combat.note(`${victor.def.name} TAKES ROUND ${this.round}`);
  }

  render(ctx) {
    ctx.save();
    const shake = this.combat.shake;
    if (shake > 0.4) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawStage(ctx, this.time);
    if (this.scene !== 'title') {
      for (const fighter of this.fighters) if (fighter.y < VIEW.ground - 4 && fighter.side === 1) drawFighter(ctx, fighter, this.time);
      for (const fighter of this.fighters) if (fighter.y >= VIEW.ground - 4 || fighter.side === 0) drawFighter(ctx, fighter, this.time);
      drawReachMarker(ctx, this.fighters[0]);
      drawReachMarker(ctx, this.fighters[1]);
      drawCombatEffects(ctx, this.combat);
      drawFightHud(ctx, this);
      if (this.scene === 'roundEnd') drawBannerCentre(ctx, this.combat.banner, `${this.fighters[0].def.name} ${this.fighters[0].roundsWon} — ${this.fighters[1].roundsWon} ${this.fighters[1].def.name}`, this.winner ? '#ffd08a' : '#fff3da');
      if (this.scene === 'matchEnd') drawVictoryScreen(ctx, this);
    } else {
      drawFighter(ctx, this.fighters[0], this.time);
      drawFighter(ctx, this.fighters[1], this.time);
      drawTitleScreen(ctx, this.time);
    }
    if (this.chart) drawTrainingChart(ctx);
    ctx.restore();
  }
}
